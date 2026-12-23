import type { Metadata } from "next";
import Link from "next/link";
import { DAMAGE_TABLE, TERMS_VERSION } from "@/lib/terms";
import { DEPOSIT_IDR, LONGBOARD_DEPOSIT_IDR, SWAP_FEE_IDR } from "@/lib/config";
import { idr } from "@/lib/format";

export const metadata: Metadata = { title: "Rental terms" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-5 py-16 md:px-8">
      <p className="eyebrow text-reef">Rental terms</p>
      <h1 className="mt-3 font-display text-6xl leading-tight">The fine print, kept short.</h1>
      <p className="mt-4 text-ink/60">Version {TERMS_VERSION}. These terms apply to every Quiverdrop booking.</p>

      <Section n="1" title="Your booking">
        <p>You rent the boards, fins and leashes listed in your booking for the dates shown. Delivery to and collection from your address in our service area are included in the price.</p>
        <p>Someone needs to be at the address at drop-off and pick-up, or you need to tell us a safe place to leave or find the boards. We send WhatsApp reminders before each visit. If we can&apos;t complete a drop-off or pick-up because nobody is there and we weren&apos;t told, we may charge a re-delivery fee of IDR 100,000.</p>
      </Section>

      <Section n="2" title="Payment and deposit">
        <p>You pay the rental in full when you book. We also keep your card on file for the damage deposit.</p>
        <p>The day before drop-off we place a <b>hold of {idr(DEPOSIT_IDR)}</b> on that card, or <b>{idr(LONGBOARD_DEPOSIT_IDR)} if your booking includes a longboard</b>. A hold is not a charge: the money stays in your account but is reserved. When we collect the boards in good condition, we release the hold the same day. Your bank may take a few days to show it as released.</p>
        <p>If there is damage or loss, we deduct only the amount from the table below, release the rest of the hold straight away, and send you an itemised breakdown with photos on WhatsApp or email.</p>
      </Section>

      <Section n="3" title="Damage and loss charges" id="damage">
        <p>You&apos;re responsible for the equipment while it&apos;s in your care, from drop-off to pick-up. We photograph every board and fin set at drop-off and at pick-up. These are the charges taken from the deposit:</p>
        <div className="mt-4 overflow-hidden rounded-2xl ring-1 ring-black/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-sand/70 text-xs uppercase tracking-wider text-ink/60">
              <tr><th className="p-4">Damage</th><th className="p-4">Examples</th><th className="p-4 text-right">Charge</th></tr>
            </thead>
            <tbody className="divide-y divide-black/5 bg-white">
              {DAMAGE_TABLE.map((r) => (
                <tr key={r.item} className="align-top">
                  <td className="p-4 font-medium">{r.item}</td>
                  <td className="p-4 text-ink/70">{r.examples}</td>
                  <td className="p-4 text-right font-medium">{r.charge}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Charges for several items add up, but the total taken from the deposit is never more than the deposit you were held for ({idr(DEPOSIT_IDR)}, or {idr(LONGBOARD_DEPOSIT_IDR)} with a longboard). Anything above that (only a lost or stolen board) is invoiced separately, and we&apos;ll agree it with you first.</p>
      </Section>

      <Section n="4" title="Cancellations and changes">
        <p>Free cancellation up to 48 hours before drop-off, with a full refund. After that, the first rental day is non-refundable. Want to swap boards or fins during your rental? Message us and we&apos;ll do our best, subject to availability. Each board swap has a delivery fee of {idr(SWAP_FEE_IDR)}.</p>
      </Section>

      <Section n="5" title="Safety">
        <p>Surfing is a risky activity. Choose spots that suit your ability, check conditions, and respect local surfers and rules. Quiverdrop is not responsible for injury caused by surfing conditions or how the equipment is used. This doesn&apos;t limit any responsibility we have under Indonesian consumer law, for example for equipment that was faulty when we handed it over.</p>
      </Section>

      <Section n="6" title="Questions and disputes">
        <p>If you disagree with a damage charge, tell us within 7 days of pick-up and we&apos;ll review the photos with you and a local shaper&apos;s repair quote. These terms are governed by the laws of the Republic of Indonesia.</p>
      </Section>

      <Section n="7" title="Your data">
        <p>We use your name, contact details and address only to deliver and collect your boards and to run your booking. We send WhatsApp updates only if you agree to them when booking. Card details are handled by our payment provider and never stored by us.</p>
      </Section>

      <div className="mt-14 text-center">
        <Link href="/book" className="btn btn-sun">Book a board</Link>
      </div>
    </div>
  );
}

function Section({ n, title, id, children }: { n: string; title: string; id?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-12 scroll-mt-24">
      <h2 className="flex items-baseline gap-3 font-display text-3xl">
        <span className="text-sun">{n.padStart(2, "0")}</span> {title}
      </h2>
      <div className="mt-4 space-y-3 leading-relaxed text-ink/80">{children}</div>
    </section>
  );
}
