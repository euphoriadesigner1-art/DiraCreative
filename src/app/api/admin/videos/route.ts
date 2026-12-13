import type { NextRequest } from "next/server";
import { guardAdmin, json } from "@/lib/api";
import { destroyVideo } from "@/lib/cloudinary";

/** Permanently delete a video file from Cloudinary. */
export async function DELETE(req: NextRequest) {
  const denied = await guardAdmin(req);
  if (denied) return denied;

  const body = (await req.json().catch(() => ({}))) as { publicId?: unknown };
  const publicId = typeof body.publicId === "string" ? body.publicId : "";
  if (!/^[\w\-/.]{1,255}$/.test(publicId)) return json({ error: "Invalid video id" }, 400);

  try {
    await destroyVideo(publicId);
  } catch (err) {
    console.error(err);
    return json({ error: "Could not delete the file from Cloudinary." }, 502);
  }
  return json({ ok: true });
}
