// @vitest-environment node
import { expect, it, vi } from "vitest";
import {
  generateRandomPassword,
  generatePasswordSalt,
  hashPassword,
  PASSWORD_HASH_ITERATIONS,
  verifyPassword,
} from "@math-platform/core-auth";
import { changeOwnPassword, getCredentialByUsername } from "@/convex/auth";
import { database, invoke } from "../../../helpers/database";
import { POST } from "@/app/api/auth/change-password/route";
const { guard, read, save } = vi.hoisted(() => ({ guard: vi.fn(), read: vi.fn(), save: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireRequestSessionClaims: guard }));
vi.mock("@/lib/convex/server", () => ({
  internal: { auth: { getCredentialByUsername: "read", changeOwnPassword: "change" } },
  fetchInternalQuery: read,
  fetchInternalMutation: save,
}));
it("changes only the signed-in credential and respects a concurrent reset", async () => {
  const { db, ctx } = database();
  const owner = { username: "learner", role: "student", organizationId: "school" };
  const profileId = await db.insert("profiles", owner);
  const currentPassword = generateRandomPassword();
  const passwordSalt = generatePasswordSalt();
  const passwordHash = await hashPassword(currentPassword, passwordSalt, PASSWORD_HASH_ITERATIONS);
  const id = await db.insert("auth_credentials", {
    ...owner,
    profileId,
    isActive: true,
    passwordHash,
    passwordSalt,
    passwordHashIterations: PASSWORD_HASH_ITERATIONS,
  });
  guard.mockResolvedValue({ ...owner, sub: profileId });
  read.mockImplementation((ref, args) => {
    expect(ref).toBe("read");
    return invoke(getCredentialByUsername, ctx, args);
  });
  save.mockImplementation((ref, args) => {
    expect(ref).toBe("change");
    return invoke(changeOwnPassword, ctx, args);
  });
  const post = (newPassword: string) =>
    POST(
      new Request("https://school.test/api/auth/change-password", {
        method: "POST",
        headers: { origin: "https://school.test", "content-type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword: newPassword }),
      }),
    );
  expect((await post("a".repeat(129))).status).toBe(400);
  const next = generateRandomPassword();
  expect(await (await post(next)).json()).toEqual({ ok: true });
  const row = (await db.get(id))!;
  expect(
    await verifyPassword(next, {
      salt: String(row.passwordSalt),
      passwordHash: String(row.passwordHash),
      iterations: Number(row.passwordHashIterations),
    }),
  ).toBe(true);
  const args = save.mock.calls[0][1];
  await db.patch(id, { passwordHash: "newer" });
  expect(await invoke(changeOwnPassword, ctx, args)).toMatchObject({ ok: false });
  expect(row.passwordHash === "newer").toBe(true);
  await db.patch(id, { passwordHash, passwordSalt, isActive: false });
  expect(await invoke(changeOwnPassword, ctx, args)).toMatchObject({ ok: false });
  await db.patch(id, { isActive: true });
  await db.patch(profileId, { role: "teacher" });
  expect(await invoke(changeOwnPassword, ctx, args)).toMatchObject({ ok: false });
  expect(row.passwordHash === passwordHash).toBe(true);
});
