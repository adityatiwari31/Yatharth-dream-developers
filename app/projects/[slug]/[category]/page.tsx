import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import { CheckIcon, WhatsAppIcon } from "@/components/Icons";
import { getProjectBySlug } from "@/lib/data";
import { SITE_URL, waLink } from "@/lib/config";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string; category: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, category } = await params; const project = await getProjectBySlug(slug); const item = project?.categories.find((c) => c.slug === category);
  if (!project || !item) return { title: "Villa category not found" };
  return { title: `${item.name} | ${project.name}`, description: item.description || `${item.name} villa category at ${project.name}.`, alternates: { canonical: `${SITE_URL}/projects/${project.slug}/${item.slug}` } };
}
export default async function ProjectCategoryPage({ params }: Props) {
  const { slug, category } = await params; const project = await getProjectBySlug(slug); if (!project) notFound();
  const item = project.categories.find((c) => c.slug === category); if (!item) notFound();
  const units = project.units.filter((u) => u.categorySlug === item.slug);
  const categoryImages = item.images.length ? item.images : project.images;
  const wa = waLink(`Hello, I am interested in ${item.name} at ${project.name}. Please share details and availability.`);
  return <main className="wrap section-pad !pt-6 sm:!pt-10">
    <p className="text-sm"><Link href={`/projects/${project.slug}`} className="font-medium text-brass">← {project.name} · all categories</Link></p>
    <div className="mt-5 grid gap-9 lg:grid-cols-[1.1fr_.9fr]">
      <div><Gallery images={categoryImages.map((i) => ({ url: i.url, alt: i.alt }))} name={item.name} videoUrl={item.videoUrl}/>{item.pdfUrl && <a href={item.pdfUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-sm font-semibold text-brass">Open floor plan / brochure (PDF) ↗</a>}</div>
      <div><p className="kicker">{project.name} · villa category</p><h1 className="mt-2 !text-[2rem] sm:!text-[2.5rem]">{item.name}</h1>
        {item.description && <p className="mt-3 whitespace-pre-line text-muted">{item.description}</p>}
        {(item.actualPrice > 0 || item.discountedPrice > 0) && <div className="mt-5 rounded-2xl border border-brass/30 bg-brass-pale/40 p-5"><p className="text-sm text-muted">Common price for this category</p><div className="mt-1 flex flex-wrap items-baseline gap-3">{item.discountedPrice > 0 && <strong className="text-2xl text-brass">₹{item.discountedPrice.toLocaleString("en-IN")}</strong>}{item.actualPrice > item.discountedPrice && <span className="text-muted line-through">₹{item.actualPrice.toLocaleString("en-IN")}</span>}</div><p className="mt-1 text-xs text-muted">The same listed price applies to every unit in this category, subject to confirmation.</p></div>}
        <dl className="mt-5 grid grid-cols-2 gap-3">{item.plotLength > 0 && <Fact label="Plot length" value={`${item.plotLength} ft`}/>}{item.plotWidth > 0 && <Fact label="Plot width" value={`${item.plotWidth} ft`}/ >}{item.plotGaj > 0 && <Fact label="Plot area" value={`${item.plotGaj} gaj`}/ >}{item.floors && <Fact label="Floors" value={item.floors}/ >}{item.bedrooms > 0 && <Fact label="Bedrooms" value={String(item.bedrooms)}/ >}</dl>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa mt-6"><WhatsAppIcon className="h-4 w-4"/> Enquire about this category</a>
      </div>
    </div>
    {item.highlights.length > 0 && <section className="mt-10"><h2>Category features</h2><ul className="mt-4 grid gap-2 sm:grid-cols-2">{item.highlights.map((h) => <li key={h} className="flex gap-2"><CheckIcon className="mt-1 h-4 w-4 text-brass"/>{h}</li>)}</ul></section>}
    {item.offers.length > 0 && <section className="mt-8 rounded-2xl border border-brass/30 bg-brass-pale/40 p-5"><h2 className="!text-xl">Category offers</h2><ul className="mt-3 grid gap-2 sm:grid-cols-2">{item.offers.map((o) => <li key={o} className="flex gap-2"><CheckIcon className="h-4 w-4 text-brass"/>{o}</li>)}</ul></section>}
    <section className="mt-12"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="kicker">Unit inventory</p><h2 className="mt-2">Villas in this category</h2></div><p className="text-sm text-muted">{units.filter((u) => u.status === "available").length} available of {units.length}</p></div>
      {units.length ? <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{units.map((u) => <div key={u.unitNumber} className="card flex items-center justify-between gap-3 p-4"><div><p className="font-semibold">{u.unitNumber}</p>{u.note && <p className="mt-1 text-xs text-muted">{u.note}</p>}</div><span className={`rounded-full px-3 py-1 text-xs font-semibold ${u.status === "available" ? "bg-[#e2f2e7] text-[#21633a]" : u.status === "reserved" ? "bg-[#fff0d8] text-[#80551b]" : "bg-cream text-muted"}`}>{u.status === "available" ? "Available" : u.status === "reserved" ? "Reserved" : "Sold"}</span></div>)}</div> : <p className="card mt-5 p-5 text-muted">Villa units for this category will be listed soon. Please contact us for current availability.</p>}
    </section>
    <p className="mt-10 text-sm text-muted">Prices, availability and final specifications are subject to confirmation by Yatharth Dream Devlopers.</p>
  </main>;
}
function Fact({label,value}:{label:string;value:string}) { return <div className="fact"><dt className="text-xs text-muted">{label}</dt><dd className="mt-1 font-medium">{value}</dd></div>; }
