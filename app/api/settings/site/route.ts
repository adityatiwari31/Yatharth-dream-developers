import { connectDB } from "@/lib/mongodb";
import { Settings, toSiteJSON } from "@/lib/models/Settings";
import { isAuthorized, unauthorized } from "@/lib/auth";
import { destroyAsset } from "@/lib/cloudinary";
import { revalidateSite } from "@/lib/revalidate";
import { siteFromBody, sitePhotoIds } from "@/lib/siteBody";

export const dynamic = "force-dynamic";

/** Admin: the home page and About settings as they are live now (starting values until saved once). */
export async function GET(req: Request) {
  if (!isAuthorized(req)) return unauthorized();
  try {
    await connectDB();
    const doc = await Settings.findOne({ key: "site" }).lean();
    return Response.json({ site: toSiteJSON(doc) });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Could not load the settings" }, { status: 500 });
  }
}

/**
 * Admin: save any of the parts. Body: { heroImages?, stories?, ticker?, popup?, about? }.
 * A part that is not sent is left as it is.
 */
export async function PUT(req: Request) {
  if (!isAuthorized(req)) return unauthorized();
  try {
    const data = siteFromBody(await req.json());
    if (!Object.keys(data).length) return Response.json({ error: "Nothing to save" }, { status: 400 });

    await connectDB();
    const before = await Settings.findOne({ key: "site" }).lean();
    // The About text and its photo are stored together. If only the text was sent, the photo stays.
    if (data.about && !data.about.image) {
      data.about.image = { url: before?.about?.image?.url ?? "", publicId: before?.about?.image?.publicId ?? "" };
    }
    const doc = await Settings.findOneAndUpdate({ key: "site" }, { $set: data }, { new: true, upsert: true }).lean();

    // Pictures that are no longer used anywhere in these settings can go (best effort).
    const kept = new Set(sitePhotoIds(doc));
    await Promise.all(sitePhotoIds(before).filter((publicId) => !kept.has(publicId)).map((publicId) => destroyAsset(publicId)));

    revalidateSite();
    return Response.json({ site: toSiteJSON(doc) });
  } catch (err) {
    console.error(err);
    return Response.json({ error: "Could not save the settings" }, { status: 500 });
  }
}
