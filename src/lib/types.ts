export type Category = {
  slug: string;
  name: string;
  /** Built-in categories can be renamed but not deleted. */
  locked?: boolean;
};

export type Video = {
  /** Short id used in shareable links: /work/<key> */
  key: string;
  /** Cloudinary public_id */
  publicId: string;
  title: string;
  client?: string;
  category: string;
  tools?: string;
  notes?: string;
  year?: string;
  width: number;
  height: number;
  duration: number;
  createdAt: string;
  /** Demo placeholder (no real media) */
  demo?: boolean;
};

export type SiteData = {
  categories: Category[];
  videos: Video[];
  featuredKey: string | null;
};

export const DEFAULT_CATEGORIES: Category[] = [
  { slug: "fashion-videos", name: "Fashion Videos", locked: true },
  { slug: "fashion-campaigns", name: "Fashion Campaigns", locked: true },
  { slug: "ai-content", name: "AI Content" },
];
