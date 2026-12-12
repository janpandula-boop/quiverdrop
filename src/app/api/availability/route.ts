import { NextResponse } from "next/server";
import { bookedItems } from "@/lib/availability";
import { localToDate } from "@/lib/pricing";

export async function GET(req: Request) {
  const u = new URL(req.url);
  const from = u.searchParams.get("from");
  const to = u.searchParams.get("to");
  const fromTime = u.searchParams.get("fromTime") || "08:00";
  const toTime = u.searchParams.get("toTime") || "17:00";
  if (!from || !to) return NextResponse.json({ error: "from and to required" }, { status: 400 });
  try {
    const { units, fins } = await bookedItems(localToDate(from, fromTime), localToDate(to, toTime));
    return NextResponse.json({ booked: [...units], bookedFins: [...fins] });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ booked: [], bookedFins: [], warning: "availability unavailable" });
  }
}
