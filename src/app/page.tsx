import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import WorkGrid from "@/components/WorkGrid";
import About from "@/components/About";
import Services from "@/components/Services";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import { getSiteData } from "@/lib/data";

export const revalidate = 3600;

export default async function Home() {
  const data = await getSiteData();
  const featured = data.videos.find((v) => v.key === data.featuredKey) ?? data.videos[0] ?? null;

  return (
    <>
      <Header />
      <main>
        <Hero featured={featured} />
        <Marquee />

        <section id="work" className="section">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow reveal">Selected work</span>
                <h2 className="h2 reveal">
                  The <em>portfolio</em>
                </h2>
              </div>
              <p className="lede reveal">
                Fashion films, campaigns and experiments in AI-driven image-making. Tap any piece to watch
                it in full.
              </p>
            </div>
            <WorkGrid videos={data.videos} categories={data.categories} />
          </div>
        </section>

        <About />
        <Services />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
