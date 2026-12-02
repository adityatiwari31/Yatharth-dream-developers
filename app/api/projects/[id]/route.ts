import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Project, toProjectJSON } from "@/lib/models/Project";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { revalidateSite } from "@/lib/revalidate";
import { projectFromBody } from "@/lib/projectBody";

export const dynamic = "force-dynamic";
type Ctx = { params: Promise<{ id: string }> };
export async function PUT(req: Request, { params }: Ctx) {
  if (!isAuthorized(req)) return unauthorized();
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return Response.json({ error: "Bad project id" }, { status: 400 });
  try {
    const data = projectFromBody(await req.json());
    if (!data.name || !data.categories.length) return Response.json({ error: "Project name and at least one category are required." }, { status: 400 });
    await connectDB();
    if (await Project.exists({ slug: data.slug, _id: { $ne: id } })) return Response.json({ error: "That project URL is already in use." }, { status: 409 });
    const doc = await Project.findByIdAndUpdate(id, data, { new: true, runValidators: true }).lean();
    if (!doc) return Response.json({ error: "Project not found." }, { status: 404 });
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
    revalidateSite(); return Response.json({ ok: true });
  } catch (err) { console.error(err); return Response.json({ error: "Could not delete project." }, { status: 500 }); }
}
