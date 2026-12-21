import Link from "next/link";
import { Arrow } from "./Arrow";

/** Big "Have questions?" banner linking to the FAQ page. */
export function HaveQuestions({ tone = "ink", className = "" }: { tone?: "ink" | "sea"; className?: string }) {
  const bg = tone === "sea" ? "bg-sea" : "bg-ink";
  return (
    <Link
      href="/faq"
      className={`group lift relative flex flex-col items-start gap-6 overflow-hidden rounded-[2rem] ${bg} px-8 py-10 text-foam md:flex-row md:items-center md:justify-between md:px-14 md:py-12 ${className}`}
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sun/25 blur-3xl transition-transform duration-1000 group-hover:translate-x-[-30%] group-hover:scale-125" />
      <h2 className="relative font-display text-5xl leading-none md:text-6xl">
        Have <span className="italic text-sand">questions?</span>
      </h2>
      <div className="relative flex flex-col items-start gap-5 md:flex-row md:items-center md:gap-8">
        <p className="max-w-xs text-foam/75">Where we deliver, how the deposit works, fins, swaps, cancellations. We&apos;ve got answers.</p>
        <span className="btn btn-sun shrink-0">View FAQs <Arrow /></span>
      </div>
    </Link>
  );
}
