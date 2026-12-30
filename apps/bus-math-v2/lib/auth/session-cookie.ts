import { cookies } from "next/headers";
import { getAuthJwtSecret, SESSION_COOKIE_NAME, SESSION_TTL_SECONDS } from "./constants";
import { signSessionToken, type SessionTokenInput } from "./session";

export async function setSessionCookie(input: SessionTokenInput & { credentialUpdatedAt: number }) {
  const token = await signSessionToken(input, getAuthJwtSecret(), SESSION_TTL_SECONDS);
  const jar = await cookies();
  const options = {
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
  jar.set(SESSION_COOKIE_NAME, token, { ...options, httpOnly: true });
  // This timestamp signals a change to other tabs. It grants no access.
  jar.set("bm-signin", String(Date.now()), { ...options, httpOnly: false });
}
