import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "dira_admin";
const SESSION_DAYS = 14;

const secret = () =>
  process.env.ADMIN_SESSION_SECRET || `${process.env.ADMIN_PASSWORD || ""}::dira-session`;

export const isAdminConfigured = () => Boolean(process.env.ADMIN_PASSWORD);

const hmac = (value: string) => createHmac("sha256", secret()).update(value).digest("hex");

const safeEqual = (a: string, b: string) => {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
};

export function checkPassword(input: string) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return safeEqual(input, expected);
}

export function createSessionToken() {
  const expires = Date.now() + SESSION_DAYS * 864e5;
  return { token: `${expires}.${hmac(String(expires))}`, maxAge: SESSION_DAYS * 86400 };
}

export function verifySessionToken(token: string | undefined) {
  if (!token || !isAdminConfigured()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, hmac(exp));
}

export async function isAdmin() {
  const jar = await cookies();
  return verifySessionToken(jar.get(SESSION_COOKIE)?.value);
}
