import Link from "next/link";
import { BOARDS, CATEGORIES, CATEGORY_BLURB, CATEGORY_LABEL, getBoard } from "@/lib/boards";
import { SPOTS } from "@/lib/spots";
import { BoardCard } from "@/components/BoardCard";
import { DAY_RATE_IDR, DEPOSIT_IDR, LONGBOARD_DAY_RATE_IDR, LONGBOARD_DEPOSIT_IDR } from "@/lib/config";
import { dayRate } from "@/lib/pricing";
import { idr, idrShort } from "@/lib/format";

const VOLS = BOARDS.filter((b) => b.category !== "longboard").flatMap((b) => b.sizes.map((s) => s.volume));
const VOL_RANGE = `${Math.floor(Math.min(...VOLS))}–${Math.ceil(Math.max(...VOLS))} L`;

const HERO = ["lost-rnf-96", "pyzel-phantom", "pyzel-ghost"].map((s) => getBoard(s)!);

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-foam">
        <div className="grain absolute inset-0 opacity-60" />
        <div className="absolute -right-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-sea/60 blur-3xl" />
        <div className="absolute -bottom-52 left-10 h-[28rem] w-[28rem] rounded-full bg-sun/20 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-20 pt-16 md:grid-cols-[1.15fr_1fr] md:px-8 md:pb-28 md:pt-24">
          <div>
            <p className="eyebrow text-sand/70">Kuta · Lombok · Premium board delivery</p>
            <h1 className="mt-6 font-display text-6xl leading-[0.95] md:text-8xl">
              Your quiver,<br />
              <span className="italic text-sand">delivered.</span>
            </h1>
            <p className="mt-8 max-w-lg text-lg leading-relaxed text-foam/75">
              Hand-picked shortboards from Pyzel, Lost, Channel Islands, JS and Haydenshapes. Pick your boards and a time. We drop them at your villa, wax and fins ready, and collect them when you&apos;re done.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/book" className="btn btn-sun">Book a board</Link>
              <Link href="/boards" className="btn btn-ghost text-foam">Explore the quiver</Link>
            </div>
            <dl className="mt-14 grid max-w-md grid-cols-3 gap-6 text-sm">
              <div><dt className="text-foam/50">From</dt><dd className="mt-1 font-display text-2xl">{idrShort(DAY_RATE_IDR)}<span className="text-base text-foam/50">/day</span></dd></div>
              <div><dt className="text-foam/50">Volume</dt><dd className="mt-1 font-display text-2xl">{VOL_RANGE}</dd></div>
              <div><dt className="text-foam/50">Delivery</dt><dd className="mt-1 font-display text-2xl">Included</dd></div>
            </dl>
          </div>
          <div className="relative mx-auto flex h-[30rem] w-full max-w-md items-end justify-center md:h-[38rem]">
            {HERO.map((b, i) => (
              <div
                key={b.slug}
                className="absolute bottom-0 h-full"
                style={{ transform: `translateX(${(i - 1) * 46}%) rotate(${(i - 1) * 14}deg)`, transformOrigin: "50% 100%" }}
              >
                {/* Transparent cut-outs in /public/hero, so the boards sit straight on the dark hero. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/hero/${b.slug}.png`}
                  alt={`${b.brand} ${b.model} surfboard`}
                  className="h-[80%] w-auto max-w-none translate-y-[8%] md:h-[92%] object-contain drop-shadow-[0_30px_40px_rgba(0,0,0,0.55)]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <p className="eyebrow text-reef">How it works</p>
        <h2 className="mt-3 max-w-2xl font-display text-5xl leading-tight">Concierge board rental. Zero hassle.</h2>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {[
            ["01", "Choose your boards", "Browse the quiver, filter by wave and volume, and pick up to four boards per booking.", "/how/choose.jpg", "Premium shortboards lined up on a wooden wall rack"],
            ["02", "Pick your times", "Tell us where and when. We deliver to your villa, homestay or hotel anywhere around Kuta, 6am to 6pm.", "/how/deliver.jpg", "Scooter rider carrying a surfboard down a jungle road"],
            ["03", "Surf. We collect.", "We'll WhatsApp you before drop-off and pick-up so nobody waits. Leave the boards, and we'll handle the rest.", "/how/surf.jpg", "Surfer carving a turn on a blue reef wave"],
          ].map(([n, t, d, img, alt]) => (
            <div key={n} className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5">
              <div className="relative aspect-[5/4] overflow-hidden">
                {/* Unsplash photos (free licence), cropped to 1000x800 in /public/how. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={alt} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <span className="absolute bottom-4 left-4 rounded-2xl bg-sun px-4 py-2 font-display text-3xl leading-none text-white shadow-lg">{n}</span>
              </div>
              <div className="p-8">
                <h3 className="text-xl font-semibold">{t}</h3>
                <p className="mt-3 leading-relaxed text-ink/70">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quiver by category */}
      <section className="bg-sand/40 py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow text-reef">The quiver</p>
              <h2 className="mt-3 font-display text-5xl leading-tight">A board for every Lombok day.</h2>
            </div>
            <Link href="/boards" className="btn btn-primary">See all {BOARDS.length} boards</Link>
          </div>
          {CATEGORIES.map((cat) => (
            <div key={cat} className="mt-16">
              <div className="mb-6">
                <h3 className="font-display text-3xl">{CATEGORY_LABEL[cat]}</h3>
                <p className="mt-2 text-ink/60">{CATEGORY_BLURB[cat]}</p>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {BOARDS.filter((b) => b.category === cat).map((b) => <BoardCard key={b.slug} board={b} />)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Wave guide teaser */}
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow text-reef">Wave guide</p>
            <h2 className="mt-3 font-display text-5xl leading-tight">Know the reef before you paddle out.</h2>
            <p className="mt-6 leading-relaxed text-ink/70">
              From the soft rights of Gerupuk to the shallow barrels of Mawi, every spot asks for something different. Our guide matches each wave with the boards that work there, so you always have the right tool.
            </p>
            <Link href="/waves" className="btn btn-primary mt-8">Open the wave guide</Link>
          </div>
          <ul className="divide-y divide-black/10 border-y border-black/10">
            {SPOTS.slice(0, 6).map((s) => (
              <li key={s.slug}>
                <Link href={`/waves#${s.slug}`} className="group flex items-center justify-between gap-6 py-5">
                  <div>
                    <p className="font-display text-2xl group-hover:text-sea">{s.name}</p>
                    <p className="text-sm text-ink/60">{s.wave}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-sand px-3 py-1 text-xs font-medium">{s.level}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Pricing + FAQ */}
      <section id="faq" className="bg-ink py-24 text-foam">
        <div className="mx-auto grid max-w-7xl gap-16 px-5 md:grid-cols-2 md:px-8">
          <div>
            <p className="eyebrow text-sand/60">Simple pricing</p>
            <h2 className="mt-3 font-display text-5xl leading-tight">Per-board pricing. Delivery included.</h2>
            <p className="mt-4 text-foam/70">The longer you rent, the less you pay: <b className="text-foam">10% off from 3 days, 20% off from 7 days.</b></p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {([[1, "1–2 days", ""], [3, "3–6 days", "10% off"], [7, "7+ days", "20% off"]] as const).map(([d, label, off]) => (
                <div key={label} className="rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
                  <p className="text-sm text-foam/60">{label}</p>
                  <p className="mt-2 font-display text-3xl md:text-4xl">{idrShort(dayRate("everyday", d))}</p>
                  <p className="text-sm text-foam/60">per board / day</p>
                  {off && <p className="mt-2 inline-block rounded-full bg-sun/20 px-2 py-0.5 text-xs font-semibold text-sun">{off}</p>}
                </div>
              ))}
            </div>
            <div className="mt-3 rounded-3xl bg-white/5 p-5 ring-1 ring-white/10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm text-foam/60">Longboards</p>
                <p className="text-sm text-foam/80">
                  <b className="font-display text-2xl font-normal text-foam">{idrShort(LONGBOARD_DAY_RATE_IDR)}</b> / day ·{" "}
                  {idrShort(dayRate("longboard", 3))} from 3 days · {idrShort(dayRate("longboard", 7))} from 7 days
                </p>
              </div>
              <p className="mt-2 text-sm text-foam/60">Longboards carry a bigger deposit: {idr(LONGBOARD_DEPOSIT_IDR)}.</p>
            </div>
            <p className="mt-6 text-sm text-foam/60">
              A {idr(DEPOSIT_IDR)} damage deposit is held on your card (not charged) from the day before drop-off and released after collection. If your booking includes a longboard, the hold is {idr(LONGBOARD_DEPOSIT_IDR)} instead.
            </p>
          </div>
          <div className="space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 open:bg-white/10">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
                  {q}
                  <span className="ml-4 text-sand transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-foam/70">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 text-center md:px-8">
        <h2 className="font-display text-5xl md:text-6xl">Swell&apos;s coming. <span className="italic">Get your board.</span></h2>
        <Link href="/book" className="btn btn-sun mt-10">Book a board</Link>
      </section>
    </>
  );
}

const FAQ: [string, string][] = [
  ["Where do you deliver?", "Anywhere around Kuta Lombok, including Kuta town, Seger, Gerupuk, Mawun, Selong Belanak and Tanjung Aan. Further out (Ekas, Desert Point)? Message us and we'll make it work."],
  ["How does the deposit work?", `We place a ${idr(DEPOSIT_IDR)} hold on the card you booked with the day before drop-off. It's not a charge. It's released as soon as we collect your boards in good shape. Dings beyond normal wear are deducted at repair cost.`],
  ["Is it cheaper to rent for longer?", `Yes. Rent for 3 days or more and you get 10% off every board (${idrShort(dayRate("everyday", 3))} a day instead of ${idrShort(DAY_RATE_IDR)}). From 7 days it's 20% off (${idrShort(dayRate("everyday", 7))} a day). The same discounts apply to longboards. The discount is applied automatically when you book.`],
  ["Is the deposit different for longboards?", `Yes. Longboards are bigger and cost more to repair or replace, so a booking that includes a longboard has a ${idr(LONGBOARD_DEPOSIT_IDR)} hold instead of ${idr(DEPOSIT_IDR)}. It's still one hold per booking, placed and released the same way. Longboards rent at ${idrShort(LONGBOARD_DAY_RATE_IDR)} a day, with the same 3+ and 7+ day discounts.`],
  ["What comes with the board?", "Every board arrives waxed, with a leash and your choice of fins. Pick from our FCS II and Futures sets when you book, or leave it to us. Board bags and roof pads are available on request."],
  ["Can't find a board that works for you?", "Message us on WhatsApp or email support@quiverdrop.com with your height, weight, the boards you ride at home and the waves you're after. We'll suggest the best fit from the quiver, or try to source something that works for you."],
  ["Can I swap boards mid-rental?", "Yes. If the swell jumps, message us on WhatsApp and we'll swap in a step-up, subject to availability."],
  ["What if I'm not home at drop-off?", "We send a WhatsApp reminder before each drop-off and pick-up. Leave the boards with your villa staff, or let us know a safe spot."],
  ["Cancellation policy", "Free cancellation up to 48 hours before drop-off. After that the first day is non-refundable."],
];
