import "server-only";
import { DEFAULT_CATEGORIES, type Category, type SiteData, type Video } from "./types";
import { isCloudinaryConfigured, readStoredData } from "./cloudinary";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = (v: unknown) => (typeof v === "number" && isFinite(v) && v >= 0 ? v : 0);
const SLUG = /^[a-z0-9-]{1,40}$/;
const KEY = /^[a-zA-Z0-9_-]{4,32}$/;
const PUBLIC_ID = /^[\w\-/.]{1,255}$/;

/** Validate and clean anything that claims to be SiteData (from storage or from the admin). */
export function sanitizeSiteData(input: unknown): SiteData {
  const raw = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

  const categories: Category[] = [];
  const seen = new Set<string>();
  for (const c of Array.isArray(raw.categories) ? raw.categories : []) {
    const slug = str(c?.slug, 40);
    const name = str(c?.name, 40);
    if (!SLUG.test(slug) || !name || seen.has(slug)) continue;
    seen.add(slug);
    const locked = DEFAULT_CATEGORIES.some((d) => d.locked && d.slug === slug);
    categories.push({ slug, name, ...(locked ? { locked: true } : {}) });
  }
  // The two built-in categories always exist.
  for (const d of DEFAULT_CATEGORIES.filter((d) => d.locked)) {
    if (!seen.has(d.slug)) categories.unshift({ ...d }), seen.add(d.slug);
  }

  const videos: Video[] = [];
  const keys = new Set<string>();
  for (const v of Array.isArray(raw.videos) ? raw.videos : []) {
    const key = str(v?.key, 32);
    const publicId = str(v?.publicId, 255);
    if (!KEY.test(key) || !PUBLIC_ID.test(publicId) || keys.has(key)) continue;
    keys.add(key);
    const category = seen.has(str(v?.category, 40)) ? str(v?.category, 40) : categories[0].slug;
    videos.push({
      key,
      publicId,
      title: str(v?.title, 120) || "Untitled",
      client: str(v?.client, 120),
      category,
      tools: str(v?.tools, 200),
      notes: str(v?.notes, 1200),
      year: str(v?.year, 10),
      width: num(v?.width),
      height: num(v?.height),
      duration: num(v?.duration),
      createdAt: str(v?.createdAt, 40) || new Date().toISOString(),
    });
  }

  const fk = str(raw.featuredKey, 32);
  return { categories, videos, featuredKey: keys.has(fk) ? fk : null };
}

const DEMO_TITLES = [
  ["Silk Season", "fashion-videos", "Maison Placeholder"],
  ["Noir Atelier", "fashion-campaigns", "Atelier Example"],
  ["Desert Bloom", "fashion-videos", ""],
  ["Chrome Couture", "ai-content", ""],
  ["Midnight Linen", "fashion-campaigns", "Studio Sample"],
  ["Soft Armour", "fashion-videos", ""],
  ["Glass Garden", "ai-content", ""],
  ["Velvet Hour", "fashion-campaigns", ""],
] as const;

/** Shown only before Cloudinary is connected, so the design can be previewed. */
export function demoData(): SiteData {
  return {
    categories: DEFAULT_CATEGORIES,
    featuredKey: null,
    videos: DEMO_TITLES.map(([title, category, client], i) => ({
      key: `demo${i + 1}`,
      publicId: "",
      title,
      client,
      category,
      tools: "Your AI toolkit",
      notes: "This is a placeholder. Upload your first film from /admin and it will replace these.",
      year: "2026",
      width: 1080,
      height: 1920,
      duration: 0,
      createdAt: new Date(2026, 0, i + 1).toISOString(),
      demo: true,
    })),
  };
}

export type LoadedData = SiteData & { mode: "live" | "demo" };

export async function getSiteData(): Promise<LoadedData> {
  if (!isCloudinaryConfigured()) return { ...demoData(), mode: "demo" };
  try {
    const stored = await readStoredData();
    return { ...sanitizeSiteData(stored ?? { categories: DEFAULT_CATEGORIES }), mode: "live" };
  } catch (err) {
    console.error("[DIRA] Could not load site data:", err);
    return { ...sanitizeSiteData({ categories: DEFAULT_CATEGORIES }), mode: "live" };
  }
}
