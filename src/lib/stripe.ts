import Stripe from "stripe";

let client: Stripe | undefined;
export function stripe() {
  if (!client) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    client = new Stripe(key);
  }
  return client;
}

/** Stripe treats IDR as a two-decimal currency: amounts are sent x100. */
export const toStripeIdr = (idr: number) => Math.round(idr) * 100;
