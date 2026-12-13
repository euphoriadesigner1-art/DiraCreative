import "server-only";
import { createHash } from "node:crypto";
import { CLOUD_NAME } from "./media";

const API_KEY = process.env.CLOUDINARY_API_KEY || "";
const API_SECRET = process.env.CLOUDINARY_API_SECRET || "";

/** Where the site's video list, categories and settings are stored (a small JSON file in Cloudinary). */
export const DATA_PUBLIC_ID = "dira-site/site-data.json";
export const VIDEO_FOLDER = "dira-site/videos";
export const DATA_TAG = "site-data";

export const isCloudinaryConfigured = () => Boolean(CLOUD_NAME && API_KEY && API_SECRET);

type Params = Record<string, string | number | boolean>;

/** Cloudinary signature: sha1 of the alphabetically sorted params followed by the API secret. */
export function sign(params: Params) {
  const toSign = Object.keys(params)
    .filter((k) => params[k] !== "" && params[k] !== undefined)
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join("&");
  return createHash("sha1").update(toSign + API_SECRET).digest("hex");
}

export function signedParams(params: Params) {
  const timestamp = Math.floor(Date.now() / 1000);
  const all = { ...params, timestamp };
  return { ...all, signature: sign(all), api_key: API_KEY, cloud_name: CLOUD_NAME };
}

const adminAuth = () => "Basic " + Buffer.from(`${API_KEY}:${API_SECRET}`).toString("base64");

/** Read the stored site data JSON. Returns null if it has never been saved. */
export async function readStoredData(): Promise<unknown | null> {
  const meta = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/resources/raw/upload/${DATA_PUBLIC_ID}`,
    {
      headers: { Authorization: adminAuth() },
      cache: "force-cache",
      next: { tags: [DATA_TAG], revalidate: 3600 },
    },
  );
  if (meta.status === 404) return null;
  if (!meta.ok) throw new Error(`Cloudinary read failed (${meta.status})`);
  const { secure_url } = (await meta.json()) as { secure_url: string };
  // secure_url contains the version number, so this is always the latest file.
  const file = await fetch(secure_url, { cache: "force-cache", next: { tags: [DATA_TAG] } });
  if (!file.ok) throw new Error(`Cloudinary data download failed (${file.status})`);
  return file.json();
}

export async function writeStoredData(data: unknown) {
  const params = signedParams({ public_id: DATA_PUBLIC_ID, overwrite: true, invalidate: true });
  const form = new FormData();
  for (const [k, v] of Object.entries(params)) if (k !== "cloud_name") form.append(k, String(v));
  form.append("file", new Blob([JSON.stringify(data)], { type: "application/json" }), "site-data.json");
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/raw/upload`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(`Cloudinary save failed (${res.status}): ${await res.text()}`);
}

export async function destroyVideo(publicId: string) {
  const params = signedParams({ public_id: publicId, invalidate: true });
  const form = new FormData();
  for (const [k, v] of Object.entries(params)) if (k !== "cloud_name") form.append(k, String(v));
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/video/destroy`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(`Cloudinary delete failed (${res.status})`);
}
