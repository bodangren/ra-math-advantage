// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  hashPassword,
  signSessionToken,
  PASSWORD_HASH_ITERATIONS,
  SESSION_COOKIE_NAME,
} from "@math-platform/core-auth";
import { getFunctionName } from "convex/server";
const backend = vi.hoisted(() => ({ query: vi.fn(), mutation: vi.fn() }));
vi.mock("@/lib/convex/server", async () => ({
  internal: (await import("../../convex/_generated/api")).internal,
  fetchInternalQuery: backend.query,
  fetchInternalMutation: backend.mutation,
}));
import { POST as login } from "../../app/api/auth/login/route";
import { POST as register } from "../../app/api/auth/register/route";
import { GET as session } from "../../app/api/auth/session/route";
const request = (body: unknown) =>
  new Request("http://localhost/api/auth/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
beforeEach(() => {
  backend.mutation.mockReset();
  backend.query.mockReset();
  process.env.AUTH_JWT_SECRET = "local-test-secret-at-least-thirty-two-characters";
  backend.mutation.mockResolvedValue({ allowed: true, ok: true });
});
describe("authentication boundary", () => {
  const conflict = new Error(JSON.stringify({ code: "OptimisticConcurrencyControlFailure" }));
  it.each([false, true])(
    "issues one session after a successful limit check (initial conflict %s)",
    async (retry) => {
      if (retry) backend.mutation.mockRejectedValueOnce(conflict);
      const salt = "test-salt";
      backend.query.mockResolvedValue({
        profileId: "profile1",
        username: "teacher",
        role: "teacher",
        organizationId: "org1",
        passwordSalt: salt,
        passwordHashIterations: PASSWORD_HASH_ITERATIONS,
        passwordHash: await hashPassword("correct-password", salt, PASSWORD_HASH_ITERATIONS),
      });
      const response = await login(request({ username: "teacher", password: "correct-password" }));
      expect(backend.mutation).toHaveBeenCalledTimes(retry ? 2 : 1);
      if (retry) expect(backend.mutation.mock.calls[1]).toEqual(backend.mutation.mock.calls[0]);
      expect(backend.query).toHaveBeenCalledOnce();
      expect(response.status).toBe(200);
      expect(response.headers.get("set-cookie")).toContain("HttpOnly");
      expect(await response.json()).toMatchObject({
        redirectTo: "/teacher/dashboard",
      });
    },
  );
  it("respects a denied limit check after a write conflict", async () => {
    backend.mutation.mockRejectedValueOnce(conflict).mockResolvedValueOnce({ allowed: false });
    const response = await login(request({ username: "student", password: "validpass" }));
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("60");
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(backend.query).not.toHaveBeenCalled();
    expect(backend.mutation).toHaveBeenCalledTimes(2);
  });
  it.each([
    [conflict, 2],
    [new Error("Request timed out"), 1],
    [
      new Error(
        JSON.stringify({ code: "ServerError", message: "OptimisticConcurrencyControlFailure" }),
      ),
      1,
    ],
    [new Error("auth_rate_limits changed while this mutation was being run"), 1],
    [new Error("auth_rate_limits unavailable"), 1],
    [new Error("Another table changed while this mutation was being run"), 1],
  ] as const)("keeps a failed request limit closed for %s", async (error, calls) => {
    backend.mutation.mockRejectedValue(error);
    const response = await login(request({ username: "student", password: "validpass" }));
    expect(response.status).toBe(503);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(backend.query).not.toHaveBeenCalled();
    expect(backend.mutation).toHaveBeenCalledTimes(calls);
  });
  it("does not expose an internal failure for a wrong password", async () => {
    backend.query.mockResolvedValue({
      passwordSalt: "salt",
      passwordHashIterations: 100,
      passwordHash: await hashPassword("correct", "salt", 100),
    });
    expect((await login(request({ username: "student", password: "wrong" }))).status).toBe(401);
  });
  it.each([
    null,
    [],
    { username: { x: 1 }, password: "validpass" },
    { username: "student", password: 12 },
    { username: "x".repeat(81), password: "validpass" },
  ])("rejects malformed credentials before database work: %j", async (body) => {
    expect((await login(request(body))).status).toBe(400);
    expect(backend.query).not.toHaveBeenCalled();
    expect(backend.mutation).not.toHaveBeenCalled();
  });
  it("returns 400 for malformed JSON", async () => {
    expect(
      (await login(new Request("http://localhost", { method: "POST", body: "{" }))).status,
    ).toBe(400);
  });
  it("uses create-only registration and returns conflict for an existing username", async () => {
    backend.mutation.mockImplementation(async (ref) =>
      getFunctionName(ref).endsWith("consumeAuthAttempt")
        ? { allowed: true }
        : { ok: false, reason: "username_taken" },
    );
    expect(
      (
        await register(
          request({
            username: "teacher",
            password: "new-password",
            classCode: "class-code",
          }),
        )
      ).status,
    ).toBe(409);
    expect(backend.mutation.mock.calls.map(([ref]) => getFunctionName(ref))).not.toContain(
      "auth:upsertCredentialByUsername",
    );
  });
  it("requires a class code for registration", async () => {
    expect(
      (await register(request({ username: "new-student", password: "validpass" }))).status,
    ).toBe(400);
  });
  it("stops password work when the request limit is reached", async () => {
    backend.mutation.mockResolvedValue({ allowed: false });
    expect((await login(request({ username: "student", password: "validpass" }))).status).toBe(429);
    expect(backend.query).not.toHaveBeenCalled();
  });
  it("rejects a token whose account was removed or deactivated", async () => {
    const token = await signSessionToken(
      {
        sub: "profile1",
        username: "student",
        role: "student",
        organizationId: "org1",
      },
      process.env.AUTH_JWT_SECRET!,
    );
    backend.query.mockResolvedValue(null);
    const response = await session(
      new Request("http://localhost/api/auth/session", {
        headers: { cookie: `${SESSION_COOKIE_NAME}=${token}` },
      }),
    );
    expect(await response.json()).toMatchObject({ authenticated: false });
  });
});
