import { site } from "@/lib/site";
import { heroUrl, posterUrl } from "@/lib/media";
import type { Video } from "@/lib/types";
import { ArrowRight } from "./Icons";

export default function Hero({ featured }: { featured: Video | null }) {
  const lines = [
    <>Fashion,</>,
    <>
      <em>reimagined</em>
    </>,
    <>by intelligence.</>,
  ];
  return (
    <section className="hero">
      <div className="container hero__grid">
        <div>
          <span className="eyebrow fade-up" style={{ ["--delay" as string]: "80ms" }}>
            {site.tagline}
          </span>
          <h1 className="display hero__title">
            {lines.map((l, i) => (
              <span className="line" key={i}>
                <span style={{ ["--i" as string]: i }}>{l}</span>
              </span>
            ))}
          </h1>
          <p className="lede fade-up" style={{ ["--delay" as string]: "650ms" }}>
            Cinematic AI films, campaigns and digital models for fashion brands and designers who want
            to be seen first.
          </p>
          <div className="hero__ctas fade-up" style={{ ["--delay" as string]: "800ms" }}>
            <a href="#work" className="btn">
              View the work <ArrowRight />
            </a>
            <a href="#contact" className="btn btn--ghost">
              Start a project
            </a>
          </div>
        </div>

        <div className="hero__media fade-up" style={{ ["--delay" as string]: "400ms" }}>
          <div className="frame">
            {featured && !featured.demo ? (
              <video
                src={heroUrl(featured.publicId)}
                poster={posterUrl(featured.publicId, 900)}
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                aria-label={`Showreel: ${featured.title}`}
              />
            ) : (
              <div className="placeholder-art">
                <span className="placeholder-art__label">Showreel</span>
              </div>
            )}
          </div>
          <div className="hero__caption">
            <span>{featured ? featured.title : "Showreel"}</span>
            <span>{new Date().getFullYear()}</span>
          </div>
          <span className="hero__scroll">Scroll to explore</span>
        </div>
      </div>
    </section>
  );
}
