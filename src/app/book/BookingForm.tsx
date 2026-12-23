"use client";

import { useEffect, useMemo, useState } from "react";
import type { Board } from "@/lib/boards";
import { CATEGORY_LABEL } from "@/lib/boards";
import { FIN_SETS, FIN_SYSTEM_LABEL, FITTED_FINS } from "@/lib/fins";
import { trackAddBoard, trackBeginCheckout } from "@/lib/analytics";
import { baseDayRate, dayRate, depositFor, discountPct } from "@/lib/pricing";
import { slotLabel } from "@/lib/format";
import { SPOTS } from "@/lib/spots";
import { BoardImage } from "@/components/BoardImage";
import type { Category } from "@/lib/boards";

type Config = {
  DAY_RATE_IDR: number;
  WEEK_DAY_RATE_IDR: number;
  DEPOSIT_IDR: number;
  MAX_BOARDS_PER_BOOKING: number;
  TIME_SLOTS: string[];
  SERVICE_AREA: string;
};

const TAB_LABEL: Record<Category, string> = { groveler: "Grovelers", everyday: "Everyday", indo: "Indo", longboard: "Longboards" };

const fmt = (n: number) => "IDR " + new Intl.NumberFormat("en-US").format(n);

function todayPlus(days: number) {
  // Local date in WITA (UTC+8)
  const d = new Date(Date.now() + 8 * 36e5 + days * 864e5);
  return d.toISOString().slice(0, 10);
}

export function BookingForm({ boards, initialUnit, config }: { boards: Board[]; initialUnit?: string; config: Config }) {
  const [selected, setSelected] = useState<string[]>(initialUnit ? [initialUnit] : []);
  const [dropoffDate, setDropoffDate] = useState(todayPlus(1));
  const [dropoffTime, setDropoffTime] = useState("08:00");
  const [pickupDate, setPickupDate] = useState(todayPlus(4));
  const [pickupTime, setPickupTime] = useState("16:00");
  const [sameAddress, setSameAddress] = useState(true);
  const categories = useMemo(() => [...new Set(boards.map((b) => b.category))] as Category[], [boards]);
  const [cat, setCat] = useState<"all" | Category>("all");
  const shown = cat === "all" ? boards : boards.filter((b) => b.category === cat);
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [agree, setAgree] = useState(false);
  const [booked, setBooked] = useState<Set<string>>(new Set());
  const [bookedFins, setBookedFins] = useState<Set<string>>(new Set());
  const [fins, setFins] = useState<Record<string, string>>({}); // unitId -> finSetId
  const [waConsent, setWaConsent] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    const q = new URLSearchParams({ from: dropoffDate, to: pickupDate, fromTime: dropoffTime, toTime: pickupTime });
    fetch(`/api/availability?${q}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((j) => {
        setBooked(new Set(j.booked ?? []));
        setBookedFins(new Set(j.bookedFins ?? []));
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [dropoffDate, pickupDate, dropoffTime, pickupTime]);

  const days = useMemo(() => {
    const a = new Date(`${dropoffDate}T${dropoffTime}:00+08:00`).getTime();
    const b = new Date(`${pickupDate}T${pickupTime}:00+08:00`).getTime();
    if (!(b > a)) return 0;
    const day = (t: number) => Math.floor((t + 8 * 36e5) / 864e5);
    return Math.max(1, day(b) - day(a));
  }, [dropoffDate, dropoffTime, pickupDate, pickupTime]);

  const unitRate = (unitId: string) => {
    const b = boards.find((x) => x.sizes.some((s) => s.unitId === unitId));
    return b ? dayRate(b.category, Math.max(days, 1)) : config.DAY_RATE_IDR;
  };
  const total = selected.reduce((sum, u) => sum + days * unitRate(u), 0);
  const deposit = depositFor(selected.map((u) => boards.find((x) => x.sizes.some((s) => s.unitId === u))?.category ?? "everyday"));
  const hasLongboard = deposit !== config.DEPOSIT_IDR;

  const itemFor = (unitId: string) => {
    const b = boards.find((x) => x.sizes.some((s) => s.unitId === unitId));
    const s = b?.sizes.find((x) => x.unitId === unitId);
    return { item_id: b?.slug ?? unitId, item_name: b ? `${b.brand} ${b.model} ${s?.length ?? ""}`.trim() : unitId, item_brand: b?.brand, item_category: b ? CATEGORY_LABEL[b.category] : undefined, price: days ? days * unitRate(unitId) : unitRate(unitId), quantity: 1 };
  };

  function toggle(unitId: string) {
    setError(null);
    if (!selected.includes(unitId) && selected.length < config.MAX_BOARDS_PER_BOOKING) trackAddBoard(itemFor(unitId));
    setSelected((s) => {
      if (s.includes(unitId)) return s.filter((x) => x !== unitId);
      if (s.length >= config.MAX_BOARDS_PER_BOOKING) {
        setError(`Easy, tiger. Up to ${config.MAX_BOARDS_PER_BOOKING} boards per booking.`);
        return s;
      }
      return [...s, unitId];
    });
  }

  const unavailableSelected = selected.filter((u) => booked.has(u));
  const boardOf = (unitId: string) => boards.find((x) => x.sizes.some((s) => s.unitId === unitId));
  const finTakenElsewhere = (finId: string, unitId: string) =>
    Object.entries(fins).some(([u, f]) => f === finId && u !== unitId && selected.includes(u));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!selected.length) return setError("Pick at least one board first.");
    if (!days) return setError("Pick-up must be after drop-off.");
    if (unavailableSelected.length) return setError("One of your boards isn't available for those dates.");
    setBusy(true);
    trackBeginCheckout(selected.map(itemFor), total);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          units: selected,
          fins: Object.fromEntries(selected.map((u) => [u, fins[u] || ""]).filter(([, f]) => f)),
          whatsappConsent: waConsent,
          dropoffDate, dropoffTime, dropoffAddress,
          pickupDate, pickupTime,
          pickupAddress: sameAddress ? dropoffAddress : pickupAddress,
          name, email, phone, notes: notes || undefined, agree,
        }),
      });
      const j = await res.json();
      if (!res.ok || !j.url) throw new Error(j.error || "Something went wrong");
      window.location.assign(j.url);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
      <div className="min-w-0 space-y-10">
        {/* Step 1: dates */}
        <fieldset className="rounded-[2rem] bg-sand/50 p-6 ring-1 ring-black/5 md:p-8">
          <legend className="sr-only">When</legend>
          <Step n={1} title="Choose your delivery time" />
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <p className="text-sm font-semibold">Drop-off date &amp; window</p>
              <div className="mt-2 grid grid-cols-[1.4fr_1fr] gap-2">
                <input type="date" className="field" min={todayPlus(0)} value={dropoffDate} onChange={(e) => setDropoffDate(e.target.value)} required />
                <select className="field" value={dropoffTime} onChange={(e) => setDropoffTime(e.target.value)}>
                  <SlotOptions slots={config.TIME_SLOTS} />
                </select>
              </div>
            </div>
            <div>
              <p className="text-sm font-semibold">Pick-up date &amp; window</p>
              <div className="mt-2 grid grid-cols-[1.4fr_1fr] gap-2">
                <input type="date" className="field" min={dropoffDate} value={pickupDate} onChange={(e) => setPickupDate(e.target.value)} required />
                <select className="field" value={pickupTime} onChange={(e) => setPickupTime(e.target.value)}>
                  <SlotOptions slots={config.TIME_SLOTS} />
                </select>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-ink/50">We deliver and collect in one-hour windows, mornings 8–11am or evenings 4–7pm (Lombok time, WITA). {days > 0 && <>Rental: <b>{days} day{days > 1 ? "s" : ""}</b>{days >= 7 ? " (20% off)" : days >= 3 ? " (10% off)" : ""}</>}</p>
        </fieldset>

        {/* Step 2: boards */}
        <fieldset className="min-w-0 rounded-[2rem] bg-sand/50 p-6 ring-1 ring-black/5 md:p-8">
          <legend className="sr-only">Boards</legend>
          <Step n={2} title="Select your quiver" hint={`Pick up to ${config.MAX_BOARDS_PER_BOOKING} boards`} />
          <div className="mt-6 flex max-w-full gap-1 overflow-x-auto rounded-full bg-ink p-1.5 sm:inline-flex">
            {(["all", ...categories] as const).map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setCat(c)}
                className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold transition ${cat === c ? "bg-sun text-white" : "text-foam/80 hover:text-foam"}`}
              >
                {c === "all" ? "All boards" : TAB_LABEL[c]}
              </button>
            ))}
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {shown.map((b) => {
              const inQuiver = b.sizes.some((s) => selected.includes(s.unitId));
              const spots = b.waves.map((w) => SPOTS.find((x) => x.slug === w)?.name).filter(Boolean).slice(0, 3);
              const vols = b.sizes.map((s) => s.volume);
              return (
              <div key={b.slug} className={`group relative flex flex-col overflow-hidden rounded-3xl bg-white ring-1 transition ${inQuiver ? "ring-2 ring-ink" : "ring-black/5 hover:shadow-lg"}`}>
                <div className="p-5 pb-0">
                  <p className="eyebrow text-reef">{CATEGORY_LABEL[b.category]}</p>
                  <h3 className="mt-1 font-display text-2xl leading-tight">{b.brand} <span className="italic">{b.model}</span></h3>
                </div>
                <div className="relative mx-5 mt-4 flex h-56 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-b from-sand to-foam/40 px-6 py-4 ring-1 ring-black/5">
                  <BoardImage
                    board={b}
                    fit
                    className="h-full transition duration-700 ease-out group-hover:-rotate-2 group-hover:scale-[1.06]"
                    artClassName="h-full w-auto transition duration-700 ease-out group-hover:-rotate-3 group-hover:scale-[1.05]"
                  />
                  {inQuiver && <span className="absolute right-3 top-3 rounded-full bg-ink px-3 py-1 text-xs font-semibold text-foam">In your quiver</span>}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-sm leading-relaxed text-ink/70">{b.tagline}</p>
                  <dl className="mt-4 space-y-1.5 border-t border-black/5 pt-4 text-xs">
                    <div className="flex gap-2"><dt className="w-20 shrink-0 text-ink/50">Conditions</dt><dd>{b.conditions}</dd></div>
                    {spots.length > 0 && <div className="flex gap-2"><dt className="w-20 shrink-0 text-ink/50">Best at</dt><dd>{spots.join(", ")}</dd></div>}
                    <div className="flex gap-2"><dt className="w-20 shrink-0 text-ink/50">Volume</dt><dd>{Math.min(...vols) === Math.max(...vols) ? Math.min(...vols) : `${Math.min(...vols)}–${Math.max(...vols)}`} L</dd></div>
                  </dl>
                  <div className="-mx-5 mt-auto bg-sand/60 px-5 py-4 [&:last-child]:-mb-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-display text-2xl leading-none">{fmt(dayRate(b.category, 1)).replace("IDR ", "")}<span className="ml-1 text-xs font-sans text-ink/50">IDR/day</span></p>
                      <p className="text-right text-[11px] text-ink/50">{b.category === "longboard" ? `${fmt(depositFor(["longboard"]))} deposit · ` : ""}Tap a size to add</p>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {b.sizes.map((s) => {
                        const isBooked = booked.has(s.unitId);
                        const on = selected.includes(s.unitId);
                        return (
                          <button
                            type="button"
                            key={s.unitId}
                            disabled={isBooked && !on}
                            onClick={() => toggle(s.unitId)}
                            aria-pressed={on}
                            className={`rounded-full px-3.5 py-2 text-sm font-medium ring-1 transition ${
                              on
                                ? isBooked ? "bg-sun text-white ring-sun" : "bg-ink text-foam ring-ink"
                                : isBooked ? "cursor-not-allowed bg-black/5 text-ink/30 line-through ring-transparent" : "bg-white ring-black/10 hover:ring-ink"
                            }`}
                          >
                            {on ? "✓ " : "+ "}{s.length} · {s.volume} L
                          </button>
                        );
                      })}
                    </div>
                  </div>
                {!FIN_SETS.some((f) => f.system === b.finSystem) && b.sizes.some((s) => selected.includes(s.unitId)) && (
                  <p className="mt-4 text-xs text-ink/60">
                    Comes with {FITTED_FINS[b.finSystem] ?? "fins"} fitted, included free.
                  </p>
                )}
                {b.sizes.filter((s) => selected.includes(s.unitId) && FIN_SETS.some((f) => f.system === b.finSystem)).map((s) => (
                  <div key={s.unitId} className="mt-4">
                    <p className="text-xs font-semibold text-ink/70">
                      Fins for the {s.length} <span className="font-normal text-ink/50">({FIN_SYSTEM_LABEL[b.finSystem]} boxes, included free)</span>
                    </p>
                    <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                      <button
                        type="button"
                        onClick={() => setFins((f) => ({ ...f, [s.unitId]: "" }))}
                        className={`flex h-24 w-24 shrink-0 items-center justify-center rounded-xl p-2 text-center text-xs ring-1 ${
                          !fins[s.unitId] ? "bg-ink text-foam ring-ink" : "bg-foam ring-black/10 hover:ring-ink"
                        }`}
                      >
                        No preference
                      </button>
                      {FIN_SETS.filter((f) => f.system === b.finSystem).map((f) => {
                        const unavailable = bookedFins.has(f.id) || finTakenElsewhere(f.id, s.unitId);
                        const on = fins[s.unitId] === f.id;
                        return (
                          <button
                            type="button"
                            key={f.id}
                            disabled={unavailable && !on}
                            title={`${f.name}: ${f.feel}`}
                            onClick={() => setFins((x) => ({ ...x, [s.unitId]: f.id }))}
                            className={`w-24 shrink-0 overflow-hidden rounded-xl text-left text-[11px] leading-tight ring-1 transition ${
                              on ? "ring-2 ring-ink" : unavailable ? "cursor-not-allowed opacity-35 ring-transparent" : "ring-black/10 hover:ring-ink"
                            }`}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={f.image} alt={f.name} className="h-16 w-full object-cover" />
                            <span className={`block px-1.5 py-1 ${on ? "bg-ink text-foam" : "bg-white"}`}>{f.name}</span>
                          </button>
                        );
                      })}
                    </div>
                    {fins[s.unitId] && (
                      <p className="mt-1 text-xs text-ink/60">{FIN_SETS.find((f) => f.id === fins[s.unitId])?.feel}</p>
                    )}
                  </div>
                ))}
                </div>
              </div>
              );
            })}
          </div>
        </fieldset>

        {/* Step 3: where + who */}
        <fieldset className="rounded-[2rem] bg-sand/50 p-6 ring-1 ring-black/5 md:p-8">
          <legend className="sr-only">Where and who</legend>
          <Step n={3} title="Where & who" />
          <div className="mt-6 space-y-4">
            <Label text="Drop-off address (villa / hotel name, or a Google Maps link)">
              <input className="field" value={dropoffAddress} onChange={(e) => setDropoffAddress(e.target.value)} required minLength={3} placeholder="e.g. Villa Ombak, Jl. Pariwisata, Kuta" />
            </Label>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={sameAddress} onChange={(e) => setSameAddress(e.target.checked)} /> Pick up from the same address
            </label>
            {!sameAddress && (
              <Label text="Pick-up address">
                <input className="field" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} required minLength={3} />
              </Label>
            )}
            <p className="text-xs text-ink/50">We deliver to {config.SERVICE_AREA}.</p>
            <div className="grid gap-4 md:grid-cols-2">
              <Label text="Full name"><input className="field" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} autoComplete="name" /></Label>
              <Label text="Email"><input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" /></Label>
            </div>
            <Label text="WhatsApp number (with country code)">
              <input className="field" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="+61 412 345 678" autoComplete="tel" />
            </Label>
            <Label text="Notes (optional)">
              <textarea className="field min-h-24" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Leash length, fin preference, gate code…" />
            </Label>
          </div>
        </fieldset>
      </div>

      {/* Summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-[2rem] bg-ink p-8 text-foam">
          <p className="eyebrow text-sand/60">Your booking</p>
          {selected.length === 0 ? (
            <p className="mt-6 text-foam/60">Your quiver&apos;s looking a bit empty.</p>
          ) : (
            <ul className="mt-6 space-y-3 text-sm">
              {selected.map((u) => {
                const b = boardOf(u);
                const fin = FIN_SETS.find((f) => f.id === fins[u]);
                const s = b?.sizes.find((x) => x.unitId === u);
                return (
                  <li key={u} className="flex items-start justify-between gap-4">
                    <span>
                      {b?.brand} {b?.model} {s?.length}
                      <span className="block text-xs text-foam/50">{s?.volume} L · Fins: {fin?.name ?? "our pick"} {booked.has(u) && <b className="text-coral">· not available</b>}</span>
                    </span>
                    <span className="shrink-0">{days ? fmt(days * unitRate(u)) : "–"}</span>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="mt-6 flex items-baseline justify-between border-t border-white/10 pt-6">
            <span className="text-foam/70">Total today</span>
            <span className="font-display text-4xl">{fmt(total)}</span>
          </div>
          {days > 0 && selected.length > 0 && discountPct(days) > 0 && (
            <p className="mt-1 text-right text-xs font-semibold text-coral">
              Includes {discountPct(days)}% off for {days >= 7 ? "7+" : "3+"} days: you save{" "}
              {fmt(selected.reduce((sum, u) => sum + days * (baseDayRate(boardOf(u)?.category ?? "everyday") - unitRate(u)), 0))}
            </p>
          )}
          {days > 0 && days < 7 && selected.length > 0 && (
            <p className="mt-1 text-right text-xs text-foam/50">{days < 3 ? "Rent 3+ days for 10% off" : "Rent 7+ days for 20% off"}</p>
          )}
          <p className="mt-1 text-right text-xs text-foam/50">Delivery & collection included</p>

          <div className="mt-6 rounded-2xl bg-white/5 p-4 text-xs leading-relaxed text-foam/70 ring-1 ring-white/10">
            <b className="text-foam">Damage deposit: {fmt(deposit)} hold{hasLongboard ? " (longboard deposit)" : ""}.</b> Your card is saved securely by Stripe. We place a hold (not a charge) the day before drop-off and release it once your boards are collected in good condition.
          </div>

          <label className="mt-6 flex items-start gap-3 text-xs text-foam/80">
            <input type="checkbox" className="mt-0.5" checked={agree} onChange={(e) => setAgree(e.target.checked)} required />
            <span>
              I agree to the <a href="/terms" target="_blank" className="underline">rental terms</a>, including the deposit hold and the{" "}
              <a href="/terms#damage" target="_blank" className="underline">damage charges</a>.
            </span>
          </label>
          <label className="mt-3 flex items-start gap-3 text-xs text-foam/80">
            <input type="checkbox" className="mt-0.5" checked={waConsent} onChange={(e) => setWaConsent(e.target.checked)} />
            <span>Send me booking updates and drop-off / pick-up reminders on WhatsApp.</span>
          </label>

          {error && <p className="mt-4 rounded-xl bg-sun/20 px-4 py-3 text-sm text-foam">{error}</p>}

          <button type="submit" disabled={busy} className="btn btn-sun mt-6 w-full disabled:opacity-60">
            {busy ? "Redirecting to secure payment…" : "Continue to payment"}
          </button>
          <p className="mt-3 text-center text-xs text-foam/40">Secure card payment by Stripe</p>
        </div>
      </aside>
    </form>
  );
}

function SlotOptions({ slots }: { slots: string[] }) {
  const morning = slots.filter((t) => Number(t.slice(0, 2)) < 12);
  const evening = slots.filter((t) => Number(t.slice(0, 2)) >= 12);
  return (
    <>
      <optgroup label="Morning">{morning.map((t) => <option key={t} value={t}>{slotLabel(t)}</option>)}</optgroup>
      <optgroup label="Evening">{evening.map((t) => <option key={t} value={t}>{slotLabel(t)}</option>)}</optgroup>
    </>
  );
}

function Step({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <div className="flex items-baseline gap-3">
      <span className="font-display text-3xl text-sun">{String(n).padStart(2, "0")}</span>
      <h2 className="font-display text-3xl">{title}</h2>
      {hint && <span className="text-sm text-ink/50">{hint}</span>}
    </div>
  );
}

function Label({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{text}</span>
      {children}
    </label>
  );
}
