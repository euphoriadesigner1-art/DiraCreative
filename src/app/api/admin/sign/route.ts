import type { NextRequest } from "next/server";
import { guardAdmin, json } from "@/lib/api";
import { isCloudinaryConfigured, signedParams, VIDEO_FOLDER } from "@/lib/cloudinary";
import { EAGER } from "@/lib/media";

/** Returns signed parameters so the browser can upload a video straight to Cloudinary. */
export async function POST(req: NextRequest) {
  const denied = await guardAdmin(req);
  if (denied) return denied;
  if (!isCloudinaryConfigured()) return json({ error: "Cloudinary is not connected yet." }, 503);

  return json(signedParams({ folder: VIDEO_FOLDER, eager: EAGER, eager_async: true }));
}
