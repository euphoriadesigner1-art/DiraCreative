import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Contact from "@/components/Contact";
import VideoDetails from "@/components/VideoDetails";
import ShareButton from "@/components/ShareButton";
import { ArrowLeft } from "@/components/Icons";
import { getSiteData } from "@/lib/data";
import { fullUrl, posterUrl } from "@/lib/media";
import { site } from "@/lib/site";

export const revalidate = 3600;

type Props = { params: Promise<{ key: string }> };

async function load(key: string) {
  const data = await getSiteData();
  const video = data.videos.find((v) => v.key === key);
  const categoryName = data.categories.find((c) => c.slug === video?.category)?.name ?? "";
  return { video, categoryName };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { key } = await params;
  const { video } = await load(key);
  if (!video) return { title: "Not found" };
  const description = video.notes?.slice(0, 160) || `${video.title}, an AI fashion film by ${site.brand}.`;
  const images = video.demo ? undefined : [{ url: posterUrl(video.publicId, 1200) }];
  return {
    title: video.title,
    description,
    openGraph: {
      title: `${video.title} | ${site.brand}`,
      description,
      images,
      videos: video.demo ? undefined : [{ url: fullUrl(video.publicId), type: "video/mp4" }],
    },
  };
}

export default async function WorkPage({ params }: Props) {
  const { key } = await params;
  const { video, categoryName } = await load(key);
  if (!video) notFound();

  return (
    <>
      <Header />
      <main className="work-page">
        <div className="container">
          <a href="/#work" className="link-line" style={{ marginBottom: 32 }}>
            <ArrowLeft size={14} /> All work
          </a>
          <div className="work-page__grid" style={{ marginTop: 32 }}>
            {video.demo ? (
              <div className="frame" style={{ maxWidth: 480 }}>
                <div className="placeholder-art">
                  <span className="placeholder-art__label">Your film plays here</span>
                </div>
              </div>
            ) : (
              <video
                className="work-page__video"
                src={fullUrl(video.publicId)}
                poster={posterUrl(video.publicId, 1080)}
                controls
                playsInline
                preload="metadata"
                controlsList="nodownload"
              />
            )}
            <aside className="work-page__aside">
              <VideoDetails video={video} categoryName={categoryName} />
              <div className="player__actions" style={{ gap: 12, display: "flex", flexDirection: "column" }}>
                <a href="#contact" className="btn">
                  Start a similar project
                </a>
                <ShareButton path={`/work/${video.key}`} title={video.title} />
              </div>
            </aside>
          </div>
        </div>
        <div style={{ height: "clamp(80px, 10vw, 140px)" }} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
