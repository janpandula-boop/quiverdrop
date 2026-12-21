/**
 * 7-day surf forecast for Kuta, Lombok.
 *
 * Source: NOAA WaveWatch III global wave model (0.5°), served by PacIOOS ERDDAP.
 * US-government model data: "may be used and redistributed for free", so it's fine
 * on a commercial site (unlike Open-Meteo's free tier, which is non-commercial only).
 *
 * Caching: the fetch is cached by Next for FORECAST_REVALIDATE seconds, so the
 * model is hit (and a Netlify function runs) at most a few times a day, not per visit.
 */

export const FORECAST_REVALIDATE = 21600; // 6 hours (must be a literal for Next)

const ERDDAP = "https://pae-paha.pacioos.hawaii.edu/erddap/griddap/ww3_global.json";

// Kuta, Lombok. We read the open-ocean grid cells just south of the coast and use the
// closest one the model has data for (cells touching land come back empty).
const KUTA = { lat: -8.9, lon: 116.28 };
const BOX = { lat: [-9.5, -9.0], lon: [116.0, 116.5] };

const WITA_OFFSET_H = 8; // Asia/Makassar, no DST
const DAYLIGHT = [6, 18]; // only count surfable hours (local)

export type ForecastDay = {
  date: string; // YYYY-MM-DD, local (WITA)
  swellM: number; // significant wave height, metres (daylight max)
  periodS: number; // peak period at that time, seconds
  dirDeg: number; // peak direction (coming from), degrees
  surfFt: [number, number]; // rough surf (face) height range, feet
};

/** Rough open-ocean swell -> surf face height. Longer period = more push on the reef. */
export function surfFeet(swellM: number, periodS: number): [number, number] {
  const ft = swellM * 3.281;
  const k = Math.min(1.3, Math.max(0.6, 0.6 + (periodS - 8) * 0.07));
  const mid = ft * k;
  const lo = Math.max(0, Math.round(mid * 0.8));
  const hi = Math.max(lo + 1, Math.round(mid * 1.15));
  return [lo, hi];
}

export function compass(deg: number): string {
  const pts = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return pts[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}

type Row = [string, number, number, number, number | null, number | null, number | null];

export async function getForecast(): Promise<ForecastDay[] | null> {
  // Start at today's date (UTC midnight is 8am WITA, so step back a day to cover this morning).
  const start = new Date(Date.now() - 24 * 3600 * 1000).toISOString().slice(0, 10) + "T00:00:00Z";
  const dims = `[(${start}):3:(last)][(0.0)][(${BOX.lat[0]}):(${BOX.lat[1]})][(${BOX.lon[0]}):(${BOX.lon[1]})]`;
  const url = `${ERDDAP}?Thgt${dims},Tper${dims},Tdir${dims}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: FORECAST_REVALIDATE },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`ERDDAP ${res.status}`);
    const json = (await res.json()) as { table: { columnNames: string[]; rows: Row[] } };
    return summarise(json.table.rows);
  } catch (err) {
    console.error("[forecast] fetch failed", err);
    return null; // the strip just hides itself
  }
}

export function summarise(rows: Row[]): ForecastDay[] | null {
  const valid = rows.filter((r) => r[4] != null && r[5] != null && !Number.isNaN(r[4]));
  if (!valid.length) return null;

  // Pick the grid cell nearest Kuta that has data.
  const dist = (r: Row) => (r[2] - KUTA.lat) ** 2 + (r[3] - KUTA.lon) ** 2;
  const best = valid.reduce((a, b) => (dist(b) < dist(a) ? b : a));
  const cell = valid.filter((r) => r[2] === best[2] && r[3] === best[3]);

  const today = localDate(new Date());
  const byDay = new Map<string, ForecastDay>();
  for (const r of cell) {
    const t = new Date(r[0]);
    const localHour = (t.getUTCHours() + WITA_OFFSET_H) % 24;
    if (localHour < DAYLIGHT[0] || localHour > DAYLIGHT[1]) continue;
    const date = localDate(t);
    if (date < today) continue;
    const swellM = r[4]!;
    const cur = byDay.get(date);
    if (!cur || swellM > cur.swellM) {
      const periodS = r[5]!;
      byDay.set(date, { date, swellM, periodS, dirDeg: r[6] ?? 0, surfFt: surfFeet(swellM, periodS) });
    }
  }
  const days = [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 7);
  return days.length ? days : null;
}

function localDate(d: Date): string {
  return new Date(d.getTime() + WITA_OFFSET_H * 3600 * 1000).toISOString().slice(0, 10);
}
