import { matchesVerifiedCredential } from "../password-policy";
import { it, expect, vi } from "vitest";
import {
  changePasswordResponse,
  generatePasswordSalt,
  generateRandomPassword,
  hashPassword,
  verifyPassword,
  PASSWORD_HASH_ITERATIONS,
} from "../index";

const origin = "https://school.test";
const claims = {
  sub: "student",
  username: "learner",
  role: "student" as const,
  organizationId: "school",
  iat: 1,
  exp: 2,
};
const currentPassword = generateRandomPassword();
const newPassword = generateRandomPassword();
const body = { currentPassword, newPassword, confirmPassword: newPassword };
const request = (data: unknown = body, from = origin, type = "application/json") =>
  new Request(origin + "/api/auth/change-password", {
    method: "POST",
    headers: { origin: from, "content-type": type },
    body: JSON.stringify(data),
  });
const passwordSalt = generatePasswordSalt();
const credential = {
  profileId: claims.sub,
  id: "credential",
  username: claims.username,
  role: claims.role,
  organizationId: claims.organizationId,
  passwordSalt,
  passwordHash: await hashPassword(currentPassword, passwordSalt, PASSWORD_HASH_ITERATIONS),
  passwordHashIterations: PASSWORD_HASH_ITERATIONS,
};
const session = async () => claims;
const load = async () => credential;
it("verifies the current password and sends only verified fields to the write", async () => {
  const save = vi.fn().mockResolvedValue({ ok: true });
  const res = await changePasswordResponse(request(), session, load, save);
  expect(res.status).toBe(200);
  expect(res.headers.get("cache-control")).toContain("no-store");
  expect(await res.json()).toEqual({ ok: true });
  expect(save).toHaveBeenCalledTimes(1);
  const [verified, fields] = save.mock.calls[0];
  expect(verified).toEqual(credential);
  expect(Object.keys(fields).sort()).toEqual([
    "passwordHash",
    "passwordHashIterations",
    "passwordSalt",
  ]);
  expect(fields.passwordSalt === credential.passwordSalt).toBe(false);
  expect(
    await verifyPassword(newPassword, {
      passwordHash: fields.passwordHash,
      salt: fields.passwordSalt,
      iterations: fields.passwordHashIterations,
    }),
  ).toBe(true);
});
it("rejects invalid, cross-site and mismatched requests before reading a credential", async () => {
  const read = vi.fn(),
    save = vi.fn();
  for (const req of [
    request({}, "https://elsewhere.test"),
    request({}, ""),
    request(body, origin, "text/plain"),
    request(null),
    request({ ...body, profileId: "other" }),
    request({ ...body, currentPassword: "" }),
    request({ ...body, confirmPassword: undefined }),
    request({ ...body, confirmPassword: "mismatch" }),
    request({ ...body, newPassword: "abc", confirmPassword: "abc" }),
    new Request(origin + "/api/auth/change-password", {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: "{",
    }),
  ]) {
    const res = await changePasswordResponse(req, session, read, save);
    expect([400, 403]).toContain(res.status);
    expect(res.headers.get("cache-control")).toContain("no-store");
  }
  expect(read).not.toHaveBeenCalled();
  expect(save).not.toHaveBeenCalled();
});
it("uses the signed role for the staff password policy", async () => {
  const read = vi.fn();
  const response = await changePasswordResponse(
    request({ ...body, newPassword: "lettersOnly", confirmPassword: "lettersOnly" }),
    async () => ({ ...claims, role: "teacher" }),
    read,
    vi.fn(),
  );
  expect(response.status).toBe(400);
  expect((await response.json()).error).toMatch(/number/);
  expect(read).not.toHaveBeenCalled();
});
it("never writes for a missing, inactive or mismatched credential or an incorrect password", async () => {
  const save = vi.fn();
  for (const mismatch of [
    { id: "" },
    { profileId: "elsewhere" },
    { organizationId: "other" },
    { username: "other" },
    { role: "admin" as const },
    { isActive: false },
  ]) {
    const res = await changePasswordResponse(
      request(),
      session,
      async () => ({ ...credential, ...mismatch }),
      save,
    );
    expect(res.status).toBe(403);
  }
  expect((await changePasswordResponse(request(), session, async () => null, save)).status).toBe(
    403,
  );
  const res = await changePasswordResponse(
    request({ ...body, currentPassword: newPassword }),
    session,
    load,
    save,
  );
  expect(res.status).toBe(403);
  expect((await res.json()).error).toMatch(/Current password is incorrect/);
  expect(save).not.toHaveBeenCalled();
});
it("requires explicit confirmation and never logs credential material", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const unavailable = async () => {
    throw new Error(currentPassword);
  };
  try {
    for (const save of [
      unavailable,
      async () => null,
      async () => undefined,
      async () => ({}),
      async () => ({ ok: "true" }),
    ]) {
      const response = await changePasswordResponse(request(), session, load, save);
      expect(response.status).toBeGreaterThanOrEqual(500);
      expect(await response.json()).toEqual({ error: expect.any(String) });
    }
    expect(
      (await changePasswordResponse(request(), session, load, async () => ({ ok: false }))).status,
    ).toBe(409);
    expect(
      (await changePasswordResponse(request(), unavailable, load, vi.fn())).status,
    ).toBeGreaterThanOrEqual(500);
    expect(
      (await changePasswordResponse(request(), session, unavailable, vi.fn())).status,
    ).toBeGreaterThanOrEqual(500);
    expect(log).not.toHaveBeenCalled();
  } finally {
    log.mockRestore();
  }
});

it("requires the same owner, credential, account status and password fields at write time", () => {
  const profile = { ...claims, _id: claims.sub };
  const row = { ...credential, _id: credential.id, isActive: true };
  expect(matchesVerifiedCredential(profile, row, credential)).toBe(true);
  for (const change of [
    { username: "another" },
    { organizationId: "another" },
    { role: "admin" as const },
    { _id: "different" },
  ]) {
    expect(matchesVerifiedCredential({ ...profile, ...change }, row, credential)).toBe(false);
    expect(matchesVerifiedCredential(profile, { ...row, ...change }, credential)).toBe(false);
  }
  for (const change of [
    { isActive: false },
    { profileId: "different" },
    { passwordHash: "newer" },
    { passwordSalt: "newer" },
    { passwordHashIterations: 1 },
  ]) {
    expect(matchesVerifiedCredential(profile, { ...row, ...change }, credential)).toBe(false);
  }
});

it("does not read credentials if authentication fails or the new password exceeds the login limit", async () => {
  const read = vi.fn();
  for (const status of [401, 503]) {
    const result = await changePasswordResponse(
      request(),
      async () => new Response(null, { status }),
      read,
      vi.fn(),
    );
    expect(result.status).toBe(status);
  }
  expect(
    (await changePasswordResponse(request(), session, read, vi.fn(), newPassword.length - 1))
      .status,
  ).toBe(400);
  expect(read).not.toHaveBeenCalled();
});
