import postgres from "postgres";

declare global {
  var __sql: ReturnType<typeof postgres> | undefined;
}

function create() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return postgres(url, { ssl: url.includes("localhost") ? false : "require", max: 5, prepare: false });
}

export function sql() {
  if (!globalThis.__sql) globalThis.__sql = create();
  return globalThis.__sql;
}

// Idempotent migrations, run once per server instance before writes that need them.
let schemaReady: Promise<void> | undefined;
export function ensureSchema() {
  schemaReady ??= (async () => {
    const db = sql();
    await db`alter table booking_items add column if not exists fin_id text`;
    await db`alter table booking_items add column if not exists fin_label text`;
    await db`alter table bookings add column if not exists terms_version text`;
    await db`alter table bookings add column if not exists whatsapp_consent boolean not null default false`;
    await db`create index if not exists booking_items_fin_idx on booking_items(fin_id)`;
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
