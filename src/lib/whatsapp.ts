// WhatsApp messages via the Meta WhatsApp Cloud API.
// Business-initiated messages must use templates approved in WhatsApp Manager, unless the
// recipient messaged us in the last 24 hours (then free-form text is allowed).
// Template names (and their {{1}}..{{n}} parameters) are documented in README.md.
import { sql } from "./db";

type Param = string;
const GRAPH = "https://graph.facebook.com/v21.0";

/** Digits only, Indonesian local numbers (08…) turned into 628…. Meta sends `from` in this form. */
export function normalizePhone(p: string | null | undefined) {
  let d = (p || "").replace(/[^\d]/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  return d;
}

// Template parameters may not contain newlines, tabs or 4+ spaces, or be empty.
const cleanParam = (s: string) => (s || "-").replace(/[\n\t]+/g, " · ").replace(/ {4,}/g, "   ").slice(0, 900) || "-";

function creds() {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  return token && phoneId ? { token, phoneId } : null;
}

async function post(body: Record<string, unknown>): Promise<string | null> {
  const c = creds();
  if (!c) {
    console.log(`[whatsapp:dry-run] ${JSON.stringify(body)}`);
    return null;
  }
  const res = await fetch(`${GRAPH}/${c.phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", ...body }),
  });
  if (!res.ok) throw new Error(`WhatsApp send failed (${res.status}): ${await res.text()}`);
  const json = (await res.json()) as { messages?: { id: string }[] };
  return json.messages?.[0]?.id ?? null;
}

export async function sendWhatsAppTemplate(to: string, template: string, params: Param[], lang?: string) {
  const wamid = await post({
    to: normalizePhone(to),
    type: "template",
    template: {
      name: template,
      language: { code: lang || process.env.WHATSAPP_TEMPLATE_LANG || "en" },
      components: params.length ? [{ type: "body", parameters: params.map((p) => ({ type: "text", text: cleanParam(p) })) }] : [],
    },
  });
  return { ok: true, dryRun: !creds(), wamid };
}

export async function sendWhatsAppText(to: string, text: string) {
  const wamid = await post({ to: normalizePhone(to), type: "text", text: { body: text.slice(0, 4000), preview_url: false } });
  return { ok: true, dryRun: !creds(), wamid };
}

export type OpsMessage = {
  /** Free-form version, used when the 24-hour window is open. */
  text: string;
  /** Template fallback for when the window is closed. Empty string: send only if the window is open. */
  template: string;
  params: string[];
  lang?: string;
};

export type Role = "driver" | "owner" | "customer";

/**
 * Send an ops message: free-form text if the recipient wrote to us in the last 24h, else the template.
 * Every message is logged in wa_messages so replies can be matched to the job it was about.
 */
export async function sendOps(
  to: string,
  role: Role,
  msg: OpsMessage,
  link: { jobId?: string | null; bookingId?: string | null; kind: string },
) {
  const phone = normalizePhone(to);
  const db = sql();
  const [last] = await db<{ at: Date }[]>`
    select max(created_at) as at from wa_messages where direction = 'in' and phone = ${phone}`;
  const windowOpen = !!last?.at && Date.now() - new Date(last.at).getTime() < 23.5 * 36e5;
  if (!windowOpen && !msg.template) return { ok: false, dryRun: !creds(), wamid: null, skipped: true as const };
  const res = windowOpen ? await sendWhatsAppText(phone, msg.text) : await sendWhatsAppTemplate(phone, msg.template, msg.params, msg.lang);
  await db`
    insert into wa_messages (direction, phone, role, wamid, kind, body, job_id, booking_id)
    values ('out', ${phone}, ${role}, ${res.wamid}, ${link.kind}, ${msg.text}, ${link.jobId ?? null}, ${link.bookingId ?? null})`;
  return res;
}

/** Verify Meta's X-Hub-Signature-256 header (HMAC-SHA256 of the raw body with the app secret). */
export async function verifySignature(raw: string, header: string | null) {
  const secret = process.env.WHATSAPP_APP_SECRET;
  if (!secret) return false;
  if (!header?.startsWith("sha256=")) return false;
  const { createHmac, timingSafeEqual } = await import("node:crypto");
  const expected = createHmac("sha256", secret).update(raw).digest("hex");
  const got = header.slice(7);
  return got.length === expected.length && timingSafeEqual(Buffer.from(got), Buffer.from(expected));
}

export const TEMPLATES = {
  confirmed: process.env.WHATSAPP_TPL_CONFIRMED || "quiverdrop_booking_confirmed",
  dropoff: process.env.WHATSAPP_TPL_DROPOFF || "quiverdrop_dropoff_reminder",
  pickup: process.env.WHATSAPP_TPL_PICKUP || "quiverdrop_pickup_reminder",
  driverJob: "quiverdrop_driver_job",
  driverRunSheet: "quiverdrop_driver_runsheet",
  driverReminder: "quiverdrop_driver_reminder",
  driverCancelled: "quiverdrop_driver_cancelled",
  ownerAlert: "quiverdrop_owner_alert",
};
