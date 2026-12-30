import { NextResponse } from "next/server";
import { PASSWORD_HASH_ITERATIONS } from "@/lib/auth/constants";
import { isBlockedDemoAccount } from "@/lib/auth/demo-provisioning";
import { verifyPassword } from "@/lib/auth/passwords";
import { setSessionCookie } from "@/lib/auth/session-cookie";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";

/**
 * Authenticates a user by username/password and creates a session cookie.
 *
 * @param request - The incoming request with JSON body containing username and password.
 * @returns A JSON response with ok: true on success.
 * @throws Returns 400 for missing credentials, 401 for invalid credentials,
 *   429 for rate limiting, 503 if auth service is unavailable.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("username" in body) ||
    typeof body.username !== "string" ||
    !("password" in body) ||
    typeof body.password !== "string"
  ) {
    return NextResponse.json({ error: "Username and password are required" }, { status: 400 });
  }
  const username = body.username.trim();
  const password = body.password;

  if (!username || !password) {
    return NextResponse.json({ error: "Username and password are required" }, { status: 400 });
  }

  if (username.length > 255) {
    return NextResponse.json({ error: "Username is too long" }, { status: 400 });
  }

  if (password.length > 255) {
    return NextResponse.json({ error: "Password is too long" }, { status: 400 });
  }

  if (isBlockedDemoAccount(username)) {
    return NextResponse.json({ error: "Invalid login credentials" }, { status: 401 });
  }

  const attempt = { username, attemptId: crypto.randomUUID() };
  try {
    // Wait only for overlapping checks. Never repeat credential verification.
    const reserve = () =>
      fetchInternalMutation(internal.loginRateLimits.checkAndIncrementLoginRateLimit, attempt);
    let result = await reserve();
    for (let waits = 0; !result.allowed && result.busy && waits < 20; waits++) {
      await new Promise((resolve) => setTimeout(resolve, 200 + Math.random() * 400));
      result = await reserve();
    }
    if (!result.allowed) {
      const retryAfter = result.busy
        ? 2
        : Math.max(1, Math.ceil((result.windowExpiresAt - Date.now()) / 1000));
      return NextResponse.json(
        {
          error: result.busy
            ? "Sign-in is busy. Please try again in a few seconds."
            : "Too many login attempts. Please try again later.",
        },
        { status: 429, headers: { "Retry-After": String(retryAfter) } },
      );
    }
  } catch {
    return NextResponse.json({ error: "Authentication service unavailable" }, { status: 503 });
  }

  let checking = true;
  try {
    const credential = await fetchInternalQuery(internal.auth.getCredentialByUsername, {
      username,
    });
    const success =
      !!credential &&
      (await verifyPassword(password, {
        salt: credential.passwordSalt,
        iterations: credential.passwordHashIterations ?? PASSWORD_HASH_ITERATIONS,
        passwordHash: credential.passwordHash,
      }));
    checking = false;
    try {
      await fetchInternalMutation(internal.loginRateLimits.finishLoginAttempt, {
        ...attempt,
        success,
      });
    } catch {
      return NextResponse.json({ error: "Authentication service unavailable" }, { status: 503 });
    }
    if (!credential || !success) {
      return NextResponse.json({ error: "Invalid login credentials" }, { status: 401 });
    }

    await setSessionCookie({
      sub: credential.profileId,
      username: credential.username,
      role: credential.role,
      organizationId: credential.organizationId,
      credentialUpdatedAt: credential.updatedAt,
    });
    return NextResponse.json({ ok: true });
  } catch {
    // A failed service call is not a wrong password. Release only this reservation.
    if (checking)
      await fetchInternalMutation(internal.loginRateLimits.finishLoginAttempt, {
        ...attempt,
        success: true,
      }).catch(() => null);
    return NextResponse.json({ error: "Authentication service unavailable" }, { status: 503 });
  }
}
