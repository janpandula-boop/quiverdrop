import { SLOT_MINUTES, TIMEZONE } from "./config";

export function idr(amount: number | bigint) {
  return "IDR " + new Intl.NumberFormat("en-US").format(Number(amount));
}

export function idrShort(amount: number) {
  if (amount >= 1_000_000) return `IDR ${(amount / 1_000_000).toLocaleString("en-US", { maximumFractionDigits: 2 })}M`;
  return `IDR ${Math.round(amount / 1000)}k`;
}

export function fmtDateTime(d: Date | string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TIMEZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(d));
}

const h12 = (h: number) => ((h + 11) % 12) + 1;

/** "08:00" -> "8–9 am", "11:00" -> "11 am–12 pm": the 1-hour window that starts at this time. */
export function slotLabel(start: string) {
  const [h, m] = start.split(":").map(Number);
  const endMin = h * 60 + m + SLOT_MINUTES;
  const eh = Math.floor(endMin / 60) % 24, em = endMin % 60;
  const part = (hh: number, mm: number) => `${h12(hh)}${mm ? `:${String(mm).padStart(2, "0")}` : ""}`;
  const ap = (hh: number) => (hh < 12 ? "am" : "pm");
  return ap(h) === ap(eh) ? `${part(h, m)}–${part(eh, em)} ${ap(eh)}` : `${part(h, m)} ${ap(h)}–${part(eh, em)} ${ap(eh)}`;
}

/** Customer-facing: "Mon 11 Jan, 8–9 am" (the delivery window that starts at d). */
export function fmtWindow(d: Date | string) {
  const date = new Date(d);
  const day = new Intl.DateTimeFormat("en-GB", { timeZone: TIMEZONE, weekday: "short", day: "numeric", month: "short" }).format(date);
  const hhmm = new Intl.DateTimeFormat("en-GB", { timeZone: TIMEZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
  return `${day}, ${slotLabel(hhmm)}`;
}
