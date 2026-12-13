import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { guardAdmin, json } from "@/lib/api";
import { DATA_TAG, isCloudinaryConfigured, writeStoredData } from "@/lib/cloudinary";
import { sanitizeSiteData } from "@/lib/data";

/** Save the full list of videos, categories and the featured showreel. */
export async function PUT(req: NextRequest) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  if (!isCloudinaryConfigured()) return json({ error: "Cloudinary is not connected yet." }, 503);

  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ error: "Invalid data" }, 400);

  const clean = sanitizeSiteData(body);
  try {
    await writeStoredData(clean);
  } catch (err) {
    console.error(err);
    return json({ error: "Could not save to Cloudinary. Please try again." }, 502);
  }
  revalidateTag(DATA_TAG, { expire: 0 });
  return json({ ok: true, data: clean });
}
