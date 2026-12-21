import Link from "next/link";
import { compass, getForecast, type ForecastDay } from "@/lib/forecast";
import { Arrow } from "@/components/Arrow";

/** Thin "next 7 days" swell strip. Renders nothing if the forecast can't be loaded. */
export async function SurfForecast({ tone = "light", link = true }: { tone?: "light" | "dark"; link?: boolean }) {
  const days = await getForecast();
  if (!days) return null;

  const max = Math.max(...days.map((d) => d.surfFt[1]), 6);
  const dark = tone === "dark";

  return (
    <section
      aria-label="Surf forecast for Kuta, Lombok"
      className={dark ? "border-y border-white/10 bg-ink text-foam" : "border-y border-ink/10 bg-sand/50 text-ink"}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 py-6 md:flex-row md:items-center md:gap-10 md:px-8">
        <div className="shrink-0 md:w-48">
          <p className={`eyebrow ${dark ? "text-sand/70" : "text-reef"}`}>Surf this week</p>
          <p className={`mt-1 text-sm ${dark ? "text-foam/60" : "text-ink/60"}`}>What&apos;s rolling into Kuta</p>
        </div>

        <ol className="-mx-5 flex flex-1 snap-x scroll-px-5 gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:grid md:grid-cols-7 md:overflow-visible md:px-0 md:pb-0">
          {days.map((d, i) => (
            <Day key={d.date} day={d} first={i === 0} max={max} dark={dark} />
          ))}
        </ol>

        {link && (
        <Link
          href="/waves"
          className={`group shrink-0 text-sm font-medium underline-offset-4 hover:underline ${dark ? "text-sand" : "text-sea"}`}
        >
          Where to surf <Arrow />
        </Link>
        )}
      </div>
      <p className={`mx-auto max-w-7xl px-5 pb-3 text-[11px] md:px-8 ${dark ? "text-foam/35" : "text-ink/40"}`}>
        Rough face heights at exposed breaks, from NOAA&apos;s WaveWatch III swell model. Refreshed every 6 hours. Sheltered spots run smaller, so don&apos;t blame us.
      </p>
    </section>
  );
}

function Day({ day, first, max, dark }: { day: ForecastDay; first: boolean; max: number; dark: boolean }) {
  const date = new Date(`${day.date}T12:00:00+08:00`);
  const label = first ? "Today" : date.toLocaleDateString("en-AU", { weekday: "short", timeZone: "Asia/Makassar" });
  const [lo, hi] = day.surfFt;
  const fill = Math.max(8, Math.round((hi / max) * 100));
  const size = hi >= 8 ? "bg-sun" : hi >= 5 ? "bg-sun/70" : hi >= 3 ? "bg-reef" : "bg-mist";

  return (
    <li
      className={`min-w-[5.5rem] snap-start rounded-2xl px-3 py-3 text-center ${dark ? "bg-white/5" : "bg-white/70"}`}
      title={`${day.swellM.toFixed(1)} m @ ${Math.round(day.periodS)} s from ${compass(day.dirDeg)}`}
    >
      <p className={`text-xs font-medium uppercase tracking-wider ${dark ? "text-foam/60" : "text-ink/55"}`}>{label}</p>
      <div className={`mx-auto mt-2 flex h-10 w-2 items-end overflow-hidden rounded-full ${dark ? "bg-white/10" : "bg-ink/10"}`}>
        <div className={`w-full rounded-full ${size}`} style={{ height: `${fill}%` }} />
      </div>
      <p className="mt-2 font-display text-xl leading-none">
        {lo}–{hi}
        <span className="text-sm">ft</span>
      </p>
      <p className={`mt-1 text-[11px] ${dark ? "text-foam/50" : "text-ink/50"}`}>
        {Math.round(day.periodS)}s {compass(day.dirDeg)}
      </p>
    </li>
  );
}
