import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { SESSION_COOKIE_NAME } from "@/lib/auth/constants";
import { getServerSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";

/**
 * Returns the current session status by verifying the session cookie.
 *
 * @returns A JSON response with authenticated flag and user/profile data,
 *   or authenticated: false if no valid session exists.
 */
export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json({ authenticated: false });
    }

    const claims = await getServerSessionClaims();
    if (!claims) {
      cookieStore.set("bm-signin", "", { path: "/", maxAge: 0 });
      cookieStore.set(SESSION_COOKIE_NAME, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        expires: new Date(0),
      });
      return NextResponse.json({ authenticated: false });
    }

    const profile = await fetchInternalQuery(internal.activities.getProfileById, {
      profileId: claims.sub as Id<"profiles">,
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
        organization_id: profile.organizationId,
        username: profile.username,
        role: profile.role,
        display_name: profile.displayName ?? null,
        avatar_url: null,
        metadata: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: "Sign-in service unavailable." }, { status: 503 });
  }
}
