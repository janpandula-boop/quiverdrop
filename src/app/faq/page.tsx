import type { Metadata } from "next";
import Link from "next/link";
import { FAQ } from "@/lib/faq";
import { dayRate } from "@/lib/pricing";
import { DAY_RATE_IDR, DEPOSIT_IDR, LONGBOARD_DAY_RATE_IDR, LONGBOARD_DEPOSIT_IDR, SWAP_FEE_IDR, WHATSAPP_DISPLAY, whatsappLink } from "@/lib/config";
import { idr, idrShort } from "@/lib/format";
import { Arrow } from "@/components/Arrow";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Delivery areas, prices, the deposit hold, fins and cancellations for Quiverdrop surfboard rental in Kuta Lombok.",
};

export default function FaqPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-ink text-foam">
        <div className="grain absolute inset-0 opacity-60" />
        <div className="absolute -right-40 -top-40 h-[30rem] w-[30rem] rounded-full bg-sea/60 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <p className="eyebrow text-sand/70">FAQ</p>
          <h1 className="mt-4 font-display text-6xl leading-[0.95] md:text-8xl">
            Have <span className="italic text-sand">questions?</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-foam/75">Delivery, pricing, the deposit hold, all of it. Still scratching your head? Ping us on WhatsApp.</p>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-14 px-5 py-20 md:grid-cols-[1fr_1.5fr] md:px-8">
        <aside className="md:sticky md:top-28 md:self-start" data-reveal>
          <p className="eyebrow text-reef">Pricing at a glance</p>
          <dl className="mt-6 divide-y divide-black/10 border-y border-black/10">
            {[
              ["Shortboards, 1–2 days", `${idrShort(DAY_RATE_IDR)} / day`],
              ["Shortboards, 3–6 days (10% off)", `${idrShort(dayRate("everyday", 3))} / day`],
              ["Shortboards, 7+ days (20% off)", `${idrShort(dayRate("everyday", 7))} / day`],
              ["Longboards", `${idrShort(LONGBOARD_DAY_RATE_IDR)} / day, same discounts`],
              ["Deposit hold", idr(DEPOSIT_IDR)],
              ["Deposit hold with a longboard", idr(LONGBOARD_DEPOSIT_IDR)],
              ["Delivery and collection", "On us"],
              ["Board swap mid-rental", `${idrShort(SWAP_FEE_IDR)} delivery fee`],
            ].map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-4 py-4">
                <dt className="text-ink/60">{k}</dt>
                <dd className="font-display text-2xl">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/book" className="btn btn-sun">Book a board <Arrow /></Link>
            <a href={whatsappLink("Hi Quiverdrop, I have a question")} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              WhatsApp {WHATSAPP_DISPLAY}
            </a>
          </div>
        </aside>

        <div className="space-y-3">
          {FAQ.map(([q, a], i) => (
            <details key={q} className="faq group rounded-2xl bg-sand/50 p-6 ring-1 ring-black/5 transition-colors hover:bg-sand open:bg-sand" data-reveal style={{ "--d": i } as React.CSSProperties}>
              <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-medium">
                {q}
                <span className="ml-4 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-sun transition duration-300 group-open:rotate-45 group-hover:scale-110">+</span>
              </summary>
              <p className="mt-4 leading-relaxed text-ink/70">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}
