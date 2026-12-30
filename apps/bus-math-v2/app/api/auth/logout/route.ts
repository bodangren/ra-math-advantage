import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";

/**
 * Clears the session cookie, effectively logging the user out.
 *
 * @returns A JSON response with ok: true.
 */
export async function POST() {
  const cookieStore = await cookies();
  cookieStore.set("bm-signin", "", { path: "/", maxAge: 0 });
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });

  return NextResponse.json({ ok: true });
}
