// @vitest-environment node
import { describe, expect, it } from "vitest";
import { getLessons, getTeacherData, getTeacherTopicProgress } from "@/convex/precalc/course";
import {
  getTeacherDashboardData,
  getTeacherGradebookData,
  getTeacherStudentDetail,
} from "@/convex/teacher";
import { buildStudentDashboardViewModel, type StudentDashboardUnit } from "@/lib/student/dashboard";
import { resolveStudentSkills } from "@/lib/student/skill-lessons.server";
import { topic11Db } from "../precalc/convex/topic11Db";

const now = 1000;

function fixture(startUnit?: number) {
  const { ctx, rows } = topic11Db();
  rows.classes[0].name = "One";
  rows.classes[0].startUnit = startUnit;
  rows.class_enrollments[0].updatedAt = 1;
  // This class has another teacher and no start value.
  rows.profiles.push({
    _id: "teacher-2",
    username: "teacher-2",
    role: "teacher",
    organizationId: "org",
  });
  rows.lessons = [1, 2, 3].map((unit) => ({
    _id: `lesson-${unit}`,
    courseKey: "precalc",
    unitNumber: unit,
    orderIndex: 1,
    slug: `${unit}-1-lesson`,
    title: `Lesson ${unit}`,
  }));
  rows.lesson_versions = rows.lessons.map((lesson) => ({
    _id: `version-${lesson._id}`,
    lessonId: lesson._id,
    version: 1,
    status: "published",
  }));
  rows.phase_versions = rows.lesson_versions.map((version) => ({
    _id: `phase-${version._id}`,
    lessonVersionId: version._id,
    phaseNumber: 7,
    phaseType: "reflection",
  }));
  rows.class_lessons = rows.lessons.map((lesson) => ({
    _id: `assigned-${lesson._id}`,
    classId: "class",
    lessonId: lesson._id,
    assignedAt: 1,
  }));
  rows.student_progress = [
    {
      userId: "student",
      phaseId: "phase-version-lesson-1",
      status: "completed",
      updatedAt: 500,
    },
  ];
  // The report queries use more of the database interface than the shared test database has.
  const query = (table: string) => {
    const chain = (list: any[]): any => ({
      withIndex: (name: string, build?: (q: any) => unknown) => {
        let selected = list;
        const field = (row: any, key: string) => key.split(".").reduce((v, k) => v?.[k], row);
        const q: any = {
          eq: (key: string, value: unknown) => {
            selected = selected.filter((row) => field(row, key) === value);
            return q;
          },
          gt: () => q,
          gte: () => q,
          lt: () => q,
        };
        build?.(q);
        return chain(
          name.startsWith("by_lesson_and_version")
            ? [...selected].sort((a, b) => a.version - b.version)
            : selected,
        );
      },
      order: (way: string) => chain(way === "desc" ? [...list].reverse() : list),
      filter: () => chain(list),
      collect: async () => [...list],
      take: async (n: number) => list.slice(0, n),
      first: async () => list[0] ?? null,
      unique: async () => list[0] ?? null,
      async *[Symbol.asyncIterator]() {
        yield* list;
      },
    });
    return chain(rows[table] ?? []);
  };
  const run = (fn: unknown, args: object) =>
    (Reflect.get(fn as object, "_handler") as (c: unknown, a: object) => Promise<any>)(
      { db: { ...ctx.db, query } },
      args,
    );
  return { rows, run };
}

const teacher = { userId: "teacher", courseKey: "precalc", now };

describe("class start", () => {
  it.each([
    [undefined, ["1.1", undefined, 3, 1]],
    [3, ["3.1", true, 1, 0]],
  ])("moves AP progress for start %s", async (start, [resume, beforeStart, assigned, done]) => {
    const { run } = fixture(start);
    const lessons = await run(getLessons, { learnerId: "student", asOf: now });
    expect(lessons.find((lesson: any) => lesson.resume).topic).toBe(resume);
    expect(lessons.map((lesson: any) => lesson.beforeStart)).toEqual([
      beforeStart,
      beforeStart,
      undefined,
    ]);
    const progress = await run(getTeacherTopicProgress, {
      teacherId: "teacher",
      learnerId: "student",
    });
    expect(progress.topics.map((topic: any) => topic.beforeStart)).toEqual([
      beforeStart,
      beforeStart,
      undefined,
    ]);
    const review = await run(getTeacherData, {
      teacherId: "teacher",
      view: "review",
      reviewIds: ["student"],
      asOf: now,
    });
    expect(review.students[0].checkIns[0].remaining).toEqual(
      start ? ["3.1"] : ["1.1", "2.1", "3.1"],
    );
    const [student] = (await run(getTeacherDashboardData, teacher)).students;
    expect(student).toMatchObject({
      assignedLessons: assigned,
      completedAssignments: done,
      totalPhases: assigned,
      completedPhases: done,
      // Review work still shows as recent work.
      lastActive: new Date(500).toISOString(),
    });
    const detail = await run(getTeacherStudentDetail, { ...teacher, studentId: "student" });
    expect(detail.snapshot).toMatchObject({ totalPhases: assigned, completedPhases: done });
    expect(detail.units.map((unit: any) => unit.beforeStart)).toEqual([
      beforeStart,
      beforeStart,
      undefined,
    ]);
  });

  it("opens the gradebook at the class start and keeps earlier units available", async () => {
    const { run, rows } = fixture(3);
    const first = await run(getTeacherGradebookData, teacher);
    expect(first).toMatchObject({ startUnit: 3, lessons: [{ lessonId: "lesson-3" }] });
    expect(await run(getTeacherGradebookData, { ...teacher, unitNumber: 1 })).toMatchObject({
      startUnit: 3,
      lessons: [{ lessonId: "lesson-1" }],
    });
    rows.classes[0].startUnit = undefined;
    const usual = await run(getTeacherGradebookData, teacher);
    expect(usual.lessons).toMatchObject([{ lessonId: "lesson-1" }]);
    expect(usual).not.toHaveProperty("startUnit");
  });

  it("does not use the start of another teacher's class in a teacher report", async () => {
    const { run, rows } = fixture(3);
    rows.classes.push({
      _id: "class-2",
      name: "Two",
      courseKey: "precalc",
      teacherId: "teacher-2",
      archived: false,
    });
    rows.class_enrollments.push({
      _id: "e2",
      classId: "class-2",
      studentId: "student",
      status: "active",
      enrolledAt: 1,
      updatedAt: 1,
    });
    const total = async (userId: string) =>
      (await run(getTeacherStudentDetail, { ...teacher, userId, studentId: "student" })).snapshot
        .totalPhases;
    expect(await total("teacher")).toBe(1);
    expect(await total("teacher-2")).toBe(3);
  });

  it("opens earlier units for review and counts only the class units", () => {
    const unit = (unitNumber: number, completedPhases: number): StudentDashboardUnit => ({
      unitNumber,
      unitTitle: `Unit ${unitNumber}`,
      lessons: [1, 2].map((n) => ({
        id: `${unitNumber}-${n}`,
        unitNumber,
        title: `Lesson ${n}`,
        slug: `module-${unitNumber}-lesson-${n}`,
        completedPhases,
        totalPhases: 2,
        progressPercentage: completedPhases * 50,
        isLocked: false,
      })),
    });
    const units = [{ ...unit(5, 0), beforeStart: true }, unit(6, 0)];
    const view = buildStudentDashboardViewModel(units, "im3");
    expect(view.continueUrl).toBe("/student/im3/lesson/module-6-lesson-1?phase=1");
    expect(view.summary).toMatchObject({ totalUnits: 1, totalLessons: 2, progressPercentage: 0 });
    expect(view.units[0]).toMatchObject({
      nextLesson: null,
      lessons: [{ isLocked: false }, { isLocked: false }],
    });
    expect(view.units[1].lessons.map((lesson) => lesson.isLocked)).toEqual([false, true]);
    const finished = buildStudentDashboardViewModel([units[0], unit(6, 2)], "im3");
    expect(finished.allLessonsComplete).toBe(true);
    expect(buildStudentDashboardViewModel([unit(5, 0), unit(6, 0)], "im3").continueUrl).toBe(
      "/student/im3/lesson/module-5-lesson-1?phase=1",
    );
  });
});

it("does not recommend a lesson before the class start as the next step", () => {
  const node = {
    nodeId: "math.im2.skill.10.2.rewrite-expressions-with-negative-exponents-using-positive-e",
    title: "Negative exponents",
    state: "ready",
  };
  const units: StudentDashboardUnit[] = [
    {
      unitNumber: 10,
      unitTitle: "Exponents",
      lessons: ["1", "2", "3"].map((n) => ({
        id: n,
        unitNumber: 10,
        title: n,
        slug: `module-10-lesson-${n}`,
        completedPhases: 0,
        totalPhases: 1,
        progressPercentage: 0,
        isLocked: false,
        isAssigned: true,
      })),
    },
  ];
  const recommend = (beforeStart: boolean) =>
    resolveStudentSkills(
      { ready: [node], recommendedNext: [node] } as any,
      buildStudentDashboardViewModel([{ ...units[0], ...(beforeStart && { beforeStart }) }], "im2")
        .units,
      "im2",
    );
  expect(recommend(false).recommendedNext).toHaveLength(1);
  expect(recommend(true)).toMatchObject({ ready: [{ title: node.title }], recommendedNext: [] });
});
