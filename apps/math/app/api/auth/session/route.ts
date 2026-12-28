import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { SESSION_COOKIE_NAME } from "@math-platform/core-auth";
import { getServerSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

/**
 * Handles GET requests to check the current authentication session.
 * Reads the JWT session cookie, verifies it and the active account, and returns the user's
 * profile data if authenticated, or { authenticated: false } otherwise.
 *
 * @returns {JSX.Element} A JSON response with session info or an unauthenticated status.
 */
export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ authenticated: false });
  }

  // This call throws when the account service is unavailable. Only a definite result clears the cookie.
  const claims = await getServerSessionClaims();
  if (!claims) {
    cookieStore.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(0),
    });
    return NextResponse.json({ authenticated: false });
  }

  const profile = await fetchInternalQuery(internal.auth.getAccountSettingsContext, {
    profileId: claims.sub,
  });

  if (!profile) {
    return NextResponse.json({ authenticated: false });
  }

  return NextResponse.json({
    authenticated: true,
    user: {
      id: claims.sub,
      username: claims.username,
      role: claims.role,
    },
    profile: {
      id: profile.id,
      organizationId: profile.organizationId,
      organizationName: profile.organizationName,
      username: profile.username,
      role: profile.role,
      displayName: profile.displayName ?? null,
    },
  });
}
