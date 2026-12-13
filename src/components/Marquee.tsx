import { site } from "@/lib/site";

export default function Marquee() {
  const items = site.services.map((s) => s.title);
  const row = [...items, ...items];
  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee__track">
        {[...row, ...row].map((t, i) => (
          <span key={i}>{t}</span>
        ))}
      </div>
    </div>
  );
}
