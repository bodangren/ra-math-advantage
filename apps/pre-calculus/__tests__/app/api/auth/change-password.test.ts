// @vitest-environment node
import { afterEach, expect, it, vi } from "vitest";
import {
  generateRandomPassword,
  generatePasswordSalt,
  hashPassword,
  PASSWORD_HASH_ITERATIONS,
  signSessionToken,
  SESSION_COOKIE_NAME,
} from "@math-platform/core-auth";
import { changeOwnPassword } from "@/convex/auth";
import { POST } from "@/app/api/auth/change-password/route";
const { read, save } = vi.hoisted(() => ({ read: vi.fn(), save: vi.fn() }));
vi.mock("@/lib/convex/server", () => ({
  internal: { auth: { getCredentialByUsername: "read", changeOwnPassword: "change" } },
  fetchInternalQuery: read,
  fetchInternalMutation: save,
}));
afterEach(() => vi.unstubAllEnvs());
it("requires the signed identity and rejects a stale credential before writing", async () => {
  const key = generateRandomPassword(40);
  vi.stubEnv("AUTH_JWT_SECRET", key);
  const owner = { username: "learner", role: "student" as const, organizationId: "school" };
  const currentPassword = generateRandomPassword();
  const passwordSalt = generatePasswordSalt();
  const expected = {
    ...owner,
    id: "credential",
    profileId: "student",
    passwordSalt,
    passwordHash: await hashPassword(currentPassword, passwordSalt, PASSWORD_HASH_ITERATIONS),
    passwordHashIterations: PASSWORD_HASH_ITERATIONS,
  };
  read.mockResolvedValue(expected);
  const profile = { ...owner, _id: "student" };
  const row = { ...expected, _id: "credential", isActive: true };
  const patch = vi.fn();
  const query = {
    withIndex(index: string, select: (q: { eq: (field: string, id: string) => void }) => unknown) {
      expect(index).toBe("by_profile");
      const eq = vi.fn();
      select({ eq });
      expect(eq).toHaveBeenCalledWith("profileId", profile._id);
      return { take: async () => [row] };
    },
  };
  let organizationExists = false;
  const ctx = {
    db: {
      get: async (id: string) =>
        id === "school" ? (organizationExists ? { _id: id } : null) : profile,
      query: () => query,
      patch,
    },
  };
  save.mockImplementation((ref, args) => {
    expect(ref).toBe("change");
    return (
      changeOwnPassword as unknown as {
        _handler: (ctx: unknown, args: unknown) => Promise<unknown>;
      }
    )._handler(ctx, args);
  });
  const post = async (newPassword: string, username = owner.username) => {
    const token = await signSessionToken({ ...owner, username, sub: "student" }, key);
    return POST(
      new Request("https://school.test/api/auth/change-password", {
        method: "POST",
        headers: {
          origin: "https://school.test",
          "content-type": "application/json",
          cookie: SESSION_COOKIE_NAME + "=" + token,
        },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword: newPassword }),
      }),
    );
  };
  const next = generateRandomPassword();
  expect((await post("a".repeat(256))).status).toBe(400);
  expect((await post(next, "previous")).status).toBe(403);
  expect(save).not.toHaveBeenCalled();
  row.passwordHash = "newer";
  expect((await post(next)).status).toBe(409);
  expect(patch).not.toHaveBeenCalled();
  row.passwordHash = expected.passwordHash;
  expect((await post(next)).status).toBe(409);
  expect(patch).not.toHaveBeenCalled();
  organizationExists = true;
  expect(await (await post(next)).json()).toEqual({ ok: true });
  expect(patch).toHaveBeenCalledTimes(1);
});
