"use client";

import { useEffect, useRef, useState } from "react";
import { formatDuration, posterUrl, previewUrl } from "@/lib/media";
import type { Video } from "@/lib/types";
import { Play } from "./Icons";

type Props = { video: Video; categoryName: string; index: number; onOpen: (key: string) => void };

/** A tall work card. Plays a short muted preview on hover (desktop) or while in view (phones). */
export default function VideoCard({ video, categoryName, index, onOpen }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const canHover = useRef(true);

  useEffect(() => {
    canHover.current = window.matchMedia("(hover: hover)").matches;
    if (canHover.current || video.demo || !ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => setActive(e.intersectionRatio >= 0.6), {
      threshold: [0, 0.6, 1],
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [video.demo]);

  const sub = [categoryName, video.client].filter(Boolean).join(" · ");

  return (
    <button
      ref={ref}
      className={`card${active && ready ? " is-playing" : ""}`}
      style={{ animationDelay: `${Math.min(index, 8) * 60}ms` }}
      onClick={() => onOpen(video.key)}
      onMouseEnter={() => canHover.current && !video.demo && setActive(true)}
      onMouseLeave={() => canHover.current && setActive(false)}
      aria-label={`Play ${video.title}`}
    >
      <span className="card__media">
        {video.demo ? (
          <span className="placeholder-art" data-tone={index % 4} />
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={posterUrl(video.publicId)} alt="" loading="lazy" decoding="async" />
            {active && (
              <video
                src={previewUrl(video.publicId)}
                autoPlay
                muted
                loop
                playsInline
                preload="none"
                onPlaying={() => setReady(true)}
                onEmptied={() => setReady(false)}
              />
            )}
          </>
        )}
        {video.duration > 0 && <span className="card__time">{formatDuration(video.duration)}</span>}
        <span className="card__play">
          <Play size={14} />
        </span>
      </span>
      <span className="card__meta">
        <span className="card__title">{video.title}</span>
        {sub && <span className="card__sub">{sub}</span>}
      </span>
    </button>
  );
}
