import { NextResponse } from "next/server";
import { z } from "zod";
import { sql, ensureSchema } from "@/lib/db";
import { getFinSet, FIN_SYSTEM_LABEL } from "@/lib/fins";
import { TERMS_VERSION } from "@/lib/terms";
import { stripe, toStripeIdr } from "@/lib/stripe";
import { findUnit } from "@/lib/boards";
import { localToDate, rentalDays, pricePerBoard, depositFor } from "@/lib/pricing";
import { MAX_BOARDS_PER_BOOKING, PENDING_HOLD_MINUTES, TIME_SLOTS, siteUrl } from "@/lib/config";
import { makeRef } from "@/lib/bookings";
import { idr } from "@/lib/format";

const Body = z.object({
  units: z.array(z.string()).min(1).max(MAX_BOARDS_PER_BOOKING),
  fins: z.record(z.string(), z.string()).optional(), // unitId -> finSetId ("" = no preference)
  dropoffDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dropoffTime: z.string().refine((t) => TIME_SLOTS.includes(t), "Pick a delivery window: 8–11am or 4–7pm."),
  dropoffAddress: z.string().min(3).max(300),
  pickupDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  pickupTime: z.string().refine((t) => TIME_SLOTS.includes(t), "Pick a collection window: 8–11am or 4–7pm."),
  pickupAddress: z.string().min(3).max(300),
  name: z.string().min(2).max(100),
  email: z.email(),
  phone: z.string().regex(/^\+?[\d\s-]{8,20}$/),
  notes: z.string().max(1000).optional(),
  agree: z.literal(true),
  whatsappConsent: z.boolean().optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the form", issues: parsed.error.issues }, { status: 400 });
  }
  const d = parsed.data;
  const dropoff = localToDate(d.dropoffDate, d.dropoffTime);
  const pickup = localToDate(d.pickupDate, d.pickupTime);
  if (dropoff.getTime() < Date.now() + 3 * 36e5) {
    return NextResponse.json({ error: "Drop-off needs to be at least 3 hours from now." }, { status: 400 });
  }
  if (pickup <= dropoff) return NextResponse.json({ error: "Pick-up must be after drop-off." }, { status: 400 });

  const units = [...new Set(d.units)].map((id) => ({ id, found: findUnit(id) }));
  if (units.some((u) => !u.found)) return NextResponse.json({ error: "Unknown board." }, { status: 400 });

  // Fin choices: must exist, match the board's fin system, and not be picked twice.
  const finFor = new Map<string, NonNullable<ReturnType<typeof getFinSet>>>();
  for (const u of units) {
    const finId = d.fins?.[u.id];
    if (!finId) continue;
    const fin = getFinSet(finId);
    if (!fin) return NextResponse.json({ error: "Unknown fin set." }, { status: 400 });
    if (fin.system !== u.found!.board.finSystem) {
      return NextResponse.json({ error: `${fin.name} doesn't fit the ${u.found!.board.model} (${FIN_SYSTEM_LABEL[u.found!.board.finSystem]}).` }, { status: 400 });
    }
    if ([...finFor.values()].some((f) => f.id === fin.id)) {
      return NextResponse.json({ error: `${fin.name} can only go with one board.` }, { status: 400 });
    }
    finFor.set(u.id, fin);
  }

  const days = rentalDays(dropoff, pickup);
  const priceOf = (u: (typeof units)[number]) => pricePerBoard(days, u.found!.board.category);
  const total = units.reduce((sum, u) => sum + priceOf(u), 0);
  const deposit = depositFor(units.map((u) => u.found!.board.category));
  const phone = "+" + d.phone.replace(/[^\d]/g, "");

  const db = sql();
  await ensureSchema();
  let bookingId: string;
  let ref: string;
  try {
    const result = await db.begin(async (tx) => {
      await tx`select pg_advisory_xact_lock(424242)`;
      const ids = units.map((u) => u.id);
      const finIds = [...finFor.values()].map((f) => f.id);
      const clash = await tx<{ unit_id: string }[]>`
        select case when bi.unit_id in ${tx(ids)} then bi.unit_id else bi.fin_id end as unit_id
        from booking_items bi join bookings b on b.id = bi.booking_id
        where (bi.unit_id in ${tx(ids)} or bi.fin_id in ${tx(finIds.length ? finIds : ["__none__"])})
          and b.dropoff_at < ${new Date(pickup.getTime() + 3 * 36e5)}
          and b.pickup_at > ${new Date(dropoff.getTime() - 3 * 36e5)}
          and (b.status in ('confirmed','active')
               or (b.status = 'pending' and b.created_at > now() - make_interval(mins => ${PENDING_HOLD_MINUTES})))`;
      if (clash.length) return { clash: clash.map((c) => c.unit_id) };
      const r = makeRef();
      const [b] = await tx<{ id: string }[]>`
        insert into bookings (ref, customer_name, customer_email, customer_phone, dropoff_at, dropoff_address,
                              pickup_at, pickup_address, notes, days, rental_total_idr, terms_version, whatsapp_consent, deposit_idr)
        values (${r}, ${d.name}, ${d.email}, ${phone}, ${dropoff}, ${d.dropoffAddress},
                ${pickup}, ${d.pickupAddress}, ${d.notes ?? null}, ${days}, ${total}, ${TERMS_VERSION}, ${!!d.whatsappConsent}, ${deposit})
        returning id`;
      for (const u of units) {
        const { board, size } = u.found!;
        const label = `${board.brand} ${board.model} ${size.length} (${size.volume} L)`;
        const fin = finFor.get(u.id);
        await tx`insert into booking_items (booking_id, unit_id, board_slug, label, price_idr, fin_id, fin_label)
                 values (${b.id}, ${u.id}, ${board.slug}, ${label}, ${priceOf(u)}, ${fin?.id ?? null}, ${fin?.name ?? null})`;
      }
      return { id: b.id, ref: r };
    });
    if ("clash" in result) {
      return NextResponse.json(
        { error: "Sorry, one of your boards or fin sets was just booked for those dates. Please pick another.", clash: result.clash },
        { status: 409 },
      );
    }
    bookingId = result.id;
    ref = result.ref;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Could not create booking. Please try again." }, { status: 500 });
  }

  try {
    const customer = await stripe().customers.create({ name: d.name, email: d.email, phone, metadata: { booking_id: bookingId } });
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      customer: customer.id,
      client_reference_id: bookingId,
      line_items: units.map((u) => ({
        quantity: 1,
        price_data: {
          currency: "idr",
          unit_amount: toStripeIdr(priceOf(u)),
          product_data: {
            name: `${u.found!.board.brand} ${u.found!.board.model} ${u.found!.size.length}`,
            description: `${days} day${days > 1 ? "s" : ""} incl. drop-off & pick-up · Fins: ${finFor.get(u.id)?.name ?? "we'll choose"}`,
          },
        },
      })),
      allowed_payment_method_types: ["card"],
      payment_intent_data: {
        setup_future_usage: "off_session",
        description: `Quiverdrop rental ${ref}`,
        metadata: { booking_id: bookingId, type: "rental" },
      },
      custom_text: {
        submit: {
          message: `Your card is saved for the ${idr(deposit)} damage deposit. It's a hold only (not a charge), placed the day before drop-off and released after we collect the boards.`,
        },
      },
      metadata: { booking_id: bookingId, ref },
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      success_url: `${siteUrl()}/book/confirmed?b=${bookingId}`,
      cancel_url: `${siteUrl()}/book?cancelled=1`,
    });
    await db`update bookings set stripe_checkout_session_id = ${session.id}, stripe_customer_id = ${customer.id} where id = ${bookingId}`;
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error(e);
    await db`update bookings set status = 'cancelled' where id = ${bookingId}`;
    return NextResponse.json({ error: "Payment could not be started. Please try again." }, { status: 500 });
  }
}
