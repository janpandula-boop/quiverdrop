// WhatsApp reminders via the Meta WhatsApp Cloud API.
// Business-initiated messages must use templates approved in WhatsApp Manager.
// Template names (and their {{1}}..{{n}} parameters) are documented in README.md.

type Param = string;

export async function sendWhatsAppTemplate(to: string, template: string, params: Param[]) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const lang = process.env.WHATSAPP_TEMPLATE_LANG || "en";
  const phone = to.replace(/[^\d]/g, "");

  if (!token || !phoneId) {
    console.log(`[whatsapp:dry-run] to=${phone} template=${template} params=${JSON.stringify(params)}`);
    return { ok: true, dryRun: true as const };
  }

  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone,
      type: "template",
      template: {
        name: template,
        language: { code: lang },
        components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }],
      },
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`WhatsApp send failed (${res.status}): ${body}`);
  }
  return { ok: true, dryRun: false as const };
}

export const TEMPLATES = {
  confirmed: process.env.WHATSAPP_TPL_CONFIRMED || "quiverdrop_booking_confirmed",
  dropoff: process.env.WHATSAPP_TPL_DROPOFF || "quiverdrop_dropoff_reminder",
  pickup: process.env.WHATSAPP_TPL_PICKUP || "quiverdrop_pickup_reminder",
};
