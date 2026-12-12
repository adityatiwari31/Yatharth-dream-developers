import Link from "next/link";
import { CheckIcon, WhatsAppIcon } from "./Icons";
import { WA_VASTU } from "@/lib/config";

const POINTS = [
  "East facing and west facing designs",
  "Entrance, kitchen, bedrooms and pooja space placed as you prefer",
  "Open-to-sky areas and terraces for light and air",
  "Changes to the plan to suit your family, before work starts",
];

/**
 * The Vastu promise. Shown on the home page only, between the payment note and "What families say".
 * All its colours come from the site's theme (app/globals.css), so it follows the white and blue look.
 */
export default function VastuSection() {
  return (
    <section id="vastu" className="border-b border-line bg-paper" aria-labelledby="vastu-heading">
      <div className="wrap section-pad grid items-center gap-10 lg:grid-cols-[.75fr_1.25fr] lg:gap-14">
        <Compass />
        <div>
          <span className="pill">Vastu friendly</span>
          <h2 id="vastu-heading" className="mt-3">
            Every villa is planned the Vastu way
          </h2>
          <p className="mt-3 text-muted">
            Vastu is not an add-on here. Every plan starts with the direction the plot faces, and the entrance, kitchen, bedrooms and pooja space are
            placed the way families generally look for. Tell us what matters to you, and we draw the layout around it.
          </p>
          <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {POINTS.map((t) => (
              <li key={t} className="flex items-start gap-2 text-[0.95rem] text-ink/90">
                <CheckIcon className="mt-1 h-4 w-4 flex-none text-brass" /> {t}
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href={WA_VASTU} target="_blank" rel="noopener" className="btn btn-wa">
              <WhatsAppIcon className="h-4 w-4" /> Discuss your Vastu needs
            </a>
            <Link href="/villas" className="btn btn-outline">
              See the designs
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Compass() {
  return (
    <div
      className="mx-auto grid w-full max-w-[320px] place-items-center rounded-3xl bg-linear-to-br from-pine to-pine-deep p-8 shadow-warm ring-4 ring-brass-pale lg:max-w-[360px]"
      role="img"
      aria-label="Compass showing east and west facing homes"
    >
      <svg viewBox="0 0 200 200" className="w-full" aria-hidden="true">
        <g fill="none" className="stroke-brass-light" strokeWidth="1.6">
          <circle cx="100" cy="100" r="86" />
          <circle cx="100" cy="100" r="62" opacity=".55" />
          {/* short marks between the needle and each letter (they stop short of the letters, so no line runs through them) */}
          <path d="M100 30v8M100 162v8M30 100h8M162 100h8" />
          <path d="M100 38l8 62-8 62-8-62z" opacity=".9" />
          <path d="M38 100l62-8 62 8-62 8z" opacity=".9" />
        </g>
        <path d="M82 112V98l18-14 18 14v14z" className="fill-white" />
        <g className="fill-white" fontFamily="var(--font-manrope), sans-serif" fontWeight="700" fontSize="14" textAnchor="middle">
          <text x="100" y="27">N</text>
          <text x="178" y="105">E</text>
          <text x="100" y="183">S</text>
          <text x="22" y="105">W</text>
        </g>
      </svg>
    </div>
  );
}
