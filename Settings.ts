import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import type { FounderJSON, SiteSettingsJSON, StoryJSON, VillaImage } from "@/lib/villaTypes";
import { DEFAULT_ABOUT, DEFAULT_TICKER_TEXT, HERO_IMAGE, HERO_IMAGE_ALT } from "@/lib/config";

// One document (key "site") holding everything the owner edits in /admin that is not a villa, project,
// review, enquiry or notice: the founders, the home page pieces (hero photos, "What families say" slides,
// the running line, the opening popup) and the About us section (text and family photo).

const FounderSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, default: "" },
    bio: { type: String, default: "" },
    photo: {
      url: { type: String, default: "" },
      publicId: { type: String, default: "" },
    },
  },
  { _id: false },
);

const ImageSchema = new Schema(
  { url: { type: String, required: true }, publicId: { type: String, default: "" }, alt: { type: String, default: "" } },
  { _id: false },
);

const StorySchema = new Schema(
  {
    image: { url: { type: String, default: "" }, publicId: { type: String, default: "" } },
    name: { type: String, default: "" },
    detail: { type: String, default: "" },
    text: { type: String, default: "" },
    rating: { type: Number, default: 5, min: 0, max: 5 },
  },
  { _id: false },
);

const SettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "site" },
    founders: { type: [FounderSchema], default: [] },
    heroImages: { type: [ImageSchema], default: [] },
    stories: { type: [StorySchema], default: [] },
    // No defaults below on purpose: until the owner saves them in /admin, the site uses the starting values in lib/config.ts.
    ticker: { text: { type: String }, active: { type: Boolean } },
    popup: { image: { url: { type: String }, publicId: { type: String } }, active: { type: Boolean } },
    about: {
      heading: { type: String },
      text: { type: String },
      points: { type: [String], default: undefined },
      image: { url: { type: String }, publicId: { type: String } }, // the family photo beside the text
    },
  },
  { timestamps: true },
);

export type SettingsDoc = InferSchemaType<typeof SettingsSchema> & { _id: mongoose.Types.ObjectId };

export function toFounderJSON(f: any): FounderJSON {
  return {
    name: f?.name ?? "",
    role: f?.role ?? "",
    bio: f?.bio ?? "",
    photo: { url: f?.photo?.url ?? "", publicId: f?.photo?.publicId ?? "" },
  };
}

/**
 * The home page and About settings as the pages use them. Anything the owner has not saved yet
 * (or `null`, when there is no settings document at all) comes from the starting values in lib/config.ts.
 */
export function toSiteJSON(doc: any): SiteSettingsJSON {
  const heroImages: VillaImage[] = (doc?.heroImages ?? [])
    .map((i: any) => ({ url: i?.url ?? "", publicId: i?.publicId ?? "", alt: i?.alt ?? "" }))
    .filter((i: VillaImage) => i.url);
  const stories: StoryJSON[] = (doc?.stories ?? [])
    .map((s: any) => ({
      image: { url: s?.image?.url ?? "", publicId: s?.image?.publicId ?? "" },
      name: s?.name ?? "",
      detail: s?.detail ?? "",
      text: s?.text ?? "",
      rating: Math.min(5, Math.max(0, Math.round(Number(s?.rating ?? 5)) || 0)),
    }))
    .filter((s: StoryJSON) => s.image.url || s.text);
  const tickerSaved = typeof doc?.ticker?.text === "string";
  const aboutSaved = typeof doc?.about?.heading === "string" || typeof doc?.about?.text === "string";
  return {
    heroImages: heroImages.length ? heroImages : [{ url: HERO_IMAGE, publicId: "", alt: HERO_IMAGE_ALT }],
    stories,
    ticker: tickerSaved ? { text: doc.ticker.text, active: Boolean(doc.ticker.active) } : { text: DEFAULT_TICKER_TEXT, active: true },
    popup: { image: { url: doc?.popup?.image?.url ?? "", publicId: doc?.popup?.image?.publicId ?? "" }, active: Boolean(doc?.popup?.active) },
    about: {
      ...(aboutSaved ? { heading: doc.about.heading ?? "", text: doc.about.text ?? "", points: (doc.about.points ?? []).filter(Boolean) } : DEFAULT_ABOUT),
      image: { url: doc?.about?.image?.url ?? "", publicId: doc?.about?.image?.publicId ?? "" },
    },
  };
}

export const Settings: Model<SettingsDoc> =
  (mongoose.models.Settings as Model<SettingsDoc>) || mongoose.model<SettingsDoc>("Settings", SettingsSchema);
