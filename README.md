# Quiverdrop

Premium surfboard rental with drop-off and pick-up in Kuta, Lombok.
Next.js 16 (App Router) · Tailwind 4 · Postgres (Neon) · Stripe · WhatsApp Cloud API · Netlify.

## What's in the MVP

- **Catalogue**: 10 boards across 3 categories (`src/lib/boards.ts`). Each size is a physical unit that bookings reserve.
- **Wave guide**: Kuta-area spots matched to boards (`src/lib/spots.ts`).
- **Booking**: pick dates and times (WITA), up to 4 boards, address and WhatsApp number. Live availability, with a 3-hour turnaround buffer between bookings of the same board.
- **Payment**: Stripe Checkout (cards only). The card is saved for off-session use.
- **Deposit**: IDR 5,000,000 **hold** (manual-capture PaymentIntent) placed automatically ~24h before drop-off. The admin releases it or charges damage from it. Stripe holds last ~7 days. Rentals longer than that need a renewal strategy (to do).
- **WhatsApp**: a confirmation on payment, plus reminders ~2h before drop-off and pick-up.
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

## Before launch
- Replace board illustrations with real photos and real dims.
- Have a local surfer review the wave guide.
- Write the rental terms page (deposit, damage, cancellation).
