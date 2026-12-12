import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

// A "villa" is any listing: a ready design, an upcoming society, an ongoing build
// or a completed home. Multiple photos per villa, plus an optional video and PDF.

import { LEGACY_STATUSES, VILLA_STATUSES, toStatus, type VillaJSON } from "@/lib/villaTypes";
export { VILLA_STATUSES, STATUS_LABEL } from "@/lib/villaTypes";
export type { VillaStatus, VillaJSON } from "@/lib/villaTypes";

const ImageSchema = new Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: "" },
    alt: { type: String, default: "" },
  },
  { _id: false },
);

const RoomSchema = new Schema(
  {
    label: { type: String, required: true },
    size: { type: String, required: true },
  },
  { _id: false },
);

const NearbyLocationSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    distance: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const VillaSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    status: { type: String, enum: [...VILLA_STATUSES, ...LEGACY_STATUSES], default: "design", index: true },
    tagline: { type: String, default: "" },
    description: { type: String, default: "" },
    facing: { type: String, default: "" },
    plotLength: { type: Number, default: 0 }, // feet
    plotWidth: { type: Number, default: 0 }, // feet
    plotGaj: { type: Number, default: 0 }, // optional override, else computed from length × width
    floors: { type: String, default: "" },
    bedrooms: { type: Number, default: 0 },
    unitsAvailable: { type: Number, default: 0, min: 0 }, // shown next to the name on the card
    frontRoad: { type: String, default: "" }, // width of the road in front, e.g. "30 ft"
    actualPrice: { type: Number, default: 0, min: 0 },
    discountedPrice: { type: Number, default: 0, min: 0 },
    offers: { type: [String], default: [] },
    showLandRegistration: { type: Boolean, default: false },
    nearbyLocations: { type: [NearbyLocationSchema], default: [] },
    highlights: { type: [String], default: [] },
    rooms: { type: [RoomSchema], default: [] },
    location: { type: String, default: "" },
    mapUrl: { type: String, default: "" },
    images: { type: [ImageSchema], default: [] },
    videoUrl: { type: String, default: "" },
    pdfUrl: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    soldOut: { type: Boolean, default: false }, // no longer set: "Sold Out" is a category now. Kept so an earlier tick can be read once and cleared.
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type VillaDoc = InferSchemaType<typeof VillaSchema> & { _id: mongoose.Types.ObjectId };

export function toVillaJSON(doc: any): VillaJSON {
  return {
    _id: String(doc._id),
    name: doc.name ?? "",
    slug: doc.slug ?? "",
    status: toStatus(doc.status, doc.soldOut),
    tagline: doc.tagline ?? "",
    description: doc.description ?? "",
    facing: doc.facing ?? "",
    plotLength: doc.plotLength ?? 0,
    plotWidth: doc.plotWidth ?? 0,
    plotGaj: doc.plotGaj ?? 0,
    floors: doc.floors ?? "",
    bedrooms: doc.bedrooms ?? 0,
    unitsAvailable: doc.unitsAvailable ?? 0,
    frontRoad: doc.frontRoad ?? "",
    actualPrice: doc.actualPrice ?? 0,
    discountedPrice: doc.discountedPrice ?? 0,
    offers: doc.offers ?? [],
    showLandRegistration: Boolean(doc.showLandRegistration),
    nearbyLocations: (doc.nearbyLocations ?? []).map((item: any) => ({ name: item.name ?? "", distance: item.distance ?? 0 })),
    location: doc.location ?? "",
    mapUrl: doc.mapUrl ?? "",
    videoUrl: doc.videoUrl ?? "",
    pdfUrl: doc.pdfUrl ?? "",
    featured: Boolean(doc.featured),
    order: doc.order ?? 0,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : "",
    images: (doc.images ?? []).map((i: any) => ({ url: i.url, publicId: i.publicId ?? "", alt: i.alt ?? "" })),
    rooms: (doc.rooms ?? []).map((r: any) => ({ label: r.label, size: r.size })),
    highlights: doc.highlights ?? [],
  };
}

export const Villa: Model<VillaDoc> =
  (mongoose.models.Villa as Model<VillaDoc>) || mongoose.model<VillaDoc>("Villa", VillaSchema);
