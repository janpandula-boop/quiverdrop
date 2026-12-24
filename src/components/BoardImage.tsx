"use client";

import { useState } from "react";
import type { Board } from "@/lib/boards";
import { BoardArt } from "./BoardArt";

type Props = {
  board: Board;
  className?: string;
  artClassName?: string;
  side?: "deck" | "bottom";
  /** Crop to the deck itself so it fills the full height given by className (cards). */
  fit?: boolean;
};

/** Product photo when we have one (falls back to the illustration if it fails to load). */
export function BoardImage({ board, className = "", artClassName = "", side = "deck", fit = false }: Props) {
  const [failed, setFailed] = useState(false);
  const photo = board.photo;
  if (!photo || failed) return <BoardArt board={board} className={artClassName || className} />;

  const look = photo.cutout ? "drop-shadow-[0_10px_14px_rgba(31,42,51,0.28)]" : "mix-blend-multiply";
  // Push near-white studio backgrounds to pure white so the multiply blend hides them completely
  // and every card reads as the board alone on sand. Cut-outs need no help.
  const lift = photo.cutout ? "" : photo.offWhite ? "brightness-[1.08] contrast-[1.06]" : "brightness-[1.03] contrast-[1.04]";
  const img = {
    src: side === "bottom" && photo.bottomSrc ? photo.bottomSrc : photo.src,
    alt: `${board.brand} ${board.model} surfboard${side === "bottom" ? ", bottom" : ""}`,
    loading: "lazy" as const,
    onError: () => setFailed(true),
  };

  // Plain <img>: photos are hot-linked from the brands' CDNs.
  if (fit && photo.frame && side === "deck") {
    const [W, H] = photo.frame.size;
    const [x, y, w, h] = photo.frame.board;
    return (
      <div className={`overflow-hidden ${look} ${className}`} style={{ aspectRatio: `${w} / ${h}` }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- alt is in img */}
        <img
          {...img}
          className={`max-w-none ${lift}`}
          style={{
            width: `${(W / w) * 100}%`,
            height: `${(H / h) * 100}%`,
            transform: `translate(${(-x / W) * 100}%, ${(-y / H) * 100}%)`,
          }}
        />
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- alt is in img
  return <img {...img} className={`object-contain ${look} ${lift} ${className}`} />;
}
