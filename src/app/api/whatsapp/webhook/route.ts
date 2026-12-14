import { NextResponse } from "next/server";
import { ensureSchema } from "@/lib/db";
import { verifySignature } from "@/lib/whatsapp";
import { handleInbound, type InboundMessage } from "@/lib/driver";

// WhatsApp Cloud API webhook (Meta App → WhatsApp → Configuration → Webhook).
// Callback URL: https://<site>/api/whatsapp/webhook · Verify token: $WHATSAPP_VERIFY_TOKEN (default "quiverdrop") · Subscribe to: messages
// The verify token only guards Meta's one-time handshake; every POST is checked against WHATSAPP_APP_SECRET.

// Meta's one-time verification handshake.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = process.env.WHATSAPP_VERIFY_TOKEN || "quiverdrop";
  if (token && url.searchParams.get("hub.mode") === "subscribe" && url.searchParams.get("hub.verify_token") === token) {
    return new Response(url.searchParams.get("hub.challenge") ?? "", { status: 200 });
  }
  return new Response("forbidden", { status: 403 });
}

type WebhookBody = {
  entry?: { changes?: { value?: { messages?: InboundMessage[] } }[] }[];
};

export async function POST(req: Request) {
  const raw = await req.text();
  if (!(await verifySignature(raw, req.headers.get("x-hub-signature-256")))) {
    return NextResponse.json({ error: "bad signature" }, { status: 401 });
  }
  let body: WebhookBody;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad json" }, { status: 400 });
  }
  await ensureSchema();
  const results: unknown[] = [];
  for (const entry of body.entry ?? []) {
    for (const change of entry.changes ?? []) {
      for (const m of change.value?.messages ?? []) {
        try {
          results.push(await handleInbound(m));
        } catch (e) {
          // Log and carry on: a 500 would make Meta retry the whole batch for hours.
          console.error("whatsapp inbound failed", m.id, e);
        }
      }
    }
  }
  return NextResponse.json({ ok: true, results });
}
