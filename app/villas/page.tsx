import type { Metadata } from "next";
import VillaGrid from "./VillaGrid";
import { getVillas, getProjects } from "@/lib/data";

export const revalidate = 60; // cached, refreshed within a minute (and instantly after admin changes)

export const metadata: Metadata = {
  title: "Villas for sale in Vatika, Jaipur",
  description: "Browse villas for sale in Vatika, Jaipur. Compare residential projects, villa categories, plot sizes, prices, floor plans and availability from Yatharth Dream Developers.",
  alternates: { canonical: "/villas" },
};

export default async function VillasPage() {
  const [villas, projects] = await Promise.all([getVillas(), getProjects()]);
  return (
    <div className="wrap section-pad">
      <div className="max-w-2xl">
        <h1 className="!text-[2.1rem] sm:!text-[2.6rem]">Residential projects</h1>
        <p className="lead mt-3">
          Designs that fit your plot and your family. Plot area is shown in gaj and square feet, and room sizes come from our drawings. Every villa is
          Vastu friendly and adjusted to the land it stands on.
        </p>
      </div>
      {/* Category bar, then one section per category. Projects are listed with the villas, under their own category. */}
      <VillaGrid villas={villas} projects={projects} />
    </div>
  );
}
