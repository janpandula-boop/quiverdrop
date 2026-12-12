-- Quiverdrop database schema (Postgres). Run once: psql "$DATABASE_URL" -f db/schema.sql

create table if not exists bookings (
  id               uuid primary key default gen_random_uuid(),
  ref              text unique not null,               -- short human ref, e.g. QD-7K3F
  status           text not null default 'pending',    -- pending | confirmed | active | completed | cancelled
  customer_name    text not null,
  customer_email   text not null,
  customer_phone   text not null,                      -- WhatsApp number, E.164
  dropoff_at       timestamptz not null,
  dropoff_address  text not null,
  pickup_at        timestamptz not null,
  pickup_address   text not null,
  notes            text,
  days             int not null,
  rental_total_idr bigint not null,
  stripe_checkout_session_id text,
  stripe_customer_id         text,
  stripe_payment_method_id   text,
  stripe_rental_payment_intent_id text,
  deposit_status   text not null default 'none',       -- none | held | failed | released | captured
  deposit_payment_intent_id text,
  deposit_held_at  timestamptz,
  deposit_error    text,
  confirm_msg_sent_at   timestamptz,
  dropoff_reminder_sent_at timestamptz,
  pickup_reminder_sent_at  timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create table if not exists booking_items (
  id         uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings(id) on delete cascade,
  unit_id    text not null,          -- matches BoardSize.unitId in src/lib/boards.ts
  board_slug text not null,
  label      text not null,          -- e.g. "Pyzel Phantom 6'0\" (31.2 L)"
  price_idr  bigint not null
);

create index if not exists booking_items_unit_idx on booking_items(unit_id);
create index if not exists bookings_status_idx on bookings(status);
create index if not exists bookings_dropoff_idx on bookings(dropoff_at);

-- v2: fins, T&C acceptance, WhatsApp consent (also applied automatically by src/lib/db.ts ensureSchema)
alter table booking_items add column if not exists fin_id text;
alter table booking_items add column if not exists fin_label text;
alter table bookings add column if not exists terms_version text;
alter table bookings add column if not exists whatsapp_consent boolean not null default false;
create index if not exists booking_items_fin_idx on booking_items(fin_id);
