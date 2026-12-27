import { beforeEach, expect, it, vi } from "vitest";
import { verifyPassword } from "@math-platform/core-auth";
import { POST } from "@/app/api/teacher/classes/route";
const m = vi.hoisted(() => ({ auth: vi.fn(), mutate: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherRequestClaims: m.auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: m.mutate,
  internal: {
    auth: { createClass: "create", createStudentAccount: "account", enrollStudent: "add" },
  },
}));
const post = (body: object, origin = "https://school.test") =>
  POST(
    new Request("https://school.test/api/teacher/classes", {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
const create = { action: "create", name: " A ", courseKey: "im3", academicYear: "2026-2027" };
const account = { action: "account", classId: "one", displayName: "River", username: "river" };
beforeEach(() => {
  vi.resetAllMocks();
  m.auth.mockResolvedValue({ sub: "owner", role: "teacher" });
});
it("uses the authenticated teacher for both class creation and enrollment", async () => {
  m.mutate.mockResolvedValue({ ok: true, classId: "one" });
  expect(await (await post(create)).json()).toEqual({ classId: "one" });
  expect(m.mutate).toHaveBeenCalledWith("create", {
    teacherProfileId: "owner",
    name: "A",
    courseKey: "im3",
    academicYear: "2026-2027",
  });
  expect((await post({ action: "add", classId: "one", username: "river" })).ok).toBe(true);
  expect(m.mutate).toHaveBeenCalledWith("add", {
    teacherProfileId: "owner",
    classId: "one",
    username: "river",
  });
});
it("returns the password only for a successful creation and stores only the existing verifier", async () => {
  m.mutate
    .mockResolvedValueOnce({ ok: true, username: "river", studentId: "s" })
    .mockResolvedValueOnce({ ok: false });
  const response = await post(account);
  expect(response.headers.get("cache-control")).toContain("no-store");
  const result = await response.json();
  expect(Object.keys(result).sort()).toEqual(["password", "username"]);
  const [mutation, args] = m.mutate.mock.calls[0];
  expect(mutation).toBe("account");
  expect(args).toMatchObject({
    teacherProfileId: "owner",
    classId: "one",
    student: { preferredUsername: "river", displayName: "River" },
  });
  expect(JSON.stringify(args).includes(result.password)).toBe(false);
  expect(
    await verifyPassword(result.password, {
      salt: args.student.passwordSalt,
      iterations: args.student.passwordHashIterations,
      passwordHash: args.student.passwordHash,
    }),
  ).toBe(true);
  const failed = await post(account);
  expect(failed.ok).toBe(false);
  expect(await failed.json()).not.toHaveProperty("password");
});
it("denies invalid roles, forged identities, bad input, and cross-site posts before mutation", async () => {
  m.auth.mockResolvedValueOnce(new Response(null, { status: 403 }));
  expect((await post(create)).status).toBe(403);
  expect((await post(create, "https://other.test")).status).toBe(403);
  for (const body of [
    { ...create, teacherProfileId: "other" },
    { ...create, name: " " },
    { ...create, courseKey: "bad" },
    { ...create, academicYear: "2025-2027" },
    { action: "create", name: "A" },
    { ...account, username: "bad name" },
    { ...account, password: "supplied" },
    { action: "add", username: "river" },
  ]) {
    expect((await post(body)).status).toBe(400);
  }
  expect(m.mutate).not.toHaveBeenCalled();
});
it("keeps backend errors private", async () => {
  m.mutate.mockRejectedValue(new Error("internal details"));
  const res = await post(create);
  expect(res.ok).toBe(false);
  expect(await res.text()).not.toContain("internal details");
});
