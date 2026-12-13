import type { Metadata } from "next";
import { isAdmin, isAdminConfigured } from "@/lib/auth";
import { isCloudinaryConfigured, readStoredData } from "@/lib/cloudinary";
import { sanitizeSiteData } from "@/lib/data";
import { DEFAULT_CATEGORIES, type SiteData } from "@/lib/types";
import AdminLogin from "./AdminLogin";
import AdminDashboard from "./AdminDashboard";
import "./admin.css";

export const metadata: Metadata = { title: "Studio", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isAdmin())) return <AdminLogin configured={isAdminConfigured()} />;

  if (!isCloudinaryConfigured()) {
    return (
      <div className="adm adm-center">
        <div className="adm-card">
          <h1>Connect Cloudinary</h1>
          <p>
            You&rsquo;re logged in, but video storage isn&rsquo;t connected yet. Add
            <code> NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME</code>, <code>CLOUDINARY_API_KEY</code> and
            <code> CLOUDINARY_API_SECRET</code> to your environment settings, then redeploy.
          </p>
          <a href="/" className="adm-btn">View site</a>
        </div>
      </div>
    );
  }

  // Load strictly: if Cloudinary can't be read, don't show an empty editor that could overwrite real data.
  let data: SiteData;
  try {
    const stored = await readStoredData();
    data = sanitizeSiteData(stored ?? { categories: DEFAULT_CATEGORIES });
  } catch (err) {
    return (
      <div className="adm adm-center">
        <div className="adm-card">
          <h1>Couldn&rsquo;t reach Cloudinary</h1>
          <p>{(err as Error).message}. Check your API keys, then refresh this page.</p>
        </div>
      </div>
    );
  }

  return <AdminDashboard initial={data} />;
}
