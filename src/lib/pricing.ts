import { DAY_RATE_IDR, WEEK_DAY_RATE_IDR, TZ_OFFSET } from "./config";

/** Build a Date from a local (WITA) date "YYYY-MM-DD" and time "HH:MM". */
export function localToDate(date: string, time: string) {
  return new Date(`${date}T${time}:00${TZ_OFFSET}`);
}

/** Rental days: calendar days between drop-off and pick-up dates (WITA), minimum 1.
 *  e.g. drop-off 12 Dec, pick-up 15 Dec = 3 days; same-day = 1 day. */
export function rentalDays(dropoff: Date, pickup: Date) {
  const day = (d: Date) => Math.floor((d.getTime() + 8 * 36e5) / 864e5);
  return Math.max(1, day(pickup) - day(dropoff));
}

export function pricePerBoard(days: number) {
  return days * (days >= 7 ? WEEK_DAY_RATE_IDR : DAY_RATE_IDR);
}
