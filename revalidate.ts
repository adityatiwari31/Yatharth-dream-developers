import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { after } from "next/server";

// Public pages are saved copies. Call this after any change in /admin so visitors see the new villa,
// review, notice, founder or home page setting straight away. Every page is marked out of date,
// because the popup sits in the layout that all pages share.
export function revalidateSite() {
  revalidatePath("/", "layout");
  revalidatePath("/sitemap.xml");
  // Then, once the reply to /admin has been sent, open every page once so each one is rebuilt right now
  // rather than on its next visit. Visitors never wait for a rebuild, and every page has a fresh saved
  // copy again within seconds (a saved copy is what keeps a page up if the database has a hiccup later).
  after(rebuildAllPages);
}

/** Best effort: anything that goes wrong here is ignored; such a page is simply rebuilt on its next visit. */
async function rebuildAllPages() {
  try {
    const h = await headers();
    const host = h.get("host");
    if (!host) return;
    const origin = `${h.get("x-forwarded-proto") ?? (/^(localhost|127\.)/.test(host) ? "http" : "https")}://${host}`;
    const sitemap = await (await fetch(`${origin}/sitemap.xml`, { cache: "no-store" })).text();
    const paths = new Set<string>(["/", "/saved"]);
    for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      try {
        paths.add(new URL(m[1]).pathname);
      } catch {
        /* not an address */
      }
    }
    for (const path of paths) await fetch(origin + path, { cache: "no-store" }).catch(() => {});
  } catch {
    /* ignore */
  }
}
