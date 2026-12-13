"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Category, Video } from "@/lib/types";
import { fullUrl, posterUrl } from "@/lib/media";
import VideoCard from "./VideoCard";
import VideoDetails from "./VideoDetails";
import ShareButton from "./ShareButton";
import { ArrowLeft, ArrowRight, Close } from "./Icons";

type Props = { videos: Video[]; categories: Category[] };

export default function WorkGrid({ videos, categories }: Props) {
  const [filter, setFilter] = useState<string>("all");
  const [openKey, setOpenKey] = useState<string | null>(null);

  const catName = useCallback(
    (slug: string) => categories.find((c) => c.slug === slug)?.name ?? "",
    [categories],
  );

  // Only show tabs for categories that actually have work in them.
  const tabs = useMemo(
    () =>
      categories
        .map((c) => ({ ...c, count: videos.filter((v) => v.category === c.slug).length }))
        .filter((c) => c.count > 0),
    [categories, videos],
  );

  const visible = useMemo(
    () => (filter === "all" ? videos : videos.filter((v) => v.category === filter)),
    [filter, videos],
  );

  const open = useCallback((key: string) => {
    setOpenKey(key);
    window.history.pushState({ diraVideo: key }, "", `/work/${key}`);
  }, []);

  const close = useCallback(() => {
    setOpenKey(null);
    if (window.history.state?.diraVideo) window.history.back();
  }, []);

  useEffect(() => {
    const onPop = () => setOpenKey(window.history.state?.diraVideo ?? null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const index = visible.findIndex((v) => v.key === openKey);
  const current = index >= 0 ? visible[index] : videos.find((v) => v.key === openKey) ?? null;

  const step = (dir: 1 | -1) => {
    if (index < 0 || visible.length < 2) return;
    const next = visible[(index + dir + visible.length) % visible.length];
    setOpenKey(next.key);
    window.history.replaceState({ diraVideo: next.key }, "", `/work/${next.key}`);
  };

  return (
    <>
      {tabs.length > 1 && (
        <div className="filters" role="toolbar" aria-label="Filter work by category">
          <button className="filter" aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
            All<sup>{videos.length}</sup>
          </button>
          {tabs.map((t) => (
            <button
              key={t.slug}
              className="filter"
              aria-pressed={filter === t.slug}
              onClick={() => setFilter(t.slug)}
            >
              {t.name}
              <sup>{t.count}</sup>
            </button>
          ))}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="empty">
          <p>New work is on its way.</p>
        </div>
      ) : (
        <div className="grid" key={filter}>
          {visible.map((v, i) => (
            <VideoCard key={v.key} video={v} index={i} categoryName={catName(v.category)} onOpen={open} />
          ))}
        </div>
      )}

      {current && (
        <Player
          video={current}
          categoryName={catName(current.category)}
          onClose={close}
          onContact={() => {
            setOpenKey(null);
            window.history.replaceState(null, "", "/#contact");
            requestAnimationFrame(() => document.getElementById("contact")?.scrollIntoView());
          }}
          onPrev={visible.length > 1 && index >= 0 ? () => step(-1) : undefined}
          onNext={visible.length > 1 && index >= 0 ? () => step(1) : undefined}
        />
      )}
    </>
  );
}

function Player({
  video,
  categoryName,
  onClose,
  onContact,
  onPrev,
  onNext,
}: {
  video: Video;
  categoryName: string;
  onClose: () => void;
  onContact: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const lastFocus = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      lastFocus?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onPrev?.();
      if (e.key === "ArrowRight") onNext?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onPrev, onNext]);

  return (
    <div className="player" role="dialog" aria-modal="true" aria-label={video.title}>
      <div className="player__stage">
        <button ref={closeRef} className="icon-btn player__close" onClick={onClose} aria-label="Close">
          <Close size={18} />
        </button>
        {onPrev && (
          <button className="icon-btn player__nav player__nav--prev" onClick={onPrev} aria-label="Previous film">
            <ArrowLeft size={18} />
          </button>
        )}
        {onNext && (
          <button className="icon-btn player__nav player__nav--next" onClick={onNext} aria-label="Next film">
            <ArrowRight size={18} />
          </button>
        )}

        {video.demo ? (
          <div className="player__demo">
            <div className="placeholder-art">
              <span className="placeholder-art__label">Your film plays here</span>
            </div>
          </div>
        ) : (
          <video
            key={video.key}
            className="player__video"
            src={fullUrl(video.publicId)}
            poster={posterUrl(video.publicId, 1080)}
            controls
            autoPlay
            playsInline
            preload="auto"
            controlsList="nodownload"
          />
        )}
      </div>

      <aside className="player__aside">
        <VideoDetails video={video} categoryName={categoryName} />
        <div className="player__actions">
          <a
            href="/#contact"
            className="btn btn--light"
            onClick={(e) => {
              e.preventDefault();
              onContact();
            }}
          >
            Start a similar project
          </a>
          <ShareButton path={`/work/${video.key}`} title={video.title} className="btn btn--ghost" />
        </div>
      </aside>
    </div>
  );
}
