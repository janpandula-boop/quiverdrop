import Link from "next/link";
import { BOARDS, CATEGORIES, CATEGORY_BLURB, CATEGORY_LABEL, getBoard } from "@/lib/boards";
import { SPOTS } from "@/lib/spots";
import { BoardSlider } from "@/components/BoardSlider";
import { Arrow } from "@/components/Arrow";
import { HaveQuestions } from "@/components/HaveQuestions";
import { FAQ } from "@/lib/faq";
import { SurfForecast } from "@/components/SurfForecast";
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
            <p className="eyebrow text-sand/70" data-reveal>Kuta · Lombok · Boards to your door</p>
            <h1 className="mt-6 font-display text-6xl leading-[0.95] md:text-8xl" data-reveal style={{ "--d": 1 } as React.CSSProperties}>
              Your quiver,<br />
              <span className="italic text-sand">delivered.</span>
            </h1>
            <p className="mt-8 max-w-lg text-lg leading-relaxed text-foam/75" data-reveal style={{ "--d": 2 } as React.CSSProperties}>
              Hand-picked shortboards from Pyzel, Lost, Channel Islands, JS and Haydenshapes. Pick your sticks and a time, and we&apos;ll drop them at your villa waxed, finned and ready to shred. When you&apos;re done, we swing by and grab them. Easy.
            </p>
            <div className="mt-10 flex flex-wrap gap-3" data-reveal style={{ "--d": 3 } as React.CSSProperties}>
              <Link href="/book" className="btn btn-sun">Book a board <Arrow /></Link>
              <Link href="/boards" className="btn btn-ghost text-foam">Check out the quiver</Link>
            </div>
            <dl className="mt-14 grid max-w-md grid-cols-3 gap-6 text-sm">
              <div><dt className="text-foam/50">From</dt><dd className="mt-1 font-display text-2xl">{idrShort(DAY_RATE_IDR)}<span className="text-base text-foam/50">/day</span></dd></div>
              <div><dt className="text-foam/50">Volume</dt><dd className="mt-1 font-display text-2xl">{VOL_RANGE}</dd></div>
              <div><dt className="text-foam/50">Delivery</dt><dd className="mt-1 font-display text-2xl">On us</dd></div>
            </dl>
          </div>
          <div className="fan relative mx-auto flex h-[30rem] w-full max-w-md items-end justify-center md:h-[38rem]">
            {HERO.map((b, i) => (
              <div
                key={b.slug}
                className="absolute bottom-0 h-full"
                style={{ "--i": i - 1 } as React.CSSProperties}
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

      {/* Next 7 days of swell */}
      <SurfForecast />

      {/* How it works */}
      <section id="how" className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <p className="eyebrow text-reef" data-reveal>How it works</p>
        <h2 className="mt-3 max-w-2xl font-display text-5xl leading-tight" data-reveal>You surf. We do the carrying.</h2>
        <div className="expand-grid mt-14 grid gap-6 md:grid-cols-3">
          {[
            ["01", "Choose your boards", "Scroll the quiver, filter by wave and volume, and pick up to four boards per booking. Groveler for the mush, step-up for the pits. Go nuts.", "/how/choose.jpg", "Premium shortboards lined up on a wooden wall rack"],
            ["02", "Choose your delivery time", "Tell us where you're crashing and pick a one-hour window: mornings 8–11am or evenings 4–7pm. We'll rock up at your villa, homestay or hotel anywhere around Kuta.", "/how/deliver.jpg", "Scooter rider carrying a surfboard down a jungle road"],
            ["03", "Surf. We collect.", "We'll WhatsApp you before drop-off and pick-up so nobody's left hanging. Go get tubed, then hand the boards back and we'll take it from there.", "/how/surf.jpg", "Surfer carving a turn on a blue reef wave"],
          ].map(([n, t, d, img, alt], i) => (
            <div key={n} data-reveal style={{ "--d": i } as React.CSSProperties}>
            <div className="lift group h-full overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5">
              {/* Fixed height (not aspect ratio) so the card can widen on hover without the page jumping. */}
              <div className="relative h-64 overflow-hidden md:h-72">
                {/* Unsplash photos (free licence), cropped to 1000x800 in /public/how. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt={alt} loading="lazy" className="zoom-img h-full w-full object-cover" />
                <span className="absolute bottom-4 left-4 rounded-2xl bg-sun px-4 py-2 font-display text-3xl leading-none text-white shadow-lg transition duration-500 group-hover:-rotate-6 group-hover:scale-110">{n}</span>
              </div>
              <div className="p-8">
                <h3 className="text-xl font-semibold">{t}</h3>
                <p className="mt-3 leading-relaxed text-ink/70">{d}</p>
              </div>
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
              <h2 className="mt-3 font-display text-5xl leading-tight">A stick for every Lombok day.</h2>
            </div>
            <Link href="/boards" className="btn btn-primary">See all {BOARDS.length} boards <Arrow /></Link>
          </div>
          {CATEGORIES.map((cat) => (
            <div key={cat} className="mt-16" data-reveal>
              <div className="mb-6 flex flex-wrap items-baseline gap-x-6 gap-y-2">
                <h3 className="font-display text-3xl">{CATEGORY_LABEL[cat]}</h3>
                <p className="max-w-xl text-ink/60">{CATEGORY_BLURB[cat]}</p>
              </div>
              <BoardSlider boards={BOARDS.filter((b) => b.category === cat)} label={CATEGORY_LABEL[cat]} />
            </div>
          ))}
        </div>
      </section>

      {/* Wave guide teaser */}
      <section className="mx-auto max-w-7xl px-5 py-24 md:px-8">
        <div className="grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <div data-reveal>
            <p className="eyebrow text-reef">Wave guide</p>
            <h2 className="mt-3 font-display text-5xl leading-tight">Know the reef before it knows you.</h2>
            <p className="mt-6 leading-relaxed text-ink/70">
              From the soft rights of Gerupuk to the shallow pits of Mawi, every spot wants something different. Our guide matches each wave with the boards that go off there, so you&apos;re never paddling out on the wrong stick.
            </p>
            <Link href="/waves" className="btn btn-primary mt-8">Open the wave guide <Arrow /></Link>
          </div>
          <ul className="divide-y divide-black/10 border-y border-black/10">
            {SPOTS.slice(0, 6).map((s, i) => (
              <li key={s.slug} data-reveal style={{ "--d": i } as React.CSSProperties}>
                <Link href={`/waves#${s.slug}`} className="group flex items-center justify-between gap-6 py-5">
                  <div className="flex items-center gap-0 transition-all duration-500 group-hover:gap-5">
                    {/* Spot photo slides open on hover. */}
                    <span className="block h-16 w-0 shrink-0 overflow-hidden rounded-2xl transition-all duration-500 ease-out group-hover:w-24">
                      {/* eslint-disable-next-line @next/next/no-img-element -- hot-linked from Unsplash's CDN */}
                      <img src={s.photo.src} alt="" loading="lazy" className="zoom-img h-full w-24 max-w-none object-cover" />
                    </span>
                    <div>
                      <p className="font-display text-2xl transition-colors group-hover:text-sea">{s.name}</p>
                      <p className="text-sm text-ink/60">{s.wave}</p>
                    </div>
                  </div>
                  <span className="flex shrink-0 items-center gap-3">
                    <span className="rounded-full bg-sand px-3 py-1 text-xs font-medium transition-colors group-hover:bg-ink group-hover:text-foam">{s.level}</span>
                    <Arrow className="text-sea" />
                  </span>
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
            <p className="eyebrow text-sand/60">No-nonsense pricing</p>
            <h2 className="mt-3 font-display text-5xl leading-tight">Pay per board. Delivery&apos;s on us.</h2>
            <p className="mt-4 text-foam/70">Stay longer, pay less: <b className="text-foam">10% off from 3 days, 20% off from 7 days.</b></p>
            <div className="mt-8 grid grid-cols-3 gap-3">
              {([[1, "1–2 days", ""], [3, "3–6 days", "10% off"], [7, "7+ days", "20% off"]] as const).map(([d, label, off]) => (
                <div key={label} className="lift rounded-3xl bg-white/5 p-5 ring-1 ring-white/10 hover:bg-white/10">
                  <p className="text-sm text-foam/60">{label}</p>
                  <p className="mt-2 font-display text-3xl md:text-4xl">{idrShort(dayRate("everyday", d))}</p>
                  <p className="text-sm text-foam/60">per board / day</p>
                  {off && <p className="mt-2 inline-block rounded-full bg-sun/20 px-2 py-0.5 text-xs font-semibold text-sun">{off}</p>}
                </div>
              ))}
            </div>
            <div className="lift mt-3 rounded-3xl bg-white/5 p-5 ring-1 ring-white/10 hover:bg-white/10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-sm text-foam/60">Longboards</p>
                <p className="text-sm text-foam/80">
                  <b className="font-display text-2xl font-normal text-foam">{idrShort(LONGBOARD_DAY_RATE_IDR)}</b> / day ·{" "}
                  {idrShort(dayRate("longboard", 3))} from 3 days · {idrShort(dayRate("longboard", 7))} from 7 days
                </p>
              </div>
              <p className="mt-2 text-sm text-foam/60">Logs are big units, so the deposit is too: {idr(LONGBOARD_DEPOSIT_IDR)}.</p>
            </div>
            <p className="mt-6 text-sm text-foam/60">
              A {idr(DEPOSIT_IDR)} damage deposit is held on your card (held, not charged) from the day before drop-off and released once we&apos;ve collected your boards. If your booking includes a longboard, the hold is {idr(LONGBOARD_DEPOSIT_IDR)} instead.
            </p>
          </div>
          <div className="space-y-3">
            <p className="eyebrow text-sand/60">Top questions</p>
            {FAQ.slice(0, 4).map(([q, a]) => (
              <details key={q} className="faq group rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 transition-colors hover:bg-white/10 open:bg-white/10">
                <summary className="flex cursor-pointer list-none items-center justify-between font-medium">
                  {q}
                  <span className="ml-4 text-sand transition duration-300 group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-foam/70">{a}</p>
              </details>
            ))}
          </div>
        </div>
        <div className="mx-auto mt-16 max-w-7xl px-5 md:px-8" data-reveal>
          <HaveQuestions tone="sea" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-24 text-center md:px-8" data-reveal>
        <h2 className="font-display text-5xl md:text-6xl">Swell&apos;s coming. <span className="italic">Don&apos;t miss it.</span></h2>
        <Link href="/book" className="btn btn-sun mt-10">Book a board <Arrow /></Link>
      </section>
    </>
  );
}
