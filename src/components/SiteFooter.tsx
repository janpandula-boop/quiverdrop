import Link from "next/link";
import { Logo } from "./SiteHeader";
import { FACEBOOK_URL, INSTAGRAM_URL, WHATSAPP_DISPLAY, whatsappLink } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-foam/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2 text-foam">
            <Logo tone="dark" />
            <span className="font-display text-2xl">Quiverdrop</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Premium shortboards dropped at your door in Kuta, Lombok, and picked up when you&apos;re done. No board bags, no airline fees, no dramas.
          </p>
        </div>
        <div className="text-sm">
          <p className="eyebrow text-foam/50">Explore</p>
          <ul className="mt-4 space-y-2">
            <li><Link href="/boards" className="hover:text-foam">The Quiver</Link></li>
            <li><Link href="/waves" className="hover:text-foam">Wave Guide</Link></li>
            <li><Link href="/book" className="hover:text-foam">Book</Link></li>
            <li><Link href="/faq" className="hover:text-foam">FAQ</Link></li>
            <li><Link href="/terms" className="hover:text-foam">Rental terms</Link></li>
            <li><Link href="/privacy" className="hover:text-foam">Privacy policy</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="eyebrow text-foam/50">Contact</p>
          <ul className="mt-4 space-y-2">
            <li>WhatsApp: <a href={whatsappLink("Hi Quiverdrop! I'd like to rent a surfboard in Kuta Lombok.")} target="_blank" rel="noopener noreferrer" className="underline hover:text-foam">{WHATSAPP_DISPLAY}</a></li>
            <li><a href="mailto:support@quiverdrop.com" className="hover:text-foam">support@quiverdrop.com</a></li>
            <li>Kuta, Lombok Tengah, NTB</li>
            <li>Deliveries 8–11am &amp; 4–7pm WITA</li>
          </ul>
          <div className="mt-5 flex items-center gap-3">
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Quiverdrop on Instagram" className="flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-white/20 transition hover:bg-white/10 hover:text-foam">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Quiverdrop on Facebook" className="flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-white/20 transition hover:bg-white/10 hover:text-foam">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.25-1.46 1.5-1.46h1.6V4.47A21 21 0 0 0 14.27 4.3c-2.3 0-3.87 1.4-3.87 3.98v2.22H7.8v3h2.6V21h3.1Z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-6 text-center text-xs text-foam/40">© {new Date().getFullYear()} Quiverdrop. Surf safe, respect the locals.</div>
    </footer>
  );
}
