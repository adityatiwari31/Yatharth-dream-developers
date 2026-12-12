import { connectDB, hasDatabase } from "@/lib/mongodb";
import { Villa, toVillaJSON, type VillaJSON, type VillaStatus } from "@/lib/models/Villa";
import { Review, toReviewJSON, type ReviewJSON } from "@/lib/models/Review";
import { Notice, toNoticeJSON } from "@/lib/models/Notice";
import { cache } from "react";
import { Settings, toFounderJSON, toSiteJSON } from "@/lib/models/Settings";
import { Project, toProjectJSON } from "@/lib/models/Project";
import type { ProjectJSON } from "@/lib/projectTypes";
import { FOUNDERS } from "@/lib/config";
import type { FounderJSON, NoticeJSON } from "@/lib/villaTypes";
import { PHASE_PRODUCTION_BUILD } from "next/constants";

// Read helpers for pages.
// No database configured (or `next dev` / `next build` cannot reach it): pages render their empty states.
// The live site cannot reach it: a quick failure (a dropped connection, say) is tried once more; if it still
// fails, the helper fails too instead of answering "nothing here". Every public page is a saved copy that
// Next.js refreshes in the background, and a refresh that fails leaves the last good copy in place.
// (A page with no usable saved copy at that moment cannot be shown until the database answers again;
// lib/revalidate.ts keeps that window short by rebuilding every page right after each change in /admin.)

/** True on the running production site; false during `next build` and in `next dev`. */
const isLiveSite = () => process.env.NODE_ENV === "production" && process.env.NEXT_PHASE !== PHASE_PRODUCTION_BUILD;

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (!hasDatabase) return fallback;
  const read = async () => {
    await connectDB();
    return fn();
  };
  const started = Date.now();
  try {
    return await read();
  } catch (err) {
    console.error("[data]", err);
    if (!isLiveSite()) return fallback;
    if (Date.now() - started > 2000) throw err; // it already waited long: the database is really away
    await new Promise((r) => setTimeout(r, 300));
    return read(); // second and last try; if this fails as well the error goes up
  }
}

export const villaSort = { featured: -1, order: 1, createdAt: -1 } as const;

export function getVillas(opts: { status?: VillaStatus; limit?: number } = {}) {
  return safe(async () => {
    const q = opts.status ? { status: opts.status } : {};
    const docs = await Villa.find(q).sort(villaSort).limit(opts.limit ?? 0).lean();
    return docs.map(toVillaJSON);
  }, [] as VillaJSON[]);
}

export function getHomeVillas(limit: number) {
  return safe(async () => {
    const docs = await Villa.find().sort(villaSort).limit(limit).lean();
    return docs.map(toVillaJSON);
  }, [] as VillaJSON[]);
}

export function getProjects(limit = 0) {
  return safe(async () => {
    const docs = await Project.find().sort({ featured: -1, order: 1, createdAt: -1 }).limit(limit).lean();
    return docs.map(toProjectJSON);
  }, [] as ProjectJSON[]);
}

export function getProjectBySlug(slug: string) {
  return safe(async () => {
    const doc = await Project.findOne({ slug }).lean();
    return doc ? toProjectJSON(doc) : null;
  }, null as ProjectJSON | null);
}

export function getVillaBySlug(slug: string) {
  return safe(async () => {
    const doc = await Villa.findOne({ slug }).lean();
    return doc ? toVillaJSON(doc) : null;
  }, null as VillaJSON | null);
}

export function getApprovedReviews(limit = 0) {
  return safe(async () => {
    const docs = await Review.find({ approved: true }).sort({ createdAt: -1 }).limit(limit).lean();
    return docs.map(toReviewJSON);
  }, [] as ReviewJSON[]);
}

export function getReviewStats() {
  return safe(
    async () => {
      const ratings = await Review.find({ approved: true }).select("rating").lean();
      if (!ratings.length) return { count: 0, avg: 0 };
      const avg = ratings.reduce((a, r) => a + (r.rating ?? 0), 0) / ratings.length;
      return { count: ratings.length, avg: Math.round(avg * 10) / 10 };
    },
    { count: 0, avg: 0 },
  );
}

/** Lines for the floating "Upcoming" bar on the home page (active ones only). */
export function getActiveNotices() {
  return safe(async () => {
    const docs = await Notice.find({ active: true }).sort({ order: 1, createdAt: -1 }).lean();
    return docs.map(toNoticeJSON);
  }, [] as NoticeJSON[]);
}

/** The founders from lib/config.ts, in the shape the About page uses. Shown until the owner saves founders in /admin. */
export const DEFAULT_FOUNDERS: FounderJSON[] = FOUNDERS.map((f) => ({
  name: f.name,
  role: f.role,
  bio: f.bio,
  photo: { url: f.photo, publicId: "" },
}));

export function getFounders() {
  return safe(async () => {
    const doc = await Settings.findOne({ key: "site" }).lean();
    const list = (doc?.founders ?? []).map(toFounderJSON).filter((f) => f.name);
    return list.length ? list : DEFAULT_FOUNDERS;
  }, DEFAULT_FOUNDERS);
}

/**
 * What the owner set in /admin → Home page and → About us: hero photos, "What families say" slides,
 * the running line, the opening popup and the About us section (starting values until saved).
 * The layout and the page both ask for it; `cache` makes that one database read per page build.
 */
export const getSiteSettings = cache(() =>
  safe(async () => toSiteJSON(await Settings.findOne({ key: "site" }).lean()), toSiteJSON(null)),
);

/**
 * For the layout that every page shares. The opening popup must never be the reason a page fails,
 * so a database problem here simply means "no popup this time" (the page's own content is then
 * handled as described at the top of this file).
 */
export async function getPopup() {
  try {
    return (await getSiteSettings()).popup;
  } catch {
    return { image: { url: "", publicId: "" }, active: false };
  }
}
