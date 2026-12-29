import { expect, it, vi } from "vitest";
import { makeRosterMockCtx, type ProfileRow } from "../_helpers/mockRosterCtx";
import * as auth from "@/convex/auth";
import { getTeacherStudentDetail } from "@/convex/teacher";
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
    expect(await roster()).toEqual([
      { ...membership, username: "river", displayName: "River", deactivated: false, status },
    ]);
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
    // The teacher must see a deactivated student to activate the account again.
    if (credential.role === "student")
      expect(await roster()).toMatchObject([{ deactivated: true }]);
    else expect(await roster()).toBeNull();
    expect(await change("withdrawn")).toEqual({ ok: false });
    credential.isActive = true;
  }
  ctx.profiles[1].metadata = { isDeactivated: true };
  expect(await roster()).toMatchObject([{ deactivated: true }]);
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

const secret = (preferredUsername: string) => ({
  displayName: preferredUsername,
  preferredUsername,
  passwordHash: "fixture",
  passwordSalt: "fixture",
  passwordHashIterations: 1,
});

/** Teacher one adds teacher two. Each teacher has one class with one student. */
async function twoTeachers() {
  const { ctx, owner, run } = setup();
  ctx.authCredentials.push({
    _id: "owner-credential" as Id<"auth_credentials">,
    _creationTime: 1,
    profileId: owner._id,
    username: owner.username,
    role: "teacher",
    organizationId: owner.organizationId,
    passwordHash: "fixture",
    passwordSalt: "fixture",
    passwordHashIterations: 1,
    isActive: true,
    createdAt: 1,
    updatedAt: 1,
  });
  expect(await run("createTeacherAccount", { teacher: secret("second") })).toEqual({ ok: true });
  const teachers = [owner._id, ctx.profiles[1]._id];
  const sides: { as: (name: string, args: object) => Promise<any>; scope: any; student: any }[] =
    [];
  for (const [i, teacherProfileId] of teachers.entries()) {
    const as = (name: string, args: object) => run(name, { ...args, teacherProfileId });
    const courseKey = ["im3", "precalc"][i];
    const { classId } = await as("createClass", {
      name: "Period 1",
      courseKey,
      academicYear: "2026-2027",
    });
    const student = await as("createStudentAccount", { classId, student: secret(`student_${i}`) });
    sides.push({ as, scope: { classId, courseKey }, student });
  }
  return { ctx, run, sides, teachers };
}

it("adds a teacher to the same school only for a current teacher and a free username", async () => {
  const { ctx, run, sides } = await twoTeachers();
  expect(ctx.profiles[1]).toMatchObject({
    username: "second",
    role: "teacher",
    organizationId: ctx.profiles[0].organizationId,
  });
  expect(ctx.authCredentials[1]).toMatchObject({ role: "teacher", isActive: true });
  const count = ctx.profiles.length;
  for (const name of ["second", "student_0", "Bad Name", ""])
    expect(await run("createTeacherAccount", { teacher: secret(name) })).toMatchObject({
      ok: false,
    });
  expect(
    await run("createTeacherAccount", {
      teacherProfileId: sides[0].student.studentId,
      teacher: secret("third"),
    }),
  ).toEqual({ ok: false, reason: "forbidden" });
  ctx.authCredentials[0].isActive = false;
  expect(await run("createTeacherAccount", { teacher: secret("third") })).toMatchObject({
    ok: false,
  });
  expect(ctx.profiles).toHaveLength(count);
});

it("keeps the classes, students and reports of two teachers apart in both directions", async () => {
  const { ctx, sides, teachers } = await twoTeachers();
  ctx.patchSpy.mockClear();
  ctx.insertSpy.mockClear();
  for (const [i, me] of sides.entries()) {
    const other = sides[1 - i];
    const { studentId, username } = other.student;
    const enrollmentId = ctx.classEnrollments[1 - i]._id;
    expect(await me.as("getClassRoster", me.scope)).toMatchObject([
      { studentId: me.student.studentId },
    ]);
    expect(await me.as("getClassRoster", other.scope)).toBeNull();
    expect(await me.as("classJoinCode", { ...other.scope, renew: true })).toBeNull();
    const password = { passwordHash: "x", passwordSalt: "x", passwordHashIterations: 1 };
    for (const [name, args] of [
      ["setEnrollmentStatus", { ...other.scope, studentId, enrollmentId, status: "withdrawn" }],
      ["closeClass", { classId: other.scope.classId }],
      ["enrollStudent", { classId: me.scope.classId, username }],
      ["enrollStudent", { classId: other.scope.classId, username: me.student.username }],
      ["createStudentAccount", { classId: other.scope.classId, student: secret("new") }],
      ["bulkCreateStudentAccounts", { ...other.scope, students: [secret("new")] }],
      ["updateStudentAccount", { studentProfileId: studentId, displayName: "Changed" }],
      ["updateStudentAccount", { studentProfileId: studentId, deactivate: true }],
      ["resetStudentPassword", { studentProfileId: studentId, ...password }],
    ] as const)
      expect(await me.as(name, args), name).toMatchObject({ ok: false });
    expect(
      await Reflect.get(getTeacherStudentDetail, "_handler")(ctx, {
        userId: teachers[i],
        studentId,
        courseKey: other.scope.courseKey,
      }),
    ).toEqual({ status: "not_found" });
  }
  expect(ctx.patchSpy).not.toHaveBeenCalled();
  expect(ctx.insertSpy).not.toHaveBeenCalled();
});

it("adds a student of another teacher only with the class code that the student enters", async () => {
  const { ctx, run, sides } = await twoTeachers();
  const [one, two] = sides;
  const { studentId } = one.student;
  const code = await two.as("classJoinCode", { ...two.scope, renew: false });
  expect(code).toMatch(/^[A-Z0-9]{8}$/);
  expect(await two.as("classJoinCode", { ...two.scope, renew: false })).toBe(code);
  const join = (value: string, studentProfileId = studentId) =>
    run("joinClass", { studentProfileId, code: value });
  expect(await join("AAAAAAAA")).toEqual({ ok: false });
  expect(await join(two.scope.classId)).toEqual({ ok: false });
  expect(await join(code, ctx.profiles[0]._id)).toEqual({ ok: false });
  const [school] = ctx.profiles;
  const student = ctx.profiles.find((row) => row._id === studentId)!;
  const credential = ctx.authCredentials.find((row) => row.profileId === studentId)!;
  student.organizationId = credential.organizationId = "elsewhere" as Id<"organizations">;
  expect(await join(code)).toEqual({ ok: false });
  student.organizationId = credential.organizationId = school.organizationId;
  expect(ctx.classEnrollments).toHaveLength(2);

  const joined = { ok: true, className: "Period 1", courseKey: "precalc" };
  expect(await join(` ${code.toLowerCase()} `)).toEqual(joined);
  expect(await join(code)).toEqual(joined);
  expect(ctx.classEnrollments).toHaveLength(3);
  expect(await two.as("getClassRoster", two.scope)).toHaveLength(2);
  expect(await one.as("getClassRoster", one.scope)).toHaveLength(1);
  expect(await two.as("getClassRoster", one.scope)).toBeNull();

  // One teacher must not end the access of the other teacher's student.
  for (const { as } of sides)
    expect(
      await as("updateStudentAccount", { studentProfileId: studentId, deactivate: true }),
    ).toEqual({ ok: false, reason: "shared_student" });
  // A withdrawn student cannot use the code to return.
  ctx.classEnrollments[2].status = "withdrawn";
  expect(await join(code)).toEqual({ ok: false });
  expect(ctx.classEnrollments[2].status).toBe("withdrawn");

  const next = await two.as("classJoinCode", { ...two.scope, renew: true });
  expect(next).not.toBe(code);
  ctx.classEnrollments.pop();
  expect(await join(code)).toEqual({ ok: false });
  await two.as("closeClass", { classId: two.scope.classId });
  expect(await join(next)).toEqual({ ok: false });
});

it("requires a transferred student to use a code renewed after withdrawal", async ({
  onTestFinished,
}) => {
  vi.useFakeTimers({ now: new Date("2026-10-05T12:00:00Z"), toFake: ["Date"] });
  onTestFinished(() => {
    vi.useRealTimers();
  });
  const { ctx, run, sides, teachers } = await twoTeachers();
  const [former, current] = sides;
  const { studentId, username } = former.student;
  const original = { ...ctx.classEnrollments[0] };
  const join = (code: string) => run("joinClass", { studentProfileId: studentId, code });
  const change = (status: string) =>
    former.as("setEnrollmentStatus", {
      ...former.scope,
      studentId,
      enrollmentId: original._id,
      status,
    });
  const oldCode = await former.as("classJoinCode", { ...former.scope, renew: true });
  const otherCode = await current.as("classJoinCode", { ...current.scope, renew: false });
  expect(await join(otherCode)).toMatchObject({ ok: true });
  vi.setSystemTime(Date.now() + 1000);
  expect(await change("withdrawn")).toEqual({ ok: true });
  ctx.patchSpy.mockClear();
  expect(await join(oldCode)).toEqual({ ok: false });
  expect(await change("active")).toEqual({ ok: false });
  expect(await former.as("enrollStudent", { classId: former.scope.classId, username })).toEqual({
    ok: false,
  });
  for (const { scope } of sides) {
    expect(
      await Reflect.get(getTeacherStudentDetail, "_handler")(ctx, {
        userId: teachers[0],
        studentId,
        ...scope,
      }),
    ).toEqual({ status: "not_found" });
  }
  expect(
    await former.as("resetStudentPassword", {
      studentProfileId: studentId,
      passwordHash: "next",
      passwordSalt: "fixture",
      passwordHashIterations: 1,
    }),
  ).toMatchObject({ ok: false });
  expect(ctx.patchSpy).not.toHaveBeenCalled();

  vi.setSystemTime(Date.now() + 1000);
  const renewed = await former.as("classJoinCode", { ...former.scope, renew: true });
  expect(renewed).not.toBe(oldCode);
  expect(await join(oldCode)).toEqual({ ok: false });
  expect(await change("active")).toEqual({ ok: false });
  expect(ctx.classEnrollments[0].status).toBe("withdrawn");
  ctx.classEnrollments.push({
    ...ctx.classEnrollments[0],
    _id: "duplicate" as Id<"class_enrollments">,
  });
  expect(await join(renewed)).toEqual({ ok: false });
  ctx.classEnrollments.pop();
  expect(await join(renewed)).toMatchObject({ ok: true, courseKey: former.scope.courseKey });
  expect(ctx.classEnrollments).toHaveLength(3);
  expect(ctx.classEnrollments[0]).toMatchObject({ ...original, updatedAt: expect.any(Number) });
  expect(ctx.classEnrollments[2]).toMatchObject({
    classId: current.scope.classId,
    studentId,
    status: "active",
  });
});

it("renames, deactivates and activates a student and keeps the enrollment", async () => {
  const { ctx, sides } = await twoTeachers();
  const [{ as, scope, student }] = sides;
  const update = (args: object) =>
    as("updateStudentAccount", { studentProfileId: student.studentId, ...args });
  const enrollment = { ...ctx.classEnrollments[0] };
  const credential = ctx.authCredentials.find((row) => row.profileId === student.studentId)!;
  expect(await update({ displayName: "Correct Name" })).toMatchObject({ ok: true });
  expect(await update({ deactivate: true })).toMatchObject({ ok: true });
  expect(credential.isActive).toBe(false);
  expect(await as("getClassRoster", scope)).toMatchObject([
    { displayName: "Correct Name", deactivated: true, status: "active" },
  ]);
  expect(await update({ deactivate: false })).toMatchObject({ ok: true });
  expect(credential.isActive).toBe(true);
  expect(ctx.classEnrollments[0]).toEqual(enrollment);
});

it("closes a class, keeps read access and lets the teacher add its students next year", async () => {
  const { ctx, sides } = await twoTeachers();
  const [{ as, scope, student }] = sides;
  expect(await as("closeClass", { classId: scope.classId })).toEqual({ ok: true });
  expect(await as("closeClass", { classId: scope.classId })).toEqual({ ok: false });
  expect(ctx.classes[0].archived).toBe(true);
  expect(ctx.classEnrollments.map((row) => row.status)).toEqual(["completed", "active"]);
  expect(await as("listCourseAccess", { profileId: student.studentId })).toEqual([
    { courseKey: "im3", status: "completed" },
  ]);
  const next = await as("createClass", {
    name: "Period 1",
    courseKey: "im3",
    academicYear: "2027-2028",
  });
  expect(next).toMatchObject({ ok: true });
  const { username } = student;
  expect(await as("enrollStudent", { classId: next.classId, username })).toEqual({ ok: true });
});

it("lets the last teacher enroll a deactivated student next year without enabling sign-in", async () => {
  const { ctx, run, sides } = await twoTeachers();
  const [{ as, scope, student }, other] = sides;
  const { studentId, username } = student;
  const signIn = () => run("getCredentialByUsername", { username });
  expect(
    await as("updateStudentAccount", { studentProfileId: studentId, deactivate: true }),
  ).toMatchObject({ ok: true });
  expect(await as("closeClass", { classId: scope.classId })).toEqual({ ok: true });
  const completed = { ...ctx.classEnrollments[0] };
  expect(completed.status).toBe("completed");
  expect(await signIn()).toBeNull();
  expect(await other.as("enrollStudent", { classId: other.scope.classId, username })).toEqual({
    ok: false,
  });

  const courseKey = "precalc";
  const { classId } = await as("createClass", {
    name: "Period 1",
    courseKey,
    academicYear: "2027-2028",
  });
  const add = () => as("enrollStudent", { classId, username });
  const credential = ctx.authCredentials.find((row) => row.profileId === studentId)!;
  credential.username = "mismatch";
  expect(await add()).toEqual({ ok: false });
  credential.username = username;
  ctx.patchSpy.mockClear();
  expect(await add()).toEqual({ ok: true });
  expect(ctx.patchSpy).not.toHaveBeenCalled();
  expect(await signIn()).toBeNull();
  const roster = () => as("getClassRoster", { classId, courseKey });
  const rows = await roster();
  expect(rows).toMatchObject([{ studentId, username, status: "active", deactivated: true }]);
  expect(
    await as("updateStudentAccount", { studentProfileId: rows[0].studentId, deactivate: false }),
  ).toMatchObject({ ok: true });
  expect(await signIn()).toMatchObject({ profileId: studentId, isActive: true });
  expect(await roster()).toMatchObject([{ studentId, deactivated: false }]);
  expect(ctx.classEnrollments[0]).toEqual(completed);
  expect(ctx.classEnrollments).toHaveLength(3);
});

it("requires the class code when a former student is now in another teacher's class", async () => {
  const { run, sides } = await twoTeachers();
  const [one, two] = sides;
  const { studentId, username } = one.student;
  await one.as("closeClass", { classId: one.scope.classId });
  const code = await two.as("classJoinCode", { ...two.scope, renew: false });
  expect(await run("joinClass", { studentProfileId: studentId, code })).toMatchObject({ ok: true });
  const { classId } = await one.as("createClass", {
    name: "Period 2",
    courseKey: "precalc",
    academicYear: "2027-2028",
  });
  expect(await one.as("enrollStudent", { classId, username })).toEqual({ ok: false });
  const own = await one.as("classJoinCode", { classId, courseKey: "precalc", renew: false });
  expect(await run("joinClass", { studentProfileId: studentId, code: own })).toMatchObject({
    ok: true,
  });
});

it("ends earlier sessions and a sign-in lock when the teacher resets a password", async () => {
  const { ctx, run, sides } = await twoTeachers();
  const [{ as, student }] = sides;
  const { username } = student;
  const credential = () => run("getCredentialByUsername", { username });
  expect(await credential()).not.toHaveProperty("sessionsValidFrom");
  const query = ctx.db.query.getMockImplementation() as (table: string) => unknown;
  ctx.db.query.mockImplementation((table: string) =>
    table === "login_attempts"
      ? {
          withIndex: (_: string, select: (q: object) => unknown) => {
            let key: unknown;
            select({ eq: (_field: string, value: unknown) => (key = value) });
            return { unique: async () => (key === username ? { _id: "lock" } : null) };
          },
        }
      : query(table),
  );
  const before = Date.now();
  expect(
    await as("resetStudentPassword", {
      studentProfileId: student.studentId,
      passwordHash: "next",
      passwordSalt: "next",
      passwordHashIterations: 1,
    }),
  ).toMatchObject({ ok: true });
  expect(ctx.db.delete).toHaveBeenCalledExactlyOnceWith("lock");
  expect((await credential()).sessionsValidFrom).toBeGreaterThanOrEqual(before);
});
