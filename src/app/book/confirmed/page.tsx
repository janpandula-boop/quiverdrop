import Link from "next/link";
import { bookingDeposit, getBooking } from "@/lib/bookings";
import { fmtDateTime, idr } from "@/lib/format";
import { DEPOSIT_IDR } from "@/lib/config";
import { TrackPurchase } from "@/components/TrackEvent";

export const metadata = { title: "Booking confirmed" };

export default async function Confirmed({ searchParams }: PageProps<"/book/confirmed">) {
  const sp = await searchParams;
  const id = typeof sp.b === "string" && /^[0-9a-f-]{36}$/.test(sp.b) ? sp.b : null;
  const booking = id ? await getBooking(id).catch(() => null) : null;

  return (
    <div className="mx-auto max-w-3xl px-5 py-20 text-center md:px-8">
      <p className="eyebrow text-reef">You&apos;re booked</p>
      <h1 className="mt-4 font-display text-6xl leading-tight">Boards are <span className="italic">on the way.</span></h1>
      {booking && booking.status !== "cancelled" && (
        <TrackPurchase
          bookingRef={booking.ref}
          value={Number(booking.rental_total_idr)}
          items={booking.items.map((i) => ({ item_id: i.board_slug, item_name: i.label, price: Number(i.price_idr), quantity: 1 }))}
        />
      )}
      {booking ? (
        <div className="mx-auto mt-10 max-w-xl rounded-[2rem] bg-sand/60 p-8 text-left ring-1 ring-black/5">
          <p className="text-sm text-ink/60">Booking reference</p>
          <p className="font-display text-3xl">{booking.ref}</p>
          <ul className="mt-6 space-y-1 text-sm">
            {booking.items.map((i) => <li key={i.id}>• {i.label}{i.fin_label ? ` · ${i.fin_label} fins` : " · fins: our pick"}</li>)}
          </ul>
          <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
            <div><dt className="text-ink/50">Drop-off</dt><dd className="font-medium">{fmtDateTime(booking.dropoff_at)}</dd><dd className="text-ink/60">{booking.dropoff_address}</dd></div>
            <div><dt className="text-ink/50">Pick-up</dt><dd className="font-medium">{fmtDateTime(booking.pickup_at)}</dd><dd className="text-ink/60">{booking.pickup_address}</dd></div>
          </dl>
          <p className="mt-6 text-sm text-ink/70">Paid: <b>{idr(Number(booking.rental_total_idr))}</b></p>
          {booking.status === "pending" && <p className="mt-2 text-xs text-ink/50">Confirming your payment… this can take a few seconds.</p>}
        </div>
      ) : null}
      <p className="mx-auto mt-8 max-w-xl text-ink/70">
        We&apos;ve sent your confirmation on WhatsApp. We&apos;ll message again before drop-off and before pick-up. A {idr(booking ? bookingDeposit(booking) : DEPOSIT_IDR)} hold will be placed on your card the day before drop-off.
      </p>
      <Link href="/waves" className="btn btn-primary mt-10">Read the wave guide</Link>
    </div>
  );
}
