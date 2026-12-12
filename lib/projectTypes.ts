import type { VillaStatus } from "@/lib/villaTypes";

export type ProjectImage = { url: string; publicId: string; alt: string };
export type ProjectRoom = { label: string; size: string };
export type ProjectCategory = {
  slug: string; name: string; tagline: string; frontRoad: string; description: string; plotLength: number; plotWidth: number; plotGaj: number;
  floors: string; bedrooms: number; actualPrice: number; discountedPrice: number; offers: string[];
  highlights: string[]; rooms: ProjectRoom[]; images: ProjectImage[]; videoUrl: string; pdfUrl: string;
};
export type ProjectUnit = { unitNumber: string; categorySlug: string; status: "available" | "reserved" | "sold"; note: string };
export type ProjectJSON = {
  _id: string; name: string; slug: string; tagline: string; description: string; location: string; mapUrl: string;
  images: ProjectImage[]; categories: ProjectCategory[]; units: ProjectUnit[]; featured: boolean; order: number;
  status: VillaStatus;
  createdAt: string; updatedAt: string;
};
