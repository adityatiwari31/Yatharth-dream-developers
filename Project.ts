import mongoose, { Schema, type Model } from "mongoose";
import type { ProjectJSON } from "@/lib/projectTypes";
import { LEGACY_STATUSES, VILLA_STATUSES, toStatus } from "@/lib/villaTypes";

const ImageSchema = new Schema({ url: { type: String, required: true }, publicId: { type: String, default: "" }, alt: { type: String, default: "" } }, { _id: false });
const RoomSchema = new Schema({ label: { type: String, required: true }, size: { type: String, required: true } }, { _id: false });
const CategorySchema = new Schema({
  slug: { type: String, required: true }, name: { type: String, required: true },
  tagline: { type: String, default: "" }, frontRoad: { type: String, default: "" },
  description: { type: String, default: "" }, plotLength: { type: Number, default: 0 }, plotWidth: { type: Number, default: 0 },
  plotGaj: { type: Number, default: 0 }, floors: { type: String, default: "" }, bedrooms: { type: Number, default: 0 },
  actualPrice: { type: Number, default: 0 }, discountedPrice: { type: Number, default: 0 },
  offers: { type: [String], default: [] }, highlights: { type: [String], default: [] },
  rooms: { type: [RoomSchema], default: [] }, images: { type: [ImageSchema], default: [] },
  videoUrl: { type: String, default: "" }, pdfUrl: { type: String, default: "" },
}, { _id: false });
const UnitSchema = new Schema({
  unitNumber: { type: String, required: true, trim: true }, categorySlug: { type: String, required: true },
  status: { type: String, enum: ["available", "reserved", "sold"], default: "available" }, note: { type: String, default: "" },
}, { _id: false });
const ProjectSchema = new Schema({
  name: { type: String, required: true, trim: true }, slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
  tagline: { type: String, default: "" }, description: { type: String, default: "" }, location: { type: String, default: "" },
  mapUrl: { type: String, default: "" }, images: { type: [ImageSchema], default: [] },
  categories: { type: [CategorySchema], default: [] }, units: { type: [UnitSchema], default: [] },
  featured: { type: Boolean, default: false }, order: { type: Number, default: 0 },
  // Which category of the Villas page the project is listed under. Projects saved before this field existed count as "ongoing".
  status: { type: String, enum: [...VILLA_STATUSES, ...LEGACY_STATUSES], default: "ongoing" },
  soldOut: { type: Boolean, default: false }, // no longer set: "Sold Out" is a category now. Kept so an earlier tick can be read once and cleared.
}, { timestamps: true });

export function toProjectJSON(doc: any): ProjectJSON {
  return {
    _id: String(doc._id), name: doc.name ?? "", slug: doc.slug ?? "", tagline: doc.tagline ?? "",
    description: doc.description ?? "", location: doc.location ?? "", mapUrl: doc.mapUrl ?? "",
    images: (doc.images ?? []).map((i: any) => ({ url: i.url ?? "", publicId: i.publicId ?? "", alt: i.alt ?? "" })),
    categories: (doc.categories ?? []).map((c: any) => ({
      slug: c.slug ?? "", name: c.name ?? "", tagline: c.tagline ?? "", frontRoad: c.frontRoad ?? "", description: c.description ?? "", plotLength: c.plotLength ?? 0,
      plotWidth: c.plotWidth ?? 0, plotGaj: c.plotGaj ?? 0, floors: c.floors ?? "", bedrooms: c.bedrooms ?? 0,
      actualPrice: c.actualPrice ?? 0, discountedPrice: c.discountedPrice ?? 0, offers: c.offers ?? [],
      highlights: c.highlights ?? [], rooms: (c.rooms ?? []).map((r: any) => ({ label: r.label, size: r.size })),
      images: (c.images ?? []).map((i: any) => ({ url: i.url ?? "", publicId: i.publicId ?? "", alt: i.alt ?? "" })),
      videoUrl: c.videoUrl ?? "", pdfUrl: c.pdfUrl ?? "",
    })),
    units: (doc.units ?? []).map((u: any) => ({ unitNumber: u.unitNumber ?? "", categorySlug: u.categorySlug ?? "", status: u.status ?? "available", note: u.note ?? "" })),
    featured: Boolean(doc.featured), order: doc.order ?? 0,
    status: toStatus(doc.status, doc.soldOut, "ongoing"),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "", updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : "",
  };
}
export const Project: Model<any> = (mongoose.models.Project as Model<any>) || mongoose.model("Project", ProjectSchema);
