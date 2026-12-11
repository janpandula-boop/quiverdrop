import type { Config } from "@netlify/functions";

// Netlify Scheduled Function: every 15 minutes, call the app's job endpoint, which
// places deposit holds, sends WhatsApp reminders and expires unpaid bookings.
// Scheduled functions only run on the published (production) deploy.
export default async () => {
  const base = process.env.URL; // set by Netlify to the site's main URL
  const secret = process.env.CRON_SECRET;
  if (!base || !secret) {
    console.error("scheduled-jobs: URL or CRON_SECRET missing");
    return;
  }
  const res = await fetch(`${base}/api/cron/run`, { headers: { Authorization: `Bearer ${secret}` } });
  console.log(`scheduled-jobs: ${res.status} ${await res.text()}`);
};

export const config: Config = {
  schedule: "*/15 * * * *",
};
