import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-foam/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
        <Link href="/" aria-label="Quiverdrop home">
          <Wordmark />
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-ink/80 md:flex">
          <Link href="/boards" className="link-draw hover:text-ink">The Quiver</Link>
          <Link href="/waves" className="link-draw hover:text-ink">Wave Guide</Link>
          <Link href="/#how" className="link-draw hover:text-ink">How it works</Link>
          <Link href="/faq" className="link-draw hover:text-ink">FAQ</Link>
        </nav>
        <Link href="/book" className="btn btn-primary !py-2.5 !px-5 text-sm">Book a board</Link>
      </div>
    </header>
  );
}

/**
 * The Quiverdrop wordmark: "quiverdrop" in League Spartan ExtraBold, lowercase. No icon.
 * "drop" is a lighter teal than "quiver" so the two words read apart.
 */
export function Wordmark({ className = "text-[1.75rem]", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  return (
    <span className={`wordmark ${className}`}>
      quiver<span className={tone === "dark" ? "text-lagoon" : "text-sea"}>drop</span>
    </span>
  );
}
