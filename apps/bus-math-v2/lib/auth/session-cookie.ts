import { cookies } from "next/headers";
import { getAuthJwtSecret, SESSION_COOKIE_NAME, SESSION_TTL_SECONDS } from "./constants";
import { signSessionToken, type SessionTokenInput } from "./session";

export async function setSessionCookie(input: SessionTokenInput & { credentialUpdatedAt: number }) {
  const token = await signSessionToken(input, getAuthJwtSecret(), SESSION_TTL_SECONDS);
  (await cookies()).set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}
