import { PAYMENT_PLAN, WA_GENERAL } from "@/lib/config";
import { WhatsAppIcon } from "@/components/Icons";
import BankPartners from "@/components/BankPartners";

/**
 * The 20% down / 80% bank loan note. `compact` is the small box on a villa page;
 * the default is the full-width band on the home page.
 */
export default function PaymentPlan({ compact = false }: { compact?: boolean }) {
  const { downPaymentMin, downPaymentMax, loanMin, loanMax, note } = PAYMENT_PLAN;

  if (compact) {
    return (
      <aside className="rounded-2xl border border-brass/25 bg-brass-pale/50 p-5">
        <h3 className="!text-[1.05rem]">How you pay</h3>
        <div className="mt-3 flex gap-4">
          <Split big={`${downPaymentMin}–${downPaymentMax}%`} small="down payment, paid by you" />
          <Split big={`${loanMin}–${loanMax}%`} small="home loan from a bank, arranged with our help" />
        </div>
        <p className="mt-3 text-[0.85rem] text-muted">{note}</p>
      </aside>
    );
  }

  return (
    <section className="bg-pine text-on-pine" aria-labelledby="pay-heading">
      <div className="wrap grid items-center gap-8 py-12 sm:py-14 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <h2 id="pay-heading" className="text-on-pine">
            Pay {downPaymentMin}–{downPaymentMax}% upfront. The remaining {loanMin}–{loanMax}% may be financed through a bank loan.
          </h2>
          <p className="mt-4 max-w-xl text-on-pine/85">
            You pay the agreed down payment. We can introduce you to a bank and help with paperwork. The final loan amount depends on bank approval and eligibility. {note}
          </p>
          <a href={WA_GENERAL} target="_blank" rel="noopener" className="btn btn-light mt-6">
            <WhatsAppIcon className="h-4 w-4" /> Ask about the home loan
          </a>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-brass-light/40 bg-pine-deep/60 p-5">
            <div className="font-display text-[2.6rem] leading-none text-brass-light">{downPaymentMin}–{downPaymentMax}%</div>
            <div className="mt-2 text-[0.92rem] text-on-pine/85">Down payment, paid by you</div>
          </div>
          <div className="rounded-2xl border border-brass-light/40 bg-pine-deep/60 p-5">
            <div className="font-display text-[2.6rem] leading-none text-brass-light">{loanMin}–{loanMax}%</div>
            <div className="mt-2 text-[0.92rem] text-on-pine/85">Home loan from a bank, arranged with our help</div>
          </div>
        </div>
        <div className="lg:col-span-2">
          <BankPartners dark />
        </div>
      </div>
    </section>
  );
}

function Split({ big, small }: { big: string; small: string }) {
  return (
    <div className="flex-1">
      <div className="font-display text-[1.9rem] leading-none text-brass">{big}</div>
      <div className="mt-1 text-[0.85rem] text-ink/80">{small}</div>
    </div>
  );
}
