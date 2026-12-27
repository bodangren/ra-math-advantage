import { expect, it } from "vitest";
import { makeRosterMockCtx, type ProfileRow } from "../_helpers/mockRosterCtx";
import * as auth from "@/convex/auth";
import type { Id } from "@/convex/_generated/dataModel";

function setup() {
  const owner: ProfileRow = {
    _id: "teacher" as Id<"profiles">,
    username: "teacher",
    role: "teacher",
    organizationId: "school" as Id<"organizations">,
    _creationTime: 1,
    createdAt: 1,
    updatedAt: 1,
  };
  const ctx = makeRosterMockCtx({
    profiles: [owner],
    courses: [
      { courseKey: "im3", isActive: true },
      { courseKey: "precalc", isActive: true },
      { courseKey: "im2", isActive: false },
    ],
  });
  const run = (name: string, args: object) =>
    Reflect.get(Reflect.get(auth, name), "_handler")(ctx, { teacherProfileId: owner._id, ...args });
  const create = (name = "Period 2", courseKey = "im3", academicYear = "2026-2027") =>
    run("createClass", { name, courseKey, academicYear });
  const account = (classId: string, preferredUsername = "river") =>
    run("createStudentAccount", {
      classId,
      student: {
        displayName: "River",
        preferredUsername,
        passwordHash: "fixture",
        passwordSalt: "fixture",
        passwordHashIterations: 1,
      },
    });
  const add = (classId: string) => run("enrollStudent", { classId, username: "river" });
  return { ctx, owner, create, account, add, run };
}

it("rejects invalid, missing and inactive courses and nonconsecutive years before writing", async () => {
  const { create, ctx, run, owner } = setup();
  expect(await run("listActiveCourses", {})).toEqual(["im3", "precalc"]);
  for (const key of ["xyz", "im1", "im2"]) await expect(create("Period 1", key)).rejects.toThrow();
  await expect(create("Period 1", "im3", "2026-2028")).rejects.toThrow();
  expect(ctx.insertSpy).not.toHaveBeenCalled();
  await create("Period 1", "precalc", "2027-2028");
  expect(ctx.classes).toMatchObject([{ courseKey: "precalc", academicYear: "2027-2028" }]);
  owner.role = "student";
  expect(await run("listActiveCourses", {})).toEqual([]);
});

it("creates a named class for the teacher and avoids duplicate classes", async () => {
  const { create, ctx, owner } = setup();
  expect(await create("   ")).toMatchObject({ ok: false });
  const first = await create("  Period 2 ");
  expect(first).toMatchObject({ ok: true, classId: ctx.classes[0]._id });
  expect(ctx.classes[0]).toMatchObject({ teacherId: owner._id, name: "Period 2", archived: false });
  expect(await create()).toMatchObject({ ok: false });
  expect(ctx.classes).toHaveLength(1);
  owner.role = "student";
  expect(await create("Other")).toMatchObject({ ok: false });
});

it("creates and enrolls once, then adds an existing student to another owned class", async () => {
  const { ctx, create, account, add } = setup();
  const { classId } = await create();
  const first = await account(classId);
  expect(first).toMatchObject({ ok: true, username: "river" });
  expect(ctx.classEnrollments).toMatchObject([
    { studentId: first.studentId, classId, status: "active" },
  ]);
  expect(await account(classId)).toMatchObject({ ok: false });
  expect(ctx.authCredentials).toHaveLength(1);
  expect(await add(classId)).toMatchObject({ ok: false });
  const next = await create("Period 4");
  expect(await add(next.classId)).toMatchObject({ ok: true });
  expect(ctx.classEnrollments).toHaveLength(2);
  expect(ctx.authCredentials).toHaveLength(1);
});

it("never creates an account for an unavailable class", async () => {
  const { ctx, create, account } = setup();
  expect(await account("missing")).toMatchObject({ ok: false });
  const { classId } = await create();
  ctx.classes[0].archived = true;
  expect(await account(classId)).toMatchObject({ ok: false });
  ctx.classes[0].archived = false;
  ctx.classes[0].teacherId = "other" as Id<"profiles">;
  expect(await account(classId)).toMatchObject({ ok: false });
  expect(ctx.profiles).toHaveLength(1);
  expect(ctx.authCredentials).toHaveLength(0);
  expect(ctx.classEnrollments).toHaveLength(0);
});

it("rejects inactive accounts, foreign students and other teachers' classes", async () => {
  const { ctx, owner, create, account, add } = setup();
  const first = await create();
  await account(first.classId);
  const { classId } = await create("Period 4");
  ctx.authCredentials[0].isActive = false;
  expect(await add(classId)).toMatchObject({ ok: false });
  ctx.authCredentials[0].isActive = true;
  ctx.profiles[1].organizationId = "elsewhere" as Id<"organizations">;
  expect(await add(classId)).toMatchObject({ ok: false });
  ctx.profiles[1].organizationId = owner.organizationId;
  ctx.classes[1].teacherId = "other" as Id<"profiles">;
  expect(await add(classId)).toMatchObject({ ok: false });
  ctx.classes[1].teacherId = owner._id;
  ctx.profiles[1].metadata = { createdBy: "other" };
  ctx.classes[0].teacherId = "other" as Id<"profiles">;
  expect(await add(classId)).toMatchObject({ ok: false });
  expect(ctx.classEnrollments).toHaveLength(1);
});

it("limits resets to the assigned teacher and matching active account", async () => {
  const { ctx, create, account, owner } = setup();
  const { classId } = await create();
  const { studentId } = await account(classId);
  ctx.authCredentials.push({
    ...ctx.authCredentials[0],
    _id: "staff" as Id<"auth_credentials">,
    profileId: owner._id,
    username: owner.username,
    role: "teacher",
  });
  const reset = () =>
    Reflect.get(auth.resetStudentPassword, "_handler")(ctx, {
      teacherProfileId: owner._id,
      studentProfileId: studentId,
      passwordHash: "next-verifier",
      passwordSalt: "fixture",
      passwordHashIterations: 1,
    });
  ctx.classEnrollments[0].status = "withdrawn";
  expect(await reset()).toMatchObject({ ok: false });
  ctx.classEnrollments[0].status = "active";
  ctx.classes[0].archived = true;
  expect(await reset()).toMatchObject({ ok: false });
  ctx.classes[0].archived = false;
  ctx.classes[0].teacherId = "other" as Id<"profiles">;
  expect(await reset()).toMatchObject({ ok: false });
  ctx.classes[0].teacherId = owner._id;
  for (const credential of ctx.authCredentials) {
    credential.isActive = false;
    expect(await reset()).toMatchObject({ ok: false });
    credential.isActive = true;
  }
  expect(ctx.patchSpy).not.toHaveBeenCalled();
  expect(await reset()).toMatchObject({ ok: true, studentId });
  expect(ctx.authCredentials[0].passwordHash).toBe("next-verifier");
  ctx.authCredentials.shift();
  expect(await reset()).toMatchObject({ ok: false });
  expect(ctx.authCredentials).toHaveLength(1);
});

it("can add a class after more than 100 archived classes", async () => {
  const { ctx, create } = setup();
  await create();
  const old = { ...ctx.classes[0], archived: true };
  ctx.classes.push(...Array.from({ length: 101 }, () => ({ ...old })));
  expect(await create("New term")).toMatchObject({ ok: true });
});

async function enrollmentFixture() {
  const { ctx, owner, run, create, account } = setup();
  const { classId } = await create("Period 1", "precalc");
  const { studentId } = await account(classId);
  ctx.authCredentials.push({
    ...ctx.authCredentials[0],
    _id: "staff" as Id<"auth_credentials">,
    profileId: owner._id,
    username: owner.username,
    role: "teacher",
  });
  const scope = { classId, courseKey: "precalc" };
  const membership = { studentId, enrollmentId: ctx.classEnrollments[0]._id };
  const roster = (other: object = {}) => run("getClassRoster", { ...scope, ...other });
  const change = (status: string, other: object = {}) =>
    run("setEnrollmentStatus", { ...scope, ...membership, status, ...other });
  return { ctx, owner, membership, roster, change, create, account };
}

it("withdraws and restores the same AP enrollment without changing another class or account", async () => {
  const { ctx, membership, roster, change, create } = await enrollmentFixture();
  const original = { ...ctx.classEnrollments[0] };
  const other = await create("Period 2", "im3");
  const another = { ...original, classId: other.classId, _id: "other" as Id<"class_enrollments"> };
  ctx.classEnrollments.push({ ...another });
  const accounts = structuredClone(ctx.authCredentials);
  for (const status of ["withdrawn", "active"]) {
    expect(await change(status)).toEqual({ ok: true });
    expect(await roster()).toEqual([{ ...membership, username: "river", status }]);
    expect(ctx.classEnrollments[0]).toEqual({ ...original, updatedAt: expect.any(Number), status });
    expect(ctx.classEnrollments[1]).toEqual(another);
    expect(ctx.authCredentials).toEqual(accounts);
  }
  expect(ctx.patchSpy).toHaveBeenCalledTimes(2);
  expect(ctx.classEnrollments).toHaveLength(2);
});

it("rejects mismatched identities, duplicates, completed enrollments and stale changes", async () => {
  const { ctx, membership, roster, change, create, account } = await enrollmentFixture();
  const other = await create("Period 2", "precalc");
  const second = await account(other.classId, "brook");
  for (const args of [
    { classId: other.classId },
    { courseKey: "im3" },
    { studentId: second.studentId },
    { enrollmentId: ctx.classEnrollments[1]._id },
  ])
    expect(await change("withdrawn", args)).toEqual({ ok: false });
  expect(await change("active")).toEqual({ ok: false });
  ctx.classEnrollments.push({
    ...ctx.classEnrollments[0],
    _id: "duplicate" as Id<"class_enrollments">,
  });
  expect(await change("withdrawn")).toEqual({ ok: false });
  ctx.classEnrollments.pop();
  ctx.classEnrollments[0].status = "completed";
  expect(await roster()).toEqual([]);
  for (const status of ["active", "withdrawn"])
    expect(await change(status, membership)).toEqual({ ok: false });
  expect(ctx.patchSpy).not.toHaveBeenCalled();
});

it("requires a current teacher, owned open class, active course and same-school active student", async () => {
  const { ctx, owner, roster, change } = await enrollmentFixture();
  expect(await roster({ courseKey: "im3" })).toBeNull();
  for (const credential of ctx.authCredentials) {
    credential.isActive = false;
    expect(await roster()).toEqual(credential.role === "student" ? [] : null);
    expect(await change("withdrawn")).toEqual({ ok: false });
    credential.isActive = true;
  }
  ctx.profiles[1].metadata = { isDeactivated: true };
  expect(await roster()).toEqual([]);
  expect(await change("withdrawn")).toEqual({ ok: false });
  ctx.profiles[1].metadata = {};
  ctx.profiles[1].organizationId = "elsewhere" as Id<"organizations">;
  ctx.authCredentials[0].organizationId = ctx.profiles[1].organizationId;
  expect(await roster()).toEqual([]);
  expect(await change("withdrawn")).toEqual({ ok: false });
  ctx.profiles[1].organizationId = owner.organizationId;
  ctx.authCredentials[0].organizationId = owner.organizationId;
  ctx.classes[0].teacherId = "other" as Id<"profiles">;
  expect(await roster()).toBeNull();
  expect(await change("withdrawn")).toEqual({ ok: false });
  ctx.classes[0].teacherId = owner._id;
  ctx.classes[0].archived = true;
  expect(await roster()).toBeNull();
  expect(await change("withdrawn")).toEqual({ ok: false });
  ctx.classes[0].archived = false;
  ctx.classes[0].courseKey = "im2";
  expect(await roster({ courseKey: "im2" })).toBeNull();
  expect(await change("withdrawn", { courseKey: "im2" })).toEqual({ ok: false });
  expect(ctx.patchSpy).not.toHaveBeenCalled();
});
