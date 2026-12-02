import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";
import { getVillas, getProjects } from "@/lib/data";

export const revalidate = 60; // cached, refreshed within a minute (and instantly after admin changes)

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const fixed = ["", "/villas", "/how-to-buy", "/size-guide", "/location", "/about", "/reviews", "/contact"].map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1 : 0.7,
  }));
  const [villaData, projectData] = await Promise.all([getVillas(), getProjects()]);
  const villas = villaData.map((v) => ({
    url: `${SITE_URL}/villas/${v.slug}`,
    lastModified: v.updatedAt ? new Date(v.updatedAt) : undefined,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));
  const projects = projectData.flatMap((p) => [
    { url: `${SITE_URL}/projects/${p.slug}`, lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined, changeFrequency: "monthly" as const, priority: 0.8 },
    ...p.categories.map((c) => ({ url: `${SITE_URL}/projects/${p.slug}/${c.slug}`, lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined, changeFrequency: "monthly" as const, priority: 0.75 })),
  ]);
  return [...fixed, ...villas, ...projects];
}
