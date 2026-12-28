import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  PASSWORD_HASH_ITERATIONS,
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  getAuthJwtSecret,
} from "@/lib/auth/constants";
import { isDemoProvisioningEnabled } from "@/lib/auth/demo-provisioning";
import { hashIpAddress } from "@/lib/auth/ip-hash";
import { verifyPassword } from "@/lib/auth/passwords";
import { signSessionToken } from "@/lib/auth/session";
import { fetchInternalMutation, fetchInternalQuery, internal } from "@/lib/convex/server";

/**
 * Extracts the client IP address from request headers.
 *
 * @param request - The incoming HTTP request.
 * @returns The client IP from x-forwarded-for or x-real-ip, defaulting to 127.0.0.1.
 */
function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }
  return "127.0.0.1";
}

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

  if (!isDemoProvisioningEnabled() && /^demo_(admin|teacher|student)$/i.test(username)) {
    return NextResponse.json({ error: "Invalid login credentials" }, { status: 401 });
  }

  const attempt = { ipHash: hashIpAddress(getClientIp(request)), attemptId: crypto.randomUUID() };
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

    const token = await signSessionToken(
      {
        sub: credential.profileId,
        username: credential.username,
        role: credential.role,
        organizationId: credential.organizationId,
      },
      getAuthJwtSecret(),
      SESSION_TTL_SECONDS,
    );

    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Authentication service unavailable" }, { status: 500 });
  }
}
