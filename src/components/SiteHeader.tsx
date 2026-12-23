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

const BOARD =
  "M0-28C4.6-23 7.6-12 7.6 0C7.6 11 6.2 20 3.4 27.2Q0 28.6-3.4 27.2C-6.2 20-7.6 11-7.6 0C-7.6-12-4.6-23 0-28Z";

/**
 * The Quiverdrop mark: three boards fanned like a quiver.
 * The side boards are masked around the centre board, so the gap works on any background.
 * Master files (SVG/PNG lockups, app icon, WhatsApp avatar) live outside the repo in the logo pack.
 */
export function Logo({ className = "h-9 w-9", tone = "light" }: { className?: string; tone?: "light" | "dark" }) {
  const id = `qd-${tone}`;
  const centre = tone === "dark" ? "#efe7da" : "#0f1b24";
  const stringer = tone === "dark" ? "#0f1b24" : "#faf7f2";
  const side = (rot: number, fill: string) => (
    <use href={`#${id}-b`} fill={fill} transform={`translate(32 32) translate(0 24) rotate(${rot}) scale(.94) translate(0 -24)`} />
  );
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <defs>
        <path id={`${id}-b`} d={BOARD} />
        <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
          <rect width="64" height="64" fill="#fff" />
          <use href={`#${id}-b`} transform="translate(32 32)" fill="#000" stroke="#000" strokeWidth="4.4" />
        </mask>
      </defs>
      <g mask={`url(#${id}-m)`}>
        {side(-24, "#3b7a7f")}
        {side(24, "#e07a3f")}
      </g>
      <use href={`#${id}-b`} transform="translate(32 32)" fill={centre} />
      <path d="M32 9V56" stroke={stringer} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
