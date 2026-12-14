import Link from "next/link";
import { Logo } from "./SiteHeader";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-foam/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 text-foam">
            <Logo />
            <span className="font-display text-2xl">Quiverdrop</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Premium shortboards delivered to your door in Kuta, Lombok, and collected when you&apos;re done. No board bags, no airline fees, no compromises.
          </p>
        </div>
        <div className="text-sm">
          <p className="eyebrow text-foam/50">Explore</p>
          <ul className="mt-4 space-y-2">
            <li><Link href="/boards" className="hover:text-foam">The Quiver</Link></li>
            <li><Link href="/waves" className="hover:text-foam">Wave Guide</Link></li>
            <li><Link href="/book" className="hover:text-foam">Book</Link></li>
            <li><Link href="/terms" className="hover:text-foam">Rental terms</Link></li>
            <li><Link href="/privacy" className="hover:text-foam">Privacy policy</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="eyebrow text-foam/50">Contact</p>
          <ul className="mt-4 space-y-2">
            <li>WhatsApp: {process.env.NEXT_PUBLIC_WHATSAPP_DISPLAY || "+62 — coming soon"}</li>
            <li>Kuta, Lombok Tengah, NTB</li>
            <li>Drop-offs 06:00–18:00 WITA</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-foam/40">© {new Date().getFullYear()} Quiverdrop. Surf safe, respect the locals.</div>
    </footer>
  );
}
