import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { sql } from "@/lib/db";
import { confirmBooking } from "@/lib/bookings";

export async function POST(req: Request) {
  const sig = req.headers.get("stripe-signature");
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!sig || !secret) return NextResponse.json({ error: "missing signature" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), sig, secret);
  } catch (e) {
    return NextResponse.json({ error: `bad signature: ${(e as Error).message}` }, { status: 400 });
  }

  const session = event.data.object as Stripe.Checkout.Session;
  const bookingId = session?.metadata?.booking_id;

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      if (bookingId && session.payment_status === "paid") await confirmBooking(bookingId, session.id);
      break;
    case "checkout.session.expired":
      if (bookingId) await sql()`update bookings set status = 'cancelled', updated_at = now() where id = ${bookingId} and status = 'pending'`;
      break;
  }
  return NextResponse.json({ received: true });
}
