const BANKS = [
  "Wonder Home Finance",
  "Aavas Finance Ltd.",
  "Aadhar Housing Finance",
  "Vastu Housing Finance",
];

export default function BankPartners({ dark = false }: { dark?: boolean }) {
  return (
    <section aria-labelledby="bank-partners-heading" className={dark ? "rounded-2xl border border-brass-light/30 bg-pine-deep/45 p-5 sm:p-6" : "rounded-2xl border border-line bg-card p-5 sm:p-6"}>
      <div className="flex flex-col gap-1">
        <h3 id="bank-partners-heading" className={dark ? "!text-[1.3rem] text-on-pine" : "!text-[1.3rem]"}>Our home-loan finance partners</h3>
        <p className={dark ? "text-[0.92rem] text-on-pine/80" : "text-[0.92rem] text-muted"}>We work with the following housing finance companies to help eligible customers explore home-loan options.</p>
      </div>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {BANKS.map((bank) => (
          <li key={bank} className={dark ? "flex min-h-14 items-center rounded-xl border border-brass-light/25 bg-pine/70 px-4 py-3 text-[0.92rem] font-semibold text-on-pine" : "flex min-h-14 items-center rounded-xl border border-line bg-cream px-4 py-3 text-[0.92rem] font-semibold text-ink"}>
            {bank}
          </li>
        ))}
      </ul>
      <p className={dark ? "mt-3 text-[0.78rem] text-on-pine/65" : "mt-3 text-[0.78rem] text-muted"}>Loan approval, eligible amount, interest rate and terms are determined by the respective finance company after its assessment.</p>
    </section>
  );
}
