import type { NextRequest } from "next/server";
import { json } from "@/lib/api";
import { site } from "@/lib/site";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Very small in-memory limiter (per server instance) to stop rapid repeat submissions.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && origin !== req.nextUrl.origin) return json({ error: "Bad origin" }, 403);

  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  // Honeypot: real people never fill the hidden "website" field.
  if (str(b.website, 200)) return json({ ok: true });

  const name = str(b.name, 120);
  const email = str(b.email, 200);
  const brand = str(b.brand, 120);
  const projectType = str(b.projectType, 80);
  const budget = str(b.budget, 80);
  const message = str(b.message, 5000);

  if (!name || !EMAIL.test(email) || message.length < 10)
    return json({ error: "Please add your name, a valid email and a short message." }, 400);

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return json({ error: "Too many messages. Please try again later." }, 429);

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!apiKey || !to)
    return json({ error: `The form isn't connected yet. Please email ${site.contact.email} directly.` }, 503);

  const text = [
    `New enquiry from the ${site.brand} website`,
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Brand / company: ${brand || "—"}`,
    `Project type: ${projectType || "—"}`,
    `Budget: ${budget || "—"}`,
    "",
    message,
  ].join("\n");

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM_EMAIL || `${site.brand} Website <onboarding@resend.dev>`,
      to: [to],
      reply_to: email,
      subject: `New enquiry: ${projectType || "Project"} from ${name}${brand ? ` (${brand})` : ""}`,
      text,
    }),
  });

  if (!res.ok) {
    console.error("[DIRA] Resend error", res.status, await res.text());
    return json({ error: `Sorry, the message couldn't be sent. Please email ${site.contact.email}.` }, 502);
  }
  return json({ ok: true });
}
