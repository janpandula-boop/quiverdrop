import type { Metadata } from "next";
import { BOARDS, CATEGORIES, CATEGORY_BLURB, CATEGORY_LABEL } from "@/lib/boards";
import { BoardCard } from "@/components/BoardCard";
import { Arrow } from "@/components/Arrow";
import { HaveQuestions } from "@/components/HaveQuestions";
import { whatsappLink } from "@/lib/config";

export const metadata: Metadata = { title: "The Quiver" };

const VOLS = BOARDS.filter((b) => b.category !== "longboard").flatMap((b) => b.sizes.map((s) => s.volume));
const VOL_MIN = Math.floor(Math.min(...VOLS));
const VOL_MAX = Math.ceil(Math.max(...VOLS));

export default function BoardsPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-16 md:px-8">
      <p className="eyebrow text-reef">The quiver</p>
      <h1 className="mt-3 font-display text-6xl leading-tight">{BOARDS.length} boards. Every condition.</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink/70">
        Premium shortboards and grovelers from {VOL_MIN} to {VOL_MAX} litres, plus a classic log, picked for the waves around Kuta. Each one arrives waxed, with fins and a leash.
      </p>
      <nav className="mt-10 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <a key={c} href={`#${c}`} className="rounded-full bg-sand px-4 py-2 text-sm font-medium transition duration-300 hover:-translate-y-0.5 hover:bg-ink hover:text-foam">
            {CATEGORY_LABEL[c]}
          </a>
        ))}
      </nav>
      {CATEGORIES.map((cat) => (
        <section key={cat} id={cat} className="scroll-mt-24 pt-16">
          <h2 className="font-display text-4xl">{CATEGORY_LABEL[cat]}</h2>
          <p className="mt-2 max-w-xl text-ink/60">{CATEGORY_BLURB[cat]}</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BOARDS.filter((b) => b.category === cat).map((b, i) => <BoardCard key={b.slug} board={b} index={i} />)}
          </div>
        </section>
      ))}

      <section className="mt-24 flex flex-col gap-6 rounded-[2rem] bg-ink p-8 text-foam md:flex-row md:items-center md:justify-between md:p-12">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl leading-tight">Can&apos;t find a board that works for you?</h2>
          <p className="mt-3 text-foam/70">
            Tell us your height, weight, what you ride at home and the waves you&apos;re after. We&apos;ll help you pick the right board from the quiver, or try to find something that fits.
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row md:flex-col">
          <a
            href={whatsappLink("Hi Quiverdrop! I can't find the right board in the quiver. Can you help?")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sun"
          >
            Message us on WhatsApp <Arrow />
          </a>
          <a href="mailto:support@quiverdrop.com" className="text-center text-sm text-foam/70 underline hover:text-foam">
            or email support@quiverdrop.com
          </a>
        </div>
      </section>
      <HaveQuestions tone="sea" className="mt-6" />
    </div>
  );
}
