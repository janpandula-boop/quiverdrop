import postgres from "postgres";

declare global {
  var __sql: ReturnType<typeof postgres> | undefined;
}

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return postgres(url, { ssl: url.includes("localhost") ? false : "require", max: 5, prepare: false, onnotice: () => {} });
}

export function sql() {
  if (!globalThis.__sql) globalThis.__sql = create();
  return globalThis.__sql;
}

// v3 driver ops tables (same SQL as in db/schema.sql)
export const DRIVER_SCHEMA = `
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
`;

// Idempotent migrations, run once per server instance before writes that need them.
let schemaReady: Promise<void> | undefined;
export function ensureSchema() {
  schemaReady ??= (async () => {
    const db = sql();
    await db`alter table booking_items add column if not exists fin_id text`;
    await db`alter table booking_items add column if not exists fin_label text`;
    await db`alter table bookings add column if not exists terms_version text`;
    await db`alter table bookings add column if not exists whatsapp_consent boolean not null default false`;
    await db`alter table bookings add column if not exists deposit_idr integer`; // null = old booking, use DEPOSIT_IDR
    await db`create index if not exists booking_items_fin_idx on booking_items(fin_id)`;
    // v3: driver jobs + WhatsApp message log
    await db.unsafe(DRIVER_SCHEMA);
  })().catch((e) => {
    schemaReady = undefined;
    throw e;
  });
  return schemaReady;
}

export type BookingRow = {
  id: string;
  ref: string;
  status: "pending" | "confirmed" | "active" | "completed" | "cancelled";
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  dropoff_at: Date;
  dropoff_address: string;
  pickup_at: Date;
  pickup_address: string;
  notes: string | null;
  days: number;
  rental_total_idr: string;
  stripe_checkout_session_id: string | null;
  stripe_customer_id: string | null;
  stripe_payment_method_id: string | null;
  stripe_rental_payment_intent_id: string | null;
  deposit_status: "none" | "held" | "failed" | "released" | "captured";
  deposit_payment_intent_id: string | null;
  deposit_held_at: Date | null;
  deposit_error: string | null;
  deposit_idr: number | null;
  confirm_msg_sent_at: Date | null;
  dropoff_reminder_sent_at: Date | null;
  pickup_reminder_sent_at: Date | null;
  created_at: Date;
  terms_version: string | null;
  whatsapp_consent: boolean;
};

export type BookingItemRow = {
  id: string;
  booking_id: string;
  unit_id: string;
  board_slug: string;
  label: string;
  price_idr: string;
  fin_id: string | null;
  fin_label: string | null;
};

export type DriverJobRow = {
  id: string;
  booking_id: string;
  kind: "dropoff" | "pickup";
  scheduled_at: Date;
  address: string;
  driver_phone: string | null;
  driver_name: string | null;
  status: "scheduled" | "acked" | "on_the_way" | "done" | "problem" | "cancelled";
  assigned_msg_at: Date | null;
  reminder_sent_at: Date | null;
  owner_preview_at: Date | null;
  acked_at: Date | null;
  on_way_at: Date | null;
  done_at: Date | null;
  problem_at: Date | null;
  last_driver_msg: string | null;
  last_driver_msg_at: Date | null;
  customer_replied_at: Date | null;
  customer_reply: string | null;
  alert_no_ack_at: Date | null;
  alert_not_left_at: Date | null;
  alert_not_done_at: Date | null;
  alert_customer_at: Date | null;
  cancel_msg_at: Date | null;
  created_at: Date;
};

export type WaMessageRow = {
  id: string;
  direction: "in" | "out";
  phone: string;
  role: string;
  wamid: string | null;
  kind: string;
  body: string | null;
  job_id: string | null;
  booking_id: string | null;
  intent: string | null;
  created_at: Date;
};
