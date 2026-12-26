// @vitest-environment node
import { expect, it } from "vitest";
import { database, invoke } from "../helpers/database";
import {
  createClass,
  joinClass,
  assignLesson,
  getAssignments,
  getTeacherDashboardData,
} from "@/convex/teacher";
import items from "@/curriculum/lesson-practice.json";

const joinCode = "lesson-class-7a";
const slug = "module-1-lesson-1";
async function setup() {
  const t = database();
  const { db, ctx } = t;
  async function account(username: string, role: string, organizationId = "school") {
    const profile = { username, role, organizationId };
    const id = await db.insert("profiles", profile);
    await db.insert("auth_credentials", { ...profile, profileId: id, isActive: true });
    return id;
  }
  const teacherId = await account("Teacher", "teacher");
  const studentId = await account("Student", "student");
  const owner = await account("Other", "teacher");
  const outsider = await account("Elsewhere", "student", "other school");
  const create = (overrides = {}) =>
    invoke<unknown, string>(createClass, ctx, {
      teacherId,
      name: "   Period 3   ",
      joinCode,
      ...overrides,
    });
  const classId = await create();
  const join = (overrides = {}) =>
    invoke(joinClass, ctx, { studentId, classCode: joinCode, ...overrides });
  const assign = (overrides = {}) =>
    invoke<unknown, string>(assignLesson, ctx, { teacherId, classId, slug, ...overrides });
  const teacher = (overrides = {}) =>
    invoke<
      unknown,
      {
        selected: null | {
          students: { id: string; username: string; name: string }[];
          available: unknown[];
          assignments: unknown[];
        };
      }
    >(getTeacherDashboardData, ctx, { teacherId, classId, ...overrides });
  const student = (overrides = {}) =>
    invoke<unknown, { name: string; assignments: unknown[] }[]>(getAssignments, ctx, {
      studentId,
      asOf: Date.now(),
      ...overrides,
    });
  const publish = async (key: keyof typeof items) => {
    const lessonId = await db.insert("lessons", { slug: key });
    return db.insert("lesson_versions", {
      version: 1,
      status: "published",
      lessonId,
      title: items[key].title,
    });
  };
  return {
    ...t,
    teacherId,
    studentId,
    owner,
    outsider,
    classId,
    create,
    join,
    assign,
    teacher,
    student,
    publish,
  };
}

it("offers all 93 published first editions and preserves the assignment on a second request", async () => {
  const t = await setup();
  for (const key of Object.keys(items) as (keyof typeof items)[]) await t.publish(key);
  expect(await t.student()).toEqual([]);
  expect(await t.join({ classCode: "  " + joinCode + " " })).toBe(t.classId);
  expect(await t.join()).toBe(t.classId);
  expect(t.tables.class_enrollments).toHaveLength(1);
  const first = await t.teacher();
  expect(first.selected?.available).toHaveLength(93);
  expect(first.selected?.students).toEqual([
    { id: t.studentId, username: "Student", name: "Student" },
  ]);
  const id = await t.assign();
  expect(await t.assign()).toBe(id);
  for (const key of Object.keys(items)) await t.assign({ slug: key });
  expect(t.tables.class_lessons).toHaveLength(93);
  const cls = (await t.teacher()).selected!;
  expect(cls.available).toEqual([]);
  expect(cls.assignments).toHaveLength(93);
  expect(cls.assignments[0]).toEqual({ id, slug, title: items[slug].title });
  const classes = await t.student();
  expect(classes).toEqual([
    {
      id: t.classId,
      name: "Period 3",
      assignments: cls.assignments.map((row) => ({
        ...(row as object),
        checkpoint: "not_started",
      })),
    },
  ]);
  expect(JSON.stringify(classes)).not.toContain(joinCode);
  expect(JSON.stringify(classes)).not.toContain(items[slug].checkpoint.explanation);
  expect(t.tables.activity_submissions).toBeUndefined();
});
it("requires the class owner and a current same-school student", async () => {
  const t = await setup();
  await t.publish(slug);
  for (const args of [
    { name: "  " },
    { name: "a".repeat(101) },
    { joinCode: "x" },
    { joinCode },
    { teacherId: t.studentId, joinCode: "another-class" },
  ])
    await expect(t.create(args)).rejects.toThrow();
  await expect(t.join({ studentId: t.teacherId })).rejects.toThrow();
  for (const args of [{ studentId: t.outsider }, { classCode: "missing-code" }, { classCode: "" }])
    expect(await t.join(args)).toEqual({ error: "invalid_class" });
  expect(t.tables.class_enrollments).toBeUndefined();
  await expect(t.assign({ teacherId: t.owner })).rejects.toThrow();
  expect((await t.teacher({ teacherId: t.owner })).selected).toBeNull();
  expect((await t.teacher({ classId: "other" })).selected).toBeNull();
  await expect(t.teacher({ teacherId: t.studentId })).rejects.toThrow();
  await expect(t.student({ studentId: t.teacherId })).rejects.toThrow();
  await t.join();
  await t.assign();
  t.tables.class_enrollments[0].status = "withdrawn";
  expect(await t.join()).toEqual({ error: "enrollment_closed" });
  expect(await t.student()).toEqual([]);
  expect((await t.teacher()).selected?.students).toEqual([]);
  t.tables.class_enrollments[0].status = "active";
  t.tables.auth_credentials[1].isActive = false;
  await expect(t.student()).rejects.toThrow();
  expect((await t.teacher()).selected?.students).toEqual([]);
  t.tables.auth_credentials[1].isActive = true;
  t.tables.auth_credentials[0].isActive = false;
  expect(await t.student()).toEqual([]);
  expect(await t.join()).toEqual({ error: "invalid_class" });
  await expect(t.assign()).rejects.toThrow();
  t.tables.auth_credentials[0].isActive = true;
  t.tables.classes[0].archived = true;
  expect(await t.student()).toEqual([]);
  expect((await t.teacher()).selected).toBeNull();
  await expect(t.assign()).rejects.toThrow();
  expect(await t.join()).toEqual({ error: "invalid_class" });
});
it("hides mismatched editions and never merges the same lesson across classes", async () => {
  const t = await setup();
  await expect(t.assign()).rejects.toThrow();
  const version = await t.publish(slug);
  await t.join();
  const a = await t.assign();
  const classId = await t.create({ joinCode: "another-class", teacherId: t.owner });
  await t.join({ classCode: "another-class" });
  const b = await t.assign({ classId, teacherId: t.owner });
  expect(a).not.toBe(b);
  expect((await t.student()).flatMap((c) => c.assignments)).toHaveLength(2);
  for (const patch of [
    { status: "draft" },
    { status: "published", version: 2 },
    { version: 1, title: "Wrong lesson" },
  ]) {
    await t.db.patch(version, patch);
    expect((await t.student()).flatMap((c) => c.assignments)).toHaveLength(0);
    expect((await t.teacher()).selected?.assignments).toEqual([]);
    await expect(t.assign()).rejects.toThrow();
  }
});

it("keeps current classes, students and assignments visible after older records close", async () => {
  const t = await setup();
  await t.join();
  await t.publish(slug);
  const id = await t.assign();
  for (let index = 0; index < 100; index++) {
    const classId = await t.db.insert("classes", { teacherId: t.teacherId, archived: true });
    await t.db.insert("class_enrollments", {
      studentId: t.studentId,
      classId,
      status: "completed",
    });
  }
  for (let index = 0; index < 200; index++) {
    await t.db.insert("class_enrollments", {
      studentId: "former-" + index,
      classId: t.classId,
      status: "withdrawn",
    });
  }
  expect
    .soft((await t.teacher()).selected?.students)
    .toEqual([{ id: t.studentId, username: "Student", name: "Student" }]);
  expect(await t.student()).toMatchObject([{ id: t.classId, assignments: [{ id }] }]);
});

it("accepts a short class code once and rejects reused or ambiguous codes", async () => {
  const t = await setup();
  const id = await t.create({ joinCode: "ABCD3479" });
  await expect(t.create({ joinCode: "ABCD3479" })).rejects.toThrow("code_in_use");
  await expect(t.create({ joinCode: "01234567" })).rejects.toThrow("invalid_class");
  for (const classCode of ["abcd3479", "ABCD3479"]) expect(await t.join({ classCode })).toBe(id);
  expect(t.tables.class_enrollments).toHaveLength(1);
  t.tables.auth_credentials[1].isActive = false;
  await expect(t.join({ classCode: "ABCD3479" })).rejects.toThrow("not_allowed");
});
it("counts failed lookups by student and clears the limit after one minute", async () => {
  const t = await setup();
  for (let i = 0; i < 10; i++)
    expect(await t.join({ classCode: "ABCD3479" })).toEqual({ error: "invalid_class" });
  expect(await t.join()).toEqual({ error: "limited" });
  expect(t.tables.class_enrollments).toBeUndefined();
  const credential = t.tables.auth_credentials[1];
  expect(credential.classJoinWindow).toMatchObject({ count: 10 });
  credential.classJoinWindow = { start: Date.now() - 61000, count: 10 };
  expect(await t.join()).toBe(t.classId);
});
