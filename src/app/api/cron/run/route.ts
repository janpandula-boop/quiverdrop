import { NextResponse } from "next/server";
import { runScheduledJobs } from "@/lib/bookings";

// Called every 15 minutes by the Netlify scheduled function (netlify/functions/scheduled-jobs.mts).
// Auth: "Authorization: Bearer $CRON_SECRET" or "?key=$CRON_SECRET".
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
