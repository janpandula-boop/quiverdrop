import type { Metadata } from "next";
import { Inter, Instrument_Serif, League_Spartan } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SurfForecastBar } from "@/components/SurfForecast";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { Analytics } from "@/components/Analytics";
import { ScrollReveal } from "@/components/ScrollReveal";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const wordmark = League_Spartan({ variable: "--font-wordmark", subsets: ["latin"], weight: "800" });
const display = Instrument_Serif({ variable: "--font-display", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: { default: "Quiverdrop — Premium surfboard delivery, Kuta Lombok", template: "%s · Quiverdrop" },
  description:
    "Premium shortboards from Pyzel, Lost, Channel Islands, JS and more, dropped at your villa in Kuta Lombok, waxed and ready to shred, and picked up when you're done.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable} ${wordmark.variable} h-full`} suppressHydrationWarning>
      <head>
        {/* Lets CSS hide [data-reveal] content only when JS is running to reveal it. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="min-h-full flex flex-col">
        <SurfForecastBar />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
        <WhatsAppButton />
        <Analytics />
        <ScrollReveal />
      </body>
    </html>
  );
}
