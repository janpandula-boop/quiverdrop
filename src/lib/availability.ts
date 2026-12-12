import { sql, ensureSchema } from "./db";
import { PENDING_HOLD_MINUTES } from "./config";

// Buffer between bookings of the same board so it can be collected, rinsed and re-delivered.
const TURNAROUND_HOURS = 3;

/** Returns board unit ids and fin set ids already booked in the [from, to] window. */
export async function bookedItems(from: Date, to: Date): Promise<{ units: Set<string>; fins: Set<string> }> {
  await ensureSchema();
  const db = sql();
  const start = new Date(from.getTime() - TURNAROUND_HOURS * 36e5);
  const end = new Date(to.getTime() + TURNAROUND_HOURS * 36e5);
  const rows = await db<{ unit_id: string; fin_id: string | null }[]>`
    select bi.unit_id, bi.fin_id
    from booking_items bi
    join bookings b on b.id = bi.booking_id
    where b.dropoff_at < ${end} and b.pickup_at > ${start}
      and (
        b.status in ('confirmed','active')
        or (b.status = 'pending' and b.created_at > now() - make_interval(mins => ${PENDING_HOLD_MINUTES}))
      )`;
  return {
    units: new Set(rows.map((r) => r.unit_id)),
    fins: new Set(rows.map((r) => r.fin_id).filter((f): f is string => !!f)),
  };
}

export const TURNAROUND_MS = TURNAROUND_HOURS * 36e5;
