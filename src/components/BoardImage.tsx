"use client";

import { useState } from "react";
import type { Board } from "@/lib/boards";
import { BoardArt } from "./BoardArt";

/** Product photo when we have one (falls back to the illustration if it fails to load). */
export function BoardImage({ board, className = "", artClassName = "", side = "deck" }: { board: Board; className?: string; artClassName?: string; side?: "deck" | "bottom" }) {
  const [failed, setFailed] = useState(false);
  if (!board.photo || failed) return <BoardArt board={board} className={artClassName || className} />;
  return (
    // Plain <img>: photos are hot-linked from the brands' CDNs.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={side === "bottom" && board.photo.bottomSrc ? board.photo.bottomSrc : board.photo.src}
      alt={`${board.brand} ${board.model} surfboard${side === "bottom" ? ", bottom" : ""}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-contain ${board.photo.cutout ? "drop-shadow-[0_10px_14px_rgba(31,42,51,0.28)]" : "mix-blend-multiply"} ${className}`}
    />
  );
}
