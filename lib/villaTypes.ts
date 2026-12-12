// Plain types and labels shared by server and browser code.
// (No Mongoose import here, so client components stay small.)

// The three categories a listing can be in, in the order they appear on the Villas page.
export const VILLA_STATUSES = ["design", "ongoing", "sold"] as const;
export type VillaStatus = (typeof VILLA_STATUSES)[number];

export const STATUS_LABEL: Record<VillaStatus, string> = {
  design: "Ready to Sale",
  ongoing: "Under Construction",
  sold: "Sold Out",
};

/** Statuses that older records may still carry. The database keeps accepting them; the site reads them through toStatus(). */
export const LEGACY_STATUSES = ["upcoming", "completed"] as const;

/**
 * The category a stored record belongs to. Older records can hold a status the site no longer offers
 * ("upcoming" is listed with Under Construction, "completed" with Ready to Sale) or the earlier "Sold out" tick.
 * `fallback` is used when a record has no status at all.
 */
export function toStatus(status: unknown, soldOutTick?: unknown, fallback: VillaStatus = "design"): VillaStatus {
  if (soldOutTick === true || status === "sold") return "sold";
  if (status === "ongoing" || status === "upcoming") return "ongoing";
  if (status === "design" || status === "completed") return "design";
  return fallback;
}

export type VillaImage = { url: string; publicId: string; alt: string };
export type VillaRoom = { label: string; size: string };
export type VillaNearbyLocation = { name: string; distance: number };

/** A villa as sent from server components to the browser. */
export type VillaJSON = {
  _id: string;
  name: string;
  slug: string;
  status: VillaStatus;
  tagline: string;
  description: string;
  facing: string;
  plotLength: number;
  plotWidth: number;
  plotGaj: number;
  floors: string;
  bedrooms: number;
  unitsAvailable: number; // shown next to the name on the card; 0 = not shown
  frontRoad: string; // width of the road in front, e.g. "30 ft"
  actualPrice: number;
  discountedPrice: number;
  offers: string[];
  showLandRegistration: boolean;
  nearbyLocations: VillaNearbyLocation[];
  highlights: string[];
  rooms: VillaRoom[];
  location: string;
  mapUrl: string;
  images: VillaImage[];
  videoUrl: string;
  pdfUrl: string;
  featured: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
};

export type ReviewJSON = {
  _id: string;
  name: string;
  rating: number;
  text: string;
  bought: string;
  photo: { url: string; publicId: string };
  approved: boolean;
  source: string;
  createdAt: string;
};

export type EnquiryJSON = {
  _id: string;
  name: string;
  phone: string;
  interest: string;
  message: string;
  villaSlug: string;
  page: string;
  handled: boolean;
  createdAt: string;
};

/** An item in the floating "Upcoming" bar on the home page. */
export type NoticeJSON = {
  _id: string;
  title: string;
  text: string;
  link: string; // "/villas/slug", another page, or a full https:// address; empty for no link
  active: boolean;
  order: number;
  createdAt: string;
};

/** A founder shown on the About page (managed in /admin → Founders). */
export type FounderJSON = {
  name: string;
  role: string;
  bio: string;
  photo: { url: string; publicId: string };
};

/** One slide of "What families say" on the home page: a photo and words chosen by the owner (managed in /admin → Home page). */
export type StoryJSON = {
  image: { url: string; publicId: string };
  name: string;
  detail: string; // e.g. the villa or project they bought
  text: string;
  rating: number; // 0 hides the stars
};

/** Everything the owner sets in /admin → Home page and /admin → About us. */
export type SiteSettingsJSON = {
  heroImages: VillaImage[]; // the photos that take turns beside the headline on the home page
  stories: StoryJSON[];
  ticker: { text: string; active: boolean }; // the line that runs across the top of the home page
  popup: { image: { url: string; publicId: string }; active: boolean }; // the picture shown once when someone opens the site
  about: { heading: string; text: string; points: string[]; image: { url: string; publicId: string } }; // image: the family photo beside the text (optional)
};
