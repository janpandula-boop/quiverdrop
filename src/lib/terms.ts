import { DEPOSIT_IDR, LONGBOARD_DEPOSIT_IDR } from "./config";

const n = (x: number) => new Intl.NumberFormat("en-US").format(x);

// Bump this whenever the terms change. It's stored with every booking.
export const TERMS_VERSION = "2026-12-20";

export type DamageRow = { item: string; examples: string; charge: string; amount?: number };

// Charges are deducted from the deposit hold. Confirmed by Jan 2026-12-12.
export const DAMAGE_TABLE: DamageRow[] = [
  {
    item: "Normal wear",
    examples: "Wax marks, light pressure dents, small scratches that don't break the glass",
    charge: "Free",
  },
  {
    item: "Minor ding",
    examples: "Small ding or crack through the glass (up to about 2 cm), no water damage",
    charge: "IDR 350,000 per ding",
    amount: 350_000,
  },
  {
    item: "Major crack or damage",
    examples: "Larger cracks, rail, nose or tail damage, delamination, a broken or loose fin box, water-logged foam",
    charge: "IDR 600,000",
    amount: 600_000,
  },
  {
    item: "Single fin lost or badly damaged",
    examples: "A fin lost in the water, snapped, or broken at the base",
    charge: "IDR 800,000 per fin",
    amount: 800_000,
  },
  {
    item: "Full fin set lost",
    examples: "All fins of a set lost or returned unusable",
    charge: "IDR 1,500,000 per set",
    amount: 1_500_000,
  },
  {
    item: "Irreparable damage",
    examples: "A crease, a snapped board, or damage a shaper can't repair to a rideable standard",
    charge: `Full deposit: IDR ${n(DEPOSIT_IDR)}, or IDR ${n(LONGBOARD_DEPOSIT_IDR)} for a longboard`,
    amount: DEPOSIT_IDR,
  },
  {
    item: "Board lost or stolen",
    examples: "Board not returned at pick-up",
    charge: `Full deposit, plus the remaining replacement value invoiced separately`,
  },
];
