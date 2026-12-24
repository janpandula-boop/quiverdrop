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

// ERDDAP row: time, depth, lat, lon, then the VARS below in order.
const VARS = ["Thgt", "Tper", "Tdir", "shgt", "sper", "sdir", "whgt"] as const;
type Row = [string, number, number, number, ...(number | null)[]];

/** One model time step (every 3 h) at the grid cell nearest Kuta. */
export type ForecastPoint = {
  date: string; // YYYY-MM-DD, local (WITA)
  hour: number; // local hour, 0-23
  swellM: number; // total significant wave height
  periodS: number;
  dirDeg: number;
  mainSwellM: number | null; // primary swell partition
  mainPeriodS: number | null;
  mainDirDeg: number | null;
  windSeaM: number | null; // locally wind-generated sea: a stand-in for chop
  surfFt: [number, number];
};

/** Fetches the model run (cached 6 h). Both the top bar and the wave guide table use this same request. */
export async function getForecastPoints(): Promise<ForecastPoint[] | null> {
  // Start at yesterday UTC so this morning (WITA) is covered.
  const start = new Date(Date.now() - 24 * 3600 * 1000).toISOString().slice(0, 10) + "T00:00:00Z";
  const dims = `[(${start}):3:(last)][(0.0)][(${BOX.lat[0]}):(${BOX.lat[1]})][(${BOX.lon[0]}):(${BOX.lon[1]})]`;
  const url = `${ERDDAP}?${VARS.map((v) => v + dims).join(",")}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: FORECAST_REVALIDATE },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`ERDDAP ${res.status}`);
    const json = (await res.json()) as { table: { rows: Row[] } };
    return toPoints(json.table.rows);
  } catch (err) {
    console.error("[forecast] fetch failed", err);
    return null; // callers hide themselves
  }
}

export function toPoints(rows: Row[]): ForecastPoint[] | null {
  const num = (v: number | null | undefined) => (v == null || Number.isNaN(v) ? null : v);
  const valid = rows.filter((r) => num(r[4]) != null && num(r[5]) != null);
  if (!valid.length) return null;

  // Pick the grid cell nearest Kuta that has data.
  const dist = (r: Row) => (r[2] - KUTA.lat) ** 2 + (r[3] - KUTA.lon) ** 2;
  const best = valid.reduce((a, b) => (dist(b) < dist(a) ? b : a));
  const today = localDate(new Date());

  return valid
    .filter((r) => r[2] === best[2] && r[3] === best[3])
    .map((r) => {
      const t = new Date(r[0]);
      const swellM = r[4]!;
      const periodS = r[5]!;
      return {
        date: localDate(t),
        hour: (t.getUTCHours() + WITA_OFFSET_H) % 24,
        swellM,
        periodS,
        dirDeg: num(r[6]) ?? 0,
        mainSwellM: num(r[7]),
        mainPeriodS: num(r[8]),
        mainDirDeg: num(r[9]),
        windSeaM: num(r[10]),
        surfFt: surfFeet(swellM, periodS),
      };
    })
    .filter((p) => p.date >= today);
}

/** Daily summary for the top bar: biggest daylight reading per day, up to 7 days. */
export async function getForecast(): Promise<ForecastDay[] | null> {
  const points = await getForecastPoints();
  if (!points) return null;
  const byDay = new Map<string, ForecastDay>();
  for (const p of points) {
    if (p.hour < DAYLIGHT[0] || p.hour > DAYLIGHT[1]) continue;
    const cur = byDay.get(p.date);
    if (!cur || p.swellM > cur.swellM) {
      byDay.set(p.date, { date: p.date, swellM: p.swellM, periodS: p.periodS, dirDeg: p.dirDeg, surfFt: p.surfFt });
    }
  }
  const days = [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 7);
  return days.length ? days : null;
}

/** Daylight time steps grouped by day, up to 7 days, for the wave guide table. */
export async function getForecastTable(): Promise<{ date: string; points: ForecastPoint[] }[] | null> {
  const points = await getForecastPoints();
  if (!points) return null;
  const days = new Map<string, ForecastPoint[]>();
  for (const p of points) {
    if (p.hour < DAYLIGHT[0] || p.hour > DAYLIGHT[1]) continue;
    days.set(p.date, [...(days.get(p.date) ?? []), p]);
  }
  const out = [...days.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(0, 7)
    .map(([date, pts]) => ({ date, points: pts.sort((a, b) => a.hour - b.hour) }));
  return out.length ? out : null;
}

/** Wind-sea height -> how messy the surface is likely to be. */
export function chop(windSeaM: number | null): { label: string; tone: "good" | "ok" | "bad" } | null {
  if (windSeaM == null) return null;
  if (windSeaM < 0.3) return { label: "Clean", tone: "good" };
  if (windSeaM < 0.6) return { label: "Bit bumpy", tone: "ok" };
  return { label: "Choppy", tone: "bad" };
}

function localDate(d: Date): string {
  return new Date(d.getTime() + WITA_OFFSET_H * 3600 * 1000).toISOString().slice(0, 10);
}
