import type { Metadata } from "next";
import VillaGrid from "./VillaGrid";
import { getVillas, getProjects } from "@/lib/data";
import ProjectCard from "@/components/ProjectCard";

export const revalidate = 60; // cached, refreshed within a minute (and instantly after admin changes)

export const metadata: Metadata = {
  title: "Villas and designs",
  description: "Every villa we build or plan: upcoming society, villa under construction and ready designs with elevations, floor plans and room sizes.",
};

export default async function VillasPage() {
  const [villas, projects] = await Promise.all([getVillas(), getProjects()]);
  return (
    <div className="wrap section-pad">
      <div className="max-w-2xl">
        <h1 className="!text-[2.1rem] sm:!text-[2.6rem]">Villas and designs</h1>
        <p className="lead mt-3">
          Designs that fit your plot and your family. Plot area is shown in gaj and square feet, and room sizes come from our drawings. Every villa is
          Vastu friendly and adjusted to the land it stands on.
        </p>
      </div>
      {projects.length > 0 && <section className="mt-9"><div className="mb-5"><p className="kicker">Residential projects</p><h2 className="mt-2">Explore our villa communities</h2></div><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{projects.map((project) => <ProjectCard key={project._id} project={project}/>)}</div></section>}
      <VillaGrid villas={villas} />
    </div>
  );
}
