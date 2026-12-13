import { site } from "@/lib/site";

export default function Footer() {
  const c = site.contact;
  return (
    <footer className="footer">
      <div className="container">
        <p className="footer__mark" aria-hidden="true">
          DIRA
        </p>
        <div className="footer__row">
          <span>
            © {new Date().getFullYear()} {site.brand}
          </span>
          <span style={{ display: "flex", gap: 28 }}>
            {c.instagram && <a href={c.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}
            {c.tiktok && <a href={c.tiktok} target="_blank" rel="noopener noreferrer">TikTok</a>}
            {c.email && <a href={`mailto:${c.email}`}>Email</a>}
          </span>
          <span>{site.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
