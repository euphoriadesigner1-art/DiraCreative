"use client";

import { ArrowRight } from "./Icons";

/** "Request a quote" link that also pre-selects the project type in the contact form. */
export default function QuoteLink({ projectType }: { projectType: string }) {
  return (
    <a
      href="#contact"
      className="link-line"
      onClick={() => window.dispatchEvent(new CustomEvent("dira:project-type", { detail: projectType }))}
    >
      Request a quote <ArrowRight size={14} />
    </a>
  );
}
