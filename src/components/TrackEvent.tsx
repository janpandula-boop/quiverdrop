"use client";

import { useEffect } from "react";
import { trackPurchase, trackViewBoard } from "@/lib/analytics";

type Item = { item_id: string; item_name: string; item_brand?: string; item_category?: string; price?: number; quantity?: number };

/** Fires view_item / ViewContent once when a board page mounts. */
export function TrackBoardView({ item }: { item: Item }) {
  useEffect(() => { trackViewBoard(item); }, [item.item_id]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Fires purchase / Purchase once per booking ref on the confirmation page. */
export function TrackPurchase({ bookingRef, items, value }: { bookingRef: string; items: Item[]; value: number }) {
  useEffect(() => { trackPurchase(bookingRef, items, value); }, [bookingRef]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
