"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { ArrowRight } from "./Icons";

type Status = { type: "idle" | "sending" | "error" | "sent"; message?: string };

export default function ContactForm() {
  const [status, setStatus] = useState<Status>({ type: "idle" });
  const [projectType, setProjectType] = useState("");

  useEffect(() => {
    const onPick = (e: Event) => setProjectType((e as CustomEvent<string>).detail);
    window.addEventListener("dira:project-type", onPick);
    return () => window.removeEventListener("dira:project-type", onPick);
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setStatus({ type: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");
      setStatus({ type: "sent" });
    } catch (err) {
      setStatus({ type: "error", message: (err as Error).message });
    }
  }

  if (status.type === "sent") {
    return (
      <div className="sent" role="status">
        <h3>Thank you.</h3>
        <p>Your message is on its way. I&rsquo;ll be in touch within two working days.</p>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate={false}>
      <div className="field">
        <label htmlFor="cf-name">Your name *</label>
        <input id="cf-name" name="name" required autoComplete="name" maxLength={120} />
      </div>
      <div className="field">
        <label htmlFor="cf-email">Email *</label>
        <input id="cf-email" name="email" type="email" required autoComplete="email" maxLength={200} />
      </div>
      <div className="field field--full">
        <label htmlFor="cf-brand">Brand / company</label>
        <input id="cf-brand" name="brand" autoComplete="organization" maxLength={120} />
      </div>
      <div className="field">
        <label htmlFor="cf-type">Project type</label>
        <select id="cf-type" name="projectType" value={projectType} onChange={(e) => setProjectType(e.target.value)}>
          <option value="">Select…</option>
          {site.projectTypes.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="cf-budget">Budget</label>
        <select id="cf-budget" name="budget" defaultValue="">
          <option value="">Select…</option>
          {site.budgets.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </div>
      <div className="field field--full">
        <label htmlFor="cf-message">Tell me about the project *</label>
        <textarea id="cf-message" name="message" required minLength={10} maxLength={5000} rows={5} />
      </div>
      <div className="hp" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input id="cf-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="form__foot">
        <button className="btn btn--light" disabled={status.type === "sending"}>
          {status.type === "sending" ? "Sending…" : "Send enquiry"} <ArrowRight />
        </button>
        {status.type === "error" && (
          <span className="form__status" data-type="error" role="alert">
            {status.message}
          </span>
        )}
      </div>
    </form>
  );
}
