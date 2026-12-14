import type { Metadata } from "next";
import { BOARDS, CATEGORY_BLURB, CATEGORY_LABEL, type Category } from "@/lib/boards";
import { BoardCard } from "@/components/BoardCard";

export const metadata: Metadata = { title: "The Quiver" };

const VOLS = BOARDS.flatMap((b) => b.sizes.map((s) => s.volume));
const VOL_MIN = Math.floor(Math.min(...VOLS));
const VOL_MAX = Math.ceil(Math.max(...VOLS));

export default function BoardsPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
      <p className="eyebrow text-reef">The quiver</p>
      <h1 className="mt-3 font-display text-6xl leading-tight">{BOARDS.length} boards. Every condition.</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink/70">
        Premium shortboards and grovelers from {VOL_MIN} to {VOL_MAX} litres, picked for the waves around Kuta. Each one arrives waxed, with fins and a leash.
      </p>
      <nav className="mt-10 flex flex-wrap gap-2">
        {(["groveler", "everyday", "indo"] as Category[]).map((c) => (
          <a key={c} href={`#${c}`} className="rounded-full bg-sand px-4 py-2 text-sm font-medium hover:bg-ink hover:text-foam">
            {CATEGORY_LABEL[c]}
          </a>
        ))}
      </nav>
      {(["groveler", "everyday", "indo"] as Category[]).map((cat) => (
        <section key={cat} id={cat} className="scroll-mt-24 pt-16">
          <h2 className="font-display text-4xl">{CATEGORY_LABEL[cat]}</h2>
          <p className="mt-2 max-w-xl text-ink/60">{CATEGORY_BLURB[cat]}</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BOARDS.filter((b) => b.category === cat).map((b) => <BoardCard key={b.slug} board={b} />)}
          </div>
        </section>
      ))}
    </div>
  );
}
