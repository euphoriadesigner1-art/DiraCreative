import { site } from "@/lib/site";
import QuoteLink from "./QuoteLink";

export default function Services() {
  return (
    <section id="services" className="section services">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="eyebrow reveal">Services</span>
            <h2 className="h2 reveal">
              What I <em>create</em>
            </h2>
          </div>
          <p className="lede reveal">
            Every project is tailored to your collection and channels. Tell me what you&rsquo;re
            launching and I&rsquo;ll come back with a concept and a quote.
          </p>
        </div>

        <div>
          {site.services.map((s, i) => (
            <article key={s.id} className="service reveal">
              <span className="service__num">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="service__title">{s.title}</h3>
              <div className="service__body">
                <p className="service__text">{s.text}</p>
                <ul className="service__list">
                  {s.deliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
              <div className="service__cta">
                <QuoteLink projectType={site.projectTypes[i] ?? ""} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
