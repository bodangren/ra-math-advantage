import { cookies } from "next/headers";
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  changePasswordResponse,
  getAuthJwtSecret,
  signSessionToken,
  type SessionClaims,
} from "@math-platform/core-auth";
import { hashPassword, verifyPassword } from "@/lib/auth/passwords";
import { requireActiveRequestSessionClaims } from "@/lib/auth/server";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";

export async function POST(request: Request) {
  let session: SessionClaims | undefined;
  const response = await changePasswordResponse(
    request,
    async (req) => {
      const claims = await requireActiveRequestSessionClaims(req);
      if (!(claims instanceof Response)) session = claims;
      return claims;
    },
    (username) => fetchInternalQuery(internal.auth.getCredentialByUsername, { username }),
    (expected, fields) =>
      fetchInternalMutation(internal.auth.changeOwnPassword, { expected, ...fields }),
    255,
    { verifyPassword, hashPassword },
  );
  // The change ends every earlier session. Keep this browser signed in.
  if (response.ok && session) {
    const { sub, username, role, organizationId } = session;
    const token = await signSessionToken(
      { sub, username, role, organizationId },
      getAuthJwtSecret(),
      SESSION_TTL_SECONDS,
    );
    (await cookies()).set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });
  }
  return response;
}
