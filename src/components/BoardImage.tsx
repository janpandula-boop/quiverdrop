"use client";

import { useState } from "react";
import type { Board } from "@/lib/boards";
import { BoardArt } from "./BoardArt";

/** Product photo when we have one (falls back to the illustration if it fails to load). */
export function BoardImage({ board, className = "", artClassName = "" }: { board: Board; className?: string; artClassName?: string }) {
  const [failed, setFailed] = useState(false);
  if (!board.photo || failed) return <BoardArt board={board} className={artClassName || className} />;
  return (
    // Plain <img>: photos are hot-linked from the brands' CDNs.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={board.photo.src}
      alt={`${board.brand} ${board.model} surfboard`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-contain mix-blend-multiply ${className}`}
    />
  );
}
