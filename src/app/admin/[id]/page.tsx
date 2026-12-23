import Link from "next/link";
import { notFound } from "next/navigation";
import { bookingDeposit, getBooking } from "@/lib/bookings";
import { fmtDateTime, idr } from "@/lib/format";
import { getJobsAndLog } from "@/lib/driver";

export default async function AdminBooking({ params, searchParams }: PageProps<"/admin/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const b = await getBooking(id);
  if (!b) notFound();
  const action = `/api/admin/bookings/${b.id}`;
  const ops = await getJobsAndLog(b.id);
  const wa = `https://wa.me/${b.customer_phone.replace(/[^\d]/g, "")}`;

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 md:px-8">
      <Link href="/admin" className="text-sm text-ink/60 hover:text-ink">← All bookings</Link>
      <h1 className="mt-4 font-display text-5xl">{b.ref}</h1>
      <p className="mt-1 text-ink/60">Status: <b>{b.status}</b> · Deposit ({idr(bookingDeposit(b))}): <b>{b.deposit_status}</b>{b.deposit_error && <span className="text-sun"> ({b.deposit_error})</span>}</p>
      {typeof sp.error === "string" && <p className="mt-4 rounded-xl bg-sun/15 px-4 py-3 text-sm">Error: {sp.error}</p>}
      {typeof sp.ok === "string" && <p className="mt-4 rounded-xl bg-reef/15 px-4 py-3 text-sm">Done: {sp.ok}</p>}

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl bg-sand/50 p-6">
          <h2 className="font-semibold">Customer</h2>
          <p className="mt-2">{b.customer_name}</p>
          <p className="text-sm text-ink/70">{b.customer_email}</p>
          <a href={wa} target="_blank" className="text-sm text-sea underline">{b.customer_phone} (WhatsApp)</a>
          <p className="mt-2 text-xs text-ink/50">WhatsApp reminders: {b.whatsapp_consent ? "yes" : "no (opted out)"} · Terms v{b.terms_version ?? "–"}</p>
          {b.notes && <p className="mt-3 rounded-xl bg-white p-3 text-sm">{b.notes}</p>}
        </div>
        <div className="rounded-3xl bg-sand/50 p-6">
          <h2 className="font-semibold">Boards ({b.days} day{b.days > 1 ? "s" : ""})</h2>
          <ul className="mt-2 space-y-1 text-sm">{b.items.map((i) => <li key={i.id}>• {i.label}{i.fin_label ? ` · ${i.fin_label} fins` : " · fins: our pick"}</li>)}</ul>
          <p className="mt-3 text-sm">Paid: <b>{idr(Number(b.rental_total_idr))}</b></p>
        </div>
        <div className="rounded-3xl bg-sand/50 p-6">
          <h2 className="font-semibold">Drop-off</h2>
          <p className="mt-2">{fmtDateTime(b.dropoff_at)}</p>
          <p className="text-sm text-ink/70">{b.dropoff_address}</p>
          <p className="mt-2 text-xs text-ink/50">Reminder: {b.dropoff_reminder_sent_at ? `sent ${fmtDateTime(b.dropoff_reminder_sent_at)}` : "not yet"}</p>
        </div>
        <div className="rounded-3xl bg-sand/50 p-6">
          <h2 className="font-semibold">Pick-up</h2>
          <p className="mt-2">{fmtDateTime(b.pickup_at)}</p>
          <p className="text-sm text-ink/70">{b.pickup_address}</p>
          <p className="mt-2 text-xs text-ink/50">Reminder: {b.pickup_reminder_sent_at ? `sent ${fmtDateTime(b.pickup_reminder_sent_at)}` : "not yet"}</p>
        </div>
      </div>

      <h2 className="mt-10 font-display text-3xl">Driver</h2>
      <div className="mt-4 grid gap-6 md:grid-cols-2">
        {ops.jobs.length === 0 && <p className="text-sm text-ink/60">No driver jobs yet (created when the booking is paid).</p>}
        {ops.jobs.map((j) => (
          <div key={j.id} className="rounded-3xl bg-sand/50 p-6 text-sm">
            <h3 className="font-semibold">{j.kind === "dropoff" ? "Drop-off" : "Pick-up"} · <span className={j.status === "problem" ? "text-sun" : ""}>{j.status.replace(/_/g, " ")}</span></h3>
            <p className="mt-1 text-ink/70">{fmtDateTime(j.scheduled_at)} · {j.driver_name || j.driver_phone || "driver not set"}</p>
            <ul className="mt-3 space-y-0.5 text-xs text-ink/60">
              <li>Job message: {j.assigned_msg_at ? fmtDateTime(j.assigned_msg_at) : "not sent"}</li>
              <li>Acknowledged: {j.acked_at ? fmtDateTime(j.acked_at) : "–"}</li>
              <li>1-hour reminder: {j.reminder_sent_at ? fmtDateTime(j.reminder_sent_at) : "–"}</li>
              <li>On the way: {j.on_way_at ? fmtDateTime(j.on_way_at) : "–"} · Done: {j.done_at ? fmtDateTime(j.done_at) : "–"}</li>
              <li>Customer replied: {j.customer_replied_at ? `${fmtDateTime(j.customer_replied_at)} “${j.customer_reply ?? ""}”` : "–"}</li>
              {j.last_driver_msg && <li>Driver last said: “{j.last_driver_msg}”</li>}
            </ul>
          </div>
        ))}
      </div>
      {ops.log.length > 0 && (
        <details className="mt-4 rounded-3xl bg-sand/30 p-6 text-xs">
          <summary className="cursor-pointer text-sm font-semibold">WhatsApp log ({ops.log.length})</summary>
          <ul className="mt-3 space-y-2">
            {ops.log.map((m, i) => (
              <li key={i}>
                <span className="text-ink/50">{fmtDateTime(m.created_at)} · {m.direction === "in" ? "from" : "to"} {m.role} · {m.kind}{m.intent ? ` · ${m.intent}` : ""}</span>
                <span className="block whitespace-pre-wrap">{m.body}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      <h2 className="mt-10 font-display text-3xl">Actions</h2>
      <div className="mt-4 flex flex-wrap gap-3">
        {b.status === "confirmed" && <Btn action={action} name="delivered" label="Mark delivered" />}
        {(b.status === "confirmed" || b.status === "active") && <Btn action={action} name="returned" label="Mark returned" />}
        {(b.deposit_status === "none" || b.deposit_status === "failed") && b.status !== "cancelled" && b.status !== "pending" && (
          <Btn action={action} name="hold" label={`Place ${idr(bookingDeposit(b))} hold now`} />
        )}
        {b.deposit_status === "held" && <Btn action={action} name="release" label="Release deposit" />}
        {(b.status === "confirmed") && <Btn action={action} name="cancel_refund" label="Cancel & refund" danger />}
      </div>
      {b.deposit_status === "held" && (
        <form method="post" action={action} className="mt-6 flex flex-wrap items-end gap-3 rounded-3xl bg-sun/10 p-6">
          <input type="hidden" name="action" value="capture" />
          <label className="text-sm">
            <span className="mb-1 block font-medium">Charge damage from deposit (IDR)</span>
            <input name="amount" type="number" min={1} max={bookingDeposit(b)} step={1000} className="field w-56" required />
          </label>
          <button className="btn btn-sun">Charge damage</button>
          <p className="w-full text-xs text-ink/60">Charges this amount and releases the rest of the hold. This can&apos;t be undone.</p>
        </form>
      )}
    </div>
  );
}

function Btn({ action, name, label, danger }: { action: string; name: string; label: string; danger?: boolean }) {
  return (
    <form method="post" action={action}>
      <input type="hidden" name="action" value={name} />
      <button className={`btn ${danger ? "btn-ghost text-sun" : "btn-primary"} !py-2.5 text-sm`}>{label}</button>
    </form>
  );
}
