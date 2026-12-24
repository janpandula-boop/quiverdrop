// Thin wrapper around GA4 (gtag) and Meta Pixel (fbq). Both are optional:
// they only load when NEXT_PUBLIC_GA_ID / NEXT_PUBLIC_META_PIXEL_ID are set,
// and every call here is a no-op when they aren't.

type Item = { item_id: string; item_name: string; item_brand?: string; item_category?: string; price?: number; quantity?: number };

type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[]; callMethod?: (...args: unknown[]) => void; loaded?: boolean; version?: string; push?: unknown };

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

export const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
export const PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID;
const CURRENCY = "IDR";

/**
 * Set up the gtag / fbq command queues. Safe to call many times. Events fired
 * before the vendor scripts finish loading are queued and sent once they do,
 * so a board view on first page load isn't lost.
 */
export function initAnalytics() {
  if (typeof window === "undefined") return;
  if (GA_ID && !window.gtag) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      // gtag.js expects the arguments object itself, not an array
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
  }
  if (PIXEL_ID && !window.fbq) {
    const n: Fbq = function (...args: unknown[]) {
      if (n.callMethod) n.callMethod(...args);
      else n.queue!.push(args);
    };
    n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
    window.fbq = n; window._fbq = n;
    n("init", PIXEL_ID);
    n("track", "PageView");
  }
}

function ga(event: string, params: Record<string, unknown> = {}) {
  initAnalytics();
  window.gtag?.("event", event, params);
}
function meta(event: string, params: Record<string, unknown> = {}, custom = false) {
  initAnalytics();
  window.fbq?.(custom ? "trackCustom" : "track", event, params);
}

/** Someone opened a board page. */
export function trackViewBoard(item: Item) {
  ga("view_item", { currency: CURRENCY, value: item.price, items: [item] });
  meta("ViewContent", { content_ids: [item.item_id], content_name: item.item_name, content_type: "product", currency: CURRENCY, value: item.price });
}

/** A board size was added to the booking form. */
export function trackAddBoard(item: Item) {
  ga("add_to_cart", { currency: CURRENCY, value: item.price, items: [item] });
  meta("AddToCart", { content_ids: [item.item_id], content_name: item.item_name, content_type: "product", currency: CURRENCY, value: item.price });
}

/** "Continue to payment" pressed with a valid form. */
export function trackBeginCheckout(items: Item[], value: number) {
  ga("begin_checkout", { currency: CURRENCY, value, items });
  meta("InitiateCheckout", { content_ids: items.map((i) => i.item_id), num_items: items.length, currency: CURRENCY, value });
}

/** Booking paid (fired once per booking from the confirmation page). */
export function trackPurchase(ref: string, items: Item[], value: number) {
  const key = `qd_purchase_${ref}`;
  try {
    if (sessionStorage.getItem(key) || localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {}
  ga("purchase", { transaction_id: ref, currency: CURRENCY, value, items });
  meta("Purchase", { content_ids: items.map((i) => i.item_id), num_items: items.length, currency: CURRENCY, value });
}

/** WhatsApp click-to-chat pressed. */
export function trackWhatsApp(location: string) {
  ga("generate_lead", { method: "whatsapp", location });
  meta("Contact", { method: "whatsapp", location });
}
