import { describe, expect, it, vi } from "vitest";

type Row = { _id: string } & Record<string, unknown>;
type Handlers = Record<string, { _handler: (ctx: unknown, args: unknown) => Promise<unknown> }>;
const teacher = await vi.importActual<Handlers>("@/convex/teacher");
const srs = await vi.importActual<Handlers>("@/convex/srs");
const accounts = await vi.importActual<Handlers>("@/convex/auth");

function classroom() {
  const profiles = ["first", "next", "learner", "peer", "inactive", "foreign"].map(
    (_id, index) => ({
      _id,
      username: _id,
      organizationId: _id === "foreign" ? "elsewhere" : "school",
      role: index < 2 ? "teacher" : "student",
    }),
  );
  const tables: Record<string, Row[]> = {
    profiles,
    auth_credentials: profiles.map(({ _id, ...profile }) => ({
      ...profile,
      _id: "credential-" + _id,
      profileId: _id,
      isActive: _id !== "inactive",
    })),
    classes: ["first", "next"].map((teacherId) => ({
      _id: "class-" + teacherId,
      teacherId,
      archived: false,
    })),
    class_enrollments: ["learner", "peer", "inactive", "foreign"].map((studentId) => ({
      _id: "membership-" + studentId,
      studentId,
      classId: studentId === "peer" ? "class-next" : "class-first",
      status: "active",
      enrolledAt: 1,
    })),
    lessons: [{ _id: "lesson", title: "Income", unitNumber: 1, orderIndex: 1 }],
    lesson_versions: [{ _id: "version", lessonId: "lesson", status: "published", version: 1 }],
    phase_versions: [{ _id: "phase", lessonVersionId: "version", phaseNumber: 1 }],
    phase_sections: [
      {
        _id: "section",
        phaseVersionId: "phase",
        sectionType: "activity",
        content: { activityId: "check" },
      },
    ],
    activities: [{ _id: "check", componentKey: "multiple-choice", displayName: "Check" }],
    competency_standards: [{ _id: "standard", code: "A1", isActive: true }],
    lesson_standards: [
      { _id: "link", lessonVersionId: "version", standardId: "standard", isPrimary: true },
    ],
    student_competency: [
      {
        _id: "result",
        studentId: "learner",
        standardId: "standard",
        lastUpdated: 3,
        masteryLevel: 80,
      },
    ],
    student_progress: [
      {
        _id: "progress",
        userId: "learner",
        phaseId: "phase",
        updatedAt: 3,
        completedAt: 3,
        status: "completed",
      },
    ],
    activity_submissions: [
      {
        _id: "response",
        activityId: "check",
        userId: "learner",
        submittedAt: 3,
        score: 1,
        maxScore: 1,
        submissionData: {
          contractVersion: "practice.v1",
          activityId: "check",
          mode: "assessment",
          status: "graded",
          parts: [],
        },
      },
    ],
    srs_review_log: [
      {
        _id: "review",
        studentId: "learner",
        problemFamilyId: "classification",
        reviewedAt: 3,
        rating: "Good",
      },
    ],
  };
  const get = async (id: string) =>
    Object.values(tables)
      .flat()
      .find((row) => row._id === id) ?? null;
  const db = {
    get,
    query(table: string) {
      let rows = tables[table] ?? [];
      const index = {
        eq(key: string, value: unknown) {
          rows = rows.filter((row) => row[key] === value);
          return index;
        },
        gte(key: string, value: number) {
          rows = rows.filter((row) => Number(row[key]) >= value);
          return index;
        },
      };
      const result = {
        withIndex(_name: string, apply: (q: typeof index) => unknown) {
          apply(index);
          return result;
        },
        filter: () => result,
        order: () => result,
        collect: async () => rows,
        unique: async () => rows[0] ?? null,
        [Symbol.asyncIterator]: async function* () {
          yield* rows;
        },
      };
      return result;
    },
    patch: async (id: string, change: object) => Object.assign((await get(id))!, change),
  };
  const ctx = { db };
  const dashboard = (userId = "first") => teacher.getTeacherDashboardData._handler(ctx, { userId });
  const detail = (teacherId = "first") =>
    teacher.getSubmissionDetail._handler(ctx, {
      teacherId,
      studentId: "learner",
      lessonId: "lesson",
      studentName: "Learner",
    });
  const summary = (teacherId = "first") =>
    teacher.getLessonErrorSummary._handler(ctx, { teacherId, lessonId: "lesson" });
  return { tables, ctx, dashboard, detail, summary };
}

describe("Business Math teacher access", () => {
  it("shows only the current capstone defense in the assigned class without the teacher's notes", async () => {
    const { ctx, tables } = classroom();
    const key = "capstone-investor-ready-plan-project-evidence";
    Object.assign(tables.activities[0], {
      stableActivityId: key,
      componentKey: "spreadsheet-evaluator",
      props: { teacherReview: true, templateId: key },
    });
    tables.lessons[0].unitNumber = 9;
    const first = tables.activity_submissions[0];
    first.attemptOrdinal = 1;
    const workbook = {
      submissionId: "response",
      defense: { outcome: "revise", feedback: "Private comment" },
    };
    const attempt = {
      _id: "a",
      studentId: "learner",
      activityId: "check",
      attemptNumber: 1,
      submittedAt: 3,
      workbook,
    };
    tables.spreadsheet_submission_attempts = [attempt];
    const view = (userId = "first") =>
      teacher.getTeacherGradebookData._handler(ctx, { userId, unitNumber: 9 });
    const grade = (defenseStatus: string, score: number | null) => ({
      rows: [{ studentId: "learner", cells: [{ assessments: [{ defenseStatus, score }] }] }],
    });
    expect(await view()).toMatchObject(grade("revise", 1));
    expect(JSON.stringify(await view())).not.toContain("Private comment");
    expect(await view("next")).toMatchObject({
      rows: [{ studentId: "peer", cells: [{ assessments: [] }] }],
    });
    workbook.defense.outcome = "met";
    expect(await view()).toMatchObject(grade("met", 1));
    tables.activity_submissions.unshift({
      ...first,
      _id: "retake",
      attemptOrdinal: 2,
      submittedAt: 5,
      score: null,
      submissionData: { mode: "assessment", status: "submitted" },
    });
    const retake = {
      ...attempt,
      _id: "b",
      attemptNumber: 2,
      submittedAt: 5,
      workbook: { submissionId: "retake" },
    };
    tables.spreadsheet_submission_attempts.push(retake);
    expect(await view()).toMatchObject(grade("unrecorded", null));
    retake.workbook.submissionId = "response";
    expect(JSON.stringify(await view())).not.toContain("defenseStatus");
    retake.workbook.submissionId = "retake";
    retake.submittedAt = 2;
    expect(JSON.stringify(await view())).not.toContain("defenseStatus");
    retake.submittedAt = 5;
    tables.class_enrollments[0].enrolledAt = 6;
    expect(await view()).toMatchObject({ rows: [{ cells: [{ assessments: [] }] }] });
  });
  it("shows each active assigned student once in every class view", async () => {
    const { ctx, tables, dashboard, summary } = classroom();
    tables.classes.push({ _id: "second", teacherId: "first", archived: false });
    tables.class_enrollments.push({
      ...tables.class_enrollments[0],
      _id: "second-membership",
      classId: "second",
      enrolledAt: 10,
    });
    expect(await dashboard()).toMatchObject({ students: [{ id: "learner", completedPhases: 1 }] });
    for (const query of [
      teacher.getTeacherCourseOverviewData,
      teacher.getTeacherGradebookData,
      teacher.getTeacherCompetencyHeatmapData,
    ]) {
      expect(await query._handler(ctx, { userId: "first", unitNumber: 1 })).toMatchObject({
        rows: [{ studentId: "learner" }],
      });
    }
    expect(await summary()).toMatchObject({ lessonId: "lesson" });
    expect(await summary("next")).toBeNull();
    expect(
      await srs.getClassSrsHealth._handler(ctx, { userId: "first", classId: "class-first" }),
    ).toMatchObject({ totalStudents: 1 });
  });

  it("withdraws access on transfer and excludes results from before the new enrollment", async () => {
    const { ctx, tables, dashboard, detail, summary } = classroom();
    expect(await detail()).toMatchObject({
      phases: [{ status: "completed", evidence: [{ score: 1 }] }],
    });
    tables.class_enrollments[0].status = "withdrawn";
    tables.class_enrollments.push({
      ...tables.class_enrollments[0],
      _id: "transfer",
      classId: "class-next",
      status: "active",
      enrolledAt: 4,
    });
    expect(await dashboard()).toMatchObject({ students: [] });
    expect(await detail()).toBeNull();
    const args = { userId: "first", studentId: "learner" };
    expect(await teacher.getTeacherStudentDetail._handler(ctx, args)).toEqual({
      status: "not_found",
    });
    expect(await teacher.getTeacherStudentCompetencyDetail._handler(ctx, args)).toBeNull();
    expect(await detail("next")).toMatchObject({
      phases: [{ status: "not_started", evidence: [] }],
    });
    expect(await summary("next")).toBeNull();
    args.userId = "next";
    expect(await teacher.getTeacherStudentDetail._handler(ctx, args)).toMatchObject({
      snapshot: { completedPhases: 0 },
      units: [{ lessons: [{ completedPhases: 0 }] }],
    });
    expect(await teacher.getTeacherStudentCompetencyDetail._handler(ctx, args)).toMatchObject({
      competencies: [{ masteryLevel: null }],
    });
    expect(
      await teacher.getTeacherGradebookData._handler(ctx, { userId: "next", unitNumber: 1 }),
    ).toMatchObject({
      rows: [
        {
          studentId: "learner",
          cells: [{ masteryLevel: null, assessments: [], completionStatus: "not_started" }],
        },
        { studentId: "peer" },
      ],
    });
    expect(
      await srs.getWeakFamilies._handler(ctx, { userId: "next", classId: "class-next" }),
    ).toEqual([]);
    tables.activity_submissions[0].submittedAt = 4;
    expect(await detail("next")).toMatchObject({ phases: [{ evidence: [{ score: 1 }] }] });
    expect(await summary("next")).toMatchObject({ lessonId: "lesson" });
  });

  it("denies archived classes, future enrollments and inactive accounts", async () => {
    const { ctx, tables, dashboard, detail } = classroom();
    tables.classes[0].archived = true;
    expect(await detail()).toBeNull();
    await expect(
      srs.getStrugglingStudents._handler(ctx, { userId: "first", classId: "class-first" }),
    ).rejects.toThrow("Unauthorized");
    tables.classes[0].archived = false;
    tables.class_enrollments[0].enrolledAt = Number.MAX_SAFE_INTEGER;
    expect(await dashboard()).toMatchObject({ students: [] });
    tables.class_enrollments[0].enrolledAt = 1;
    tables.auth_credentials[2].isActive = false;
    expect(await detail()).toBeNull();
    await expect(
      srs.resetStudentCard._handler(ctx, {
        userId: "first",
        studentId: "learner",
        problemFamilyId: "classification",
      }),
    ).rejects.toThrow("Unauthorized");
    tables.auth_credentials[0].isActive = false;
    expect(await dashboard()).toBeNull();
    expect(await srs.getTeacherClasses._handler(ctx, { userId: "first" })).toEqual([]);
  });

  it("lets an administrator open the dashboard without exposing class results", async () => {
    const { tables, ctx, dashboard, detail } = classroom();
    tables.profiles[0].role = "admin";
    tables.auth_credentials[0].role = "admin";
    expect(await dashboard()).toMatchObject({ students: [] });
    expect(
      await teacher.getTeacherCourseOverviewData._handler(ctx, { userId: "first" }),
    ).toMatchObject({ rows: [] });
    expect(await detail()).toBeNull();
  });

  it("limits account changes and reactivation to the assigned teacher", async () => {
    const { ctx, dashboard, tables } = classroom();
    const args = { teacherProfileId: "next", studentProfileId: "learner" };
    expect(
      await accounts.updateStudentAccount._handler(ctx, { ...args, deactivate: true }),
    ).toMatchObject({ ok: false });
    expect(await accounts.resetStudentPassword._handler(ctx, args)).toMatchObject({ ok: false });
    args.teacherProfileId = "first";
    expect(
      await accounts.updateStudentAccount._handler(ctx, { ...args, deactivate: true }),
    ).toMatchObject({ ok: true });
    expect(await dashboard()).toMatchObject({ students: [] });
    expect(
      await accounts.updateStudentAccount._handler(ctx, { ...args, deactivate: false }),
    ).toMatchObject({ ok: true });
    expect(await dashboard()).toMatchObject({ students: [{ id: "learner" }] });
    tables.auth_credentials[0].isActive = false;
    expect(
      await accounts.updateStudentAccount._handler(ctx, { ...args, deactivate: true }),
    ).toMatchObject({ ok: false });
  });
});
