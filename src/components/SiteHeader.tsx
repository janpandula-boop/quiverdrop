import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-foam/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Logo />
          <span className="font-display text-2xl leading-none">Quiverdrop</span>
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

export function Logo({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <circle cx="16" cy="16" r="15" fill="#0f1b24" />
      <path d="M16 5c3.6 3.8 5.2 7.6 5.2 11.2 0 4.4-2.3 8.2-5.2 10.8-2.9-2.6-5.2-6.4-5.2-10.8C10.8 12.6 12.4 8.8 16 5z" fill="#efe7da" />
      <path d="M16 8v17" stroke="#e07a3f" strokeWidth="1.2" />
    </svg>
  );
}
