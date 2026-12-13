// Client-safe helpers that build Cloudinary delivery URLs.
// Cloudinary resizes and compresses each version on its CDN, so phones get small files.

export const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "";

/** Short, muted, low-weight loop used for grid previews. */
export const PREVIEW_T = "ac_none,du_8,w_540,c_limit,q_auto:low";
/** Main playback version: capped at 1080p, auto quality. */
export const FULL_T = "q_auto,w_1920,h_1920,c_limit";
/** Muted hero loop. */
export const HERO_T = "ac_none,q_auto,w_1080,h_1080,c_limit";

/** Pre-generate the heavy versions at upload time (must match the URLs below exactly). */
export const EAGER = [`${PREVIEW_T}/mp4`, `${FULL_T}/mp4`, `${HERO_T}/mp4`].join("|");

const base = () => `https://res.cloudinary.com/${CLOUD_NAME}/video/upload`;

export const posterUrl = (publicId: string, width = 720) =>
  `${base()}/so_1,w_${width},c_limit,q_auto,f_auto/${publicId}.jpg`;

export const previewUrl = (publicId: string) => `${base()}/${PREVIEW_T}/${publicId}.mp4`;
export const fullUrl = (publicId: string) => `${base()}/${FULL_T}/${publicId}.mp4`;
export const heroUrl = (publicId: string) => `${base()}/${HERO_T}/${publicId}.mp4`;

export const formatDuration = (s: number) => {
  if (!s || !isFinite(s)) return "";
  const m = Math.floor(s / 60);
  const sec = Math.round(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
};
