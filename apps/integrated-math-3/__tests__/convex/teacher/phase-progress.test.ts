// @vitest-environment node
import { expect, it, vi } from "vitest";
import type { Id } from "@/convex/_generated/dataModel";
import type { QueryCtx } from "@/convex/_generated/server";
import { getClassExportHandler, getStudentExportHandler } from "@/convex/exports";
import {
  getTeacherDashboardData,
  getTeacherGradebookDataHandler,
  getTeacherStudentDetail,
  getSubmissionDetailHandler,
} from "@/convex/teacher";

const userId = "teacher" as Id<"profiles">;
const studentId = "student" as Id<"profiles">;
const lessonId = "lesson" as Id<"lessons">;
const classId = "class" as Id<"classes">;
const args = { userId, studentId, lessonId, unitNumber: 1, studentName: "Student" };

type Tables = Record<string, Record<string, unknown>[]>;
function context(
  required: "completed" | "skipped",
  scores = false,
  prepare?: (tables: Tables) => void,
) {
  const tables: Record<string, Record<string, unknown>[]> = {
    profiles: [
      { _id: userId, username: "teacher", role: "teacher", organizationId: "org" },
      { _id: studentId, username: "student", role: "student", organizationId: "org" },
    ],
    classes: [{ _id: classId, teacherId: userId, archived: false }],
    class_enrollments: [{ classId, studentId, status: "active", enrolledAt: 1 }],
    lessons: [{ _id: lessonId, title: "Lesson", unitNumber: 1, orderIndex: 1, slug: "lesson" }],
    lesson_versions: [
      { _id: "v1", lessonId, version: 1, status: "published" },
      { _id: "v2", lessonId, version: 2, status: "published" },
    ],
    phase_versions: [
      { _id: "old", lessonVersionId: "v1", phaseNumber: 1, phaseType: "learn" },
      { _id: "optional", lessonVersionId: "v2", phaseNumber: 1, phaseType: "explore" },
      { _id: "required", lessonVersionId: "v2", phaseNumber: 2, phaseType: "assessment" },
    ],
    student_progress: [
      { userId: studentId, phaseId: "optional", status: "skipped", updatedAt: 10 },
      { userId: studentId, phaseId: "required", status: required, updatedAt: 20, completedAt: 20 },
      { userId: studentId, phaseId: "old", status: "completed", updatedAt: 30 },
    ],
  };
  if (scores) {
    for (const id of ["second", "empty"]) {
      tables.lessons.push({ _id: id, title: id, slug: id });
      tables.lesson_versions.push({ _id: id, lessonId: id, status: "published", version: 1 });
      tables.phase_versions.push({
        _id: id,
        lessonVersionId: id,
        phaseNumber: 1,
        phaseType: "learn",
      });
    }
    const link = (phaseVersionId: string, activityId: string) => ({
      phaseVersionId,
      sectionType: "activity",
      content: { activityId },
    });
    tables.phase_sections = [
      link("required", "first"),
      link("required", "first"),
      link("second", "second"),
      link("old", "former"),
      link("second", "shared"),
      link("empty", "shared"),
      link("empty", "pending"),
      link("empty", "wrong-id"),
    ];
    const grade = (activityId: string, score: number, submittedAt = 10, status = "graded") => ({
      userId: studentId,
      activityId,
      submittedAt,
      gradedAt: submittedAt,
      score,
      maxScore: 2,
      submissionData: {
        activityId,
        status,
        mode: "independent_practice",
        contractVersion: "practice.v1",
      },
    });
    tables.activity_submissions = [
      grade("first", 1),
      grade("first", 2, 20),
      grade("second", 0),
      grade("former", 2),
      grade("shared", 2),
      grade("missing", 1),
      grade("pending", 1, 10, "draft"),
      { ...grade("first", 1), activityId: "wrong-id" },
    ];
  }
  prepare?.(tables);
  const field = (row: Record<string, unknown>, key: string) =>
    key
      .split(".")
      .reduce<unknown>((value, name) => (value as Record<string, unknown>)?.[name], row);
  const db = {
    normalizeId(_table: string, id: string) {
      return id;
    },
    async get(id: string) {
      return (
        Object.values(tables)
          .flat()
          .find((row) => row._id === id) ?? null
      );
    },
    query(table: string) {
      let rows = tables[table] ?? [];
      return {
        withIndex(_index: string, build: (q: unknown) => unknown) {
          const q = {
            eq(key: string, value: unknown) {
              rows = rows.filter((row) => field(row, key) === value);
              return q;
            },
          };
          build(q);
          return this;
        },
        filter(build: (q: unknown) => boolean) {
          rows = rows.filter((row) =>
            build({
              field: (key: string) => field(row, key),
              gt: (a: number, b: number) => a > b,
              neq: (a: unknown, b: unknown) => a !== b,
              eq: (a: unknown, b: unknown) => a === b,
              or: (...matches: boolean[]) => matches.some(Boolean),
            }),
          );
          return this;
        },
        order(direction: string) {
          if (direction === "desc") rows = [...rows].reverse();
          return this;
        },
        first: async () => rows[0] ?? null,
        async *[Symbol.asyncIterator]() {
          yield* rows;
        },
        collect: async () => rows,
      };
    },
  };
  return { db } as unknown as QueryCtx;
}

it.each(["completed", "skipped"] as const)(
  "handles %s assessment progress across teacher views",
  async (required) => {
    const ctx = context(required);
    const done = required === "completed";
    const expected = {
      completedPhases: done ? 2 : 1,
      totalPhases: 2,
      progressPercentage: done ? 100 : 50,
    };
    const gradebook = await getTeacherGradebookDataHandler(ctx, args);
    expect(gradebook?.rows[0].cells[0]).toMatchObject({
      completionStatus: done ? "completed" : "in_progress",
      masteryLevel: null,
    });
    const dashboard = await (
      getTeacherDashboardData as unknown as {
        _handler(ctx: QueryCtx, args: { userId: string }): Promise<unknown>;
      }
    )._handler(ctx, { userId });
    expect(dashboard).toMatchObject({ students: [{ ...expected, currentLesson: "Lesson" }] });
    const detail = await (
      getTeacherStudentDetail as unknown as {
        _handler(ctx: QueryCtx, args: { userId: string; studentId: string }): Promise<unknown>;
      }
    )._handler(ctx, { userId, studentId });
    expect(detail).toMatchObject({ snapshot: expected, units: [{ lessons: [expected] }] });
    const submission = await getSubmissionDetailHandler(ctx, args);
    expect(submission?.phases).toMatchObject([
      { status: "skipped", completedAt: null },
      { status: done ? "completed" : "not_started", completedAt: done ? 20 : null },
    ]);
  },
);

it.each(["completed", "skipped"] as const)(
  "counts %s assessment progress only for the latest published class work",
  async (required) => {
    const ctx = context(required);
    const done = required === "completed";
    const result = await getClassExportHandler(ctx, { classId });
    expect(result).toMatchObject([
      { lessonsCompleted: done ? 1 : 0, totalLessons: 1, overallProgress: done ? 1 : 0.5 },
    ]);
    const earlier = await getClassExportHandler(ctx, { classId, endDate: 15 });
    expect(earlier).toMatchObject([{ lessonsCompleted: 0, overallProgress: 0.5 }]);
    const student = await getStudentExportHandler(ctx, { studentId });
    expect(student?.rows).toMatchObject([{ phasesCompleted: done ? 1 : 0, totalPhases: 2 }]);
  },
);

it("uses only graded activity links from one current lesson and keeps empty scores distinct from zero", async () => {
  const ctx = context("completed", true);
  const result = await getStudentExportHandler(ctx, { studentId });
  expect(result?.rows).toMatchObject([
    { lessonSlug: "empty", activityScore: null },
    { lessonSlug: "lesson", activityScore: 0.75 },
    { lessonSlug: "second", activityScore: 0 },
  ]);
  const earlier = await getStudentExportHandler(ctx, { studentId, endDate: 15 });
  expect(earlier?.rows.find((row) => row.lessonSlug === "lesson")?.activityScore).toBe(0.5);
});

it("excludes drafts and mismatched activity IDs from the student's overall score", async () => {
  const result = await getClassExportHandler(context("completed", true), { classId });
  expect(result?.[0].averageScore).toBeCloseTo(8 / 12);
});

function dashboard(ctx: QueryCtx) {
  return (
    getTeacherDashboardData as unknown as {
      _handler(ctx: QueryCtx, args: { userId: string }): Promise<unknown>;
    }
  )._handler(ctx, { userId });
}

it("combines current assignments from two active classes and excludes other rosters", async () => {
  const ctx = context("completed", true, (t) => {
    t.classes.push(
      { _id: "two", teacherId: userId },
      { _id: "past", teacherId: userId, archived: true },
      { _id: "other", teacherId: "other-teacher" },
    );
    t.class_enrollments.push({ classId: "two", studentId, status: "active", enrolledAt: 1 });
    for (const id of ["two", "past", "other", "withdrawn", "foreign", "deactivated", "completed"]) {
      t.profiles.push({
        _id: id,
        username: id,
        role: "student",
        organizationId: id === "foreign" ? "other" : "org",
        metadata: { isDeactivated: id === "deactivated" },
      });
      t.class_enrollments.push({
        classId: ["two", "past", "other"].includes(id) ? id : classId,
        studentId: id,
        status: ["withdrawn", "completed"].includes(id) ? id : "active",
        enrolledAt: 1,
      });
    }
    t.class_lessons = [
      { classId, lessonId, assignedAt: 1 },
      { classId: "two", lessonId, assignedAt: 2 },
      { classId: "two", lessonId: "second", assignedAt: 2 },
      { classId, lessonId: "empty", assignedAt: Date.now() + 86400000 },
      { classId, lessonId: "unpublished", assignedAt: 1 },
    ];
  });
  expect(await dashboard(ctx)).toMatchObject({
    students: [
      { id: studentId, assignedLessons: 2, completedAssignments: 1 },
      { id: "two", assignedLessons: 2, completedAssignments: 0 },
    ],
  });
});

it("preserves organization scope for admins and excludes foreign profiles", async () => {
  const ctx = context("completed", false, (t) => {
    t.profiles[0].role = "admin";
    t.profiles.push(
      { _id: "unassigned", role: "student", username: "unassigned", organizationId: "org" },
      { _id: "foreign", role: "student", username: "foreign", organizationId: "other" },
    );
  });
  expect(await dashboard(ctx)).toMatchObject({
    students: [{ id: studentId }, { id: "unassigned" }],
  });
});

it.each(["completed", "skipped"] as const)(
  "counts only allowed skips in assigned work (%s assessment)",
  async (required) => {
    const ctx = context(required, true, (t) => {
      t.class_lessons = [{ classId, lessonId, assignedAt: 1 }];
    });
    expect(await dashboard(ctx)).toMatchObject({
      students: [{ assignedLessons: 1, completedAssignments: required === "completed" ? 1 : 0 }],
    });
  },
);

it("measures seven days from enrollment when there is no work, excluding drafts and teacher resets", async () => {
  const now = Date.now();
  const week = 7 * 86400000;
  const clock = vi.spyOn(Date, "now").mockReturnValue(now);
  try {
    for (const offset of [0, 1]) {
      const ctx = context("completed", false, (t) => {
        t.student_progress = [
          { userId: studentId, phaseId: "required", status: "not_started", updatedAt: now },
        ];
        t.class_enrollments[0].enrolledAt = now - week + offset;
        t.activity_submissions = [
          { userId: studentId, submissionData: { status: "draft" }, submittedAt: now },
        ];
        t.srs_review_log = [{ studentId, evidence: { action: "teacher_reset" }, reviewedAt: now }];
      });
      expect(await dashboard(ctx)).toMatchObject({
        students: [
          { assignedLessons: 0, inactive: offset === 0, lastActive: null, reviewLessons: [] },
        ],
      });
    }
  } finally {
    clock.mockRestore();
  }
});

it.each([
  "student_progress",
  "activity_submissions",
  "study_sessions",
  "srs_review_log",
  "srs_sessions",
])("uses recent student work in %s", async (table) => {
  const now = Date.now();
  const ctx = context("completed", false, (t) => {
    t[table] = [
      {
        studentId,
        userId: studentId,
        phaseId: "required",
        status: "in_progress",
        updatedAt: now,
        submittedAt: now,
        submissionData: { status: "graded" },
        endedAt: now,
        reviewedAt: now,
        completedAt: now,
        completedCards: 2,
      },
    ];
  });
  expect(await dashboard(ctx)).toMatchObject({
    students: [{ inactive: false, lastActive: new Date(now).toISOString() }],
  });
});

it("links only current unscored answers from assigned lessons after enrollment", async () => {
  const ctx = context("completed", true, (t) => {
    t.class_lessons = [
      { classId, lessonId, assignedAt: 2 },
      { classId, lessonId: "second", assignedAt: 2 },
    ];
    t.class_enrollments[0].enrolledAt = 4;
    const answer = (
      activityId: string,
      submittedAt = 10,
      mode = "assessment",
      status = "submitted",
    ) => ({
      _id: activityId + submittedAt,
      userId: studentId,
      activityId,
      submittedAt,
      submissionData: { activityId, status, mode, answers: { answer: "B" } },
    });
    t.activity_submissions.unshift(answer("second", 8));
    for (const name of ["early", "worked", "teaching", "empty-response", "mismatch"]) {
      t.phase_sections.push({
        phaseVersionId: "second",
        sectionType: "activity",
        content: { activityId: name },
      });
    }
    t.activity_submissions.push(
      answer("early", 3),
      answer("worked", 10, "worked_example"),
      answer("teaching", 10, "teaching"),
      {
        ...answer("empty-response"),
        submissionData: { ...answer("empty-response").submissionData, answers: {} },
      },
      { ...answer("wrong-id"), activityId: "mismatch" },
      answer("former"),
      answer("pending"),
      answer("first", 30),
      answer("first", 31, "assessment", "draft"),
    );
  });
  expect(await dashboard(ctx)).toMatchObject({
    students: [{ reviewLessons: [{ id: lessonId, title: "Lesson" }] }],
  });
});

it("starts the seven days no earlier than entry without counting enrollment as work", async () => {
  const ctx = context("completed", false, (t) => {
    t.class_enrollments[0].enrolledAt = Date.now() - 86400000;
  });
  expect(await dashboard(ctx)).toMatchObject({
    students: [{ inactive: false, lastActive: new Date(20).toISOString() }],
  });
});

it("uses the latest completed practice with cards, even when a later session was empty", async () => {
  const recent = Date.now() - 86400000;
  const ctx = context("completed", false, (t) => {
    t.srs_sessions = [
      { studentId, completedCards: 2, completedAt: recent },
      { studentId, completedCards: 0, completedAt: Date.now() },
    ];
  });
  expect(await dashboard(ctx)).toMatchObject({
    students: [{ inactive: false, lastActive: new Date(recent).toISOString() }],
  });
});

it("excludes invalid dates from active enrollments and assignments", async () => {
  const ctx = context("completed", false, (t) => {
    t.class_lessons = [{ classId, lessonId, assignedAt: -100 }];
    t.profiles.push({
      _id: "unknown",
      username: "unknown",
      role: "student",
      organizationId: "org",
    });
    t.class_enrollments.push({ classId, studentId: "unknown", enrolledAt: NaN, status: "active" });
  });
  expect(await dashboard(ctx)).toMatchObject({ students: [{ id: studentId, assignedLessons: 0 }] });
});

it("does not invent inactivity or discard completion when work dates are invalid", async () => {
  const ctx = context("completed", false, (t) => {
    t.student_progress[0].updatedAt = NaN;
    t.student_progress[1].updatedAt = Infinity;
    t.study_sessions = [{ userId: studentId, endedAt: 1e25 }];
  });
  expect(await dashboard(ctx)).toMatchObject({
    students: [{ inactive: false, lastActive: null, completedPhases: 2 }],
  });
});
