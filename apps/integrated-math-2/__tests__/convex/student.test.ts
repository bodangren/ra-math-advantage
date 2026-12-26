// @vitest-environment node
import { it, expect } from "vitest";
import { database, invoke } from "../helpers/database";
import { getDashboardData } from "../../convex/student";
import { getLesson } from "../../convex/learning";

async function setup() {
  const t = database();
  const student = await t.db.insert("profiles", {
    username: "student",
    role: "student",
    organizationId: "org",
  });
  await t.db.insert("auth_credentials", {
    username: "student",
    profileId: student,
    role: "student",
    organizationId: "org",
    isActive: true,
  });
  const teacher = await t.db.insert("profiles", {
    username: "teacher",
    role: "teacher",
    organizationId: "org",
  });
  const teacherCredential = await t.db.insert("auth_credentials", {
    username: "teacher",
    profileId: teacher,
    role: "teacher",
    organizationId: "org",
    isActive: true,
  });
  const classId = await t.db.insert("classes", { teacherId: teacher, name: "First" });
  await t.db.insert("class_enrollments", {
    classId,
    studentId: student,
    enrolledAt: 10,
    status: "active",
  });
  const lessonId = await t.db.insert("lessons", {
    slug: "example",
    title: "Unpublished title",
    unitNumber: 1,
    orderIndex: 1,
  });
  const assignmentId = await t.db.insert("class_lessons", { classId, lessonId, assignedAt: 20 });
  const version = await t.db.insert("lesson_versions", {
    lessonId,
    title: "Published title",
    status: "published",
    version: 1,
  });
  const phaseId = await t.db.insert("phase_versions", {
    lessonVersionId: version,
    phaseNumber: 1,
    title: "Read",
    phaseType: "learn",
  });
  return { ...t, student, teacher, teacherCredential, assignmentId, lessonId, version, phaseId };
}

it("uses the published revision and its progress after more than 100 revisions", async () => {
  const t = await setup();
  const { student, teacherCredential, assignmentId, lessonId, phaseId } = t;
  for (let n = 0; n < 105; n++) {
    await t.db.insert("lesson_versions", {
      lessonId,
      status: "archived",
      version: n + 2,
    });
    await t.db.insert("student_progress", {
      userId: student,
      assignmentId,
      completedAt: 20,
      lessonId,
      phaseId: `old:${n}`,
      status: "completed",
    });
  }
  await t.db.insert("student_progress", {
    userId: student,
    assignmentId,
    completedAt: 20,
    lessonId,
    phaseId,
    status: "completed",
  });
  expect(await invoke(getDashboardData, t.ctx, { userId: student, now: 30 })).toEqual([
    {
      id: lessonId,
      assignmentId,
      classId: t.tables.classes[0]._id,
      className: "First",
      title: "Published title",
      slug: "example",
      unitNumber: 1,
      orderIndex: 1,
      completed: 1,
      total: 1,
    },
  ]);
  expect(await invoke(getLesson, t.ctx, { userId: student, slug: "example" })).toMatchObject({
    title: "Published title",
  });
  await t.db.patch(teacherCredential, { isActive: false });
  expect(await invoke(getDashboardData, t.ctx, { userId: student, now: 30 })).toEqual([]);
  await expect(invoke(getLesson, t.ctx, { userId: student, slug: "example" })).resolves.toBeNull();
});

it("shows a separate row for each class and counts only its current work", async () => {
  const { db, ctx, teacher, student, assignmentId, lessonId, phaseId, version } = await setup();
  const classId = await db.insert("classes", { teacherId: teacher, name: "Second" });
  const enrollment = await db.insert("class_enrollments", {
    classId,
    studentId: student,
    status: "active",
    enrolledAt: 30,
  });
  const second = await db.insert("class_lessons", { classId, lessonId, assignedAt: 15 });
  const otherPhase = await db.insert("phase_versions", {
    lessonVersionId: version,
    phaseNumber: 2,
    title: "Practice",
    phaseType: "guided_practice",
  });
  const progress = { userId: student, phaseId, lessonId, status: "completed", completedAt: 50 };
  await db.insert("student_progress", progress);
  await db.insert("student_progress", { ...progress, assignmentId, completedAt: 20 });
  await db.insert("student_progress", {
    ...progress,
    assignmentId,
    phaseId: otherPhase,
    completedAt: 19,
  });
  const beforeJoin = await db.insert("student_progress", {
    ...progress,
    assignmentId: second,
    completedAt: 29,
  });
  await db.insert("student_progress", {
    ...progress,
    assignmentId: second,
    phaseId: otherPhase,
    lessonId: "different",
  });
  const dashboard = () => invoke(getDashboardData, ctx, { userId: student, now: 50 });
  const first = { id: lessonId, assignmentId, className: "First", total: 2, completed: 1 };
  const next = {
    id: lessonId,
    classId,
    assignmentId: second,
    className: "Second",
    total: 2,
    completed: 0,
  };
  expect(await dashboard()).toMatchObject([first, next]);
  await db.patch(beforeJoin, { completedAt: 30 });
  expect(await dashboard()).toMatchObject([first, { ...next, completed: 1 }]);
  await db.patch(enrollment, { status: "withdrawn" });
  expect(await dashboard()).toMatchObject([first]);
});

it("rejects duplicate progress for a phase within the same assignment", async () => {
  const { db, ctx, student, assignmentId, lessonId, phaseId } = await setup();
  const row = {
    userId: student,
    phaseId,
    lessonId,
    assignmentId,
    status: "completed",
    completedAt: 20,
  };
  await db.insert("student_progress", row);
  await db.insert("student_progress", row);
  await expect(invoke(getDashboardData, ctx, { userId: student, now: 20 })).rejects.toThrow(
    "duplicate_progress",
  );
});

it("requires a valid enrollment and assignment window even when the phase has a completion time", async () => {
  const { db, ctx, student, assignmentId, phaseId, tables } = await setup();
  const dashboard = () => invoke(getDashboardData, ctx, { userId: student, now: 20 });
  const progress = await db.insert("student_progress", {
    userId: student,
    phaseId,
    assignmentId,
    status: "completed",
  });
  expect(await dashboard()).toMatchObject([{ completed: 0 }]);
  await db.patch(progress, { completedAt: 20 });
  expect(await dashboard()).toMatchObject([{ completed: 1 }]);
  await db.patch(assignmentId, { assignedAt: -Infinity });
  expect(await dashboard()).toEqual([]);
  await db.patch(assignmentId, { assignedAt: 20 });
  await db.patch(tables.class_enrollments[0]._id, { enrolledAt: -Infinity });
  expect(await dashboard()).toEqual([]);
});

it("offers only open assignments with a published lesson in an active class", async () => {
  const { db, ctx, student, version, tables, assignmentId } = await setup();
  const dashboard = (now: number) => invoke(getDashboardData, ctx, { userId: student, now });
  expect(await dashboard(19)).toEqual([]);
  expect(await dashboard(20)).toMatchObject([{ assignmentId }]);
  await db.patch(tables.class_enrollments[0]._id, { enrolledAt: 22 });
  expect(await dashboard(21)).toEqual([]);
  expect(await dashboard(22)).toMatchObject([{ assignmentId }]);
  await db.patch(version, { status: "draft" });
  expect(await dashboard(22)).toEqual([]);
  await db.patch(version, { status: "published" });
  await db.patch(tables.classes[0]._id, { archived: true });
  expect(await dashboard(22)).toEqual([]);
});
