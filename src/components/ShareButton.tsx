"use client";

import { useState } from "react";

export default function ShareButton({ path, title, className = "btn btn--ghost" }: { path: string; title: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = new URL(path, window.location.origin).toString();
    if (navigator.share && window.matchMedia("(hover: none)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button type="button" className={className} onClick={share}>
      {copied ? "Link copied" : "Share this film"}
    </button>
  );
}
