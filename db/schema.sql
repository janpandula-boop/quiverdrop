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
  deposit_idr      integer,                            -- hold amount for this booking (null = DEPOSIT_IDR)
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

-- v3: driver jobs, WhatsApp message log, ops state (also applied automatically by src/lib/db.ts ensureSchema)
create table if not exists driver_jobs (
  id               uuid primary key default gen_random_uuid(),
  booking_id       uuid not null references bookings(id) on delete cascade,
  kind             text not null,                    -- dropoff | pickup
  scheduled_at     timestamptz not null,
  address          text not null,
  driver_phone     text,                             -- digits; from DRIVER_PHONE (one driver for now)
  driver_name      text,
  status           text not null default 'scheduled', -- scheduled | acked | on_the_way | done | problem | cancelled
  assigned_msg_at  timestamptz,                      -- new-job message sent to driver
  reminder_sent_at timestamptz,                      -- 60-min reminder sent to driver
  owner_preview_at timestamptz,                      -- 60-min summary sent to owner
  acked_at         timestamptz,
  on_way_at        timestamptz,
  done_at          timestamptz,
  problem_at       timestamptz,
  last_driver_msg    text,
  last_driver_msg_at timestamptz,
  customer_replied_at timestamptz,
  customer_reply      text,
  alert_no_ack_at     timestamptz,
  alert_not_left_at   timestamptz,
  alert_not_done_at   timestamptz,
  alert_customer_at   timestamptz,
  cancel_msg_at       timestamptz,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  unique (booking_id, kind)
);
create index if not exists driver_jobs_sched_idx on driver_jobs(scheduled_at);
create table if not exists wa_messages (
  id          uuid primary key default gen_random_uuid(),
  direction   text not null,          -- in | out
  phone       text not null,          -- digits
  role        text not null,          -- driver | owner | customer | unknown
  wamid       text,
  kind        text not null,          -- outbound: what it was (driver_job, owner_alert…); inbound: message type
  body        text,
  job_id      uuid references driver_jobs(id) on delete set null,
  booking_id  uuid references bookings(id) on delete set null,
  intent      text,                   -- inbound: classifier result
  created_at  timestamptz not null default now()
);
create index if not exists wa_messages_phone_idx on wa_messages(phone, created_at desc);
create unique index if not exists wa_messages_in_wamid_idx on wa_messages(wamid) where direction = 'in';
create table if not exists ops_state (
  key        text primary key,
  value      text,
  updated_at timestamptz not null default now()
);
