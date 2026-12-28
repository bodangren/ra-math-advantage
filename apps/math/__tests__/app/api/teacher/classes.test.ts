import { beforeEach, expect, it, vi } from "vitest";
import { PASSWORD_HASH_ITERATIONS } from "@math-platform/core-auth/constants";
import { hashPassword, verifyPassword } from "@math-platform/core-auth/session";
import { POST } from "@/app/api/teacher/classes/route";
const m = vi.hoisted(() => ({
  auth: vi.fn(),
  mutate: vi.fn(),
  query: vi.fn(),
  hashPasswords: vi.fn(),
}));
vi.mock("@/lib/auth/passwords", () => ({ hashPasswords: m.hashPasswords }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherRequestClaims: m.auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: m.mutate,
  fetchInternalQuery: m.query,
  internal: {
    auth: {
      createClass: "create",
      createTeacherAccount: "teacher",
      classJoinCode: "code",
      closeClass: "close",
      updateStudentAccount: "update",
      createStudentAccount: "account",
      enrollStudent: "add",
      getClassRoster: "roster",
      setEnrollmentStatus: "status",
    },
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
  m.hashPasswords.mockImplementation((inputs: { password: string; salt: string }[]) =>
    Promise.all(
      inputs.map(({ password, salt }) => hashPassword(password, salt, PASSWORD_HASH_ITERATIONS)),
    ),
  );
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
  expect(m.hashPasswords.mock.calls.length).toBe(1);
  const [batch] = m.hashPasswords.mock.calls[0];
  expect(batch.length).toBe(1);
  expect(batch[0].password === result.password && batch[0].salt === args.student.passwordSalt).toBe(
    true,
  );
  expect(args.student.passwordHashIterations).toBe(PASSWORD_HASH_ITERATIONS);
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
it("does not create a student if the password service fails", async () => {
  m.hashPasswords.mockRejectedValueOnce(new Error("internal details"));
  const result = await post(account);
  expect(result.status).toBe(503);
  expect(await result.text()).not.toMatch(/internal details|password/i);
  expect(m.mutate.mock.calls.length).toBe(0);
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
    { action: "teacher", username: "bad name", displayName: "A" },
    { action: "teacher", username: "ann", displayName: "A", role: "admin" },
    { action: "update", studentId: "s", teacherProfileId: "other" },
    { ...account, password: "supplied" },
    { action: "add", username: "river" },
  ]) {
    expect((await post(body)).status).toBe(400);
  }
  expect(m.mutate).not.toHaveBeenCalled();
  expect(m.hashPasswords.mock.calls.length).toBe(0);
});
it("keeps backend errors private", async () => {
  m.mutate.mockRejectedValue(new Error("internal details"));
  const res = await post(create);
  expect(res.ok).toBe(false);
  expect(await res.text()).not.toContain("internal details");
});

it("binds roster reads and status changes to the signed-in teacher and exact enrollment", async () => {
  const scope = { classId: "one", courseKey: "precalc" };
  const ids = { studentId: "student", enrollmentId: "membership" };
  const students = [{ ...ids, username: "river", status: "active" }];
  m.query.mockResolvedValueOnce(students).mockResolvedValue(null);
  const response = await post({ action: "roster", ...scope });
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(await response.json()).toEqual({ students });
  expect(m.query).toHaveBeenCalledWith("roster", { teacherProfileId: "owner", ...scope });
  expect((await post({ action: "roster", ...scope })).status).toBe(403);
  const data = { action: "enrollment", ...scope, ...ids, status: "withdrawn" };
  for (const bad of [
    { ...data, teacherProfileId: "other" },
    { ...data, status: "completed" },
    { ...data, studentId: "" },
    { ...data, enrollmentId: "" },
    { ...data, courseKey: "other" },
  ])
    expect((await post(bad)).status).toBe(400);
  expect(m.mutate).not.toHaveBeenCalled();
  m.mutate.mockResolvedValueOnce({ ok: true }).mockResolvedValue({ ok: false });
  expect(await (await post(data)).json()).toEqual({ ok: true });
  expect(m.mutate).toHaveBeenCalledWith("status", {
    teacherProfileId: "owner",
    ...scope,
    ...ids,
    status: "withdrawn",
  });
  expect((await post({ ...data, status: "active" })).status).toBe(409);
});

it("binds account changes, join codes and closing to the signed-in teacher", async () => {
  const teacherProfileId = "owner";
  const scope = { classId: "one", courseKey: "im3" };
  m.mutate.mockResolvedValueOnce("ABCD3479").mockResolvedValue({ ok: true });
  const response = await post({ action: "code", ...scope, renew: false });
  expect(await response.json()).toEqual({ code: "ABCD3479" });
  expect((await post({ action: "close", classId: "one" })).ok).toBe(true);
  expect((await post({ action: "update", studentId: "s", displayName: " B " })).ok).toBe(true);
  expect((await post({ action: "update", studentId: "s", deactivate: true })).ok).toBe(true);
  expect(m.mutate.mock.calls).toEqual([
    ["code", { teacherProfileId, ...scope, renew: false }],
    ["close", { teacherProfileId, classId: "one" }],
    ["update", { teacherProfileId, studentProfileId: "s", displayName: "B" }],
    ["update", { teacherProfileId, studentProfileId: "s", deactivate: true }],
  ]);
  m.mutate.mockResolvedValueOnce({ ok: false, reason: "shared_student" }).mockResolvedValue(null);
  const shared = await post({ action: "update", studentId: "s", deactivate: true });
  expect(shared.status).toBe(409);
  expect((await shared.json()).error).toMatch(/another teacher/);
  expect((await post({ action: "code", ...scope, renew: true })).status).toBe(403);
});

it("creates a teacher account and returns its password once", async () => {
  m.mutate
    .mockResolvedValueOnce({ ok: true })
    .mockResolvedValueOnce({ ok: false, reason: "username_unavailable" });
  const body = { action: "teacher", username: "ann_lee", displayName: "Ann Lee" };
  const response = await post(body);
  expect(response.headers.get("cache-control")).toContain("no-store");
  const { username, password } = await response.json();
  expect(username).toBe("ann_lee");
  const [name, args] = m.mutate.mock.calls[0];
  expect(name).toBe("teacher");
  expect(args).toMatchObject({
    teacherProfileId: "owner",
    teacher: { preferredUsername: "ann_lee", displayName: "Ann Lee" },
  });
  expect(JSON.stringify(args).includes(password)).toBe(false);
  const failed = await post(body);
  expect(failed.status).toBe(409);
  expect(await failed.json()).not.toHaveProperty("password");
});
