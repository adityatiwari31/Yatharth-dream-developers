import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Project, toProjectJSON } from "@/lib/models/Project";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { revalidateSite } from "@/lib/revalidate";
import { destroyAsset } from "@/lib/cloudinary";
import { projectFromBody } from "@/lib/projectBody";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };

/** The Cloudinary ids of every picture a project holds: its own photos and those of each category. */
function photoIds(project: any): string[] {
  const images = [...(project?.images ?? []), ...(project?.categories ?? []).flatMap((c: any) => c?.images ?? [])];
  return images.map((i: any) => i?.publicId).filter(Boolean);
}
export async function PUT(req: Request, { params }: Ctx) {
  if (!isAuthorized(req)) return unauthorized();
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return Response.json({ error: "Bad project id" }, { status: 400 });
  try {
    const data = projectFromBody(await req.json());
    if (!data.name || !data.categories.length) return Response.json({ error: "Project name and at least one category are required." }, { status: 400 });
    await connectDB();
    if (await Project.exists({ slug: data.slug, _id: { $ne: id } })) return Response.json({ error: "That project URL is already in use." }, { status: 409 });
    const before = await Project.findById(id).lean();
    const doc = await Project.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
    if (!doc) return Response.json({ error: "Project not found." }, { status: 404 });
    // Remove pictures that were taken off the project or its categories (best effort, like villas).
    // A picture that is still used anywhere in the saved project is kept.
    const kept = new Set(photoIds(data));
    await Promise.all(photoIds(before).filter((publicId) => !kept.has(publicId)).map((publicId) => destroyAsset(publicId)));
    revalidateSite(); return Response.json({ project: toProjectJSON(doc) });
  } catch (err: any) { console.error(err); return Response.json({ error: err?.message || "Could not update project." }, { status: 400 }); }
}
export async function DELETE(req: Request, { params }: Ctx) {
  if (!isAuthorized(req)) return unauthorized();
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return Response.json({ error: "Bad project id" }, { status: 400 });
  try {
    await connectDB(); const doc = await Project.findByIdAndDelete(id).lean();
    if (!doc) return Response.json({ error: "Project not found." }, { status: 404 });
    await Promise.all(photoIds(doc).map((publicId) => destroyAsset(publicId))); // its pictures go with it (best effort)
    revalidateSite(); return Response.json({ ok: true });
  } catch (err) { console.error(err); return Response.json({ error: "Could not delete project." }, { status: 500 }); }
}
