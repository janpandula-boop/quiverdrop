import type { Metadata } from "next";
import Link from "next/link";
import { SPOTS, WAVE_GUIDE_HERO, type SpotPhoto } from "@/lib/spots";
import { boardsForSpot } from "@/lib/boards";
import { Arrow } from "@/components/Arrow";
import { HaveQuestions } from "@/components/HaveQuestions";
import { ForecastTable } from "@/components/ForecastTable";

export const metadata: Metadata = {
  title: "Wave Guide",
  description: "The surf spots around Kuta Lombok and the boards that work best at each one.",
};

function PhotoCredit({ photo, className = "" }: { photo: SpotPhoto; className?: string }) {
  return (
    <p className={`text-[11px] tracking-wide ${className}`}>
      Photo:{" "}
      <a href={photo.creditUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
        {photo.credit}
      </a>{" "}
      /{" "}
      <a href="https://unsplash.com/?utm_source=quiverdrop&utm_medium=referral" target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
        Unsplash
      </a>
    </p>
  );
}

export default function WavesPage() {
  return (
    <>
      <section className="relative overflow-hidden bg-sea text-foam">
        {/* eslint-disable-next-line @next/next/no-img-element -- hot-linked from Unsplash's CDN */}
        <img
          src={WAVE_GUIDE_HERO.src}
          alt=""
          aria-hidden="true"
          className="grade absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-sea via-sea/80 to-sea/20" />
        <div className="grain absolute inset-0 opacity-50" />
        <PhotoCredit photo={WAVE_GUIDE_HERO} className="absolute bottom-3 right-5 z-10 text-foam/60 md:right-8" />
        <div className="relative mx-auto max-w-7xl px-5 py-20 md:px-8 md:py-28">
          <p className="eyebrow text-sand/70">Wave guide</p>
          <h1 className="mt-4 max-w-3xl font-display text-6xl leading-[1.02] md:text-7xl">
            The waves of <span className="italic">south Lombok</span>, and what to ride at each.
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-foam/75">
            Dry season (May–October) brings the most consistent swell and morning offshores. Wet season brings smaller, cleaner days: prime groveler season. Either way, chat to the locals, wait your turn and respect the lineup.
          </p>
          <div className="mt-10 flex flex-wrap gap-2">
            <a href="#forecast" className="rounded-full bg-sun px-4 py-2 text-sm font-medium text-white transition duration-300 hover:-translate-y-0.5">7-day forecast</a>
            {SPOTS.map((s) => (
              <a key={s.slug} href={`#${s.slug}`} className="rounded-full bg-white/10 px-4 py-2 text-sm transition duration-300 hover:-translate-y-0.5 hover:bg-white/25">{s.name}</a>
            ))}
          </div>
        </div>
      </section>

      <ForecastTable />

      <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
        <div className="space-y-10">
          {SPOTS.map((s, i) => {
            const boards = boardsForSpot(s.slug);
            return (
              <article key={s.slug} id={s.slug} className="group/spot scroll-mt-24 overflow-hidden rounded-[2rem] bg-sand/50 ring-1 ring-black/5" data-reveal>
                <figure className="relative overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element -- hot-linked from Unsplash's CDN */}
                  <img
                    src={s.photo.src}
                    alt={s.photo.alt}
                    loading={i < 2 ? "eager" : "lazy"}
                    style={{ objectPosition: s.photo.position ?? "center" }}
                    className="grade aspect-[16/9] w-full object-cover transition-transform duration-[1200ms] ease-out group-hover/spot:scale-105 md:aspect-[21/8]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/0 to-ink/0" />
                  <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 p-6 text-foam md:p-10">
                    <div>
                      <p className="eyebrow text-foam/80">{String(i + 1).padStart(2, "0")} · {s.distance}</p>
                      <h2 className="mt-2 font-display text-5xl md:text-6xl">{s.name}</h2>
                    </div>
                    <PhotoCredit photo={s.photo} className="hidden shrink-0 text-foam/70 md:block" />
                  </div>
                </figure>
                <div className="grid gap-8 p-8 md:grid-cols-[1.3fr_1fr] md:p-10">
                <div>
                  <PhotoCredit photo={s.photo} className="-mt-4 mb-4 text-ink/45 md:hidden" />
                  <p className="text-lg text-ink/70">{s.wave}</p>
                  <p className="mt-5 leading-relaxed text-ink/80">{s.description}</p>
                  <dl className="mt-6 grid grid-cols-2 gap-4 text-sm md:grid-cols-4">
                    {[["Swell", s.swell], ["Wind", s.wind], ["Tide", s.tide], ["Level", s.level]].map(([k, v]) => (
                      <div key={k} className="rounded-2xl bg-white/70 p-3 transition duration-300 hover:-translate-y-0.5 hover:bg-white">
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
                        <Link href={`/boards/${b.slug}`} className="group flex items-center justify-between rounded-2xl bg-white px-4 py-3 ring-1 ring-black/5 transition duration-300 hover:translate-x-1 hover:shadow-md hover:ring-ink">
                          <span>
                            <span className="font-medium">{b.brand} {b.model}</span>
                            <span className="block text-xs text-ink/50">{b.tagline}</span>
                          </span>
                          <Arrow className="text-ink/40 group-hover:text-sun" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="mt-10 text-center text-sm text-ink/50">
          Spot info is general guidance and conditions change fast. Hit us up on WhatsApp for a same-day call on where&apos;s firing.
          <br />
          Photos show the south Lombok coast and are representative of each area.
        </p>
        <HaveQuestions className="mt-16" />
      </div>
    </>
  );
}
