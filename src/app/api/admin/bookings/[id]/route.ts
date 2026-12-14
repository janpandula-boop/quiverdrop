import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getBooking, placeDepositHold, releaseDeposit, captureDeposit, refundRental } from "@/lib/bookings";
import { markJobDone, cancelDriverJobs } from "@/lib/driver";

// Protected by src/proxy.ts (basic auth on /admin and /api/admin).
export async function POST(req: Request, ctx: RouteContext<"/api/admin/bookings/[id]">) {
  const { id } = await ctx.params;
  const form = await req.formData();
  const action = String(form.get("action") || "");
  const b = await getBooking(id);
  if (!b) return NextResponse.json({ error: "not found" }, { status: 404 });
  const db = sql();

  try {
    switch (action) {
      case "delivered":
        await markJobDone(id, "dropoff");
        await db`update bookings set status = 'active', updated_at = now() where id = ${id}`;
        break;
      case "returned":
        await markJobDone(id, "dropoff");
        await markJobDone(id, "pickup");
        await db`update bookings set status = 'completed', updated_at = now() where id = ${id}`;
        break;
      case "hold":
        await placeDepositHold(b);
        break;
      case "release":
        await releaseDeposit(b);
        break;
      case "capture":
        await captureDeposit(b, Number(form.get("amount") || 0));
        break;
      case "cancel_refund":
        if (b.deposit_status === "held") await releaseDeposit(b);
        await refundRental(b);
        await db`update bookings set status = 'cancelled', updated_at = now() where id = ${id}`;
        await cancelDriverJobs(id);
        break;
      default:
        return NextResponse.json({ error: "unknown action" }, { status: 400 });
    }
  } catch (e) {
    const msg = encodeURIComponent((e as Error).message);
    return NextResponse.redirect(new URL(`/admin/${id}?error=${msg}`, req.url), 303);
  }
  return NextResponse.redirect(new URL(`/admin/${id}?ok=${action}`, req.url), 303);
}
