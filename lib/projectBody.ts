import { isHttpUrl, num, str, strList, bool } from "@/lib/validate";
import { slugify } from "@/lib/units";
import { VILLA_STATUSES } from "@/lib/villaTypes";

function images(value: any) {
  return Array.isArray(value) ? value.map((i: any) => ({ url: str(i?.url, 600), publicId: str(i?.publicId, 300), alt: str(i?.alt, 300) }))
    .filter((i: any) => isHttpUrl(i.url) || i.url.startsWith("/")).slice(0, 30) : [];
}
export function projectFromBody(body: any) {
  const categories = Array.isArray(body.categories) ? body.categories.slice(0, 12).map((c: any) => {
    const name = str(c?.name, 100);
    const rooms = Array.isArray(c?.rooms) ? c.rooms.map((r: any) => ({ label: str(r?.label, 100), size: str(r?.size, 100) })).filter((r: any) => r.label && r.size).slice(0, 30) : [];
    return {
      name, slug: slugify(str(c?.slug, 100) || name), tagline: str(c?.tagline, 200), frontRoad: str(c?.frontRoad, 60), description: str(c?.description, 3000),
      plotLength: Math.max(0, num(c?.plotLength)), plotWidth: Math.max(0, num(c?.plotWidth)), plotGaj: Math.max(0, num(c?.plotGaj)),
      floors: str(c?.floors, 100), bedrooms: Math.max(0, Math.round(num(c?.bedrooms))),
      actualPrice: Math.max(0, num(c?.actualPrice)), discountedPrice: Math.max(0, num(c?.discountedPrice)),
      offers: strList(c?.offers).slice(0, 20), highlights: strList(c?.highlights).slice(0, 30), rooms,
      images: images(c?.images), videoUrl: isHttpUrl(str(c?.videoUrl, 600)) ? str(c.videoUrl, 600) : "",
      pdfUrl: isHttpUrl(str(c?.pdfUrl, 600)) ? str(c.pdfUrl, 600) : "",
    };
  }).filter((c: any) => c.name && c.slug) : [];
  const units = Array.isArray(body.units) ? body.units.slice(0, 100).map((u: any) => ({
    unitNumber: str(u?.unitNumber, 40), categorySlug: str(u?.categorySlug, 100),
    status: ["available", "reserved", "sold"].includes(u?.status) ? u.status : "available",
    note: str(u?.note, 300),
  })).filter((u: any) => u.unitNumber && u.categorySlug) : [];
  const unitNumbers = units.map((u: any) => u.unitNumber.toLowerCase());
  if (new Set(unitNumbers).size !== unitNumbers.length) throw new Error("Villa/unit numbers must be unique within this project.");
  const categorySlugs = categories.map((c: any) => c.slug);
  if (new Set(categorySlugs).size !== categorySlugs.length) throw new Error("Category names must be unique.");
  if (units.some((u: any) => !categorySlugs.includes(u.categorySlug))) throw new Error("Every villa unit must be assigned to an existing category.");
  return {
    name: str(body.name, 160), slug: slugify(str(body.slug, 120) || str(body.name, 160)),
    tagline: str(body.tagline, 200), description: str(body.description, 6000), location: str(body.location, 200),
    mapUrl: isHttpUrl(str(body.mapUrl, 600)) ? str(body.mapUrl, 600) : "", images: images(body.images),
    categories, units, featured: bool(body.featured), order: num(body.order),
    status: VILLA_STATUSES.includes(body.status) ? body.status : "ongoing",
    soldOut: false, // clears the earlier tick; "Sold Out" is chosen as the status now
  };
}
