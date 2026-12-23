import Link from "next/link";
import { compass, getForecast, type ForecastDay } from "@/lib/forecast";

/**
 * Slim "next 7 days of swell" bar that sits above the site header on every page.
 * Renders nothing if the forecast can't be loaded.
 */
export async function SurfForecastBar() {
  const days = await getForecast();
  if (!days) return null;

  return (
    <div
      role="region"
      aria-label="Surf forecast for Kuta, Lombok"
      className="bg-ink text-foam"
      title="Rough face heights at exposed breaks, from NOAA's WaveWatch III swell model. Refreshed every 6 hours. Sheltered spots run smaller."
    >
      <div className="mx-auto flex max-w-7xl items-center gap-4 overflow-x-auto whitespace-nowrap px-5 py-1.5 text-xs md:px-8 [scrollbar-width:none]">
        <Link href="/waves#forecast" className="shrink-0 font-medium uppercase tracking-[0.18em] text-sand/80 hover:text-sand">
          Surf this week
        </Link>
        <ol className="flex items-center gap-4 md:flex-1 md:justify-between">
          {days.map((d, i) => (
            <Day key={d.date} day={d} first={i === 0} />
          ))}
        </ol>
      </div>
    </div>
  );
}

function Day({ day, first }: { day: ForecastDay; first: boolean }) {
  const date = new Date(`${day.date}T12:00:00+08:00`);
  const label = first ? "Today" : date.toLocaleDateString("en-AU", { weekday: "short", timeZone: "Asia/Makassar" });
  const [lo, hi] = day.surfFt;
  const dot = hi >= 8 ? "bg-sun" : hi >= 5 ? "bg-sun/70" : hi >= 3 ? "bg-reef" : "bg-mist";

  return (
    <li
      className="flex items-center gap-1.5"
      title={`${day.swellM.toFixed(1)} m @ ${Math.round(day.periodS)} s from ${compass(day.dirDeg)}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden />
      <span className="text-foam/55">{label}</span>
      <span className="font-medium">
        {lo}–{hi}ft
      </span>
      <span className="hidden text-foam/40 lg:inline">
        {Math.round(day.periodS)}s {compass(day.dirDeg)}
      </span>
    </li>
  );
}
