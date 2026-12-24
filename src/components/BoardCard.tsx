import Link from "next/link";
import type { Board } from "@/lib/boards";
import { BoardImage } from "./BoardImage";
import { Arrow } from "./Arrow";
import { CATEGORY_LABEL } from "@/lib/boards";
import { SPOTS } from "@/lib/spots";

export function BoardCard({ board, index = 0 }: { board: Board; index?: number }) {
  const vols = board.sizes.map((s) => s.volume);
  const spots = board.waves.map((w) => SPOTS.find((s) => s.slug === w)?.name).filter(Boolean).slice(0, 3);
  return (
    // Outer div carries the scroll reveal so it doesn't fight the card's own hover lift.
    <div data-reveal style={{ "--d": index % 4 } as React.CSSProperties}>
      <Link
        href={`/boards/${board.slug}`}
        className="lift group relative flex h-full flex-col overflow-hidden rounded-3xl bg-sand/60 ring-1 ring-black/5 hover:bg-sand"
      >
        <div className="relative flex h-80 items-center justify-center overflow-hidden bg-gradient-to-b from-sand to-foam/40 px-10 py-5">
          {/* Soft glow that swells behind the board on hover. */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 scale-50 rounded-full bg-white/70 opacity-0 blur-2xl transition duration-700 group-hover:scale-100 group-hover:opacity-100" />
          <BoardImage
            board={board}
            fit
            className="relative h-full transition duration-700 ease-out group-hover:-rotate-2 group-hover:scale-[1.06]"
            artClassName="relative h-full w-auto transition duration-700 ease-out group-hover:-rotate-3 group-hover:scale-[1.06]"
          />
          {board.isNew && (
            <span className="absolute left-4 top-4 rounded-full bg-sun px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-white shadow-sm">New drop</span>
          )}
          {spots.length > 0 && (
            <div className="absolute inset-x-0 bottom-0 flex flex-wrap justify-center gap-1.5 p-3 opacity-0 transition duration-500 ease-out translate-y-3 group-hover:translate-y-0 group-hover:opacity-100">
              {spots.map((s) => (
                <span key={s} className="rounded-full bg-ink/85 px-2.5 py-1 text-[11px] font-medium text-foam backdrop-blur">{s}</span>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col p-6">
          <p className="eyebrow text-reef">{CATEGORY_LABEL[board.category]}</p>
          <h3 className="mt-2 font-display text-3xl leading-tight">
            {board.brand} <span className="italic">{board.model}</span>
          </h3>
          <p className="mt-1 text-sm text-ink/70">{board.tagline}</p>
          <div className="mt-auto flex items-center justify-between pt-6 text-sm">
            <span className="text-ink/60">{Math.min(...vols) === Math.max(...vols) ? Math.min(...vols) : `${Math.min(...vols)}–${Math.max(...vols)}`} L · {board.sizes.length === 1 ? board.sizes[0].length : `${board.sizes.length} sizes`}</span>
            <span className="flex items-center gap-1.5 font-semibold text-ink transition-colors group-hover:text-sun">View <Arrow /></span>
          </div>
        </div>
      </Link>
    </div>
  );
}
