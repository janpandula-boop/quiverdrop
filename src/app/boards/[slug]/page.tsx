import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BOARDS, CATEGORY_LABEL, getBoard } from "@/lib/boards";
import { getSpot } from "@/lib/spots";
import { BoardImage } from "@/components/BoardImage";
import { HaveQuestions } from "@/components/HaveQuestions";
import { BoardCard } from "@/components/BoardCard";
import { DAY_RATE_IDR, LONGBOARD_DAY_RATE_IDR, LONGBOARD_DEPOSIT_IDR } from "@/lib/config";
import { idrShort } from "@/lib/format";
import { TrackBoardView } from "@/components/TrackEvent";

export function generateStaticParams() {
  return BOARDS.map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/boards/[slug]">): Promise<Metadata> {
  const b = getBoard((await params).slug);
  return b ? { title: `${b.brand} ${b.model}`, description: b.description } : {};
}

export default async function BoardPage({ params }: PageProps<"/boards/[slug]">) {
  const board = getBoard((await params).slug);
  if (!board) notFound();
  const related = BOARDS.filter((b) => b.category === board.category && b.slug !== board.slug).slice(0, 3);

  return (
    <>
      <TrackBoardView item={{ item_id: board.slug, item_name: `${board.brand} ${board.model}`, item_brand: board.brand, item_category: CATEGORY_LABEL[board.category], price: board.category === "longboard" ? LONGBOARD_DAY_RATE_IDR : DAY_RATE_IDR }} />
      <section className="mx-auto grid max-w-7xl gap-12 px-5 py-14 md:grid-cols-[1fr_1.1fr] md:px-8">
        <div className="flex flex-col items-center justify-center rounded-[2rem] bg-sand/60 p-6 ring-1 ring-black/5 sm:p-10">
          <div className={`grid w-full justify-items-center gap-4 ${board.photo?.bottomSrc ? "grid-cols-2" : ""}`}>
            <BoardImage board={board} className="h-[34rem] w-full" artClassName="h-[34rem] w-auto" />
            {board.photo?.bottomSrc && <BoardImage board={board} side="bottom" className="h-[34rem] w-full" />}
          </div>
          {board.photo?.caption && <p className="mt-6 text-center text-xs text-ink/60">{board.photo.caption}</p>}
        </div>
        <div>
          <Link href="/boards" className="text-sm text-ink/60 hover:text-ink">← The quiver</Link>
          <p className="eyebrow mt-6 text-reef">{CATEGORY_LABEL[board.category]}</p>
          <h1 className="mt-3 font-display text-6xl leading-none">
            {board.brand}<br /><span className="italic">{board.model}</span>
          </h1>
          <p className="mt-4 text-xl text-ink/70">{board.tagline}</p>
          <p className="mt-6 leading-relaxed text-ink/80">{board.description}</p>

          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-black/10 py-6 text-sm">
            <div><dt className="text-ink/50">Conditions</dt><dd className="mt-1 font-medium">{board.conditions}</dd></div>
            <div><dt className="text-ink/50">Rider</dt><dd className="mt-1 font-medium">{board.rider}</dd></div>
            <div><dt className="text-ink/50">Fins</dt><dd className="mt-1 font-medium">{board.fins}</dd></div>
            <div><dt className="text-ink/50">Price</dt><dd className="mt-1 font-medium">{idrShort(board.category === "longboard" ? LONGBOARD_DAY_RATE_IDR : DAY_RATE_IDR)} / day, delivered</dd>
              <dd className="mt-1 text-xs text-ink/60">10% off 3+ days, 20% off 7+ days</dd>
              {board.category === "longboard" && <dd className="mt-1 text-xs text-ink/60">{idrShort(LONGBOARD_DEPOSIT_IDR)} deposit hold</dd>}</div>
          </dl>

          <h2 className="mt-8 text-sm font-semibold">Sizes in stock</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {board.sizes.map((s) => (
              <Link
                key={s.unitId}
                href={`/book?unit=${s.unitId}`}
                className="rounded-2xl bg-white p-4 ring-1 ring-black/10 transition hover:ring-2 hover:ring-ink"
              >
                <p className="font-display text-2xl">{s.length}</p>
                <p className="text-xs text-ink/60">{s.dims}</p>
                <p className="mt-2 text-sm font-semibold">{s.volume} L</p>
              </Link>
            ))}
          </div>

          <h2 className="mt-8 text-sm font-semibold">Where it goes off around Lombok</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {board.waves.map((w) => {
              const s = getSpot(w);
              return s ? (
                <li key={w}>
                  <Link href={`/waves#${w}`} className="inline-block rounded-full bg-sea px-4 py-2 text-sm text-foam hover:bg-ink">{s.name}</Link>
                </li>
              ) : null;
            })}
          </ul>

          <Link href={`/book?unit=${board.sizes[1]?.unitId ?? board.sizes[0].unitId}`} className="btn btn-sun mt-10 w-full sm:w-auto">
            Book the {board.model}
          </Link>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-5 pb-24 md:px-8">
          <h2 className="font-display text-4xl">Also in {CATEGORY_LABEL[board.category].toLowerCase()}</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((b, i) => <BoardCard key={b.slug} board={b} index={i} />)}
          </div>
        </section>
      )}
      <div className="mx-auto max-w-7xl px-5 pb-24 md:px-8">
        <HaveQuestions />
      </div>
    </>
  );
}
