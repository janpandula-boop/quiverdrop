// Business settings. Change prices and deposit here.
export const BRAND = "Quiverdrop";
export const TIMEZONE = "Asia/Makassar"; // WITA, UTC+8
export const TZ_OFFSET = "+08:00";

export const DAY_RATE_IDR = 300_000;
// Length-of-rental discounts (Jan, 2026-12-20), on every board incl. longboards. Highest matching tier wins.
export const LENGTH_DISCOUNTS = [
  { minDays: 7, pct: 20 },
  { minDays: 3, pct: 10 },
];
export const DEPOSIT_IDR = 5_000_000; // card hold per booking, placed ~24h before drop-off
// Longboards (Jan, 2026-12-20): own base day rate (same length discounts), and a bigger deposit.
// A booking with any longboard in it gets the longboard deposit (one hold per booking).
export const LONGBOARD_DAY_RATE_IDR = 400_000;
export const LONGBOARD_DEPOSIT_IDR = 8_000_000;
// Lower card hold if the customer leaves their passport at drop-off (Jan, 2026-12-20). Arranged by WhatsApp; not automated yet.
export const PASSPORT_DEPOSIT_IDR = 2_000_000;

export const MAX_BOARDS_PER_BOOKING = 4;
export const PENDING_HOLD_MINUTES = 30; // unpaid bookings reserve boards this long

export const DEPOSIT_LEAD_HOURS = 24; // place deposit hold this long before drop-off
export const REMINDER_LEAD_HOURS = 2; // WhatsApp reminder before drop-off / pick-up

// Delivery / collection windows (Jan, 2026-12-20): mornings 8–11am and evenings 4–7pm, in 1-hour windows.
// Each value is the window's start time; the driver jobs and reminders are scheduled against it.
export const SLOT_MINUTES = 60;
export const TIME_SLOTS = ["08:00", "09:00", "10:00", "16:00", "17:00", "18:00"];

export const SERVICE_AREA = "Kuta, Seger, Gerupuk, Mawun, Selong Belanak, Tanjung Aan and nearby villas";

export function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";
}

// Driver ops (WhatsApp). Phone numbers come from env vars: DRIVER_PHONE, DRIVER_NAME, OWNER_PHONE.
export const DRIVER_REMINDER_MIN = 60; // driver reminder + owner summary this long before each job
export const DRIVER_ACK_ALERT_MIN = 15; // alert owner if driver hasn't replied this long after a job message / run sheet
export const DRIVER_NOT_LEFT_MIN = 20; // alert owner if driver silent since the reminder this long before the slot
export const DRIVER_NOT_DONE_MIN = 30; // alert owner if no "done" this long after the slot
export const CUSTOMER_CONFIRM_ALERT_MIN = 30; // alert owner if customer hasn't replied to their reminder by this long before
export const RUN_SHEET_HOUR = 19; // 7 PM WITA: send tomorrow's run sheet
export const QUIET_HOURS = { start: 21, end: 6 }; // no new-job messages or "silent driver" alerts at night (WITA)

// Customer-facing WhatsApp Business number (click-to-chat button + footer).
export const WHATSAPP_NUMBER = "6282144827416"; // digits only, for wa.me links
export const WHATSAPP_DISPLAY = "+62 821-4482-7416";
export function whatsappLink(message?: string) {
  return `https://wa.me/${WHATSAPP_NUMBER}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}

// Social profiles (footer). PLACEHOLDERS: swap in the real profile URLs once the accounts exist.
export const INSTAGRAM_URL = "https://www.instagram.com/quiverdrop";
export const FACEBOOK_URL = "https://www.facebook.com/quiverdrop";
