# Quiverdrop

Premium surfboard rental with drop-off and pick-up in Kuta, Lombok.
Next.js 16 (App Router) · Tailwind 4 · Postgres (Neon) · Stripe · WhatsApp Cloud API · Netlify.

## What's in the MVP

- **Catalogue**: 10 boards across 3 categories (`src/lib/boards.ts`). Each size is a physical unit that bookings reserve.
- **Wave guide**: Kuta-area spots matched to boards (`src/lib/spots.ts`).
- **Booking**: pick dates and times (WITA), up to 4 boards, address and WhatsApp number. Live availability, with a 3-hour turnaround buffer between bookings of the same board.
- **Payment**: Stripe Checkout (cards only). The card is saved for off-session use.
- **Prices**: 300k/day, longboards 400k/day; 10% off 3+ days, 20% off 7+ days (all boards).
- **Deposit**: IDR 5,000,000 **hold** (IDR 8,000,000 if the booking includes a longboard) (manual-capture PaymentIntent) placed automatically ~24h before drop-off. The admin releases it or charges damage from it. Stripe holds last ~7 days. Rentals longer than that need a renewal strategy (to do).
- **WhatsApp**: a confirmation on payment, plus reminders ~2h before drop-off and pick-up.
- **Driver ops (WhatsApp)**: the driver gets each new job, a 7 PM run sheet for tomorrow and a reminder 1 hour before each job, all in Bahasa Indonesia. Any reply counts as acknowledging. Claude reads his replies (ok / on the way / done / problem / unclear) and a problem goes straight to the owner. The owner also gets a summary 1 hour before each drop-off and alerts when the driver goes quiet, hasn't finished 30 min after the slot, or a customer hasn't replied. See "Driver ops" below.
- **Admin** (`/admin`, basic auth): bookings list, mark delivered or returned, place, release or capture the deposit, and cancel with a refund.

Prices, deposit, lead times and time slots live in `src/lib/config.ts`.

## Deploy on Netlify

1. **Database:** create a free project at [neon.tech](https://neon.tech) (region: Singapore). Copy the connection string, then run `db/schema.sql` in Neon's SQL editor.
2. **Site:** Netlify → Add new project → Import from GitHub → `quiverdrop`. Netlify detects Next.js, so keep the defaults.
3. **Environment variables:** Site configuration → Environment variables. Add everything in `.env.example`, and set `NEXT_PUBLIC_SITE_URL` to the site URL.
4. **Stripe webhook:** add an endpoint at `https://<site>/api/stripe/webhook` with the events below, then put its signing secret in `STRIPE_WEBHOOK_SECRET`.
5. Redeploy. Domain: Domain management → add `quiverdrop.<tld>`.

## Local setup

1. `cp .env.example .env.local` and fill it in.
2. Create the tables: `psql "$DATABASE_URL" -f db/schema.sql`
3. `npm install && npm run dev`

### Stripe
- Webhook endpoint: `https://<site>/api/stripe/webhook`
- Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`
- Amounts are sent in IDR ×100 (Stripe treats IDR as two-decimal).

### Scheduled job
`netlify/functions/scheduled-jobs.mts` is a Netlify Scheduled Function. Every 15 minutes it calls
`GET /api/cron/run` with `Authorization: Bearer $CRON_SECRET`, which places deposit holds, sends reminders
and expires unpaid bookings. It runs only on the published production deploy. Check it under
Netlify → Logs → Functions → `scheduled-jobs`. You can also trigger it by hand:
`curl -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/run`

### WhatsApp templates
Create these in WhatsApp Manager (category: Utility) and wait for approval. Without `WHATSAPP_TOKEN`, messages are only logged.

| Name | Body |
|---|---|
| `quiverdrop_booking_confirmed` | Hi {{1}}, your Quiverdrop booking {{2}} is confirmed 🤙 Boards: {{3}}. Drop-off: {{4}}. Pick-up: {{5}}. We'll message you before each one. |
| `quiverdrop_dropoff_reminder` | Hi {{1}}, your boards are on the way! Drop-off at {{2}} to {{3}}. Please make sure someone is there to receive them, or reply with where to leave them. |
| `quiverdrop_pickup_reminder` | Hi {{1}}, we're collecting your boards at {{2}} from {{3}}. Please have them ready or tell us where to find them. Thanks for surfing with Quiverdrop! |

| `quiverdrop_driver_job` (Indonesian, `id`) | 🏄 Tugas baru: {{1}} papan. Booking {{2}}, {{3}}. Alamat: {{4}}. Tamu: {{5}}. Papan: {{6}}. Catatan: {{7}}. Balas OK kalau siap. — Quick replies: `OK 👍`, `Ada masalah` |
| `quiverdrop_driver_runsheet` (`id`) | 📋 Jadwal besok, {{1}}: {{2}}. Balas OK kalau sudah baca. — Quick replies: `OK 👍`, `Ada masalah` |
| `quiverdrop_driver_reminder` (`id`) | ⏰ 1 jam lagi: {{1}} {{2}} jam {{3}}. Alamat: {{4}}. Tamu: {{5}}. Balas kalau sudah jalan, dan kirim foto papan dengan tamu kalau sudah selesai. — Quick replies: `Sudah jalan 🛵`, `Ada masalah` |
| `quiverdrop_driver_cancelled` (`id`) | ❌ Tugas dibatalkan: {{1}} {{2}}, {{3}}. Tidak perlu datang. Terima kasih! |
| `quiverdrop_owner_alert` (`en`) | Quiverdrop ops update for {{1}}: {{2}} Reply to this chat to get the next updates as normal messages. |

Templates are only needed when the person hasn't written to the business number in the last 24 hours; otherwise the app sends a nicer multi-line text message. Template parameters can't contain line breaks, so lists are joined with `·` and `|`.

### Driver ops
Code: `src/lib/driver.ts` (jobs, messages, alerts), `src/lib/classify.ts` (reading replies), `src/app/api/whatsapp/webhook/route.ts` (incoming messages).

- **Jobs**: each paid booking gets a drop-off and a pick-up job (`driver_jobs`). One driver for now (`DRIVER_PHONE`); each job stores the driver's number so more drivers can be added later.
- **Driver gets**: the new-job message right after payment (held until 6 AM if booked at night), tomorrow's run sheet at 7 PM, and a reminder 1 hour before each job.
- **Driver replies**: any reply counts as acknowledging (text, emoji, photo, location, voice note). Text is read by Claude (`ANTHROPIC_API_KEY`, model `claude-opus-5-5`, low effort); without a key, or if the call fails, a Bahasa/English keyword list is used. If a message could be either ok or a problem, it's treated as a problem. A photo near the job time, or "selesai"/"done", marks the job done and moves the booking to active (drop-off) or completed (pick-up). Swipe-replying to a job message links the reply to that job.
- **Owner gets** (`OWNER_PHONE`): a summary 1 hour before each drop-off (driver acknowledged? customer replied?); an instant 🚨 alert when the driver reports a problem; ⚠ alerts if the driver hasn't replied 15 min after a job message or the run sheet, has been silent since the 1-hour reminder 20 min before the slot, or hasn't said done 30 min after it; a ⏳ alert if the customer hasn't replied to their reminder 30 min before; ✅ when a job is done. Every customer message (and messages from unknown numbers) is forwarded too, because a Cloud API number has no inbox of its own.
- Timings live in `src/lib/config.ts`. Alerts can be up to 15 minutes late because the scheduled job runs every 15 minutes.
- **Webhook**: Meta App → WhatsApp → Configuration → Webhook. Callback URL `https://<site>/api/whatsapp/webhook`, verify token = `WHATSAPP_VERIFY_TOKEN` (defaults to `quiverdrop`; it only guards the one-time handshake), subscribe to `messages`. Requests are checked against `WHATSAPP_APP_SECRET`.
- The booking page in `/admin` shows each job's status and the WhatsApp log.

## Before launch
- Replace board illustrations with real photos and real dims.
- Have a local surfer review the wave guide.
- Write the rental terms page (deposit, damage, cancellation).
