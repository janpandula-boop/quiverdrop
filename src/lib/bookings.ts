import { sql, ensureSchema, type BookingRow, type BookingItemRow } from "./db";
import { stripe, toStripeIdr } from "./stripe";
import { DEPOSIT_IDR, DEPOSIT_LEAD_HOURS, REMINDER_LEAD_HOURS } from "./config";
import { sendWhatsAppTemplate, TEMPLATES } from "./whatsapp";
import { fmtDateTime, idr } from "./format";
import { syncDriverJobs, sendNewJobMessages, runDriverOps } from "./driver";

export function makeRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `QD-${s}`;
}

export async function getBooking(id: string) {
  await ensureSchema();
  const db = sql();
  const [b] = await db<BookingRow[]>`select * from bookings where id = ${id}`;
  if (!b) return null;
  const items = await db<BookingItemRow[]>`select * from booking_items where booking_id = ${id} order by label`;
  return { ...b, items };
}

const boardsList = (items: BookingItemRow[]) =>
  items.map((i) => (i.fin_label ? `${i.label} + ${i.fin_label} fins` : i.label)).join(", ");

/** Called from the Stripe webhook once the rental is paid. */
export async function confirmBooking(bookingId: string, sessionId: string) {
  const db = sql();
  const s = await stripe().checkout.sessions.retrieve(sessionId, { expand: ["payment_intent"] });
  const pi = s.payment_intent as import("stripe").Stripe.PaymentIntent | null;
  const pm = pi && (typeof pi.payment_method === "string" ? pi.payment_method : pi.payment_method?.id);
  const customer = typeof s.customer === "string" ? s.customer : s.customer?.id;

  const [b] = await db<BookingRow[]>`
    update bookings set status = 'confirmed',
      stripe_customer_id = ${customer ?? null},
      stripe_payment_method_id = ${pm ?? null},
      stripe_rental_payment_intent_id = ${pi?.id ?? null},
      updated_at = now()
    where id = ${bookingId} and status in ('pending','cancelled')
    returning *`;
  if (!b) return;

  const booking = await getBooking(bookingId);
  if (!booking) return;
  if (b.whatsapp_consent !== false) try {
    await sendWhatsAppTemplate(b.customer_phone, TEMPLATES.confirmed, [
      b.customer_name.split(" ")[0],
      b.ref,
      boardsList(booking.items),
      fmtDateTime(b.dropoff_at),
      fmtDateTime(b.pickup_at),
    ]);
    await db`update bookings set confirm_msg_sent_at = now() where id = ${b.id}`;
  } catch (e) {
    console.error("confirm message failed", e);
  }
  // Driver: create the drop-off and pick-up jobs and send him the new-job messages now.
  try {
    await syncDriverJobs(b.id);
    await sendNewJobMessages();
  } catch (e) {
    console.error("driver job setup failed", e);
  }
  // If drop-off is soon, place the deposit hold now.
  if (b.dropoff_at.getTime() - Date.now() <= DEPOSIT_LEAD_HOURS * 36e5) await placeDepositHold(b);
}

/** The hold amount for this booking (older bookings have no stored amount). */
export function bookingDeposit(b: Pick<BookingRow, "deposit_idr">) {
  return b.deposit_idr ? Number(b.deposit_idr) : DEPOSIT_IDR;
}

/** Authorise (hold, do not capture) the damage deposit on the saved card. */
export async function placeDepositHold(b: BookingRow) {
  const db = sql();
  if (!b.stripe_customer_id || !b.stripe_payment_method_id) {
    await db`update bookings set deposit_status = 'failed', deposit_error = 'No saved card on booking' where id = ${b.id}`;
    return;
  }
  try {
    const pi = await stripe().paymentIntents.create(
      {
        amount: toStripeIdr(bookingDeposit(b)),
        currency: "idr",
        customer: b.stripe_customer_id,
        payment_method: b.stripe_payment_method_id,
        capture_method: "manual",
        off_session: true,
        confirm: true,
        description: `Quiverdrop damage deposit (hold) ${b.ref}`,
        metadata: { booking_id: b.id, type: "deposit" },
      },
      { idempotencyKey: `deposit-${b.id}` },
    );
    if (pi.status === "requires_capture") {
      await db`update bookings set deposit_status = 'held', deposit_payment_intent_id = ${pi.id}, deposit_held_at = now(), deposit_error = null, updated_at = now() where id = ${b.id}`;
    } else {
      await db`update bookings set deposit_status = 'failed', deposit_payment_intent_id = ${pi.id}, deposit_error = ${"Status: " + pi.status}, updated_at = now() where id = ${b.id}`;
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    await db`update bookings set deposit_status = 'failed', deposit_error = ${msg}, updated_at = now() where id = ${b.id}`;
  }
}

export async function releaseDeposit(b: BookingRow) {
  if (!b.deposit_payment_intent_id || b.deposit_status !== "held") throw new Error("No active deposit hold");
  await stripe().paymentIntents.cancel(b.deposit_payment_intent_id);
  await sql()`update bookings set deposit_status = 'released', updated_at = now() where id = ${b.id}`;
}

export async function captureDeposit(b: BookingRow, amountIdr: number) {
  if (!b.deposit_payment_intent_id || b.deposit_status !== "held") throw new Error("No active deposit hold");
  if (amountIdr <= 0 || amountIdr > bookingDeposit(b)) throw new Error("Amount must be between 1 and the deposit");
  await stripe().paymentIntents.capture(b.deposit_payment_intent_id, { amount_to_capture: toStripeIdr(amountIdr) });
  await sql()`update bookings set deposit_status = 'captured', updated_at = now() where id = ${b.id}`;
}

export async function refundRental(b: BookingRow) {
  if (!b.stripe_rental_payment_intent_id) throw new Error("No rental payment");
  await stripe().refunds.create({ payment_intent: b.stripe_rental_payment_intent_id });
}

/** Runs on a schedule (every 15 min): deposit holds + WhatsApp reminders. */
export async function runScheduledJobs() {
  await ensureSchema();
  const db = sql();
  const log: string[] = [];

  // 1. Deposit holds ~24h before drop-off
  const needHold = await db<BookingRow[]>`
    select * from bookings
    where status = 'confirmed' and deposit_status = 'none'
      and dropoff_at <= now() + make_interval(hours => ${DEPOSIT_LEAD_HOURS})`;
  for (const b of needHold) {
    await placeDepositHold(b);
    log.push(`deposit:${b.ref}`);
  }

  // 2. Drop-off reminders
  const dropoffs = await db<BookingRow[]>`
    select * from bookings
    where status = 'confirmed' and dropoff_reminder_sent_at is null and whatsapp_consent
      and dropoff_at > now() and dropoff_at <= now() + make_interval(hours => ${REMINDER_LEAD_HOURS})`;
  for (const b of dropoffs) {
    try {
      await sendWhatsAppTemplate(b.customer_phone, TEMPLATES.dropoff, [
        b.customer_name.split(" ")[0],
        fmtDateTime(b.dropoff_at),
        b.dropoff_address,
      ]);
      await db`update bookings set dropoff_reminder_sent_at = now() where id = ${b.id}`;
      log.push(`dropoff-reminder:${b.ref}`);
    } catch (e) {
      log.push(`dropoff-reminder-failed:${b.ref}:${(e as Error).message}`);
    }
  }

  // 3. Pick-up reminders
  const pickups = await db<BookingRow[]>`
    select * from bookings
    where status in ('confirmed','active') and pickup_reminder_sent_at is null and whatsapp_consent
      and pickup_at > now() and pickup_at <= now() + make_interval(hours => ${REMINDER_LEAD_HOURS})`;
  for (const b of pickups) {
    try {
      await sendWhatsAppTemplate(b.customer_phone, TEMPLATES.pickup, [
        b.customer_name.split(" ")[0],
        fmtDateTime(b.pickup_at),
        b.pickup_address,
      ]);
      await db`update bookings set pickup_reminder_sent_at = now() where id = ${b.id}`;
      log.push(`pickup-reminder:${b.ref}`);
    } catch (e) {
      log.push(`pickup-reminder-failed:${b.ref}:${(e as Error).message}`);
    }
  }

  // 4. Driver ops: new-job messages, run sheet, 60-min reminders, owner alerts
  try {
    await runDriverOps(log);
  } catch (e) {
    log.push(`driver-ops-failed:${(e as Error).message}`);
  }

  // 5. Expire stale unpaid bookings
  await db`update bookings set status = 'cancelled', updated_at = now()
           where status = 'pending' and created_at < now() - interval '2 hours'`;

  return log;
}

export { idr };
