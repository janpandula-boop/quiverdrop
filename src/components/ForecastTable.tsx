import { chop, compass, getForecastTable, type ForecastPoint } from "@/lib/forecast";

const SLOTS = [8, 11, 14, 17]; // the model's 3-hourly steps that land in daylight (WITA)

function hourLabel(h: number) {
  return h === 12 ? "12pm" : h > 12 ? `${h - 12}pm` : `${h}am`;
}

function dotClass(hi: number) {
  return hi >= 8 ? "bg-sun" : hi >= 5 ? "bg-sun/70" : hi >= 3 ? "bg-reef" : "bg-mist";
}

const CHOP_TONE = { good: "text-reef", ok: "text-ink/60", bad: "text-sun" } as const;

/** Detailed 7-day forecast table for the wave guide. Renders nothing if the forecast can't be loaded. */
export async function ForecastTable() {
  const days = await getForecastTable();
  if (!days) return null;

  const peak = (pts: ForecastPoint[]) => pts.reduce((a, b) => (b.swellM > a.swellM ? b : a));
  const best = days.reduce((a, b) => (peak(b.points).swellM * peak(b.points).periodS > peak(a.points).swellM * peak(a.points).periodS ? b : a));

  return (
    <section id="forecast" className="scroll-mt-24 border-b border-ink/10 bg-foam">
      <div className="mx-auto max-w-7xl px-5 py-14 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-reef">Forecast</p>
            <h2 className="mt-2 font-display text-4xl leading-tight md:text-5xl">What&apos;s the swell doing?</h2>
            <p className="mt-2 max-w-xl text-ink/60">
              Next 7 days off Kuta, hour by hour. Plan your sesh, then grab the right stick.
            </p>
          </div>
          <Legend />
        </div>

        <div className="-mx-5 mt-8 overflow-x-auto px-5 md:mx-0 md:px-0">
          <table className="w-full min-w-[44rem] border-separate border-spacing-0 text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wider text-ink/50">
                <th scope="col" className="py-3 pr-4 font-medium">Day</th>
                {SLOTS.map((h) => (
                  <th key={h} scope="col" className="px-3 py-3 font-medium">{hourLabel(h)}</th>
                ))}
                <th scope="col" className="px-3 py-3 font-medium">Swell (peak)</th>
                <th scope="col" className="py-3 pl-3 font-medium">Surface am / pm</th>
              </tr>
            </thead>
            <tbody>
              {days.map(({ date, points }, i) => {
                const at = (h: number) => points.find((p) => p.hour === h);
                const top = peak(points);
                // No wind-sea partition in the model = no local wind chop.
                const surface = (p?: ForecastPoint) => (p ? chop(p.windSeaM ?? 0) : null);
                const am = surface(at(8));
                const pm = surface(at(17));
                const d = new Date(`${date}T12:00:00+08:00`);
                const isBest = date === best.date;
                return (
                  <tr key={date} className={isBest ? "bg-sand/60" : i % 2 ? "bg-sand/20" : ""}>
                    <th scope="row" className="whitespace-nowrap rounded-l-xl py-3 pl-3 pr-4 text-left font-medium">
                      {i === 0 ? "Today" : d.toLocaleDateString("en-AU", { weekday: "short", timeZone: "Asia/Makassar" })}
                      <span className="ml-1.5 font-normal text-ink/45">
                        {d.toLocaleDateString("en-AU", { day: "numeric", month: "short", timeZone: "Asia/Makassar" })}
                      </span>
                      {isBest && (
                        <span className="mt-1 block w-fit rounded-full bg-sun px-2 py-0.5 md:ml-2 md:mt-0 md:inline text-[10px] font-semibold uppercase tracking-wider text-white">
                          Best day
                        </span>
                      )}
                    </th>
                    {SLOTS.map((h) => {
                      const p = at(h);
                      return (
                        <td key={h} className="whitespace-nowrap px-3 py-3" title={p ? `${p.swellM.toFixed(1)} m @ ${Math.round(p.periodS)} s ${compass(p.dirDeg)}` : undefined}>
                          {p ? (
                            <span className="inline-flex items-center gap-1.5">
                              <span className={`h-2 w-2 rounded-full ${dotClass(p.surfFt[1])}`} aria-hidden />
                              <span className="font-medium">{p.surfFt[0]}–{p.surfFt[1]}ft</span>
                            </span>
                          ) : (
                            <span className="text-ink/25">–</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="whitespace-nowrap px-3 py-3 text-ink/70">
                      {top.swellM.toFixed(1)}m · {Math.round(top.periodS)}s · {compass(top.dirDeg)}
                    </td>
                    <td className="whitespace-nowrap rounded-r-xl py-3 pl-3 pr-3">
                      {am ? <span className={CHOP_TONE[am.tone]}>{am.label}</span> : <span className="text-ink/25">–</span>}
                      <span className="text-ink/30"> / </span>
                      {pm ? <span className={CHOP_TONE[pm.tone]}>{pm.label}</span> : <span className="text-ink/25">–</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs text-ink/45">
          Surf heights are rough face heights at exposed reefs, worked out from NOAA&apos;s WaveWatch III swell model (offshore, 3-hourly,
          refreshed every 6 hours). Sheltered spots like Gerupuk inside run smaller. &ldquo;Surface&rdquo; is based on local wind swell, not
          wind direction, so treat it as a hint. Mornings are usually the cleanest.
        </p>
      </div>
    </section>
  );
}

function Legend() {
  const items: [string, string][] = [
    ["bg-mist", "Small"],
    ["bg-reef", "Fun"],
    ["bg-sun/70", "Solid"],
    ["bg-sun", "Pumping"],
  ];
  return (
    <ul className="flex flex-wrap gap-4 text-xs text-ink/60">
      {items.map(([c, l]) => (
        <li key={l} className="flex items-center gap-1.5">
          <span className={`h-2 w-2 rounded-full ${c}`} aria-hidden />
          {l}
        </li>
      ))}
    </ul>
  );
}
