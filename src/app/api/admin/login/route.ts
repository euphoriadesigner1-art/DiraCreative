import type { NextRequest } from "next/server";
import { checkPassword, createSessionToken, isAdminConfigured, SESSION_COOKIE } from "@/lib/auth";
import { json } from "@/lib/api";

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && origin !== req.nextUrl.origin) return json({ error: "Bad origin" }, 403);
  if (!isAdminConfigured())
    return json({ error: "ADMIN_PASSWORD is not set on the server yet." }, 503);

  const body = (await req.json().catch(() => ({}))) as { password?: unknown };
  const password = typeof body.password === "string" ? body.password : "";

  if (!checkPassword(password)) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return json({ error: "Incorrect password" }, 401);
  }

  const { token, maxAge } = createSessionToken();
  const res = json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
  return res;
}
