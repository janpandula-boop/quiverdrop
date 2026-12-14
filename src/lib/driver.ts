// Driver ops over WhatsApp: job messages to the driver, run sheets, reminders, reading his replies,
// and private alerts to the owner (Jan) when something looks off.
//
// Design rules (agreed with Jan):
// - One driver for now (DRIVER_PHONE). Jobs store driver_phone so more drivers can be added later.
// - Acknowledgement is loose: ANY reply from the driver counts (text, emoji, photo, location, voice note…).
// - Text replies are read by Claude (src/lib/classify.ts): ok / on the way / done / problem / unclear.
//   A problem ("gak bisa hari ini", bike broken, late, sick…) alerts Jan immediately, quoting the message.
// - Done = a photo near the job time, or a "done"-style message.
// - All driver messages in simple Bahasa Indonesia. Owner messages in English.
import { sql, type BookingRow, type DriverJobRow } from "./db";
import { sendOps, normalizePhone, TEMPLATES, type OpsMessage } from "./whatsapp";
import { classifyMessage, type Classification, type OpenJob } from "./classify";
import {
  TIMEZONE, DRIVER_REMINDER_MIN, DRIVER_ACK_ALERT_MIN, DRIVER_NOT_LEFT_MIN, DRIVER_NOT_DONE_MIN,
  CUSTOMER_CONFIRM_ALERT_MIN, RUN_SHEET_HOUR, QUIET_HOURS,
} from "./config";

const MIN = 60_000;
const DRIVER_LANG = () => process.env.WHATSAPP_DRIVER_LANG || "id";
const OWNER_LANG = () => process.env.WHATSAPP_OWNER_LANG || "en";
export const driverPhone = () => normalizePhone(process.env.DRIVER_PHONE);
export const ownerPhone = () => normalizePhone(process.env.OWNER_PHONE);

// ---------- time helpers (WITA) ----------
const WITA_MS = 8 * 60 * MIN;
const localHour = (d = new Date()) => new Date(d.getTime() + WITA_MS).getUTCHours();
const localDate = (d = new Date()) => new Date(d.getTime() + WITA_MS).toISOString().slice(0, 10);
const dayStart = (ymd: string) => new Date(`${ymd}T00:00:00+08:00`);
const isQuiet = (d = new Date()) => {
  const h = localHour(d);
  return h >= QUIET_HOURS.start || h < QUIET_HOURS.end;
};
const fmtId = (d: Date, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { timeZone: TIMEZONE, ...opts }).format(d);
export const hhmm = (d: Date) => fmtId(d, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).replace(":", ".");
const dayLabelId = (d: Date) => fmtId(d, { weekday: "long", day: "numeric", month: "short" });
const whenId = (d: Date) => `${dayLabelId(d)}, jam ${hhmm(d)}`;
const whenEn = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TIMEZONE, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }).format(d);

const KIND_ID = { dropoff: "ANTAR", pickup: "JEMPUT" } as const;
const KIND_EN = { dropoff: "drop-off", pickup: "pick-up" } as const;
const mapsLink = (address: string) => `https://maps.google.com/?q=${encodeURIComponent(address)}`;
const plus = (digits: string) => (digits ? `+${digits}` : "-");

// ---------- loading ----------
type JobCtx = DriverJobRow & {
  ref: string;
  customer_name: string;
  customer_phone: string;
  notes: string | null;
  whatsapp_consent: boolean;
  booking_status: BookingRow["status"];
  dropoff_reminder_sent_at: Date | null;
  pickup_reminder_sent_at: Date | null;
  boards: string;
};

async function loadJobs(where: ReturnType<ReturnType<typeof sql>>) {
  return sql()<JobCtx[]>`
    select j.*, b.ref, b.customer_name, b.customer_phone, b.notes, b.whatsapp_consent, b.status as booking_status,
      b.dropoff_reminder_sent_at, b.pickup_reminder_sent_at,
      coalesce((select string_agg(bi.label || coalesce(' + ' || bi.fin_label || ' fins', ''), ', ' order by bi.label)
                from booking_items bi where bi.booking_id = b.id), '') as boards
    from driver_jobs j join bookings b on b.id = j.booking_id
    where ${where}
    order by j.scheduled_at asc`;
}

async function lastDriverMsgAt(): Promise<Date | null> {
  const [r] = await sql()<{ at: Date | null }[]>`
    select max(created_at) as at from wa_messages where direction = 'in' and role = 'driver'`;
  return r?.at ? new Date(r.at) : null;
}

const repliedSince = (last: Date | null, since: Date | null) => !!last && !!since && last.getTime() >= new Date(since).getTime();

// ---------- messages ----------
function newJobMsg(j: JobCtx): OpsMessage {
  const guest = `${j.customer_name} (${plus(normalizePhone(j.customer_phone))})`;
  const boardsLine = j.kind === "dropoff" ? `Papan: ${j.boards}` : `Papan untuk dijemput: ${j.boards}`;
  return {
    text: [
      `🏄 Tugas baru: ${KIND_ID[j.kind]} papan`,
      `Booking: ${j.ref}`,
      `Waktu: ${whenId(j.scheduled_at)}`,
      `Alamat: ${j.address}`,
      `Peta: ${mapsLink(j.address)}`,
      `Tamu: ${guest}`,
      boardsLine,
      j.notes ? `Catatan: ${j.notes}` : null,
      "",
      "Balas OK kalau siap 👍",
    ].filter((l) => l !== null).join("\n"),
    template: TEMPLATES.driverJob,
    params: [KIND_ID[j.kind], j.ref, whenId(j.scheduled_at), `${j.address} ${mapsLink(j.address)}`, guest, j.boards, j.notes || "-"],
    lang: DRIVER_LANG(),
  };
}

function reminderMsg(j: JobCtx): OpsMessage {
  const guest = `${j.customer_name} (${plus(normalizePhone(j.customer_phone))})`;
  return {
    text: [
      `⏰ 1 jam lagi: ${KIND_ID[j.kind]} ${j.ref} jam ${hhmm(j.scheduled_at)}`,
      `Alamat: ${j.address}`,
      `Peta: ${mapsLink(j.address)}`,
      `Tamu: ${guest}`,
      `Papan: ${j.boards}`,
      "",
      "Balas kalau sudah jalan 🛵",
      "Kirim foto papan dengan tamu kalau sudah selesai 📸",
    ].join("\n"),
    template: TEMPLATES.driverReminder,
    params: [KIND_ID[j.kind], j.ref, hhmm(j.scheduled_at), `${j.address} ${mapsLink(j.address)}`, guest],
    lang: DRIVER_LANG(),
  };
}

function runSheetMsg(dateYmd: string, jobs: JobCtx[]): OpsMessage {
  const line = (j: JobCtx, i: number) =>
    `${i + 1}) ${hhmm(j.scheduled_at)} ${KIND_ID[j.kind]} ${j.ref}, ${j.customer_name}, ${j.address}. Papan: ${j.boards}`;
  const day = dayLabelId(dayStart(dateYmd));
  return {
    text: [`📋 Jadwal besok, ${day} (${jobs.length} tugas):`, "", ...jobs.map(line), "", "Balas OK kalau sudah baca 👍"].join("\n"),
    template: TEMPLATES.driverRunSheet,
    params: [`${day} (${jobs.length} tugas)`, jobs.map(line).join(" | ")],
    lang: DRIVER_LANG(),
  };
}

function cancelledMsg(j: JobCtx): OpsMessage {
  return {
    text: `❌ Tugas DIBATALKAN: ${KIND_ID[j.kind]} ${j.ref}, ${whenId(j.scheduled_at)}. Tidak perlu datang. Terima kasih!`,
    template: TEMPLATES.driverCancelled,
    params: [KIND_ID[j.kind], j.ref, whenId(j.scheduled_at)],
    lang: DRIVER_LANG(),
  };
}

/** Private message to the owner. */
export async function notifyOwner(ref: string, text: string, link: { jobId?: string | null; bookingId?: string | null; kind: string }) {
  const to = ownerPhone();
  if (!to) {
    console.log(`[owner-alert:no OWNER_PHONE] ${ref}: ${text}`);
    return;
  }
  await sendOps(to, "owner", { text, template: TEMPLATES.ownerAlert, params: [ref, text], lang: OWNER_LANG() }, link);
}

async function toDriver(j: JobCtx | null, msg: OpsMessage, kind: string) {
  const to = j?.driver_phone || driverPhone();
  if (!to) {
    console.log(`[driver:no DRIVER_PHONE] ${kind}: ${msg.text}`);
    return { wamid: null };
  }
  return sendOps(to, "driver", msg, { jobId: j?.id, bookingId: j?.booking_id, kind });
}

// ---------- jobs lifecycle ----------

/** Make sure every confirmed/active booking has its drop-off and pick-up jobs; cancel jobs of cancelled bookings. */
export async function syncDriverJobs(bookingId?: string) {
  const db = sql();
  const only = bookingId ? db`and b.id = ${bookingId}` : db``;
  const phone = driverPhone() || null;
  const name = process.env.DRIVER_NAME || null;
  await db`
    insert into driver_jobs (booking_id, kind, scheduled_at, address, driver_phone, driver_name, status, done_at)
    select b.id, 'dropoff', b.dropoff_at, b.dropoff_address, ${phone}, ${name},
           case when b.status = 'active' then 'done' else 'scheduled' end,
           case when b.status = 'active' then now() end
    from bookings b where b.status in ('confirmed','active') and b.pickup_at > now() ${only}
    on conflict (booking_id, kind) do nothing`;
  await db`
    insert into driver_jobs (booking_id, kind, scheduled_at, address, driver_phone, driver_name)
    select b.id, 'pickup', b.pickup_at, b.pickup_address, ${phone}, ${name}
    from bookings b where b.status in ('confirmed','active') and b.pickup_at > now() ${only}
    on conflict (booking_id, kind) do nothing`;
  // Keep times/addresses in sync for jobs not yet started.
  await db`
    update driver_jobs j set
      scheduled_at = case when j.kind = 'dropoff' then b.dropoff_at else b.pickup_at end,
      address = case when j.kind = 'dropoff' then b.dropoff_address else b.pickup_address end,
      updated_at = now()
    from bookings b
    where b.id = j.booking_id and j.status in ('scheduled','acked') ${only}
      and (j.scheduled_at <> case when j.kind = 'dropoff' then b.dropoff_at else b.pickup_at end
        or j.address <> case when j.kind = 'dropoff' then b.dropoff_address else b.pickup_address end)`;
}

/** Cancel the jobs of a cancelled booking and tell the driver if he already knew about them. */
export async function cancelDriverJobs(bookingId?: string) {
  const db = sql();
  const only = bookingId ? db`and b.id = ${bookingId}` : db``;
  const jobs = await loadJobs(db`b.status = 'cancelled' and j.status not in ('cancelled','done') ${only}`);
  for (const j of jobs) {
    await db`update driver_jobs set status = 'cancelled', updated_at = now() where id = ${j.id}`;
    if (j.assigned_msg_at && !j.cancel_msg_at && j.scheduled_at.getTime() > Date.now()) {
      try {
        await toDriver(j, cancelledMsg(j), "driver_cancelled");
        await db`update driver_jobs set cancel_msg_at = now() where id = ${j.id}`;
      } catch (e) {
        console.error("driver cancel message failed", e);
      }
    }
  }
  return jobs.length;
}

/** Mark a job done (from the driver's reply or the admin page) and move the booking along. */
export async function markJobDone(bookingId: string, kind: "dropoff" | "pickup") {
  const db = sql();
  await db`update driver_jobs set status = 'done', done_at = coalesce(done_at, now()), updated_at = now()
           where booking_id = ${bookingId} and kind = ${kind} and status <> 'cancelled'`;
  if (kind === "dropoff") await db`update bookings set status = 'active', updated_at = now() where id = ${bookingId} and status = 'confirmed'`;
  else await db`update bookings set status = 'completed', updated_at = now() where id = ${bookingId} and status in ('confirmed','active')`;
}

/** Send the "new job" message for every job the driver hasn't been told about yet (not at night). */
export async function sendNewJobMessages(log: string[] = []) {
  if (isQuiet()) return log;
  const db = sql();
  const jobs = await loadJobs(db`j.assigned_msg_at is null and j.status in ('scheduled','acked') and j.scheduled_at > now()`);
  for (const j of jobs) {
    try {
      await toDriver(j, newJobMsg(j), "driver_job");
      await db`update driver_jobs set assigned_msg_at = now(), updated_at = now() where id = ${j.id}`;
      log.push(`driver-job:${j.ref}:${j.kind}`);
    } catch (e) {
      log.push(`driver-job-failed:${j.ref}:${(e as Error).message}`);
    }
  }
  return log;
}

async function getState(key: string) {
  const [r] = await sql()<{ value: string | null; updated_at: Date }[]>`select value, updated_at from ops_state where key = ${key}`;
  return r ?? null;
}
async function setState(key: string, value: string) {
  await sql()`insert into ops_state (key, value) values (${key}, ${value})
              on conflict (key) do update set value = excluded.value, updated_at = now()`;
}

/** Runs from the 15-minute scheduled job. */
export async function runDriverOps(log: string[] = []) {
  const db = sql();
  const now = new Date();

  await syncDriverJobs();
  const cancelled = await cancelDriverJobs();
  if (cancelled) log.push(`driver-cancelled:${cancelled}`);
  await sendNewJobMessages(log);

  // Evening run sheet for tomorrow.
  const tomorrow = localDate(new Date(now.getTime() + 24 * 60 * MIN));
  if (localHour(now) >= RUN_SHEET_HOUR && !(await getState(`runsheet:${tomorrow}`))) {
    const from = dayStart(tomorrow);
    const to = new Date(from.getTime() + 24 * 60 * MIN);
    const jobs = await loadJobs(db`j.status not in ('cancelled','done') and j.scheduled_at >= ${from} and j.scheduled_at < ${to}`);
    if (jobs.length) {
      try {
        await toDriver(null, runSheetMsg(tomorrow, jobs), `driver_runsheet:${tomorrow}`);
        await setState(`runsheet:${tomorrow}`, "sent");
        log.push(`runsheet:${tomorrow}:${jobs.length}`);
      } catch (e) {
        log.push(`runsheet-failed:${(e as Error).message}`);
      }
    } else {
      await setState(`runsheet:${tomorrow}`, "none");
    }
  }

  const lastDriver = await lastDriverMsgAt();

  // Run sheet not acknowledged.
  const rs = await getState(`runsheet:${tomorrow}`);
  if (rs?.value === "sent" && now.getTime() - new Date(rs.updated_at).getTime() >= DRIVER_ACK_ALERT_MIN * MIN
      && !repliedSince(lastDriver, rs.updated_at) && !(await getState(`runsheet-alert:${tomorrow}`))) {
    await notifyOwner("run sheet", `⚠ The driver hasn't replied to tomorrow's run sheet (sent ${hhmm(new Date(rs.updated_at))}). Driver: ${plus(driverPhone())}`, { kind: "owner_alert" });
    await setState(`runsheet-alert:${tomorrow}`, "sent");
    log.push("alert:runsheet-no-ack");
  }

  // 60 minutes before each job: driver reminder + owner summary (drop-offs).
  const due = await loadJobs(db`j.status not in ('cancelled','done') and j.reminder_sent_at is null
    and j.scheduled_at <= now() + make_interval(mins => ${DRIVER_REMINDER_MIN}) and j.scheduled_at > now() - interval '30 minutes'`);
  for (const j of due) {
    try {
      await toDriver(j, reminderMsg(j), "driver_reminder");
      await db`update driver_jobs set reminder_sent_at = now(), updated_at = now() where id = ${j.id}`;
      log.push(`driver-reminder:${j.ref}:${j.kind}`);
    } catch (e) {
      log.push(`driver-reminder-failed:${j.ref}:${(e as Error).message}`);
    }
    if (j.kind === "dropoff" && !j.owner_preview_at) {
      const ackd = j.acked_at || repliedSince(lastDriver, j.assigned_msg_at);
      const driverLine = j.status === "problem"
        ? `🚨 Driver reported a problem: "${j.last_driver_msg ?? ""}"`
        : ackd ? `✅ Driver acknowledged${j.last_driver_msg ? ` ("${j.last_driver_msg.slice(0, 80)}")` : ""}` : "⚠ Driver has NOT acknowledged this job yet";
      const custLine = j.customer_replied_at ? `✅ Customer replied: "${(j.customer_reply ?? "").slice(0, 80)}"`
        : j.dropoff_reminder_sent_at ? "⏳ Customer hasn't replied to their reminder yet" : "Customer reminder not sent (no WhatsApp consent)";
      const text = [
        `🏄 Drop-off in ~1 hour: ${j.ref} at ${hhmm(j.scheduled_at)}`,
        `Customer: ${j.customer_name} ${plus(normalizePhone(j.customer_phone))}`,
        `Address: ${j.address}`,
        `Boards: ${j.boards}`,
        driverLine,
        custLine,
      ].join("\n");
      try {
        await notifyOwner(j.ref, text, { jobId: j.id, bookingId: j.booking_id, kind: "owner_preview" });
        await db`update driver_jobs set owner_preview_at = now() where id = ${j.id}`;
        log.push(`owner-preview:${j.ref}`);
      } catch (e) {
        log.push(`owner-preview-failed:${j.ref}:${(e as Error).message}`);
      }
    }
  }

  // Alerts.
  const open = await loadJobs(db`j.status not in ('cancelled','done') and j.scheduled_at > now() - interval '12 hours'`);
  for (const j of open) {
    const t = j.scheduled_at.getTime();
    const ctx = { jobId: j.id, bookingId: j.booking_id, kind: "owner_alert" };
    const what = `${KIND_EN[j.kind]} ${j.ref} (${whenEn(j.scheduled_at)}, ${j.customer_name})`;
    try {
      // a) Driver silent after the new-job message.
      if (j.status === "scheduled" && j.assigned_msg_at && !j.alert_no_ack_at && !isQuiet(now) && t > now.getTime()
          && now.getTime() - new Date(j.assigned_msg_at).getTime() >= DRIVER_ACK_ALERT_MIN * MIN
          && !repliedSince(lastDriver, j.assigned_msg_at)) {
        await notifyOwner(j.ref, `⚠ Driver hasn't acknowledged the ${what}. Sent ${hhmm(new Date(j.assigned_msg_at))}. Driver: ${plus(j.driver_phone || driverPhone())}`, ctx);
        await db`update driver_jobs set alert_no_ack_at = now() where id = ${j.id}`;
        log.push(`alert:no-ack:${j.ref}`);
      }
      // b) Driver silent since the 60-min reminder, 20 min before the slot.
      if (j.reminder_sent_at && !j.alert_not_left_at && !["problem", "on_the_way"].includes(j.status)
          && t - now.getTime() <= DRIVER_NOT_LEFT_MIN * MIN && t - now.getTime() > -10 * MIN && !repliedSince(lastDriver, j.reminder_sent_at)) {
        await notifyOwner(j.ref, `⚠ Driver hasn't replied since the 1-hour reminder for the ${what}. He may not have left yet. Driver: ${plus(j.driver_phone || driverPhone())} · Customer: ${plus(normalizePhone(j.customer_phone))}`, ctx);
        await db`update driver_jobs set alert_not_left_at = now() where id = ${j.id}`;
        log.push(`alert:not-left:${j.ref}`);
      }
      // c) Not done 30 min after the slot.
      if (!j.alert_not_done_at && now.getTime() - t >= DRIVER_NOT_DONE_MIN * MIN) {
        await notifyOwner(j.ref, `⚠ No "done" or photo from the driver for the ${what}, ${DRIVER_NOT_DONE_MIN} min after the slot. Call the customer: ${plus(normalizePhone(j.customer_phone))} · Driver: ${plus(j.driver_phone || driverPhone())}`, ctx);
        await db`update driver_jobs set alert_not_done_at = now() where id = ${j.id}`;
        log.push(`alert:not-done:${j.ref}`);
      }
      // d) Customer hasn't replied to their reminder 30 min before.
      const custReminder = j.kind === "dropoff" ? j.dropoff_reminder_sent_at : j.pickup_reminder_sent_at;
      if (j.whatsapp_consent && custReminder && !j.customer_replied_at && !j.alert_customer_at
          && t - now.getTime() <= CUSTOMER_CONFIRM_ALERT_MIN * MIN && t - now.getTime() > -30 * MIN) {
        await notifyOwner(j.ref, `⏳ Customer ${j.customer_name} hasn't replied to the reminder for the ${what}. Maybe call them before the driver goes: ${plus(normalizePhone(j.customer_phone))}`, ctx);
        await db`update driver_jobs set alert_customer_at = now() where id = ${j.id}`;
        log.push(`alert:customer:${j.ref}`);
      }
    } catch (e) {
      log.push(`alert-failed:${j.ref}:${(e as Error).message}`);
    }
  }
  return log;
}

// ---------- inbound (webhook) ----------

export type InboundMessage = {
  from: string;
  id: string;
  timestamp?: string;
  type: string;
  text?: { body: string };
  button?: { text: string; payload?: string };
  interactive?: { button_reply?: { title: string }; list_reply?: { title: string } };
  image?: { id: string; caption?: string };
  video?: { id: string; caption?: string };
  document?: { id: string; caption?: string; filename?: string };
  location?: { latitude: number; longitude: number; name?: string; address?: string };
  reaction?: { message_id: string; emoji?: string };
  context?: { id: string };
};

function messageText(m: InboundMessage) {
  return m.text?.body ?? m.button?.text ?? m.interactive?.button_reply?.title ?? m.interactive?.list_reply?.title
    ?? m.image?.caption ?? m.video?.caption ?? m.document?.caption ?? (m.type === "reaction" ? m.reaction?.emoji : undefined) ?? "";
}

const describe = (m: InboundMessage, text: string) =>
  text || ({ image: "[photo]", video: "[video]", audio: "[voice note]", sticker: "[sticker]", location: "[location]", document: "[document]" } as Record<string, string>)[m.type] || `[${m.type}]`;

/** Handle one inbound WhatsApp message. Idempotent on the message id (Meta retries webhooks). */
export async function handleInbound(m: InboundMessage) {
  const db = sql();
  const phone = normalizePhone(m.from);
  const text = messageText(m).trim();
  const body = describe(m, text);

  let role: "driver" | "owner" | "customer" | "unknown" = "unknown";
  let booking: BookingRow | undefined;
  if (phone && phone === driverPhone()) role = "driver";
  else if (phone && phone === ownerPhone()) role = "owner";
  else {
    const recent = await db<BookingRow[]>`
      select * from bookings where status in ('confirmed','active','completed') and pickup_at > now() - interval '3 days'
      order by dropoff_at asc`;
    booking = recent.find((b) => normalizePhone(b.customer_phone) === phone);
    if (booking) role = "customer";
  }

  const [row] = await db<{ id: string }[]>`
    insert into wa_messages (direction, phone, role, wamid, kind, body, booking_id)
    values ('in', ${phone}, ${role}, ${m.id}, ${m.type}, ${body}, ${booking?.id ?? null})
    on conflict (wamid) where direction = 'in' do nothing
    returning id`;
  if (!row) return { duplicate: true };

  if (role === "driver") return handleDriver(m, text, body, row.id);
  if (role === "customer" && booking) return handleCustomer(booking, text, body, row.id);
  if (role === "unknown") {
    await notifyOwner("new message", `💬 WhatsApp from ${plus(phone)} (not a current customer): "${body.slice(0, 500)}"`, { kind: "owner_forward" });
  }
  return { role };
}

async function handleDriver(m: InboundMessage, text: string, body: string, msgId: string) {
  const db = sql();
  const now = new Date();
  const open = await loadJobs(db`j.status not in ('cancelled','done') and j.scheduled_at > now() - interval '12 hours' and j.scheduled_at < now() + interval '3 days'`);

  // Which job is this about? 1) a swipe-reply/reaction to one of our messages, 2) a booking ref in the text, 3) best guess by time.
  let targets: JobCtx[] = [];
  const quoted = m.context?.id ?? m.reaction?.message_id;
  if (quoted) {
    const [orig] = await db<{ job_id: string | null; kind: string }[]>`select job_id, kind from wa_messages where wamid = ${quoted} and direction = 'out'`;
    if (orig?.job_id) targets = open.filter((j) => j.id === orig.job_id);
    else if (orig?.kind.startsWith("driver_runsheet:")) {
      const from = dayStart(orig.kind.split(":")[1]);
      targets = open.filter((j) => j.scheduled_at >= from && j.scheduled_at.getTime() < from.getTime() + 24 * 60 * MIN);
    }
  }

  let c: Classification;
  const openForLlm: OpenJob[] = open.map((j) => ({ ref: j.ref, kind: j.kind, time: whenEn(j.scheduled_at), customer: j.customer_name }));
  if (text && m.type !== "reaction") {
    c = await classifyMessage(text, "driver", { openJobs: openForLlm, now: whenEn(now) });
  } else if (m.type === "image" || m.type === "video") {
    c = { intent: "done", ref: null, summary: "Driver sent a photo.", source: "keywords" };
  } else if (m.type === "location") {
    c = { intent: "on_the_way", ref: null, summary: "Driver shared his location.", source: "keywords" };
  } else {
    c = { intent: "ok", ref: null, summary: `Driver replied (${body}).`, source: "keywords" };
  }

  if (!targets.length && c.ref) targets = open.filter((j) => j.ref === c.ref!.toUpperCase());
  const nearest = [...open].sort((a, b) => Math.abs(a.scheduled_at.getTime() - now.getTime()) - Math.abs(b.scheduled_at.getTime() - now.getTime()));
  // A photo only means "done" if a job is due around now; otherwise it just counts as a reply.
  if (c.intent === "done" && !targets.length) {
    const dueNow = open.filter((j) => j.scheduled_at.getTime() <= now.getTime() + 45 * MIN);
    if (dueNow.length) targets = [dueNow[0]];
    else if (m.type === "image" || m.type === "video") c = { ...c, intent: "ok", summary: "Driver sent a photo." };
  }
  if (!targets.length) {
    if (c.intent === "ok" || c.intent === "unclear") {
      // Acknowledges everything he's been told about and hasn't answered yet.
      targets = open.filter((j) => j.status === "scheduled" && (j.assigned_msg_at || j.reminder_sent_at));
    } else if (c.intent === "on_the_way") {
      targets = nearest.filter((j) => j.scheduled_at.getTime() < now.getTime() + 3 * 60 * MIN).slice(0, 1);
    }
    if (!targets.length && nearest[0]) targets = [nearest[0]];
  }

  for (const j of targets) {
    const short = body.slice(0, 300);
    if (c.intent === "problem") {
      await db`update driver_jobs set status = 'problem', problem_at = now(), last_driver_msg = ${short}, last_driver_msg_at = now(), updated_at = now() where id = ${j.id}`;
    } else if (c.intent === "done") {
      await db`update driver_jobs set last_driver_msg = ${short}, last_driver_msg_at = now(), acked_at = coalesce(acked_at, now()) where id = ${j.id}`;
      await markJobDone(j.booking_id, j.kind);
    } else if (c.intent === "on_the_way") {
      await db`update driver_jobs set status = 'on_the_way', on_way_at = now(), acked_at = coalesce(acked_at, now()), last_driver_msg = ${short}, last_driver_msg_at = now(), updated_at = now()
               where id = ${j.id} and status in ('scheduled','acked','problem')`;
    } else {
      await db`update driver_jobs set status = case when status = 'scheduled' then 'acked' else status end, acked_at = coalesce(acked_at, now()),
               last_driver_msg = ${short}, last_driver_msg_at = now(), updated_at = now() where id = ${j.id}`;
    }
  }
  await db`update wa_messages set intent = ${c.intent}, job_id = ${targets[0]?.id ?? null}, booking_id = ${targets[0]?.booking_id ?? null} where id = ${msgId}`;

  const about = targets.length ? targets.map((j) => `${KIND_EN[j.kind]} ${j.ref} ${whenEn(j.scheduled_at)}`).join(", ") : "no open job";
  const ref = targets[0]?.ref ?? "driver";
  const link = { jobId: targets[0]?.id, bookingId: targets[0]?.booking_id, kind: "owner_alert" };
  if (c.intent === "problem") {
    const cust = targets[0] ? ` · Customer: ${targets[0].customer_name} ${plus(normalizePhone(targets[0].customer_phone))}` : "";
    await notifyOwner(ref, `🚨 Driver problem (${about}): ${c.summary}\nHe wrote: "${body.slice(0, 400)}"\nDriver: ${plus(driverPhone())}${cust}`, link);
  } else if (c.intent === "unclear") {
    await notifyOwner(ref, `ℹ Driver wrote something unclear (${about}): "${body.slice(0, 400)}". ${c.summary}`, { ...link, kind: "owner_info" });
  } else if (c.intent === "done") {
    await notifyOwner(ref, `✅ ${about}: done (${m.type === "image" ? "driver sent a photo" : `"${body.slice(0, 120)}"`}).`, { ...link, kind: "owner_info" });
  }
  return { role: "driver", intent: c.intent, source: c.source, jobs: targets.map((j) => j.ref) };
}

async function handleCustomer(b: BookingRow, text: string, body: string, msgId: string) {
  const db = sql();
  const jobs = await loadJobs(db`j.booking_id = ${b.id} and j.status not in ('cancelled','done')`);
  const job = jobs[0];
  const c = text
    ? await classifyMessage(text, "customer", { now: whenEn(new Date()) })
    : { intent: "ok" as const, ref: null, summary: `Customer replied (${body}).`, source: "keywords" as const };
  await db`update wa_messages set intent = ${c.intent}, job_id = ${job?.id ?? null} where id = ${msgId}`;

  // Only counts as the customer "confirming" if the job's reminder already went out or it's within a few hours.
  if (job && (job.scheduled_at.getTime() - Date.now() < 6 * 60 * MIN)) {
    await db`update driver_jobs set customer_replied_at = now(), customer_reply = ${body.slice(0, 300)} where id = ${job.id}`;
    if (c.intent === "ok") {
      // FYI to the driver, only if his 24h window is open (no template for this).
      await toDriver(job, { text: `✅ Tamu ${job.ref} (${job.customer_name}) sudah konfirmasi untuk ${KIND_ID[job.kind]} jam ${hhmm(job.scheduled_at)}.`, template: "", params: [] }, "driver_customer_ok").catch(() => {});
    }
  }
  // The Cloud API number has no inbox, so every customer message is forwarded to the owner.
  const icon = c.intent === "problem" ? "🚨" : c.intent === "ok" ? "💬" : "❓";
  const jobLine = job ? ` (next: ${KIND_EN[job.kind]} ${whenEn(job.scheduled_at)})` : "";
  await notifyOwner(b.ref, `${icon} ${b.customer_name}${jobLine} wrote: "${body.slice(0, 500)}"${c.intent === "problem" ? `\n${c.summary}` : ""}\nReply: wa.me/${normalizePhone(b.customer_phone)}`,
    { jobId: job?.id, bookingId: b.id, kind: c.intent === "problem" ? "owner_alert" : "owner_forward" });
  return { role: "customer", intent: c.intent };
}

/** For the admin booking page. */
export async function getJobsAndLog(bookingId: string) {
  const db = sql();
  const jobs = await db<DriverJobRow[]>`select * from driver_jobs where booking_id = ${bookingId} order by scheduled_at`;
  const log = await db<{ direction: string; role: string; kind: string; body: string | null; intent: string | null; created_at: Date }[]>`
    select direction, role, kind, body, intent, created_at from wa_messages where booking_id = ${bookingId} order by created_at desc limit 50`;
  return { jobs, log };
}

