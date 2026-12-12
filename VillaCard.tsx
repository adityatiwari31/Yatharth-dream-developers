import Image from "next/image";
import Link from "next/link";
import StatusBadge from "./StatusBadge";
import SaveButton from "./SaveButton";
import SoldRibbon from "./SoldRibbon";
import { RoadIcon } from "./Icons";
import type { VillaJSON } from "@/lib/villaTypes";
import { plotFacts } from "@/lib/units";
import { priceToShow } from "@/lib/price";

/** Plot size, area and facing in one line. Used for the Saved list and in WhatsApp messages (no longer shown on the card). */
export function villaSubline(v: VillaJSON) {
  const f = plotFacts(v.plotLength, v.plotWidth, v.plotGaj);
  const bits = [f.sizeText, f.gajText, v.facing ? `${v.facing} facing` : ""].filter(Boolean);
  return bits.join(", ");
}

/** "4 units available" / "1 unit available". Nothing when the number is not set. */
export function unitsText(n: number) {
  return n > 0 ? `${n} unit${n === 1 ? "" : "s"} available` : "";
}

/**
 * A villa on the Villas page and the home page. Under the picture, in this order:
 * name and units available, the one-line tagline, the road in front, then the price and "Offers available".
 */
export default function VillaCard({ villa, priority = false }: { villa: VillaJSON; priority?: boolean }) {
  const cover = villa.images[0];
  const sub = villaSubline(villa);
  const { price, was } = priceToShow(villa.actualPrice, villa.discountedPrice);
  const sold = villa.status === "sold";
  const units = sold ? "" : unitsText(villa.unitsAvailable);
  return (
    <article className="card group relative flex flex-col overflow-hidden">
      <Link href={`/villas/${villa.slug}`} className="later-photo relative block aspect-[4/3] overflow-hidden bg-cream no-underline">
        {cover ? (
          <Image
            src={cover.url}
            alt={cover.alt || villa.name}
            fill
            priority={priority}
            fetchPriority={priority ? "high" : undefined}
            sizes="(max-width: 639px) 70vw, (max-width: 1023px) 50vw, 363px" // on phones a little under the real width: still sharp, a quarter less to download
            className="object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="grid h-full place-items-center text-muted">No photo yet</div>
        )}
        <StatusBadge status={villa.status} className="absolute left-3 top-3 shadow-soft" />
        {villa.images.length > 1 && (
          <span className="absolute bottom-3 left-3 rounded-full bg-ink/70 px-2.5 py-1 text-[0.72rem] font-medium text-white">
            {villa.images.length} photos
          </span>
        )}
        {sold && <SoldRibbon />}
      </Link>
      <div className="absolute right-3 top-3">
        <SaveButton item={{ id: villa._id, slug: villa.slug, name: villa.name, image: cover?.url ?? "", sub }} />
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <h3 className="leading-snug">
            <Link href={`/villas/${villa.slug}`} className="no-underline hover:text-brass">
              {villa.name}
            </Link>
          </h3>
          {units && <span className="rounded-full bg-[#e3f4e8] px-2.5 py-0.5 text-[0.76rem] font-semibold text-[#1c6b3a]">{units}</span>}
        </div>
        {villa.tagline && <p className="mt-2 line-clamp-2 text-[0.95rem] text-ink/85">{villa.tagline}</p>}
        {villa.frontRoad && (
          <p className="mt-2 flex items-center gap-1.5 text-[0.9rem] text-muted">
            <RoadIcon className="h-4 w-4 flex-none text-brass" /> Front road: <span className="font-semibold text-ink">{villa.frontRoad}</span>
          </p>
        )}
        {(price > 0 || villa.offers?.length > 0) && (
          <div className="mt-auto pt-4">
            {price > 0 && (
              <div className="flex flex-wrap items-baseline gap-2">
                {was > 0 && <span className="text-sm text-muted line-through">₹{was.toLocaleString("en-IN")}</span>}
                <span className="text-[1.08rem] font-bold text-brass">₹{price.toLocaleString("en-IN")}</span>
              </div>
            )}
            {villa.offers?.length > 0 && <p className="mt-1 text-sm font-medium text-brass">Offers available</p>}
          </div>
        )}
      </div>
    </article>
  );
}
