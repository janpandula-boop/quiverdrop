import Link from "next/link";
import { sql, ensureSchema, type BookingRow } from "@/lib/db";
import { fmtDateTime, idr } from "@/lib/format";

export const metadata = { title: "Admin" };

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-black/5 text-ink/60",
  confirmed: "bg-reef/15 text-sea",
  active: "bg-sun/15 text-sun",
  completed: "bg-ink text-foam",
  cancelled: "bg-black/5 text-ink/40 line-through",
};

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const sp = await searchParams;
  const show = sp.show === "all" ? "all" : "upcoming";
  await ensureSchema();
  const rows = await sql()<(BookingRow & { boards: string })[]>`
    select b.*, coalesce(string_agg(bi.label || coalesce(' + ' || bi.fin_label, ''), ', '), '') as boards
    from bookings b left join booking_items bi on bi.booking_id = b.id
    where ${show === "all" ? sql()`true` : sql()`b.status in ('confirmed','active') or (b.status = 'pending' and b.created_at > now() - interval '1 hour')`}
    group by b.id
    order by b.dropoff_at asc
    limit 200`;

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-reef">Admin</p>
          <h1 className="mt-2 font-display text-5xl">Bookings</h1>
        </div>
        <div className="flex gap-2 text-sm">
          <Link href="/admin" className={`rounded-full px-4 py-2 ${show === "upcoming" ? "bg-ink text-foam" : "bg-sand"}`}>Upcoming & active</Link>
          <Link href="/admin?show=all" className={`rounded-full px-4 py-2 ${show === "all" ? "bg-ink text-foam" : "bg-sand"}`}>All</Link>
        </div>
      </div>
      <div className="mt-8 overflow-x-auto rounded-3xl ring-1 ring-black/10">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-sand/60 text-xs uppercase tracking-wider text-ink/60">
            <tr>
              <th className="p-4">Ref</th><th className="p-4">Customer</th><th className="p-4">Boards</th>
              <th className="p-4">Drop-off</th><th className="p-4">Pick-up</th><th className="p-4">Status</th>
              <th className="p-4">Deposit</th><th className="p-4">WA</th><th className="p-4 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5 bg-white">
            {rows.length === 0 && <tr><td colSpan={9} className="p-8 text-center text-ink/50">No bookings yet.</td></tr>}
            {rows.map((b) => (
              <tr key={b.id} className="hover:bg-foam">
                <td className="p-4 font-medium"><Link href={`/admin/${b.id}`} className="underline-offset-2 hover:underline">{b.ref}</Link></td>
                <td className="p-4">{b.customer_name}<span className="block text-xs text-ink/50">{b.customer_phone}</span></td>
                <td className="max-w-56 p-4 text-xs">{b.boards}</td>
                <td className="p-4">{fmtDateTime(b.dropoff_at)}<span className="block max-w-44 truncate text-xs text-ink/50">{b.dropoff_address}</span></td>
                <td className="p-4">{fmtDateTime(b.pickup_at)}<span className="block max-w-44 truncate text-xs text-ink/50">{b.pickup_address}</span></td>
                <td className="p-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[b.status]}`}>{b.status}</span></td>
                <td className="p-4 text-xs">{b.deposit_status === "failed" ? <b className="text-sun">failed</b> : b.deposit_status}</td>
                <td className="p-4 text-xs">{b.dropoff_reminder_sent_at ? "✓" : "–"} / {b.pickup_reminder_sent_at ? "✓" : "–"}</td>
                <td className="p-4 text-right">{idr(Number(b.rental_total_idr))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
