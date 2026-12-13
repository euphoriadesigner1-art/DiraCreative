import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { isAdmin } from "./auth";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });

/** Admin requests must be same-origin JSON calls from a logged-in session. */
export async function guardAdmin(req: NextRequest) {
  const origin = req.headers.get("origin");
  if (origin && origin !== req.nextUrl.origin) return json({ error: "Bad origin" }, 403);
  if (req.method !== "GET" && !req.headers.get("content-type")?.includes("application/json"))
    return json({ error: "Expected JSON" }, 415);
  if (!(await isAdmin())) return json({ error: "Not logged in" }, 401);
  return null;
}
