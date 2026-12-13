"use client";

import Logo from "@/components/Logo";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Category, SiteData, Video } from "@/lib/types";
import { CLOUD_NAME, formatDuration, posterUrl } from "@/lib/media";

const CHUNK = 20 * 1024 * 1024; // 20 MB chunks for large files

type Upload = { id: string; name: string; progress: number; error?: string; done?: boolean };

const randomKey = () => {
  const a = new Uint8Array(6);
  crypto.getRandomValues(a);
  return Array.from(a, (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 10);
};

const titleFromFile = (name: string) =>
  name
    .replace(/\.[^.]+$/, "")
    .replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .slice(0, 120) || "Untitled";

const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

async function api<T = unknown>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) {
    window.location.reload();
    throw new Error("Session expired");
  }
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json as T;
}

type CloudinaryResult = { public_id: string; width: number; height: number; duration: number; error?: { message: string } };

/** Upload a file straight from the browser to Cloudinary, in chunks, reporting progress. */
async function uploadToCloudinary(file: File, onProgress: (p: number) => void): Promise<CloudinaryResult> {
  const signed = await api<Record<string, string | number | boolean>>("/api/admin/sign", "POST", {});
  const url = `https://api.cloudinary.com/v1_1/${signed.cloud_name || CLOUD_NAME}/video/upload`;
  const uploadId = `dira-${randomKey()}${randomKey()}`;
  const total = file.size;
  let start = 0;
  let result: CloudinaryResult | null = null;

  do {
    const end = Math.min(start + CHUNK, total);
    const form = new FormData();
    for (const [k, v] of Object.entries(signed)) if (k !== "cloud_name") form.append(k, String(v));
    form.append("file", file.slice(start, end), file.name);

    const chunkStart = start;
    result = await new Promise<CloudinaryResult>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", url);
      if (total > CHUNK) {
        xhr.setRequestHeader("X-Unique-Upload-Id", uploadId);
        xhr.setRequestHeader("Content-Range", `bytes ${chunkStart}-${end - 1}/${total}`);
      }
      xhr.upload.onprogress = (e) => onProgress((chunkStart + e.loaded) / total);
      xhr.onload = () => {
        let body: CloudinaryResult;
        try {
          body = JSON.parse(xhr.responseText);
        } catch {
          return reject(new Error(`Upload failed (${xhr.status})`));
        }
        if (xhr.status >= 400 || body.error) return reject(new Error(body.error?.message || `Upload failed (${xhr.status})`));
        resolve(body);
      };
      xhr.onerror = () => reject(new Error("Network error during upload"));
      xhr.send(form);
    });
    start = end;
  } while (start < total);

  onProgress(1);
  return result!;
}

export default function AdminDashboard({ initial }: { initial: SiteData }) {
  const [data, setData] = useState<SiteData>(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [uploadCategory, setUploadCategory] = useState(initial.categories[0]?.slug ?? "");
  const [filter, setFilter] = useState("all");
  const [dragOver, setDragOver] = useState(false);
  const [newCat, setNewCat] = useState("");
  const dataRef = useRef(data);
  dataRef.current = data;

  const dirty = JSON.stringify(data) !== saved;
  const uploading = uploads.some((u) => !u.done && !u.error);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty || uploading) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, uploading]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  async function save(next: SiteData = dataRef.current) {
    setSaving(true);
    try {
      const res = await api<{ data: SiteData }>("/api/admin/data", "PUT", next);
      // Keep any edits made while the save was in flight.
      if (JSON.stringify(dataRef.current) === JSON.stringify(next)) setData(res.data);
      setSaved(JSON.stringify(res.data));
      setNotice({ type: "ok", text: "Saved. The website is updated." });
    } catch (err) {
      setNotice({ type: "error", text: (err as Error).message });
    } finally {
      setSaving(false);
    }
  }

  const update = (fn: (d: SiteData) => SiteData) => setData((d) => fn(structuredClone(d)));

  const patchVideo = (key: string, patch: Partial<Video>) =>
    update((d) => ({ ...d, videos: d.videos.map((v) => (v.key === key ? { ...v, ...patch } : v)) }));

  const move = (key: string, dir: -1 | 1) =>
    update((d) => {
      const i = d.videos.findIndex((v) => v.key === key);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= d.videos.length) return d;
      [d.videos[i], d.videos[j]] = [d.videos[j], d.videos[i]];
      return d;
    });

  async function remove(video: Video) {
    if (!confirm(`Delete “${video.title}” permanently? This removes the video file too.`)) return;
    try {
      await api("/api/admin/videos", "DELETE", { publicId: video.publicId });
      const next = {
        ...dataRef.current,
        videos: dataRef.current.videos.filter((v) => v.key !== video.key),
        featuredKey: dataRef.current.featuredKey === video.key ? null : dataRef.current.featuredKey,
      };
      setData(next);
      await save(next);
    } catch (err) {
      setNotice({ type: "error", text: (err as Error).message });
    }
  }

  async function handleFiles(files: FileList | File[]) {
    const list = Array.from(files).filter((f) => f.type.startsWith("video/") || /\.(mp4|mov|webm|m4v)$/i.test(f.name));
    if (!list.length) return setNotice({ type: "error", text: "Please choose video files (MP4, MOV or WebM)." });
    const category = uploadCategory;

    for (const file of list) {
      const id = randomKey();
      setUploads((u) => [{ id, name: file.name, progress: 0 }, ...u]);
      const set = (patch: Partial<Upload>) => setUploads((u) => u.map((x) => (x.id === id ? { ...x, ...patch } : x)));
      try {
        const r = await uploadToCloudinary(file, (p) => set({ progress: p }));
        const video: Video = {
          key: randomKey(),
          publicId: r.public_id,
          title: titleFromFile(file.name),
          client: "",
          category,
          tools: "",
          notes: "",
          year: String(new Date().getFullYear()),
          width: r.width || 0,
          height: r.height || 0,
          duration: r.duration || 0,
          createdAt: new Date().toISOString(),
        };
        const next = { ...dataRef.current, videos: [video, ...dataRef.current.videos] };
        setData(next);
        dataRef.current = next;
        await save(next);
        set({ done: true, progress: 1 });
      } catch (err) {
        set({ error: (err as Error).message });
      }
    }
  }

  // ── Categories ──
  const counts = useMemo(() => {
    const m: Record<string, number> = {};
    for (const v of data.videos) m[v.category] = (m[v.category] || 0) + 1;
    return m;
  }, [data.videos]);

  const addCategory = () => {
    const name = newCat.trim();
    const slug = slugify(name);
    if (!name || !slug) return;
    if (data.categories.some((c) => c.slug === slug))
      return setNotice({ type: "error", text: "That category already exists." });
    update((d) => ({ ...d, categories: [...d.categories, { slug, name }] }));
    setNewCat("");
  };

  const removeCategory = (c: Category) => {
    if (counts[c.slug]) return setNotice({ type: "error", text: `Move the ${counts[c.slug]} video(s) out of “${c.name}” first.` });
    update((d) => ({ ...d, categories: d.categories.filter((x) => x.slug !== c.slug) }));
  };

  const shown = filter === "all" ? data.videos : data.videos.filter((v) => v.category === filter);

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="adm-mark"><Logo size="20px" compact /> <span>Studio</span></div>
        <div className="adm-top__actions">
          <a href="/" target="_blank" className="adm-link">View site ↗</a>
          <button
            className="adm-link"
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              window.location.reload();
            }}
          >
            Log out
          </button>
        </div>
      </header>

      <main className="adm-main">
        {/* Upload */}
        <section className="adm-panel">
          <h2>Upload videos</h2>
          <div className="adm-row">
            <label className="adm-label" htmlFor="up-cat">Add to category</label>
            <select id="up-cat" className="adm-input adm-input--inline" value={uploadCategory} onChange={(e) => setUploadCategory(e.target.value)}>
              {data.categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <label
            className={`adm-drop${dragOver ? " is-over" : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(e.dataTransfer.files);
            }}
          >
            <input type="file" accept="video/*" multiple hidden onChange={(e) => e.target.files && handleFiles(e.target.files)} />
            <strong>Drop videos here or tap to choose</strong>
            <span>MP4 or MOV, exported at 1080p. The free Cloudinary plan accepts files up to 100&nbsp;MB.</span>
          </label>
          {uploads.length > 0 && (
            <ul className="adm-uploads">
              {uploads.map((u) => (
                <li key={u.id}>
                  <span className="adm-uploads__name">{u.name}</span>
                  {u.error ? (
                    <span className="adm-error">{u.error}</span>
                  ) : (
                    <span className="adm-progress">
                      <span style={{ width: `${Math.round(u.progress * 100)}%` }} />
                    </span>
                  )}
                  <span className="adm-uploads__state">{u.error ? "Failed" : u.done ? "Live ✓" : `${Math.round(u.progress * 100)}%`}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Library */}
        <section className="adm-panel">
          <div className="adm-panel__head">
            <h2>Your work <small>{data.videos.length}</small></h2>
            <select className="adm-input adm-input--inline" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter">
              <option value="all">All categories</option>
              {data.categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name} ({counts[c.slug] || 0})</option>
              ))}
            </select>
          </div>
          <p className="adm-hint">
            The order here is the order on the website. ★ marks the showreel that plays at the top of the home page.
          </p>

          {shown.length === 0 && <p className="adm-empty">No videos here yet.</p>}

          <ul className="adm-list">
            {shown.map((v) => {
              const featured = data.featuredKey === v.key;
              return (
                <li key={v.key} className="adm-item">
                  <a className="adm-thumb" href={`/work/${v.key}`} target="_blank" title="Open on site">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={posterUrl(v.publicId, 240)} alt="" loading="lazy" />
                    {v.duration > 0 && <span>{formatDuration(v.duration)}</span>}
                  </a>
                  <div className="adm-fields">
                    <input className="adm-input adm-input--title" value={v.title} maxLength={120} onChange={(e) => patchVideo(v.key, { title: e.target.value })} aria-label="Title" placeholder="Title" />
                    <div className="adm-fields__grid">
                      <label>
                        <span>Category</span>
                        <select className="adm-input" value={v.category} onChange={(e) => patchVideo(v.key, { category: e.target.value })}>
                          {data.categories.map((c) => (
                            <option key={c.slug} value={c.slug}>{c.name}</option>
                          ))}
                        </select>
                      </label>
                      <label>
                        <span>Client / brand</span>
                        <input className="adm-input" value={v.client ?? ""} maxLength={120} onChange={(e) => patchVideo(v.key, { client: e.target.value })} placeholder="Optional" />
                      </label>
                      <label>
                        <span>Made with</span>
                        <input className="adm-input" value={v.tools ?? ""} maxLength={200} onChange={(e) => patchVideo(v.key, { tools: e.target.value })} placeholder="e.g. Kling, Midjourney" />
                      </label>
                      <label>
                        <span>Year</span>
                        <input className="adm-input" value={v.year ?? ""} maxLength={10} onChange={(e) => patchVideo(v.key, { year: e.target.value })} />
                      </label>
                    </div>
                    <label>
                      <span>Notes shown with the video</span>
                      <textarea className="adm-input" rows={2} value={v.notes ?? ""} maxLength={1200} onChange={(e) => patchVideo(v.key, { notes: e.target.value })} placeholder="The idea, the brief, the result…" />
                    </label>
                  </div>
                  <div className="adm-item__actions">
                    <button className={`adm-icon${featured ? " is-on" : ""}`} title={featured ? "Showreel" : "Make showreel"} onClick={() => update((d) => ({ ...d, featuredKey: featured ? null : v.key }))}>★</button>
                    <button className="adm-icon" title="Move up" onClick={() => move(v.key, -1)}>↑</button>
                    <button className="adm-icon" title="Move down" onClick={() => move(v.key, 1)}>↓</button>
                    <button className="adm-icon adm-icon--danger" title="Delete" onClick={() => remove(v)}>✕</button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* Categories */}
        <section className="adm-panel">
          <h2>Categories</h2>
          <p className="adm-hint">Tabs only appear on the website once a category has at least one video.</p>
          <ul className="adm-cats">
            {data.categories.map((c) => (
              <li key={c.slug}>
                <input
                  className="adm-input"
                  value={c.name}
                  maxLength={40}
                  onChange={(e) => update((d) => ({ ...d, categories: d.categories.map((x) => (x.slug === c.slug ? { ...x, name: e.target.value } : x)) }))}
                  aria-label={`Rename ${c.name}`}
                />
                <span className="adm-count">{counts[c.slug] || 0} videos</span>
                {c.locked ? (
                  <span className="adm-count">Built in</span>
                ) : (
                  <button className="adm-icon adm-icon--danger" title="Delete category" onClick={() => removeCategory(c)}>✕</button>
                )}
              </li>
            ))}
          </ul>
          <div className="adm-row">
            <input className="adm-input" placeholder="New category, e.g. Beauty" value={newCat} maxLength={40} onChange={(e) => setNewCat(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addCategory()} />
            <button className="adm-btn" onClick={addCategory}>Add</button>
          </div>
        </section>
      </main>

      <div className={`adm-savebar${dirty || saving || notice ? " is-visible" : ""}`}>
        <span className={notice?.type === "error" ? "adm-error" : ""}>
          {notice ? notice.text : saving ? "Saving…" : dirty ? "You have unsaved changes" : ""}
        </span>
        {dirty && (
          <div style={{ display: "flex", gap: 8 }}>
            <button className="adm-btn adm-btn--ghost" disabled={saving} onClick={() => setData(JSON.parse(saved))}>Discard</button>
            <button className="adm-btn" disabled={saving || uploading} onClick={() => save()}>{saving ? "Saving…" : "Save changes"}</button>
          </div>
        )}
      </div>
    </div>
  );
}
