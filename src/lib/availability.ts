import { sql } from "./db";
import { PENDING_HOLD_MINUTES } from "./config";

// Buffer between bookings of the same board so it can be collected, rinsed and re-delivered.
const TURNAROUND_HOURS = 3;

/** Returns the set of unit ids already booked in the [from, to] window. */
export async function bookedUnits(from: Date, to: Date): Promise<Set<string>> {
  const db = sql();
  const start = new Date(from.getTime() - TURNAROUND_HOURS * 36e5);
  const end = new Date(to.getTime() + TURNAROUND_HOURS * 36e5);
  const rows = await db<{ unit_id: string }[]>`
    select distinct bi.unit_id
    from booking_items bi
    join bookings b on b.id = bi.booking_id
    where b.dropoff_at < ${end} and b.pickup_at > ${start}
      and (
        b.status in ('confirmed','active')
        or (b.status = 'pending' and b.created_at > now() - make_interval(mins => ${PENDING_HOLD_MINUTES}))
      )`;
  return new Set(rows.map((r) => r.unit_id));
}
