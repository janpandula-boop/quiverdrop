# Quiverdrop

Premium surfboard rental with drop-off and pick-up in Kuta, Lombok.
Next.js 16 (App Router) · Tailwind 4 · Postgres · Stripe · WhatsApp Cloud API · Vercel.

## What's in the MVP

- **Catalogue**: 10 boards across 3 categories (`src/lib/boards.ts`). Each size is a physical unit that bookings reserve.
- **Wave guide**: Kuta-area spots matched to boards (`src/lib/spots.ts`).
- **Booking**: pick dates and times (WITA), up to 4 boards, address and WhatsApp number. Live availability, with a 3-hour turnaround buffer between bookings of the same board.
- **Payment**: Stripe Checkout (cards only). The card is saved for off-session use.
- **Deposit**: IDR 5,000,000 **hold** (manual-capture PaymentIntent) placed automatically ~24h before drop-off. The admin releases it or charges damage from it. Stripe holds last ~7 days. Rentals longer than that need a renewal strategy (to do).
- **WhatsApp**: a confirmation on payment, plus reminders ~2h before drop-off and pick-up.
- **Admin** (`/admin`, basic auth): bookings list, mark delivered or returned, place, release or capture the deposit, and cancel with a refund.

Prices, deposit, lead times and time slots live in `src/lib/config.ts`.

## Setup

1. `cp .env.example .env.local` and fill it in.
2. Create the tables: `psql "$DATABASE_URL" -f db/schema.sql`
3. `npm install && npm run dev`

### Stripe
- Webhook endpoint: `https://<site>/api/stripe/webhook`
- Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.expired`
- Amounts are sent in IDR ×100 (Stripe treats IDR as two-decimal).

### Scheduled job
`GET /api/cron/run` every 15 minutes, with `Authorization: Bearer $CRON_SECRET` (or `?key=$CRON_SECRET`).
It places deposit holds, sends reminders and expires unpaid bookings.
`vercel.json` schedules this on Vercel. Vercel Hobby only allows daily crons, so either use Vercel Pro or a free external pinger such as cron-job.org.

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
