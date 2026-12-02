import { connectDB } from "@/lib/mongodb";
import { Project, toProjectJSON } from "@/lib/models/Project";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { revalidateSite } from "@/lib/revalidate";
import { projectFromBody } from "@/lib/projectBody";

export const dynamic = "force-dynamic";
export async function GET() {
  try { await connectDB(); const docs = await Project.find().sort({ featured: -1, order: 1, createdAt: -1 }).lean(); return Response.json({ projects: docs.map(toProjectJSON) }); }
  catch (err) { console.error(err); return Response.json({ error: "Could not load projects" }, { status: 500 }); }
}
export async function POST(req: Request) {
  if (!isAuthorized(req)) return unauthorized();
  try {
    const data = projectFromBody(await req.json());
    if (!data.name) return Response.json({ error: "Project name is required." }, { status: 400 });
    if (data.categories.length === 0) return Response.json({ error: "Add at least one villa category." }, { status: 400 });
    await connectDB();
    if (await Project.exists({ slug: data.slug })) return Response.json({ error: "That project URL is already in use." }, { status: 409 });
    const doc = await Project.create(data); revalidateSite();
    return Response.json({ project: toProjectJSON(doc.toObject()) }, { status: 201 });
  } catch (err: any) { console.error(err); return Response.json({ error: err?.message || "Could not save project." }, { status: 400 }); }
}
