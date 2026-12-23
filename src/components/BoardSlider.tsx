"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Board } from "@/lib/boards";
import { BoardCard } from "./BoardCard";

/** One horizontal, swipeable row of board cards (one row per category on the quiver). */
export function BoardSlider({ boards, label }: { boards: Board[]; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    update();
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update]);

  const scrollBy = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>("[data-slide]");
    const step = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={ref}
        onScroll={update}
        role="region"
        aria-label={`${label}: scroll for more boards`}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-6 overflow-x-auto px-5 pb-6 pt-3 md:-mx-8 md:scroll-px-8 md:px-8"
      >
        {boards.map((b, i) => (
          <div key={b.slug} data-slide className="w-[80%] shrink-0 snap-start [&>div]:h-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)]">
            <BoardCard board={b} index={i} />
          </div>
        ))}
      </div>

      {(canPrev || canNext) && (
        <div className="mt-1 flex justify-end gap-2">
          <ArrowButton dir={-1} disabled={!canPrev} onClick={() => scrollBy(-1)} />
          <ArrowButton dir={1} disabled={!canNext} onClick={() => scrollBy(1)} />
        </div>
      )}
    </div>
  );
}

function ArrowButton({ dir, disabled, onClick }: { dir: 1 | -1; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === 1 ? "Next boards" : "Previous boards"}
      className="flex h-11 w-11 items-center justify-center rounded-full bg-ink text-foam transition hover:bg-sun disabled:cursor-default disabled:bg-ink/10 disabled:text-ink/30"
    >
      <svg viewBox="0 0 20 20" className={`h-4 w-4 ${dir === -1 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 10h12M11 5l5 5-5 5" />
      </svg>
    </button>
  );
}
