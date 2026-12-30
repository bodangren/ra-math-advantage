// @vitest-environment node
import { expect, it, vi } from "vitest";
import { readProgressReport } from "@/app/teacher/roster";
import type { Id } from "@/convex/_generated/dataModel";
import type { QueryCtx } from "@/convex/_generated/server";
import { getClassExportHandler, getStudentExportHandler } from "@/convex/exports";
import {
  getTeacherDashboardData,
  getLessonErrorSummary,
  getTeacherCompetencyHeatmapData,
  getTeacherGradebookData,
  getTeacherCourseOverviewData,
  getSubmissionDetail,
  getTeacherStudentCompetencyDetail,
  getTeacherCompetencyHeatmapDataHandler,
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
  read?: (table: string, count: number) => void,
) {
  const tables: Record<string, Record<string, unknown>[]> = {
    profiles: [
      { _id: userId, username: "teacher", role: "teacher", organizationId: "org" },
      { _id: studentId, username: "student", role: "student", organizationId: "org" },
    ],
    classes: [{ _id: classId, name: "Period 1", teacherId: userId, archived: false }],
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
      tables.lessons.push({
        _id: id,
        title: id,
        slug: id,
        unitNumber: 2,
        orderIndex: id === "empty" ? 1 : 2,
      });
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
            gte(key: string, value: number) {
              rows = rows.filter((row) => Number(field(row, key)) >= value);
              return q;
            },
            lte(key: string, value: number) {
              rows = rows.filter((row) => Number(field(row, key)) <= value);
              return q;
            },
            gt(key: string, value: number) {
              rows = rows.filter((row) => Number(field(row, key)) > value);
              return q;
            },
            lt(key: string, value: string) {
              rows = rows.filter((row) => String(field(row, key)) < value);
              return q;
            },
            eq(key: string, value: unknown) {
              rows = rows.filter((row) => field(row, key) === value);
              return q;
            },
          };
          build(q);
          if (table === "activity_submissions" && _index === "by_user_and_activity") {
            rows = [...rows].sort((a, b) =>
              String(a.activityId) < String(b.activityId)
                ? -1
                : String(a.activityId) > String(b.activityId)
                  ? 1
                  : 0,
            );
          }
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
        first: async () => {
          read?.(table, rows.length ? 1 : 0);
          return rows[0] ?? null;
        },
        take: async (n: number) => rows.slice(0, n),
        paginate: async () => ({ page: rows, isDone: true, continueCursor: "" }),
        async *[Symbol.asyncIterator]() {
          yield* rows;
        },
        collect: async () => {
          read?.(table, rows.length);
          return rows;
        },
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
      {
        lessonsCompleted: done ? 1 : 0,
        totalLessons: 1,
        phasesCompleted: done ? 2 : 1,
        totalPhases: 2,
        result: null,
      },
    ]);
    const earlier = await getClassExportHandler(ctx, { classId, endDate: 15 });
    expect(earlier).toMatchObject([{ lessonsCompleted: 0, phasesCompleted: 1, totalPhases: 2 }]);
    const student = await getStudentExportHandler(ctx, { studentId });
    expect(student?.rows).toMatchObject([{ phasesCompleted: done ? 1 : 0, totalPhases: 2 }]);
  },
);

it("reports checked work in one current lesson and distinguishes missing work from an incorrect answer", async () => {
  const ctx = context("completed", true);
  const result = await getStudentExportHandler(ctx, { studentId });
  expect(result?.rows).toMatchObject([
    { lessonSlug: "empty", result: null },
    { lessonSlug: "lesson", result: "Partly correct" },
    { lessonSlug: "second", result: "Not correct yet" },
  ]);
  for (const row of result!.rows) expect(row).not.toHaveProperty("activityScore");
  const later = await getStudentExportHandler(ctx, { studentId, startDate: 15 });
  expect(later?.rows.find((row) => row.lessonSlug === "lesson")?.result).toBe("Correct");
});

it("excludes drafts, invalid results and mismatched activity IDs from the class export", async () => {
  const ctx = context("completed", true, (tables) => {
    const [, correct, , , , , draft, mismatch] = tables.activity_submissions;
    tables.activity_submissions = [correct, draft, mismatch, { ...correct, score: -1 }];
  });
  const result = await getClassExportHandler(ctx, { classId });
  expect(result?.[0].result).toBe("Correct");
  expect(result?.[0]).not.toHaveProperty("averageScore");
  expect(result?.[0]).not.toHaveProperty("overallProgress");
  const earlier = await getClassExportHandler(ctx, { classId, endDate: 15 });
  expect(earlier?.[0].result).toBeNull();
});

type Filter = { classId?: string; q?: string; now?: number };
function runQuery(query: unknown, ctx: QueryCtx, input: object) {
  return (query as { _handler(ctx: QueryCtx, args: object): Promise<unknown> })._handler(
    ctx,
    input,
  );
}
function dashboard(ctx: QueryCtx, filter: Filter = {}) {
  return runQuery(getTeacherDashboardData, ctx, { userId, ...filter });
}

it("combines current assignments from two active classes and excludes other rosters", async () => {
  const ctx = context("completed", true, (t) => {
    t.classes.push(
      { _id: "two", name: "Period 2", teacherId: userId },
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
  const reads = vi.spyOn(ctx.db, "query");
  expect(await dashboard(ctx)).toMatchObject({
    students: [{ id: studentId }, { id: "unassigned" }],
  });
  expect(reads).not.toHaveBeenCalledWith("prerequisite_attempts");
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

it.each([
  ["im1", "59>106", [true, false]],
  ["im2", "1012>630", [true, true, false]],
  ["im3", "708>755", [true, false]],
  ["precalc", "745>860", [true, true, false]],
] as const)(
  "counts a prerequisite miss and correction only as %s activity",
  async (courseKey, pair, miss) => {
    const now = Date.now();
    const attempts: Tables[string] = [];
    const ctx = context("skipped", false, (t) => {
      t.classes[0].courseKey = courseKey;
      t.lessons[0].courseKey = courseKey;
      t.student_progress = [];
      t.class_lessons = [{ classId, lessonId, assignedAt: 1 }];
      t.prerequisite_attempts = attempts;
    });
    const check = (submittedAt: number, correct: boolean) => ({
      userId: studentId,
      courseKey,
      pair,
      stage: "check",
      correct: correct ? miss.map(() => true) : miss,
      submittedAt,
      _creationTime: submittedAt,
    });
    const input = { userId, classId, courseKey, now };
    for (const correct of [false, true]) {
      const submittedAt = now - (correct ? 2 : 3);
      attempts.push(check(submittedAt, correct));
      if (correct) {
        attempts.push(
          { ...check(now - 1, true), courseKey: courseKey === "im3" ? "im2" : "im3" },
          { ...check(now, true), userId: "peer" },
        );
      }
      expect(await runQuery(getTeacherDashboardData, ctx, input)).toMatchObject({
        students: [
          {
            lastActive: new Date(submittedAt).toISOString(),
            inactive: false,
            assignedLessons: 1,
            completedAssignments: 0,
            completedPhases: 0,
            reviewLessons: [],
          },
        ],
      });
    }
  },
);

it("limits legacy IM3 reads to attempts after the latest known work", async () => {
  const now = Date.now();
  const reads: number[] = [];
  const ctx = context(
    "completed",
    false,
    (t) => {
      t.prerequisite_attempts = [
        { userId: studentId, courseKey: "im3", _creationTime: 10, submittedAt: 10 },
        { userId: studentId, courseKey: "im2", _creationTime: now, submittedAt: now },
      ];
    },
    (table, count) => {
      if (table === "prerequisite_attempts") reads.push(count);
    },
  );
  expect(await dashboard(ctx, { now })).toMatchObject({
    students: [{ inactive: true, lastActive: new Date(20).toISOString() }],
  });
  expect(reads).toEqual([0]);
});

it.each([NaN, 0, Infinity, Date.now() + 86400000])(
  "suppresses inactivity for invalid prerequisite date %s",
  async (submittedAt) => {
    const ctx = context("completed", false, (t) => {
      t.prerequisite_attempts = [
        { userId: studentId, courseKey: "im3", _creationTime: Date.now(), submittedAt },
      ];
    });
    expect(await dashboard(ctx)).toMatchObject({
      students: [{ inactive: false, lastActive: new Date(20).toISOString(), completedPhases: 2 }],
    });
  },
);

it("does not look up prerequisite work outside the teacher's roster", async () => {
  const ctx = context("completed");
  const reads = vi.spyOn(ctx.db, "query");
  expect(await runQuery(getTeacherDashboardData, ctx, { userId: studentId })).toBeNull();
  expect(await dashboard(ctx, { classId: "other" })).toMatchObject({ students: [] });
  expect(reads).not.toHaveBeenCalledWith("prerequisite_attempts");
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

const choices = [
  { id: classId, name: "Period 1" },
  { id: "two", name: "Period 2" },
  { id: "unused", name: "Period 3" },
];
function twoClasses(setup?: (tables: Tables) => void) {
  return context("completed", false, (t) => {
    t.profiles[1].displayName = "José  Diaz";
    t.profiles.push(
      { _id: "other", role: "teacher", organizationId: "org", username: "other" },
      { _id: "foreign-owner", role: "teacher", organizationId: "other", username: "foreign-owner" },
      {
        _id: "disabled-owner",
        role: "teacher",
        organizationId: "org",
        metadata: { isDeactivated: true },
        username: "disabled-owner",
      },
    );
    t.classes.push(
      { _id: "unused", teacherId: userId, name: "Period 3", archived: false },
      { _id: "two", teacherId: userId, name: "Period 2", archived: false },
      { _id: "past", teacherId: userId, name: "Closed", archived: true },
      { _id: "another", teacherId: "other", name: "Period 4", archived: false },
      { _id: "foreign-class", teacherId: "foreign-owner", name: "Outside", archived: false },
      { _id: "disabled-class", teacherId: "disabled-owner", name: "Former", archived: false },
    );
    for (const id of ["peer", "outsider", "foreign", "withdrawn", "disabled", "future"]) {
      t.profiles.push({
        _id: id,
        role: "student",
        organizationId: id === "foreign" ? "other" : "org",
        username: id,
        metadata: { isDeactivated: id === "disabled" },
      });
      t.class_enrollments.push({
        classId: id === "outsider" ? "another" : id === "peer" ? "two" : classId,
        studentId: id,
        status: id === "withdrawn" ? "withdrawn" : "active",
        enrolledAt: id === "future" ? 1000 : 1,
      });
    }
    t.class_enrollments.push({ classId: "two", studentId, status: "active", enrolledAt: 1 });
    t.class_lessons = [{ classId, lessonId, assignedAt: 1 }];
    setup?.(t);
  });
}

async function lists(ctx: QueryCtx, filter: Filter = {}) {
  const input = { userId, now: 100, ...filter };
  return {
    dashboard: await dashboard(ctx, { now: 100, ...filter }),
    gradebook: await runQuery(getTeacherGradebookData, ctx, { ...input, unitNumber: 1 }),
    heatmap: await runQuery(getTeacherCompetencyHeatmapData, ctx, input),
  };
}

it.each([
  [{}, [studentId, "peer"]],
  [{ classId }, [studentId]],
  [{ classId: "two" }, [studentId, "peer"]],
  [{ classId: "two", q: "  PEe  " }, ["peer"]],
  [{ classId: "two", q: "JOSE\u0301 dIa" }, [studentId]],
  [{ classId: "two", q: "  UDEn " }, [studentId]],
  [{ classId, q: "peer" }, []],
  [{ classId: "unused" }, []],
  [{ classId: "another" }, []],
  [{ classId: "past" }, []],
  [{ classId: "foreign-class" }, []],
  [{ classId: "missing" }, []],
] as const)("scopes all rosters to %j before loading student work", async (filter, expected) => {
  const ctx = twoClasses();
  const reads = vi.spyOn(ctx.db, "query");
  const result = await lists(ctx, filter);
  const rows = expected.map((studentId) => ({ studentId }));
  expect(result.dashboard).toMatchObject({
    classes: choices,
    students: expected.map((id) => ({ id })),
  });
  expect(result.gradebook).toMatchObject({
    classes: choices,
    rows,
    lessons: [{ lessonId, orderIndex: 1 }],
  });
  expect(result.heatmap).toMatchObject({ classes: choices, rows });
  expect(reads.mock.calls.filter(([table]) => table === "student_progress")).toHaveLength(
    expected.length * 2,
  );
  expect(reads.mock.calls.filter(([table]) => table === "student_competency")).toHaveLength(
    expected.length,
  );
});

it("merges assignments only from the selected class and uses the supplied reference date", async () => {
  const ctx = twoClasses();
  expect(await dashboard(ctx, { classId, now: 100 })).toMatchObject({
    students: [{ id: studentId, assignedLessons: 1, inactive: false }],
  });
  expect(await dashboard(ctx, { classId: "two", q: "student", now: 100 })).toMatchObject({
    students: [{ id: studentId, assignedLessons: 0, inactive: false }],
  });
});

it("keeps admin school scope and limits admin class choices to active teachers at the school", async () => {
  const ctx = twoClasses((t) =>
    t.profiles.push({ _id: "admin", role: "admin", organizationId: "org", username: "admin" }),
  );
  const admin = { userId: "admin" as Id<"profiles">, now: 100 };
  const result = await getTeacherCompetencyHeatmapDataHandler(ctx, admin);
  expect(result?.rows.map((row) => row.studentId).sort()).toEqual(
    ["future", studentId, "outsider", "peer", "withdrawn"].sort(),
  );
  expect(result).toMatchObject({ classes: [...choices, { id: "another", name: "Period 4" }] });
  const input = { ...admin, classId: "another" };
  expect(await getTeacherCompetencyHeatmapDataHandler(ctx, input)).toMatchObject({
    rows: [{ studentId: "outsider" }],
  });
  const foreign = { ...admin, classId: "foreign-class" };
  expect(await getTeacherCompetencyHeatmapDataHandler(ctx, foreign)).toMatchObject({ rows: [] });
});

it("filters course overview rows and refuses a deactivated teacher", async () => {
  const input = { userId, now: 100, classId: "two", q: "peer" };
  expect(await runQuery(getTeacherCourseOverviewData, twoClasses(), input)).toMatchObject({
    rows: [{ studentId: "peer" }],
  });
  const ctx = twoClasses((t) => {
    t.profiles[0].metadata = { isDeactivated: true };
  });
  expect(await lists(ctx)).toEqual({ dashboard: null, gradebook: null, heatmap: null });
  expect(await runQuery(getLessonErrorSummary, ctx, { userId, lessonId })).toBeNull();
});

async function details(ctx: QueryCtx, id: string, selected?: string, viewer: string = userId) {
  const input = { userId: viewer, studentId: id, classId: selected, now: 100 };
  return {
    student: await runQuery(getTeacherStudentDetail, ctx, input),
    competency: await runQuery(getTeacherStudentCompetencyDetail, ctx, input),
    responses: await runQuery(getSubmissionDetail, ctx, {
      ...input,
      lessonId,
      studentName: "Student",
    }),
  };
}

it("checks the administrator's selected teacher and school again on direct links", async () => {
  const ctx = twoClasses((t) => {
    t.profiles.push({ _id: "admin", role: "admin", organizationId: "org", username: "admin" });
    for (const name of ["foreign-class", "disabled-class"]) {
      t.class_enrollments.push({
        classId: name,
        studentId: "outsider",
        status: "active",
        enrolledAt: 2,
      });
    }
  });
  for (const selected of ["foreign-class", "disabled-class"]) {
    expect(await details(ctx, "outsider", selected, "admin")).toEqual({
      student: { status: "not_found" },
      competency: null,
      responses: null,
    });
  }
  for (const selected of [undefined, "another"]) {
    expect(await details(ctx, "outsider", selected, "admin")).toMatchObject({
      student: { status: "success" },
      competency: { studentId: "outsider" },
      responses: { lessonTitle: "Lesson" },
    });
  }
});

it("blocks direct links when the teacher account is deactivated", async () => {
  const ctx = twoClasses((t) => {
    t.profiles[0].metadata = { isDeactivated: true };
  });
  expect(await details(ctx, studentId, classId)).toEqual({
    student: { status: "unauthorized" },
    competency: null,
    responses: null,
  });
});

it("keeps class choices for an unpublished module", async () => {
  const ctx = twoClasses((t) => {
    t.lesson_versions = [];
  });
  expect(
    await runQuery(getTeacherGradebookData, ctx, { userId, unitNumber: 1, now: 100 }),
  ).toMatchObject({ classes: choices, rows: [] });
});

it.each([
  ["peer", classId],
  ["outsider", undefined],
  ["outsider", "another"],
  [studentId, "missing"],
  [studentId, "past"],
  ["foreign", classId],
  ["disabled", classId],
  ["withdrawn", classId],
  ["future", classId],
] as const)(
  "does not read detail or answers for %s outside the selected class %s",
  async (id, selected) => {
    const ctx = twoClasses();
    const reads = vi.spyOn(ctx.db, "query");
    expect(await details(ctx, id, selected)).toEqual({
      student: { status: "not_found" },
      competency: null,
      responses: null,
    });
    expect(reads.mock.calls.map(([name]) => name)).not.toContain("activity_submissions");
    expect(reads.mock.calls.map(([name]) => name)).not.toContain("student_progress");
  },
);

it("allows current members in the selected class to open all three detail views", async () => {
  expect(await details(twoClasses(), "peer", "two")).toMatchObject({
    student: { status: "success", student: { id: "peer" } },
    competency: { studentId: "peer" },
    responses: { lessonTitle: "Lesson" },
  });
});

it("keeps active members accessible without lesson data but returns no absent answers", async () => {
  const ctx = twoClasses((t) => {
    t.lessons = [];
  });
  expect(await details(ctx, studentId, classId)).toMatchObject({
    student: { status: "success", units: [] },
    responses: null,
  });
  expect(await runQuery(getLessonErrorSummary, ctx, { userId, classId, lessonId })).toBeNull();
});

it("does not load submissions from excluded members when reading a lesson summary", async () => {
  const ctx = twoClasses((t) => {
    t.activity_completions = ["peer", "outsider", "withdrawn"].map((studentId) => ({
      studentId,
      lessonId,
      activityId: "activity",
    }));
  });
  const reads = vi.spyOn(ctx.db, "query");
  expect(
    await runQuery(getLessonErrorSummary, ctx, { userId, classId, lessonId, now: 100 }),
  ).toBeNull();
  expect(reads.mock.calls.map(([name]) => name)).not.toContain("activity_submissions");
});

function lessonDetail(ctx: QueryCtx) {
  return runQuery(getTeacherStudentDetail, ctx, { userId, studentId, classId, now: 100 });
}
function response(activityId: string, submittedAt = 50, value: unknown = 0) {
  return {
    userId: studentId,
    activityId,
    submittedAt,
    submissionData: {
      contractVersion: "practice.v1",
      activityId,
      status: "submitted",
      mode: "guided_practice",
      answers: { value },
      parts: [{ partId: "value", rawAnswer: value }],
    },
  };
}

it("finds current lesson responses without phase progress, ignores drafts and reads repeated attempts once", async () => {
  const ctx = context("skipped", true, (t) => {
    t.student_progress = [
      { userId: studentId, phaseId: "required", status: "in_progress", updatedAt: 32 },
    ];
    t.activity_submissions = [
      ...Array.from({ length: 100 }, () => response("second")),
      {
        ...response("second"),
        submissionData: { ...response("second").submissionData, status: "draft" },
      },
    ];
  });
  const reads = vi.spyOn(ctx.db, "query");
  expect(await lessonDetail(ctx)).toMatchObject({
    currentLessonId: "second",
    units: [
      { lessons: [{ id: lessonId, hasResponses: false, hasSavedWork: true }] },
      {
        lessons: [
          { id: "empty", hasResponses: false },
          { id: "second", hasResponses: true, completedPhases: 0 },
        ],
      },
    ],
  });
  // Two reads find the lesson work. For the objectives, one read finds the AP skill checks and one
  // read finds the first answers to lesson exercises.
  expect(
    reads.mock.calls.filter(([table]) => table === "activity_submissions").length,
  ).toBeLessThanOrEqual(4);
  expect(reads.mock.calls.filter(([table]) => table === "student_progress")).toHaveLength(1);
});

it("rejects drafts, old or ambiguous sections, empty attempts, bad timestamps and another student's responses", async () => {
  const ctx = context("completed", true, (t) => {
    t.student_progress = [];
    const draft = response("pending");
    t.activity_submissions = [
      response("former"),
      response("shared"),
      response("second", 101),
      response("second", NaN),
      { ...response("pending"), userId: "another" },
      { ...draft, submissionData: { ...draft.submissionData, status: "draft" } },
      {
        ...response("first"),
        submissionData: { ...response("first").submissionData, activityId: "wrong-id" },
      },
      {
        ...response("wrong-id"),
        submissionData: { ...response("wrong-id").submissionData, answers: {}, parts: [] },
      },
    ];
  });
  expect(await lessonDetail(ctx)).toMatchObject({
    currentLessonId: null,
    units: [
      { lessons: [{ hasResponses: false }] },
      { lessons: [{ hasResponses: false }, { hasResponses: false }] },
    ],
  });
});

it("recognizes a saved written answer, even if it has no scored parts, and keeps finished lessons out of current", async () => {
  const ctx = context("completed", true, (t) => {
    const first = response("first");
    t.activities = [{ _id: "first", componentKey: "lesson-1-1-practice" }];
    t.activity_submissions = [
      {
        ...first,
        submissionData: {
          ...first.submissionData,
          answers: { explain: "A short explanation" },
          parts: [],
        },
      },
    ];
    t.student_progress.push({
      userId: studentId,
      phaseId: "second",
      status: "in_progress",
      updatedAt: 15,
    });
  });
  expect(await lessonDetail(ctx)).toMatchObject({
    currentLessonId: "second",
    units: [
      { lessons: [{ hasResponses: true, completedPhases: 2 }] },
      { lessons: [{ hasResponses: false }, { hasResponses: false }] },
    ],
  });
});

it("requires saved spreadsheet cells and a matching completion for a current lesson phase", async () => {
  const ctx = context("skipped", true, (t) => {
    t.activity_submissions = [];
    t.activity_completions = [
      { studentId, lessonId, phaseNumber: 2, activityId: "first" },
      { studentId, lessonId: "empty", phaseNumber: 1, activityId: "pending" },
    ];
    t.student_spreadsheet_responses = [
      { studentId, activityId: "first", updatedAt: 44, spreadsheetData: { cells: [[1]] } },
      { studentId, activityId: "pending", updatedAt: 50, spreadsheetData: {} },
      { studentId, activityId: "second", updatedAt: 90, spreadsheetData: { cells: [[2]] } },
    ];
  });
  expect(await lessonDetail(ctx)).toMatchObject({
    currentLessonId: lessonId,
    units: [
      { lessons: [{ hasResponses: true }] },
      { lessons: [{ hasResponses: false }, { hasResponses: false }] },
    ],
  });
});

it("uses the same visible published phases in both views when a teacher has started a revision", async () => {
  const ctx = context("completed", false, (t) => {
    t.activity_submissions = [];
    t.phase_sections = [];
    t.class_lessons = [];
    for (const id of ["owner", "private", "revision", "draft"]) {
      t.lessons.push({
        _id: id,
        unitNumber: 0,
        slug: id,
        title: id,
        orderIndex: 1,
        metadata: { authoringTeacherId: id === "private" ? "another" : userId },
      });
      t.lesson_versions.push({
        _id: id,
        lessonId: id,
        status: id === "draft" ? "draft" : "published",
        version: 1,
      });
      t.phase_versions.push({ _id: id, lessonVersionId: id, phaseNumber: 1, phaseType: "learn" });
      t.student_progress.push({
        userId: studentId,
        phaseId: id,
        status: "completed",
        updatedAt: 22,
      });
      t.class_lessons.push({ classId, lessonId: id, assignedAt: 1 });
      t.phase_sections.push({
        phaseVersionId: id,
        sectionType: "activity",
        content: { activityId: id },
      });
      t.activity_submissions.push(response(id));
    }
    // The current authored edition is a draft. A later course draft leaves its published edition in place.
    for (const id of ["revision", lessonId]) {
      const next = "new-" + id;
      t.lesson_versions.push({ _id: next, lessonId: id, status: "draft", version: 3 });
      t.phase_versions.push({
        _id: next,
        lessonVersionId: next,
        phaseType: "learn",
        phaseNumber: 1,
      });
      t.student_progress.push({
        userId: studentId,
        phaseId: next,
        status: "completed",
        updatedAt: 90,
      });
    }
  });
  const progress = { completedPhases: 3, totalPhases: 3, progressPercentage: 100 };
  expect(await dashboard(ctx, { classId, now: 100 })).toMatchObject({
    students: [{ ...progress, assignedLessons: 1, reviewLessons: [{ id: "owner" }] }],
  });
  const result = await lessonDetail(ctx);
  expect(result).toMatchObject({
    snapshot: progress,
    units: [
      { unitNumber: 0, lessons: [{ id: "owner", hasResponses: true }] },
      { unitNumber: 1, lessons: [{ id: lessonId, totalPhases: 2 }] },
    ],
  });
  expect(JSON.stringify(result)).not.toMatch(/private|revision|draft/);
});

it("does not treat an empty object or a worked example as submitted practice", async () => {
  const ctx = context("skipped", true, (t) => {
    t.student_progress = [];
    const worked = response("second");
    t.activity_submissions = [
      response("first", 50, {}),
      { ...worked, submissionData: { ...worked.submissionData, mode: "worked_example" } },
    ];
  });
  expect(await lessonDetail(ctx)).toMatchObject({
    currentLessonId: null,
    units: [
      { lessons: [{ hasResponses: false }] },
      { lessons: [{ hasResponses: false }, { hasResponses: false }] },
    ],
  });
});

it("reads only the selected unit's current phases on each gradebook page", async () => {
  const phaseReads: number[] = [];
  const ctx = context(
    "completed",
    true,
    (tables) => {
      for (let n = 0; n < 10; n++) {
        const id = "student" + n;
        tables.profiles.push({ _id: id, username: id, role: "student", organizationId: "org" });
        tables.class_enrollments.push({ classId, studentId: id, status: "active", enrolledAt: 1 });
      }
    },
    (table, count) => {
      if (table === "phase_versions") phaseReads.push(count);
    },
  );
  const report = await readProgressReport("rows", (reportStart) =>
    getTeacherGradebookDataHandler(ctx, { userId, classId, unitNumber: 1, now: 100, reportStart }),
  );
  expect(report?.rows).toHaveLength(11);
  expect(report?.lessons.map((lesson) => lesson.lessonId)).toEqual([lessonId]);
  expect(report?.rows.find((row) => row.studentId === studentId)?.cells[0].completionStatus).toBe(
    "completed",
  );
  // Exclude the older edition and both lessons from Unit 2 on each read.
  expect(phaseReads).toEqual([2, 2]);
});

it("reads only the phases of current lessons in the selected course", async () => {
  let phases = 0;
  const ctx = context(
    "completed",
    false,
    (tables) => {
      tables.lessons.push({
        _id: "other",
        title: "Other",
        slug: "other",
        unitNumber: 1,
        orderIndex: 1,
        courseKey: "im1",
      });
      tables.lesson_versions.push({
        _id: "ov",
        lessonId: "other",
        version: 1,
        status: "published",
      });
      tables.phase_versions.push({
        _id: "op",
        lessonVersionId: "ov",
        phaseNumber: 1,
        phaseType: "learn",
      });
    },
    (table, count) => {
      if (table === "phase_versions") phases += count;
    },
  );
  const data = await runQuery(getTeacherDashboardData, ctx, { userId, now: 100 });
  expect(data).toMatchObject({ students: [{ completedPhases: 2, totalPhases: 2 }] });
  expect(phases).toBe(2);
});

it.each(["dashboard", "gradebook"])("limits full-year progress reads on the %s", async (view) => {
  let scanned = 0;
  const ids = Array.from({ length: 40 }, (_, i) => "student" + String(i).padStart(2, "0"));
  const ctx = context(
    "completed",
    false,
    (tables) => {
      tables.profiles.splice(1);
      tables.class_enrollments = [];
      tables.student_progress = [];
      tables.phase_versions = Array.from({ length: 1173 }, (_, i) => ({
        _id: "phase" + i,
        phaseNumber: i + 1,
        lessonVersionId: "v2",
        phaseType: "learn",
      }));
      for (const id of ids) {
        tables.profiles.push({ _id: id, username: id, role: "student", organizationId: "org" });
        tables.class_enrollments.push({ classId, studentId: id, status: "active", enrolledAt: 1 });
        for (const phase of tables.phase_versions) {
          tables.student_progress.push({
            userId: id,
            phaseId: phase._id,
            updatedAt: 20,
            status: id === ids.at(-1) && phase.phaseNumber === 1173 ? "in_progress" : "completed",
          });
        }
      }
    },
    (table, count) => {
      if (table === "student_progress") scanned += count;
    },
  );
  const reads: number[] = [];
  const load = async (reportStart: number) => {
    scanned = 0;
    const query = view === "dashboard" ? getTeacherDashboardData : getTeacherGradebookData;
    const page = await runQuery(query, ctx, {
      userId,
      classId,
      now: 100,
      reportStart,
      ...(view === "gradebook" ? { unitNumber: 1 } : {}),
    });
    expect(scanned).toBeLessThan(32000);
    reads.push(scanned);
    return page;
  };
  if (view === "dashboard") {
    const data = await readProgressReport(
      "students",
      async (start) =>
        (await load(start)) as {
          students: { id: string; completedPhases: number }[];
        },
    );
    expect(data?.students.map((row) => row.id)).toEqual(ids);
    expect(data?.students.map((row) => row.completedPhases)).toEqual([
      ...Array(39).fill(1173),
      1172,
    ]);
  } else {
    const data = await readProgressReport(
      "rows",
      async (start) =>
        (await load(start)) as {
          rows: { studentId: string; cells: { completionStatus: string }[] }[];
        },
    );
    expect(data?.rows.map((row) => row.studentId)).toEqual(ids);
    expect(data?.rows.map((row) => row.cells[0].completionStatus)).toEqual([
      ...Array(39).fill("completed"),
      "in_progress",
    ]);
  }
  expect(reads.reduce((a, b) => a + b, 0)).toBe(46920);
  expect(Math.max(...reads)).toBeLessThanOrEqual(11730);
});

it("does not combine progress across changes in access, enrollment or lesson editions", async () => {
  const initial = {
    students: ["first"],
    reportStudentIds: ["first", "second"],
    reportVersionIds: ["v1"],
  };
  const later = { ...initial, students: ["second"] };
  for (const page of [
    null,
    { ...later, reportStudentIds: ["other", "second"] },
    { ...later, reportVersionIds: ["v2"] },
    { ...later, students: [] },
  ]) {
    expect(
      await readProgressReport("students", async (start) => (start ? page : initial)),
    ).toBeNull();
  }
  expect(initial.students).toEqual(["first"]);
});

it.each(["activity_submissions", "srs_review_log"])(
  "withholds the inactivity alert when recent %s rows cannot establish the last IM3 activity",
  async (table) => {
    const now = Date.now();
    const ctx = context("completed", false, (t) => {
      t[table] = Array.from({ length: 24 }, (_, i) => ({
        userId: studentId,
        studentId,
        submittedAt: now - i,
        submissionData: { status: "graded", artifact: { stage: "checkpoint" } },
        reviewedAt: now - i,
        evidence: { action: "teacher_reset" },
      }));
    });
    expect(await dashboard(ctx, { now })).toMatchObject({
      students: [{ inactive: false, lastActive: new Date(20).toISOString() }],
    });
  },
);

it.each(["im3", "precalc"])(
  "keeps other courses' submissions, sessions and reviews off the %s dashboard",
  async (courseKey) => {
    const now = Date.now();
    const ap = courseKey === "precalc";
    const ctx = context("completed", false, (t) => {
      t.classes[0].courseKey = courseKey;
      t.lessons[0].courseKey = courseKey;
      t.activity_submissions = [
        {
          userId: studentId,
          activityId: "other",
          ...(ap ? {} : { courseKey: "precalc" }),
          submittedAt: now,
          submissionData: { status: "graded" },
        },
        ...["checkpoint", "step", "retry"].map((stage) => ({
          userId: studentId,
          activityId: "integrated",
          submittedAt: now,
          submissionData: { status: "graded", artifact: { stage } },
        })),
      ];
      t.activities = [{ _id: "integrated", componentKey: "course-checkpoint" }];
      t.srs_cards = [
        { _id: "card", studentId, objectiveId: ap ? "im3" : "math.precalc.skill.1.1.intervals" },
      ];
      t.srs_review_log = [{ studentId, cardId: "card", reviewedAt: now }];
      if (ap) {
        t.study_sessions = [{ userId: studentId, endedAt: now }];
        t.srs_sessions = [{ studentId, completedAt: now, completedCards: 1 }];
      }
    });
    expect(
      await runQuery(getTeacherDashboardData, ctx, { userId, classId, courseKey, now }),
    ).toMatchObject({
      students: [{ inactive: true, lastActive: new Date(20).toISOString() }],
    });
  },
);

it.each(["im3", "precalc"])(
  "retains a recent %s submission before a newer checkpoint, AP draft and other course work",
  async (courseKey) => {
    const now = Date.now();
    const ctx = context("completed", false, (t) => {
      t.classes[0].courseKey = courseKey;
      t.lessons[0].courseKey = courseKey;
      const own = {
        userId: studentId,
        activityId: "own",
        courseKey: courseKey === "precalc" ? "precalc" : undefined,
        submittedAt: now - 100,
        submissionData: { status: "graded" },
      };
      t.activity_submissions = [
        own,
        {
          ...own,
          courseKey: courseKey === "precalc" ? undefined : "precalc",
          submittedAt: now - 50,
        },
        { ...own, courseKey: "precalc", submittedAt: now, submissionData: { status: "draft" } },
        {
          userId: studentId,
          activityId: "integrated",
          submittedAt: now,
          submissionData: { status: "graded", artifact: { stage: "checkpoint" } },
        },
      ];
      t.activities = [{ _id: "integrated", componentKey: "course-checkpoint" }];
    });
    expect(
      await runQuery(getTeacherDashboardData, ctx, { userId, classId, courseKey, now }),
    ).toMatchObject({
      students: [{ inactive: false, lastActive: new Date(now - 100).toISOString() }],
    });
  },
);

it.each(["im3", "precalc"])(
  "counts only the learner's own %s review when another card is missing or belongs to a peer",
  async (courseKey) => {
    const now = Date.now();
    const ctx = context("completed", false, (t) => {
      t.classes[0].courseKey = courseKey;
      t.lessons[0].courseKey = courseKey;
      const objectiveId = courseKey === "precalc" ? "math.precalc.skill.1.1.intervals" : "im3";
      t.srs_cards = [
        { _id: "mine", studentId, objectiveId },
        { _id: "another", studentId: "peer", objectiveId },
      ];
      t.srs_review_log = [
        { studentId, cardId: "mine", reviewedAt: now - 2 },
        { studentId, cardId: "another", reviewedAt: now - 1 },
        { studentId, cardId: "removed", reviewedAt: now },
      ];
    });
    expect(
      await runQuery(getTeacherDashboardData, ctx, { userId, classId, courseKey, now }),
    ).toMatchObject({
      students: [{ inactive: false, lastActive: new Date(now - 2).toISOString() }],
    });
  },
);

it.each(["im1", "im2"])(
  "counts only the selected course's phase activity in the %s dashboard",
  async (courseKey) => {
    const now = Date.now();
    const ctx = context("completed", false, (t) => {
      t.classes[0].courseKey = courseKey;
      t.lessons[0].courseKey = courseKey;
      t.study_sessions = [{ userId: studentId, endedAt: now }];
      t.activity_submissions = [
        {
          userId: studentId,
          activityId: "foreign",
          submittedAt: now,
          submissionData: { status: "graded" },
        },
      ];
    });
    expect(await runQuery(getTeacherDashboardData, ctx, { userId, courseKey, now })).toMatchObject({
      students: [{ id: studentId, lastActive: new Date(20).toISOString(), inactive: true }],
    });
  },
);

it("scopes recent IM3 practice to the requested student in the teacher's own class", async () => {
  const row = {
    id: "earlier:step-by-step-solver:graphing-quadratics-from-equation",
    attemptId: "one",
    answers: ["3"],
    correct: [false],
    submittedAt: 100,
    form: 0,
  };
  const ctx = twoClasses((t) => {
    t.im3_skill_attempts = [
      { ...row, userId: studentId },
      { ...row, userId: "peer", attemptId: "hidden" },
    ];
  });
  const result = await runQuery(getTeacherStudentDetail, ctx, {
    userId,
    studentId,
    classId,
    courseKey: "im3",
  });
  expect(result).toMatchObject({ status: "success", practice: [row] });
  expect(JSON.stringify(result)).not.toContain('"hidden"');
  const reads = vi.spyOn(ctx.db, "query");
  expect(
    await runQuery(getTeacherStudentDetail, ctx, {
      userId,
      studentId: "outsider",
      classId,
      courseKey: "im3",
    }),
  ).toEqual({ status: "not_found" });
  expect(reads.mock.calls.map(([name]) => name)).not.toContain("im3_skill_attempts");
  const other = context("completed", false, (t) => {
    t.classes[0].courseKey = "im2";
    t.im3_skill_attempts = [{ ...row, userId: studentId }];
    t.prerequisite_attempts = [
      { ...row, pair: "1012>630", stage: "check", userId: studentId, courseKey: "im2" },
      { ...row, pair: "32>774", stage: "retry", userId: studentId, courseKey: "im3" },
    ];
  });
  expect(
    await runQuery(getTeacherStudentDetail, other, {
      userId,
      studentId,
      classId,
      courseKey: "im2",
    }),
  ).toMatchObject({
    status: "success",
    practice: [],
    prerequisites: [{ pair: "1012>630", stage: "check" }],
  });
});
