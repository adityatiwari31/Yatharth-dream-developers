import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import PhotoBackdrop from "@/components/PhotoBackdrop";
import SoldRibbon from "@/components/SoldRibbon";
import StatusBadge from "@/components/StatusBadge";
import { RoadIcon } from "@/components/Icons";
import { unitsText } from "@/components/VillaCard";
import { getProjectBySlug, getProjects } from "@/lib/data";
import { BRAND_NAME, SITE_URL } from "@/lib/config";
import { priceToShow } from "@/lib/price";
import { breadcrumbJsonLd, jsonLd } from "@/lib/seo";
import type { ProjectUnit } from "@/lib/projectTypes";

export const revalidate = 60;
// Built when the site is deployed, then a saved copy that is refreshed like the other pages (see the villa page).
export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  const cover = project.images[0]?.url;
  const description = [`${project.name}, a residential project by ${BRAND_NAME}${project.location ? ` at ${project.location}` : ""}`, project.tagline, `${project.categories.length} villa categories with photos, prices and available units`].filter(Boolean).join(". ") + ".";
  return { title: project.name, description, openGraph: cover ? { images: [{ url: cover }] } : undefined, alternates: { canonical: `${SITE_URL}/projects/${project.slug}` } };
}

// Unit numbers on a category card, grouped by availability (same colours as the list inside the category page).
const UNIT_GROUPS = [
  { status: "available", label: "Available", tone: "bg-[#e3f4e8] text-[#1c6b3a]" },
  { status: "reserved", label: "Reserved", tone: "bg-[#fff0d6] text-[#8a5a00]" },
  { status: "sold", label: "Sold", tone: "bg-cream text-muted" },
] as const;
const UNITS_PER_GROUP = 12; // a longer list ends with "+N more"; the full list is inside the category page

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params; const project = await getProjectBySlug(slug); if (!project) notFound();
  const sold = project.status === "sold"; // the project is in the "Sold Out" category
  return (
    <div className="wrap section-pad !pt-6 sm:!pt-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbJsonLd([["Home", "/"], ["Villas", "/villas"], [project.name, `/projects/${project.slug}`]])) }} />
      <Link href="/villas" className="text-sm font-medium text-brass">← All villas and projects</Link>
      <div className="mt-5 grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
        <Gallery images={project.images.map((i) => ({ url: i.url, alt: i.alt }))} name={project.name} />
        <div className="min-w-0">
          <StatusBadge status={project.status} />
          <p className="kicker mt-3">Residential project · {project.units.length} individual villas</p>
          <h1 className="mt-2 !text-[1.9rem] sm:!text-[2.4rem]">{project.name}</h1>
          {project.tagline && <p className="mt-2 text-[1.1rem] font-medium text-brass">{project.tagline}</p>}
          {project.description && <p className="mt-4 whitespace-pre-line leading-relaxed text-muted">{project.description}</p>}
          {project.location && <p className="mt-4 text-sm text-muted">{project.location}</p>}
          {project.mapUrl && <a href={project.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-sm font-semibold text-brass">Open project location ↗</a>}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="fact"><span className="text-xs text-muted">Villa categories</span><strong className="block text-2xl">{project.categories.length}</strong></div>
            <div className="fact"><span className="text-xs text-muted">Individual villas</span><strong className="block text-2xl">{project.units.length}</strong></div>
          </div>
        </div>
      </div>
      <section className="mt-12">
        <div className="max-w-2xl"><span className="pill">Choose your layout</span><h2 className="mt-3">Explore villa categories</h2><p className="mt-2 text-muted">Each category has its own layout, features and common price. Select a type to view its details and the individual villa units.</p></div>
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {project.categories.map((c) => {
            const units = project.units.filter((u) => u.categorySlug === c.slug);
            const available = units.filter((u) => u.status === "available").length;
            const cover = c.images[0]?.url;
            const { price, was } = priceToShow(c.actualPrice, c.discountedPrice);
            return (
              <Link key={c.slug} href={`/projects/${project.slug}/${c.slug}`} className="card group flex flex-col overflow-hidden no-underline transition hover:border-brass">
                {/* The cover is shown whole, whatever its shape; a blurred copy of it fills the rest of the frame */}
                <div className="later-photo relative aspect-[4/3] overflow-hidden bg-cream">
                  {cover ? (
                    <>
                      <PhotoBackdrop src={cover} />
                      <Image src={cover} alt={c.images[0]?.alt || c.name} fill sizes="(max-width: 639px) 70vw, (max-width: 1023px) 50vw, 363px" className="object-contain" />
                    </>
                  ) : (
                    <div className="grid h-full place-items-center text-xl font-bold text-muted">{c.name}</div>
                  )}
                  {sold && <SoldRibbon />}
                </div>
                {/* Same order as a villa card: name and units available, tagline, front road, price and offers */}
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <h3 className="leading-snug group-hover:text-brass">{c.name}</h3>
                    {!sold && units.length > 0 && (
                      <span className={`rounded-full px-2.5 py-0.5 text-[0.76rem] font-semibold ${available > 0 ? "bg-[#e3f4e8] text-[#1c6b3a]" : "bg-cream text-muted"}`}>
                        {available > 0 ? unitsText(available) : "No units available"}
                      </span>
                    )}
                  </div>
                  {c.tagline && <p className="mt-2 line-clamp-2 text-[0.95rem] text-ink/85">{c.tagline}</p>}
                  {c.frontRoad && (
                    <p className="mt-2 flex items-center gap-1.5 text-[0.9rem] text-muted">
                      <RoadIcon className="h-4 w-4 flex-none text-brass" /> Front road: <span className="font-semibold text-ink">{c.frontRoad}</span>
                    </p>
                  )}
                  {price > 0 && (
                    <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
                      {was > 0 && <span className="text-sm text-muted line-through">₹{was.toLocaleString("en-IN")}</span>}
                      <span className="text-[1.08rem] font-bold text-brass">₹{price.toLocaleString("en-IN")}</span>
                      <span className="text-xs text-muted">per villa</span>
                    </p>
                  )}
                  {c.offers.length > 0 && <p className="mt-1 text-sm font-medium text-brass">Offers available</p>}
                  <CardUnits units={units} />
                  <p className="mt-auto pt-4 text-sm font-semibold text-brass">View category →</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

/** The unit numbers of one category, shown on its card and grouped by availability. */
function CardUnits({ units }: { units: ProjectUnit[] }) {
  if (!units.length) return null;
  return (
    <div className="mt-4 grid gap-2.5 border-t border-line pt-3">
      {UNIT_GROUPS.map((g) => {
        const list = units.filter((u) => u.status === g.status);
        if (!list.length) return null;
        return (
          <div key={g.status}>
            <p className="text-xs font-semibold text-muted">{g.label} · {list.length}</p>
            <ul className="mt-1.5 flex flex-wrap gap-1.5">
              {list.slice(0, UNITS_PER_GROUP).map((u) => (
                <li key={u.unitNumber} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${g.tone}`}>{u.unitNumber}</li>
              ))}
              {list.length > UNITS_PER_GROUP && <li className="px-1 py-0.5 text-xs text-muted">+{list.length - UNITS_PER_GROUP} more</li>}
            </ul>
          </div>
        );
      })}
    </div>
  );
}
