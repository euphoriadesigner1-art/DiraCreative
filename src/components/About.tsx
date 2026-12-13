import { site } from "@/lib/site";

export default function About() {
  const f = site.founder;
  return (
    <section id="about" className="section">
      <div className="container about__grid">
        <div className="portrait reveal">
          {f.portrait ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={f.portrait} alt={`${f.name}, ${f.role}`} loading="lazy" />
          ) : (
            <>
              <span className="placeholder-art" data-tone="2" />
              <span className="portrait__initial">{f.name.charAt(0)}</span>
            </>
          )}
          <span className="portrait__cap">{f.role}</span>
        </div>

        <div>
          <span className="eyebrow reveal">About</span>
          <p className="about__intro reveal" style={{ ["--delay" as string]: "80ms" }}>
            {f.intro}
          </p>
          <div className="about__story">
            {f.story.map((p, i) => (
              <p key={i} className="reveal" style={{ ["--delay" as string]: `${120 + i * 60}ms` }}>
                {p}
              </p>
            ))}
          </div>

          <div className="principles">
            {f.principles.map((p, i) => (
              <div key={p.title} className="reveal" style={{ ["--delay" as string]: `${i * 90}ms` }}>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </div>
            ))}
          </div>

          <div className="signature reveal">
            <strong>{f.name}</strong>
            <span>{f.role}, {site.brand}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
