"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Board } from "@/lib/boards";
import { BoardCard } from "./BoardCard";

/**
 * One horizontal, swipeable row of board cards (one row per category on the quiver).
 * Card widths always leave half a card showing at the edge, so it's obvious there are more.
 */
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
        style={{
          // Soften whichever edge has more boards behind it.
          maskImage: `linear-gradient(to right, ${canPrev ? "transparent" : "#000"}, #000 2.5rem, #000 calc(100% - 2.5rem), ${canNext ? "transparent" : "#000"})`,
        }}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-6 overflow-x-auto px-5 pb-6 pt-3 md:-mx-8 md:scroll-px-8 md:px-8"
      >
        {boards.map((b, i) => (
          <div key={b.slug} data-slide className="w-[66%] shrink-0 snap-start [&>div]:h-full sm:w-[calc((100%-48px)/2.5)] lg:w-[calc((100%-72px)/3.5)]">
            <BoardCard board={b} index={i} />
          </div>
        ))}
      </div>

      {(canPrev || canNext) && (
        <>
          <ArrowButton dir={-1} disabled={!canPrev} onClick={() => scrollBy(-1)} />
          <ArrowButton dir={1} disabled={!canNext} onClick={() => scrollBy(1)} />
        </>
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
      className={`absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink text-foam shadow-lg transition hover:bg-sun disabled:pointer-events-none disabled:opacity-0 md:h-12 md:w-12 ${dir === -1 ? "-left-3 md:-left-6" : "-right-3 md:-right-6"}`}
    >
      <svg viewBox="0 0 20 20" className={`h-4 w-4 ${dir === -1 ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 10h12M11 5l5 5-5 5" />
      </svg>
    </button>
  );
}
