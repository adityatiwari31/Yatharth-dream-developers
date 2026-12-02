import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import { getProjectBySlug } from "@/lib/data";
import { SITE_URL } from "@/lib/config";

export const revalidate = 60;
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params; const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found" };
  return { title: project.name, description: project.tagline || project.description.slice(0, 160), alternates: { canonical: `${SITE_URL}/projects/${project.slug}` } };
}
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params; const project = await getProjectBySlug(slug); if (!project) notFound();
  return (
    <main className="wrap section-pad !pt-6 sm:!pt-10">
      <Link href="/villas" className="text-sm font-medium text-brass">← All villas and projects</Link>
      <div className="mt-5 grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
        <Gallery images={project.images.map((i) => ({ url: i.url, alt: i.alt }))} name={project.name} />
        <div>
          <p className="kicker">Residential project · {project.units.length} individual villas</p>
          <h1 className="mt-2 !text-[2rem] sm:!text-[2.6rem]">{project.name}</h1>
          {project.tagline && <p className="mt-2 font-display text-xl text-brass">{project.tagline}</p>}
          {project.description && <p className="mt-4 whitespace-pre-line leading-relaxed text-muted">{project.description}</p>}
          {project.location && <p className="mt-4 text-sm text-muted">{project.location}</p>}
          {project.mapUrl && <a href={project.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex text-sm font-semibold text-brass">Open project location ↗</a>}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="fact"><span className="text-xs text-muted">Villa categories</span><strong className="block font-display text-2xl">{project.categories.length}</strong></div>
            <div className="fact"><span className="text-xs text-muted">Individual villas</span><strong className="block font-display text-2xl">{project.units.length}</strong></div>
          </div>
        </div>
      </div>
      <section className="mt-12">
        <div className="max-w-2xl"><p className="kicker">Choose your layout</p><h2 className="mt-2">Explore villa categories</h2><p className="mt-2 text-muted">Each category has its own layout, features and common price. Select a type to view its details and the individual villa units.</p></div>
        <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {project.categories.map((c) => {
            const units = project.units.filter((u) => u.categorySlug === c.slug);
            const available = units.filter((u) => u.status === "available").length;
            const cover = c.images[0]?.url;
            return <Link key={c.slug} href={`/projects/${project.slug}/${c.slug}`} className="card overflow-hidden no-underline transition hover:border-brass">
              <div className="aspect-[4/3] bg-cream">{cover ? <img src={cover} alt={c.images[0]?.alt || c.name} className="h-full w-full object-cover"/> : <div className="grid h-full place-items-center font-display text-xl text-muted">{c.name}</div>}</div>
              <div className="p-5">
                <h3>{c.name}</h3><p className="mt-1 text-sm text-muted">{units.length} villas · {available} available</p>
                {c.discountedPrice > 0 && <p className="mt-3 font-display text-xl text-brass">₹{c.discountedPrice.toLocaleString("en-IN")} <span className="font-sans text-xs text-muted">per villa</span></p>}
                <p className="mt-4 text-sm font-semibold text-brass">View category →</p>
              </div>
            </Link>;
          })}
        </div>
      </section>
    </main>
  );
}
