// Business settings. Change prices and deposit here.
export const BRAND = "Quiverdrop";
export const TIMEZONE = "Asia/Makassar"; // WITA, UTC+8
export const TZ_OFFSET = "+08:00";

export const DAY_RATE_IDR = 300_000;
export const WEEK_DAY_RATE_IDR = 250_000; // per-day rate applied for rentals of 7+ days
export const DEPOSIT_IDR = 5_000_000; // card hold per booking, placed ~24h before drop-off

export const MAX_BOARDS_PER_BOOKING = 4;
export const PENDING_HOLD_MINUTES = 30; // unpaid bookings reserve boards this long

export const DEPOSIT_LEAD_HOURS = 24; // place deposit hold this long before drop-off
export const REMINDER_LEAD_HOURS = 2; // WhatsApp reminder before drop-off / pick-up

export const TIME_SLOTS = ["06:00", "07:00", "08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

export const SERVICE_AREA = "Kuta, Seger, Gerupuk, Mawun, Selong Belanak, Tanjung Aan and nearby villas";

export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";
}
