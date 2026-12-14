// Reads WhatsApp replies from the driver (or a customer) and decides what they mean.
// Uses Claude when ANTHROPIC_API_KEY is set; otherwise (or on any error) a keyword fallback.
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

export type Intent = "ok" | "on_the_way" | "done" | "problem" | "unclear";

export type OpenJob = { ref: string; kind: "dropoff" | "pickup"; time: string; customer: string };

export type Classification = {
  intent: Intent;
  /** Booking ref the message is about, if it can tell (else null). */
  ref: string | null;
  /** One-line English summary for Jan. */
  summary: string;
  source: "llm" | "keywords";
};

const Schema = z.object({
  intent: z.enum(["ok", "on_the_way", "done", "problem", "unclear"]),
  ref: z.string().nullable(),
  summary: z.string(),
});

const DRIVER_PROMPT = `You read WhatsApp messages from the delivery driver of Quiverdrop, a surfboard rental in Kuta, Lombok.
The driver drops boards off at customers' villas and picks them up again. He usually writes short, informal Bahasa Indonesia
(often with slang or typos: "gk bisa", "otw", "sdh", "bos"), sometimes English or emojis.

Classify his latest message into exactly one intent:
- ok: acknowledges / confirms / agrees ("ok", "siap", "oke bos", "👍", "baik").
- on_the_way: he is leaving or driving there now ("otw", "jalan", "berangkat", "on the way", "5 menit lagi").
- done: the drop-off or pick-up is finished ("sudah", "selesai", "beres", "sudah diantar", "done").
- problem: anything that could put a job at risk: he can't come or can't make it today, is sick, has a family matter, bike or
  car broken, flat tyre, accident, running late, rain or flood blocking him, can't find the address, customer not there,
  boards damaged or missing, wants to cancel or move a job, asks for money first, or any complaint.
  If a message could be read as either ok or a problem, choose problem. Missing a problem is much worse than a false alarm.
- unclear: you can't tell what he means and it doesn't look like a problem (a question about something unrelated, random text).

Also return "ref": the booking reference (like QD-7K3FA) the message is about if the message or context makes it clear, else null.
And "summary": one short English sentence for the owner, translating what he said (e.g. "Driver says his bike broke down and he can't do the 9:00 drop-off.").`;

const CUSTOMER_PROMPT = `You read WhatsApp replies from customers of Quiverdrop, a surfboard rental in Kuta, Lombok, after we sent them a reminder
that the driver is coming to drop off or pick up their surfboards.

Classify their latest message into exactly one intent:
- ok: they confirm they or someone will be there, or tell us where to leave/find the boards.
- problem: they won't be there, want a different time or place, want to cancel, have a complaint or question that needs the owner,
  or anything that means the driver might go there for nothing. If unsure between ok and problem, choose problem.
- unclear: you can't tell.
(Never use on_the_way or done for customers.)

Also return "ref": null. And "summary": one short English sentence for the owner describing what the customer said.`;

let client: Anthropic | undefined;

export async function classifyMessage(
  text: string,
  who: "driver" | "customer",
  context: { openJobs?: OpenJob[]; now?: string } = {},
): Promise<Classification> {
  const fallback = keywordClassify(text, who);
  if (!process.env.ANTHROPIC_API_KEY || !text.trim()) return fallback;
  try {
    // Short timeout: this runs inside the WhatsApp webhook, which must answer quickly.
    client ??= new Anthropic({ timeout: 8000, maxRetries: 0 });
    const jobs = (context.openJobs || []).map((j) => `${j.ref}: ${j.kind === "dropoff" ? "drop-off" : "pick-up"} at ${j.time} for ${j.customer}`).join("\n");
    const res = await client.beta.messages.parse({
      model: "claude-opus-5-5",
      max_tokens: 1024,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: who === "driver" ? DRIVER_PROMPT : CUSTOMER_PROMPT,
      output_config: { effort: "low", format: betaZodOutputFormat(Schema) },
      messages: [
        {
          role: "user",
          content: `Current time (Lombok): ${context.now || "-"}\nOpen jobs:\n${jobs || "(none listed)"}\n\nLatest message from the ${who}:\n<message>\n${text.slice(0, 2000)}\n</message>`,
        },
      ],
    });
    if (res.stop_reason === "refusal" || !res.parsed_output) return fallback;
    const out = res.parsed_output;
    let intent = out.intent as Intent;
    // Keyword safety net: if obvious problem words appear, never downgrade to ok.
    if (fallback.intent === "problem" && intent !== "problem") intent = "problem";
    if (who === "customer" && (intent === "on_the_way" || intent === "done")) intent = "ok";
    return { intent, ref: out.ref, summary: out.summary, source: "llm" };
  } catch (e) {
    console.error("classifyMessage: falling back to keywords", e);
    return fallback;
  }
}

const PROBLEM = [
  "tidak bisa", "tdk bisa", "tak bisa", "gak bisa", "ga bisa", "gk bisa", "nggak bisa", "ngga bisa", "enggak bisa", "ndak bisa", "g bisa",
  "belum bisa", "gak jadi", "ga jadi", "batal", "sakit", "rusak", "mogok", "bocor", "kecelakaan", "jatuh", "telat", "terlambat",
  "macet", "banjir", "izin", "ijin", "libur", "masalah", "ada masalah", "tidak ada orang", "gak ada orang", "ga ada orang",
  "tidak ketemu", "gak ketemu", "nyasar", "hilang", "patah", "minta uang", "besok saja",
  "can't", "cant", "cannot", "can not", "not able", "unable", "sick", "broken", "broke down", "late", "problem", "issue",
  "no one", "nobody", "cancel", "reschedule", "not there", "not home", "wrong address", "lost", "damage",
];
const DONE = ["selesai", "beres", "sudah antar", "sudah diantar", "sdh antar", "sudah jemput", "sudah dijemput", "sudah ambil", "done", "delivered", "collected", "finished"];
const OTW = ["otw", "on the way", "jalan", "berangkat", "menuju", "meluncur", "leaving", "omw"];
const OK = ["ok", "oke", "okay", "okey", "siap", "baik", "sip", "mantap", "iya", "ya", "yes", "noted", "y", "👍", "🙏", "👌", "✅", "confirm", "sure", "fine", "great", "thanks", "thank you"];

const has = (t: string, words: string[]) => words.some((w) => new RegExp(`(^|[^\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "iu").test(t));

export function keywordClassify(text: string, who: "driver" | "customer"): Classification {
  const t = text.toLowerCase().trim();
  const mk = (intent: Intent, summary: string): Classification => ({ intent, ref: text.match(/QD-[A-Z0-9]{5}/i)?.[0]?.toUpperCase() ?? null, summary, source: "keywords" });
  if (!t) return mk("unclear", "Empty message.");
  if (has(t, PROBLEM)) return mk("problem", "Words in his message suggest a problem.");
  if (who === "driver" && has(t, DONE)) return mk("done", "Driver says the job is done.");
  if (who === "driver" && has(t, OTW)) return mk("on_the_way", "Driver is on the way.");
  if (has(t, OK) || /^\p{Extended_Pictographic}+$/u.test(t)) return mk("ok", who === "driver" ? "Driver acknowledged." : "Customer confirmed.");
  if (who === "driver" && /\b(sudah|sdh|udah|udh)\b/.test(t)) return mk("done", "Driver says it's done.");
  return mk("unclear", "Couldn't tell what this means.");
}
