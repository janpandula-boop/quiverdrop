import { NextResponse } from "next/server";
import { runScheduledJobs } from "@/lib/bookings";

// Call every 15 minutes (Vercel Cron on Pro, or a free external cron like cron-job.org).
// Auth: "Authorization: Bearer $CRON_SECRET" (Vercel sends this automatically).
export async function GET(req: Request) {
  const auth = req.headers.get("authorization");
  const url = new URL(req.url);
  const secret = process.env.CRON_SECRET;
  if (!secret || (auth !== `Bearer ${secret}` && url.searchParams.get("key") !== secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const log = await runScheduledJobs();
  return NextResponse.json({ ok: true, log });
}
