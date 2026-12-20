import Link from "next/link";
import type { Board } from "@/lib/boards";
import { BoardImage } from "./BoardImage";
import { CATEGORY_LABEL } from "@/lib/boards";

export function BoardCard({ board }: { board: Board }) {
  const vols = board.sizes.map((s) => s.volume);
  return (
    <Link
      href={`/boards/${board.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-sand/60 ring-1 ring-black/5 transition hover:-translate-y-1 hover:bg-sand hover:shadow-xl hover:shadow-ink/5"
    >
      <div className="flex h-80 items-center justify-center bg-gradient-to-b from-sand to-foam/40 px-10 pt-6">
        <BoardImage board={board} className="h-full w-full transition duration-500 group-hover:scale-[1.04]" artClassName="h-full w-auto transition duration-500 group-hover:-rotate-3 group-hover:scale-[1.03]" />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="eyebrow text-reef">{CATEGORY_LABEL[board.category]}</p>
        <h3 className="mt-2 font-display text-3xl leading-tight">
          {board.brand} <span className="italic">{board.model}</span>
        </h3>
        <p className="mt-1 text-sm text-ink/70">{board.tagline}</p>
        <div className="mt-auto flex items-center justify-between pt-6 text-sm">
          <span className="text-ink/60">{Math.min(...vols) === Math.max(...vols) ? Math.min(...vols) : `${Math.min(...vols)}–${Math.max(...vols)}`} L · {board.sizes.length === 1 ? board.sizes[0].length : `${board.sizes.length} sizes`}</span>
          <span className="font-semibold text-ink group-hover:text-sun">View →</span>
        </div>
      </div>
    </Link>
  );
}
