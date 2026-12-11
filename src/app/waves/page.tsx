import type { Metadata } from "next";
import Link from "next/link";
import { SPOTS } from "@/lib/spots";
import { boardsForSpot } from "@/lib/boards";

export const metadata: Metadata = {
  title: "Wave Guide",
  description: "The surf spots around Kuta Lombok and the boards that work best at each one.",
};

export default function WavesPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-sea text-foam">
        <div className="grain absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-8">
          <p className="eyebrow text-sand/70">Wave guide</p>
          <h1 className="mt-4 max-w-3xl font-display text-6xl leading-[1.02] md:text-7xl">
            The waves of <span className="italic">south Lombok</span>, and what to ride at each.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-foam/75">
            Dry season (May–October) brings the most consistent swell and morning offshores. The wet season brings smaller, cleaner days, which is perfect groveler season. Always check with locals and respect the lineup.
          </p>
          <div className="mt-10 flex flex-wrap gap-2">
            {SPOTS.map((s) => (
              <a key={s.slug} href={`#${s.slug}`} className="rounded-full bg-white/10 px-4 py-2 text-sm hover:bg-white/20">{s.name}</a>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="space-y-6">
          {SPOTS.map((s, i) => {
            const boards = boardsForSpot(s.slug);
            return (
              <article key={s.slug} id={s.slug} className="scroll-mt-24 grid gap-8 rounded-[2rem] bg-sand/50 p-8 ring-1 ring-black/5 md:grid-cols-[1.3fr_1fr] md:p-10">
                <div>
                  <p className="eyebrow text-reef">{String(i + 1).padStart(2, "0")} · {s.distance}</p>
                  <h2 className="mt-3 font-display text-5xl">{s.name}</h2>
                  <p className="mt-2 text-lg text-ink/70">{s.wave}</p>
                  <p className="mt-5 leading-relaxed text-ink/80">{s.description}</p>
                  <dl className="mt-6 grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                    {[["Swell", s.swell], ["Wind", s.wind], ["Tide", s.tide], ["Level", s.level]].map(([k, v]) => (
                      <div key={k} className="rounded-2xl bg-white/70 p-3">
                        <dt className="text-xs text-ink/50">{k}</dt>
                        <dd className="mt-1 font-medium">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <div>
                  <p className="text-sm font-semibold">Boards for {s.name}</p>
                  <p className="text-sm text-ink/60">Best for: {s.bestFor}</p>
                  <ul className="mt-4 space-y-2">
                    {boards.map((b) => (
                      <li key={b.slug}>
                        <Link href={`/boards/${b.slug}`} className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 ring-1 ring-black/5 hover:ring-ink">
                          <span>
                            <span className="font-medium">{b.brand} {b.model}</span>
                            <span className="block text-xs text-ink/50">{b.tagline}</span>
                          </span>
                          <span className="text-ink/40">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-10 text-center text-sm text-ink/50">
          Spot info is general guidance. Conditions change, so ask us on WhatsApp for a same-day call on where to surf.
        </p>
      </div>
    </>
  );
}
