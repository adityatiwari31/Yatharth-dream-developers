import Image from "next/image";
import Link from "next/link";
import SoldRibbon from "./SoldRibbon";
import type { ProjectJSON } from "@/lib/projectTypes";

// "wide" is for the home page, where project cards sit two in a row; elsewhere they sit three in a row like the villa cards.
// It only tells the browser which size of the photo to fetch.
// "first" marks the first card on a page: its photo is fetched ahead of the rest.
export default function ProjectCard({ project, wide = false, first = false }: { project: ProjectJSON; wide?: boolean; first?: boolean }) {
  const cover = project.images[0]?.url || project.categories.find((c) => c.images[0])?.images[0]?.url;
  const unitCount = project.units.length;
  return (
    <Link href={`/projects/${project.slug}`} className="card group overflow-hidden no-underline transition hover:-translate-y-1 hover:border-brass">
      <div className="later-photo relative aspect-[4/3] overflow-hidden bg-cream">
        {cover ? <Image src={cover} alt={project.images[0]?.alt || project.name} fill priority={first} fetchPriority={first ? "high" : undefined} sizes={wide ? "(max-width: 639px) 70vw, (max-width: 1263px) 50vw, 556px" : "(max-width: 639px) 70vw, (max-width: 1023px) 50vw, 363px"} className="object-cover transition duration-500 group-hover:scale-[1.03]" /> : <div className="grid h-full place-items-center text-muted"><span className="font-display text-2xl">{project.name}</span></div>}
        <span className="absolute left-3 top-3 rounded-full bg-card/95 px-3 py-1 text-xs font-semibold text-ink">Residential project</span>
        {project.status === "sold" && <SoldRibbon />}
      </div>
      <div className="p-5">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-brass-pale px-3 py-1 text-xs font-semibold text-brass">{project.categories.length} villa types</span>
          {unitCount > 0 && <span className="rounded-full bg-cream px-3 py-1 text-xs text-muted">{unitCount} individual villas</span>}
        </div>
        <h3 className="mt-3 !text-[1.35rem]">{project.name}</h3>
        {project.tagline && <p className="mt-1 text-sm text-muted">{project.tagline}</p>}
        <p className="mt-4 text-sm font-semibold text-brass">Explore villa categories →</p>
      </div>
    </Link>
  );
}
