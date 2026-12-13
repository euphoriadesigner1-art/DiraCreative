"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import Logo from "./Logo";

const LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#services", label: "Services" },
  { href: "/#contact", label: "Contact" },
];

export function Wordmark({ tone = "ink" }: { tone?: "ink" | "gold" }) {
  return <Logo tone={tone} size="29px" />;
}

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <header className={`header${scrolled ? " is-scrolled" : ""}`}>
        <div className="container header__inner">
          <a href="/" aria-label={`${site.brand}, home`}>
            <Wordmark />
          </a>
          <nav className="nav" aria-label="Main">
            {LINKS.map((l) => (
              <a key={l.href} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>
          <button className="menu-btn" onClick={() => setOpen(true)} aria-expanded={open} aria-controls="mobile-menu">
            Menu
          </button>
        </div>
      </header>

      <div id="mobile-menu" className={`mobile-menu${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}>
        <div className="mobile-menu__top">
          <Wordmark tone="gold" />
          <button className="menu-btn" style={{ display: "inline-block" }} onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <nav aria-label="Mobile">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="mobile-menu__foot">
          {site.tagline}
          <br />
          {site.contact.email}
        </div>
      </div>
    </>
  );
}
