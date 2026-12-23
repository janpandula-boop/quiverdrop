import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-16 md:px-8">
      <p className="eyebrow text-reef">Privacy policy</p>
      <h1 className="mt-3 font-display text-6xl leading-tight">Your data, kept to the minimum.</h1>
      <p className="mt-4 text-ink/60">Last updated 19 December 2026. This policy covers quiverdrop.com and our WhatsApp messages.</p>

      <Section n="1" title="What we collect">
        <p>When you book, we collect your name, email, WhatsApp number, delivery address, the boards and dates you choose, and any notes you add. When you message us on WhatsApp, we keep those messages so we can run your booking.</p>
        <p>Card details are entered on our payment provider&apos;s page and never reach or stay on our servers.</p>
      </Section>

      <Section n="2" title="How we use it">
        <p>Only to run your rental: confirm your booking, place and release the deposit hold, deliver and collect your boards, send reminders, and answer your questions. Our delivery driver sees the details needed for each drop-off and pick-up (your name, address and time). We send WhatsApp updates only if you agree to them when booking.</p>
        <p>We don&apos;t sell your data, and we never share your name, email, phone number or address with advertisers.</p>
      </Section>

      <Section n="3" title="Who processes it for us">
        <p>We use a few service providers to run the business: our payment provider for payments and deposit holds, Meta (WhatsApp Business Platform) for messages, Netlify and Neon for hosting the website and database, Zoho for email, and Anthropic&apos;s Claude to help read and sort incoming messages from our team. They process data only on our behalf.</p>
      </Section>

      <Section n="4" title="Analytics and cookies">
        <p>We use Google Analytics and the Meta Pixel to understand how visitors find and use the site and to measure our ads. They set cookies and record things like the pages you visit, the boards you look at, whether you start or complete a booking (with its value), your device and rough location. Google and Meta process this under their own privacy policies.</p>
        <p>You can block these with your browser&apos;s privacy settings or an ad blocker; the site and booking work the same without them.</p>
      </Section>

      <Section n="5" title="How long we keep it">
        <p>We keep booking records for as long as the law requires for tax and accounting, and delete or anonymise message history once it is no longer needed for a booking or a dispute.</p>
      </Section>

      <Section n="6" title="Your choices">
        <p>You can ask us to see, correct or delete your data, or to stop WhatsApp messages, at any time. Reply STOP on WhatsApp or email <a href="mailto:support@quiverdrop.com" className="underline">support@quiverdrop.com</a>.</p>
      </Section>
    </div>
  );
}

function Section({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="flex items-baseline gap-3 font-display text-3xl">
        <span className="text-sun">{n.padStart(2, "0")}</span> {title}
      </h2>
      <div className="mt-4 space-y-3 leading-relaxed text-ink/80">{children}</div>
    </section>
  );
}
