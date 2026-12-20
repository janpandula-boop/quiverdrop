import type { Metadata } from "next";
import { BookingForm } from "./BookingForm";
import { BOARDS } from "@/lib/boards";
import { dayRate } from "@/lib/pricing";
import { DAY_RATE_IDR, DEPOSIT_IDR, MAX_BOARDS_PER_BOOKING, TIME_SLOTS, SERVICE_AREA } from "@/lib/config";

export const metadata: Metadata = { title: "Book" };

export default async function BookPage({ searchParams }: PageProps<"/book">) {
  const sp = await searchParams;
  const unit = typeof sp.unit === "string" ? sp.unit : undefined;
  const cancelled = sp.cancelled === "1";
  return (
    <div className="mx-auto max-w-7xl px-5 py-14 md:px-8">
      <p className="eyebrow text-reef">Book</p>
      <h1 className="mt-3 font-display text-6xl leading-tight">Build your holiday quiver.</h1>
      <p className="mt-3 max-w-2xl text-ink/70">Choose your boards, tell us when and where, and pay securely with Stripe. Delivery and collection are included.</p>
      {cancelled && (
        <p className="mt-6 rounded-2xl bg-sun/10 px-5 py-4 text-sm text-ink">Payment was cancelled. Your boards weren&apos;t booked, and you can try again below.</p>
      )}
      <BookingForm
        boards={BOARDS}
        initialUnit={unit}
        config={{ DAY_RATE_IDR, WEEK_DAY_RATE_IDR: dayRate("everyday", 7), DEPOSIT_IDR, MAX_BOARDS_PER_BOOKING, TIME_SLOTS, SERVICE_AREA }}
      />
    </div>
  );
}
