import { DAY_RATE_IDR, DEPOSIT_IDR, LENGTH_DISCOUNTS, LONGBOARD_DAY_RATE_IDR, LONGBOARD_DEPOSIT_IDR, TZ_OFFSET } from "./config";
import type { Category } from "./boards";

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

/** Undiscounted per-day rate. Longboards have their own rate. */
export function baseDayRate(category: Category) {
  return category === "longboard" ? LONGBOARD_DAY_RATE_IDR : DAY_RATE_IDR;
}

/** Length-of-rental discount in percent (0, 10 or 20). */
export function discountPct(days: number) {
  return LENGTH_DISCOUNTS.find((t) => days >= t.minDays)?.pct ?? 0;
}

/** Per-day rate for one board after the length-of-rental discount (rounded to IDR 1,000). */
export function dayRate(category: Category, days: number) {
  return Math.round((baseDayRate(category) * (100 - discountPct(days))) / 100 / 1000) * 1000;
}

export function pricePerBoard(days: number, category: Category) {
  return days * dayRate(category, days);
}

/** One deposit hold per booking: the longboard deposit if any board in it is a longboard. */
export function depositFor(categories: Category[]) {
  return categories.includes("longboard") ? LONGBOARD_DEPOSIT_IDR : DEPOSIT_IDR;
}
