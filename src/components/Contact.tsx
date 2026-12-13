import { site } from "@/lib/site";
import ContactForm from "./ContactForm";
import { ArrowUpRight } from "./Icons";

const handle = (url: string) => {
  try {
    const u = new URL(url);
    const h = u.pathname.replace(/^\/+|\/+$/g, "");
    return h.startsWith("@") ? h : h ? `@${h}` : u.host;
  } catch {
    return url;
  }
};

export default function Contact() {
  const c = site.contact;
  const channels = [
    { label: "Email", value: c.email, href: c.email ? `mailto:${c.email}` : "" },
    {
      label: "WhatsApp",
      value: c.whatsapp ? `+${c.whatsapp}` : "Add your number",
      href: c.whatsapp
        ? `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(`Hi ${site.brand}, I'd like to talk about a project.`)}`
        : "",
    },
    { label: "Book a call", value: c.calendly ? "Schedule a discovery call" : "Add your Calendly link", href: c.calendly },
    { label: "Instagram", value: c.instagram ? handle(c.instagram) : "Add your Instagram", href: c.instagram },
    { label: "TikTok", value: c.tiktok ? handle(c.tiktok) : "Add your TikTok", href: c.tiktok },
  ];

  return (
    <section id="contact" className="section contact">
      <div className="container contact__grid">
        <div>
          <span className="eyebrow reveal">Contact</span>
          <h2 className="h2 reveal" style={{ marginTop: 22 }}>
            Let&rsquo;s create something <em>unforgettable</em>.
          </h2>
          <p className="lede reveal" style={{ marginTop: 28 }}>
            Tell me about your brand and your next launch. I reply to every enquiry within two working
            days. {c.location}.
          </p>

          <div className="channels">
            {channels.map((ch) =>
              ch.href ? (
                <a
                  key={ch.label}
                  className="channel reveal"
                  href={ch.href}
                  target={ch.href.startsWith("http") ? "_blank" : undefined}
                  rel={ch.href.startsWith("http") ? "noopener noreferrer" : undefined}
                >
                  <span className="channel__label">{ch.label}</span>
                  <span className="channel__value">{ch.value}</span>
                  <ArrowUpRight size={16} />
                </a>
              ) : (
                <div key={ch.label} className="channel reveal" style={{ opacity: 0.45 }}>
                  <span className="channel__label">{ch.label}</span>
                  <span className="channel__value">{ch.value}</span>
                </div>
              ),
            )}
          </div>
        </div>

        <div className="reveal" style={{ ["--delay" as string]: "120ms" }}>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
