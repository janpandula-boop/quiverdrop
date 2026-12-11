import { TIMEZONE } from "./config";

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
