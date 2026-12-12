import { bool, isHttpUrl, num, str, strList } from "@/lib/validate";

const okUrl = (url: string) => isHttpUrl(url) || url.startsWith("/");

/**
 * Turn what /admin sends for the home page and About settings into the fields we store.
 * Only the parts that were sent come back, so each admin form can save its own part without touching the others.
 */
export function siteFromBody(body: any) {
  const out: {
    heroImages?: { url: string; publicId: string; alt: string }[];
    stories?: { image: { url: string; publicId: string }; name: string; detail: string; text: string; rating: number }[];
    ticker?: { text: string; active: boolean };
    popup?: { image: { url: string; publicId: string }; active: boolean };
    about?: { heading: string; text: string; points: string[]; image?: { url: string; publicId: string } };
  } = {};

  if (Array.isArray(body?.heroImages)) {
    out.heroImages = body.heroImages
      .map((i: any) => ({ url: str(i?.url, 600), publicId: str(i?.publicId, 300), alt: str(i?.alt, 300) }))
      .filter((i: { url: string }) => okUrl(i.url))
      .slice(0, 12);
  }
  if (Array.isArray(body?.stories)) {
    out.stories = body.stories
      .map((s: any) => {
        const url = str(s?.image?.url, 600);
        return {
          image: { url: okUrl(url) ? url : "", publicId: str(s?.image?.publicId, 300) },
          name: str(s?.name, 80),
          detail: str(s?.detail, 120),
          text: str(s?.text, 600),
          rating: Math.min(5, Math.max(0, Math.round(num(s?.rating, 5)))),
        };
      })
      .filter((s: { image: { url: string }; text: string }) => s.image.url || s.text)
      .slice(0, 12);
  }
  if (body?.ticker && typeof body.ticker === "object") {
    out.ticker = { text: str(body.ticker.text, 400).replace(/\s+/g, " "), active: bool(body.ticker.active) };
  }
  if (body?.popup && typeof body.popup === "object") {
    const url = str(body.popup.image?.url, 600);
    out.popup = { image: { url: okUrl(url) ? url : "", publicId: str(body.popup.image?.publicId, 300) }, active: bool(body.popup.active) };
  }
  if (body?.about && typeof body.about === "object") {
    out.about = { heading: str(body.about.heading, 120), text: str(body.about.text, 3000), points: strList(body.about.points, 8) };
    // The photo is only part of the answer when it was sent; the route keeps the stored one otherwise.
    if (body.about.image && typeof body.about.image === "object") {
      const url = str(body.about.image.url, 600);
      out.about.image = { url: okUrl(url) ? url : "", publicId: okUrl(url) ? str(body.about.image.publicId, 300) : "" };
    }
  }
  return out;
}

/** The Cloudinary ids of every picture held in these settings (hero photos, family slides, popup, the About photo). */
export function sitePhotoIds(site: any): string[] {
  const ids = [
    ...(site?.heroImages ?? []).map((i: any) => i?.publicId),
    ...(site?.stories ?? []).map((s: any) => s?.image?.publicId),
    site?.popup?.image?.publicId,
    site?.about?.image?.publicId,
  ];
  return ids.filter(Boolean);
}
