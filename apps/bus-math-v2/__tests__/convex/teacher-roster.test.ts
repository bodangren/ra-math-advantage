import { describe, expect, it, vi } from "vitest";

type Row = { _id: string } & Record<string, unknown>;
type Handlers = Record<string, { _handler: (ctx: unknown, args: unknown) => Promise<unknown> }>;
const teacher = await vi.importActual<Handlers>("@/convex/teacher");
const srs = await vi.importActual<Handlers>("@/convex/srs");
const accounts = await vi.importActual<Handlers>("@/convex/auth");

function classroom(onRead?: (table: string, row: Row) => void) {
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
    async delete(id: string) {
      tables.login_rate_limits = tables.login_rate_limits.filter((row) => row._id !== id);
    },
    query(table: string) {
      let rows = tables[table] ?? [];
      const index = {
        eq(key: string, value: unknown) {
          rows = rows.filter(
            (row) =>
              (key === "submissionData.mode"
                ? (row.submissionData as { mode: string }).mode
                : row[key]) === value,
          );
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
        collect: async () => {
          for (const row of rows) onRead?.(table, row);
          return rows;
        },
        unique: async () => rows[0] ?? null,
        first: async () => rows[0] ?? null,
        [Symbol.asyncIterator]: async function* () {
          for (const row of rows) {
            onRead?.(table, row);
            yield row;
          }
        },
      };
      return result;
    },
    insert: async (table: string, data: Record<string, unknown>) => {
      const rows = (tables[table] ??= []);
      const _id = table + "-" + rows.length;
      rows.push({ ...data, _id });
      return _id;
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
  it("loads only the activity title for each published teacher lesson link", async () => {
    const { ctx, tables } = classroom();
    tables.activities[0].props = { correctAnswer: "Private solution" };
    tables.phase_sections.push({
      _id: "later",
      phaseVersionId: "phase",
      sectionType: "activity",
      content: { activityId: "removed" },
    });
    const plan = (userId: string) =>
      teacher.getTeacherLessonMonitoringData._handler(ctx, {
        userId,
        unitNumber: 1,
        lessonId: "lesson",
      });
    expect(await plan("learner")).toEqual({ status: "unauthorized" });
    const result = await plan("first");
    expect(result).toMatchObject({
      phases: [
        {
          sections: [
            { activityTitle: "Check", content: { activityId: "check" } },
            { activityTitle: null },
          ],
        },
      ],
    });
    expect(JSON.stringify(result)).not.toContain("Private solution");
  });

  it("loads report names without reading progress or loading a roster for the school name", async () => {
    const { ctx, tables } = classroom();
    const read = vi.spyOn(ctx.db, "query");
    const load = (userId: string, includeStudents: boolean) =>
      teacher.getTeacherReportContext._handler(ctx, { userId, includeStudents });
    expect(await load("learner", true)).toBeNull();
    expect(await load("first", false)).toEqual({
      organizationName: "Your organization",
      students: [],
    });
    expect(read).not.toHaveBeenCalledWith("class_enrollments");
    expect(await load("first", true)).toEqual({
      organizationName: "Your organization",
      students: [{ id: "learner", username: "learner", displayName: null }],
    });
    tables.class_enrollments[0].classId = "class-next";
    expect(await load("first", true)).toMatchObject({ students: [] });
    for (const table of [
      "student_progress",
      "activity_submissions",
      "lessons",
      "lesson_versions",
      "phase_versions",
    ])
      expect(read).not.toHaveBeenCalledWith(table);
  });

  it.each(["getTeacherCourseOverviewData", "getTeacherDashboardData", "getTeacherGradebookData"])(
    "does not read spaced review submissions in %s",
    async (query) => {
      const seen: string[] = [];
      const { ctx, tables } = classroom((name, row) => {
        if (name === "activity_submissions") seen.push(row._id);
      });
      tables.activity_submissions.push({
        ...tables.activity_submissions[0],
        _id: "review",
        activityId: "practice",
        stableActivityId: "bm2-review-math.bm2.skill.1.3",
        submissionData: { mode: "independent_practice", status: "graded" },
      });
      await teacher[query]._handler(ctx, {
        userId: "first",
        unitNumber: 1,
        includeWorkbooks: true,
      });
      expect(seen).toEqual(["response"]);
    },
  );

  it("reads published independent work and assessments only for the requested unit", async () => {
    const seen: string[] = [];
    const { ctx, tables } = classroom((name, row) => {
      if (name === "activity_submissions") seen.push(row._id);
    });
    tables.activity_submissions.push({
      ...tables.activity_submissions[0],
      _id: "elsewhere",
      activityId: "other-unit",
    });
    tables.activity_submissions[0].submissionData = {
      mode: "independent_practice",
      status: "graded",
    };
    tables.phase_sections.push({ ...tables.phase_sections[0], _id: "second-link" });
    const result = await teacher.getTeacherGradebookData._handler(ctx, {
      userId: "first",
      unitNumber: 1,
    });
    expect(seen).toEqual(["response"]);
    expect(result).toMatchObject({ rows: [{ cells: [{ independentPractice: { score: 1 } }] }] });
  });

  it.each(["getTeacherCourseOverviewData", "getTeacherGradebookData"])(
    "keeps progress without loading activity details for drafts and prior enrollments in %s",
    async (query) => {
      const { ctx, tables } = classroom();
      const first = tables.activity_submissions[0];
      first.submittedAt = 0;
      tables.activity_submissions.push({
        ...first,
        _id: "draft",
        submittedAt: 3,
        submissionData: { mode: "assessment", status: "draft" },
      });
      const get = vi.spyOn(ctx.db, "get");
      const read = vi.spyOn(ctx.db, "query");
      const result = await teacher[query]._handler(ctx, { userId: "first", unitNumber: 1 });
      expect(result).toMatchObject({
        rows: [
          {
            studentId: "learner",
            cells: [
              query === "getTeacherCourseOverviewData"
                ? { completedLessons: 1, scores: [] }
                : { completionStatus: "completed", assessments: [] },
            ],
          },
        ],
      });
      expect(get).not.toHaveBeenCalledWith("check");
      // The unit uses the published links to limit the attempt reads.
      if (query === "getTeacherCourseOverviewData")
        expect(read).not.toHaveBeenCalledWith("phase_sections");
    },
  );

  it("bounds unit reads and one-lesson error checks to the selected curriculum", async () => {
    const { ctx, tables, summary } = classroom();
    tables.lessons.push({ ...tables.lessons[0], _id: "another", unitNumber: 2 });
    tables.lesson_versions.push({
      ...tables.lesson_versions[0],
      _id: "another-version",
      lessonId: "another",
    });
    const query = ctx.db.query;
    const scans: string[] = [];
    vi.spyOn(ctx.db, "query").mockImplementation((table) => {
      const result = query(table);
      const collect = result.collect;
      result.collect = async () => {
        const rows = await collect();
        if (rows.some((r) => r._id.startsWith("another"))) scans.push(table);
        return rows;
      };
      return result;
    });
    await teacher.getTeacherGradebookData._handler(ctx, { userId: "first", unitNumber: 1 });
    await teacher.getTeacherLessonMonitoringData._handler(ctx, {
      userId: "first",
      unitNumber: 1,
      lessonId: "lesson",
    });
    await summary();
    expect(scans).toEqual([]);
  });

  it("reads only the selected lesson when the student has a full year of work", async () => {
    const reads = {
      student_progress: 0,
      spreadsheet_submission_attempts: 0,
      activity_submissions: 0,
    };
    // The fixture counts index matches before a query applies any additional filter.
    const { tables, detail } = classroom((table) => {
      if (Object.hasOwn(reads, table)) reads[table as keyof typeof reads]++;
    });
    for (let i = 1; i < 508; i++)
      tables.student_progress.push({
        ...tables.student_progress[0],
        _id: "progress-" + i,
        phaseId: "phase-" + i,
      });
    for (let i = 1; i < 228; i++)
      tables.activity_submissions.push({
        ...tables.activity_submissions[0],
        _id: "response-" + i,
        activityId: "work-" + i,
      });
    tables.spreadsheet_submission_attempts = Array.from({ length: 100 }, (_, i) => ({
      _id: "attempt-" + i,
      studentId: "learner",
      activityId: "work-" + (i + 1),
      submittedAt: 4,
    }));
    tables.phase_sections.push({
      ...tables.phase_sections[0],
      _id: "second-link",
      content: { activityId: "work-1" },
    });
    expect(await detail()).toMatchObject({
      phases: [
        {
          status: "completed",
          evidence: [
            { attemptId: "attempt-0" },
            { submissionId: "response" },
            { submissionId: "response-1" },
          ],
        },
      ],
    });
    expect(reads).toEqual({
      student_progress: 1,
      spreadsheet_submission_attempts: 1,
      activity_submissions: 2,
    });
  });

  it("shows unit quiz history and only counts the latest score in both gradebooks and class errors", async () => {
    const { tables, detail, ctx, summary } = classroom();
    Object.assign(tables.lessons[0], { unitNumber: 2, orderIndex: 11, slug: "unit-2-lesson-11" });
    tables.phase_versions[0].phaseNumber = 2;
    tables.phase_sections[0].content = { activityId: "check", required: true };
    Object.assign(tables.activities[0], {
      componentKey: "comprehension-quiz",
      props: { maxAttempts: 2 },
      gradingConfig: { autoGrade: true, passingScore: 80, maxAttempts: 2 },
    });
    const row = tables.activity_submissions[0];
    const data = row.submissionData as object;
    tables.activity_submissions = [1, 2].map((n) => ({
      ...row,
      _id: "a" + n,
      _creationTime: n,
      submittedAt: 10 + n,
      score: n - 1,
      attemptOrdinal: n,
      retestGranted: n === 2,
      submissionData: { ...data, parts: [{ partId: "1", isCorrect: n === 2 }] },
    }));
    const grades = () =>
      Promise.all([
        teacher.getTeacherCourseOverviewData._handler(ctx, { userId: "first" }),
        teacher.getTeacherGradebookData._handler(ctx, { userId: "first", unitNumber: 2 }),
      ]);
    expect(await detail()).toMatchObject({
      phases: [
        {
          evidence: [
            { submissionId: "a1", attemptNumber: 1, score: 0 },
            {
              submissionId: "a2",
              attemptNumber: 2,
              score: 1,
              retest: { part: "Unit 2 quiz", status: "open" },
            },
          ],
        },
      ],
    });
    expect(await grades()).toMatchObject([
      { rows: [{ cells: [{ scores: [{ score: 1 }] }] }] },
      { rows: [{ cells: [{ assessments: [{ score: 1 }] }] }] },
    ]);
    const latest = {
      ...tables.activity_submissions[0],
      _id: "a3",
      _creationTime: 3,
      submittedAt: 13,
      attemptOrdinal: 3,
    };
    tables.activity_submissions.push(latest);
    const result = (await detail()) as { phases: { evidence: { retest?: unknown }[] }[] };
    expect(result.phases[0].evidence.map((e) => e.retest)).toEqual([
      undefined,
      undefined,
      { part: "Unit 2 quiz", status: "available" },
    ]);
    expect(await grades()).toMatchObject([
      { rows: [{ cells: [{ scores: [{ score: 0 }] }] }] },
      { rows: [{ cells: [{ assessments: [{ score: 0 }] }] }] },
    ]);
    expect(await summary()).toMatchObject({
      studentCount: 1,
      averageAccuracy: 0,
      partSummaries: [{ totalAttempts: 1 }],
    });
    tables.class_enrollments[0].enrolledAt = 14;
    const afterTransfer = (await detail()) as { transferredRetests: unknown };
    expect(afterTransfer).toMatchObject({ phases: [{ evidence: [] }], studentErrorSummary: null });
    expect(afterTransfer.transferredRetests).toEqual([
      { part: "Unit 2 quiz", status: "available", submissionId: "a3" },
    ]);
    tables.class_enrollments[0].enrolledAt = 13;
    expect(await detail()).toMatchObject({ phases: [{ evidence: [{ submissionId: "a3" }] }] });
    tables.phase_sections[0].content = { activityId: "check", required: false };
    expect(await detail()).toMatchObject({ phases: [{ evidence: [{ submissionId: "a3" }] }] });
  });

  it("requires current class workbook grades and flags ungraded attempts before a transfer", async () => {
    const { tables, detail } = classroom();
    Object.assign(tables.lessons[0], { orderIndex: 11, slug: "unit-1-lesson-11" });
    tables.phase_versions[0].phaseNumber = 2;
    tables.phase_sections[0].content = { activityId: "check", required: true };
    Object.assign(tables.activities[0], {
      componentKey: "spreadsheet-evaluator",
      props: { teacherReview: true },
    });
    const row = tables.activity_submissions[0];
    tables.activity_submissions = [1, 2, 3].map((n) => ({
      ...row,
      _id: "s" + n,
      attemptOrdinal: n,
      gradedBy: "first",
      submittedAt: 10 + n,
    }));
    const books = [1, 2, 3].map((n) => ({
      _id: "book" + n,
      _creationTime: n,
      activityId: "check",
      studentId: "learner",
      attemptNumber: n,
      submittedAt: 10 + n,
      spreadsheetData: [[{ value: n }]],
      workbook: {
        submissionId: "s" + n,
        rubric: [{ id: "r", description: "Test", points: 1, cells: ["A1"] }],
        decision: n > 1 ? "approve" : undefined,
      },
    }));
    tables.spreadsheet_submission_attempts = books;
    const states = async () =>
      (
        (await detail()) as { phases: { evidence: { retest?: unknown }[] }[] }
      ).phases[0].evidence.map((e) => e.retest);
    expect(await states()).toEqual([
      undefined,
      undefined,
      { part: "Unit 1 workbook", status: "pending" },
    ]);
    tables.class_enrollments[0].enrolledAt = 13;
    const afterTransfer = {
      part: "Unit 1 workbook",
      status: "available",
      previousClassPending: true,
    };
    expect(await states()).toEqual([afterTransfer]);
    books[2].workbook.decision = undefined;
    expect(await states()).toEqual([{ ...afterTransfer, status: "pending" }]);
    tables.class_enrollments[0].enrolledAt = 14;
    const transferred = (await detail()) as { transferredRetests: unknown };
    expect(transferred).toMatchObject({ phases: [{ evidence: [], spreadsheetData: null }] });
    expect(transferred.transferredRetests).toEqual([{ ...afterTransfer, submissionId: "s3" }]);
    tables.class_enrollments[0].enrolledAt = 1;
    books[2].workbook.decision = "approve";
    books[0].workbook.decision = "approve";
    expect(await detail()).toMatchObject({
      phases: [
        {
          evidence: [
            {},
            {},
            { submissionId: "s3", retest: { part: "Unit 1 workbook", status: "available" } },
          ],
        },
      ],
    });
    tables.activity_submissions[2].retestGranted = true;
    expect(await states()).toEqual([
      undefined,
      undefined,
      { part: "Unit 1 workbook", status: "open" },
    ]);
  });

  it("keeps creation order across activities and the latest grid on a retake", async () => {
    const { tables, detail } = classroom();
    tables.phase_sections.push({
      ...tables.phase_sections[0],
      _id: "second-link",
      content: { activityId: "second" },
    });
    tables.activity_submissions = [];
    tables.spreadsheet_submission_attempts = ["second", "check", "check"].map((activityId, i) => ({
      _id: "attempt-" + i,
      _creationTime: i + 1,
      studentId: "learner",
      activityId,
      submittedAt: 4 + i,
      attemptNumber: i === 2 ? 2 : 1,
      spreadsheetData: [[i]],
    }));
    expect(await detail()).toMatchObject({
      phases: [
        {
          spreadsheetData: [[2]],
          evidence: [
            { attemptId: "attempt-0" },
            { attemptId: "attempt-1" },
            { attemptId: "attempt-2" },
          ],
        },
      ],
    });
  });

  it("only reads submitted activity details for the current unit", async () => {
    const { ctx, tables } = classroom();
    tables.phase_sections.push({
      ...tables.phase_sections[0],
      _id: "other",
      content: { activityId: "unused" },
    });
    const read = vi.spyOn(ctx.db, "get");
    await teacher.getTeacherGradebookData._handler(ctx, { userId: "first", unitNumber: 1 });
    expect(read).toHaveBeenCalledWith("check");
    expect(read).not.toHaveBeenCalledWith("unused");
  });

  it("passes only the published numeric passing score to both gradebooks", async () => {
    const { ctx, tables } = classroom();
    const load = async () =>
      Promise.all([
        teacher.getTeacherCourseOverviewData._handler(ctx, { userId: "first" }),
        teacher.getTeacherGradebookData._handler(ctx, { userId: "first", unitNumber: 1 }),
      ]);
    tables.activities[0].gradingConfig = { autoGrade: true, passingScore: 80 };
    expect(await load()).toMatchObject([
      { rows: [{ cells: [{ scores: [{ passingScore: 80 }] }] }] },
      { rows: [{ cells: [{ assessments: [{ passingScore: 80 }] }] }] },
    ]);
    tables.activities[0].gradingConfig = { passingScore: "80" };
    expect(JSON.stringify(await load())).not.toContain("passingScore");
  });
  it("keeps scores in creation order when only the first activity has a stable ID", async () => {
    const { ctx, tables } = classroom();
    tables.phase_sections.push({
      ...tables.phase_sections[0],
      _id: "second",
      content: { activityId: "book" },
    });
    tables.activities.push({
      _id: "book",
      componentKey: "spreadsheet-evaluator",
      props: { teacherReview: true },
      displayName: "Journal",
    });
    // The index returns the workbook without a stable ID before the earlier quiz.
    Object.assign(tables.activity_submissions[0], { _creationTime: 1, stableActivityId: "quiz" });
    tables.activity_submissions.unshift({
      ...tables.activity_submissions[0],
      _id: "entry",
      activityId: "book",
      _creationTime: 2,
      stableActivityId: undefined,
      gradedBy: "first",
    });
    expect(
      await teacher.getTeacherCourseOverviewData._handler(ctx, { userId: "first" }),
    ).toMatchObject({
      rows: [{ cells: [{ scores: [{ title: "Check" }, { title: "Journal" }] }] }],
    });
  });

  it("identifies pending independent explanations without making the automatic score a grade", async () => {
    const { ctx, tables } = classroom();
    const key = "unit-1-lesson-1-accounting-equation-event-independent";
    Object.assign(tables.activities[0], {
      componentKey: "accounting-equation-event",
      stableActivityId: key,
    });
    const first = tables.activity_submissions[0];
    Object.assign(first, {
      stableActivityId: key,
      submissionData: { mode: "independent_practice", status: "graded" },
    });
    const course = () => teacher.getTeacherCourseOverviewData._handler(ctx, { userId: "first" });
    const unit = () =>
      teacher.getTeacherGradebookData._handler(ctx, { userId: "first", unitNumber: 1 });
    expect(await course()).toMatchObject({
      rows: [{ cells: [{ pendingExplanation: true, scores: [] }] }],
    });
    expect(await unit()).toMatchObject({
      rows: [{ cells: [{ independentPractice: { pendingReview: true, score: null } }] }],
    });
    first.gradedBy = "first";
    expect(JSON.stringify(await course())).not.toContain('"pendingExplanation":true');
    expect(await unit()).toMatchObject({
      rows: [{ cells: [{ independentPractice: { score: 1 } }] }],
    });
  });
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
    first.gradedBy = "first";
    const course = () => teacher.getTeacherCourseOverviewData._handler(ctx, { userId: "first" });
    expect(await view()).toMatchObject(grade("revise", 1));
    expect(await course()).toMatchObject({ rows: [{ cells: [{ defenseStatus: "revise" }] }] });
    expect(JSON.stringify(await course())).not.toContain("Private comment");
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
    expect(await course()).toMatchObject({
      rows: [{ cells: [{ defenseStatus: "unrecorded", pendingWorkbooks: 1 }] }],
    });
    retake.workbook.submissionId = "response";
    expect(JSON.stringify(await view())).not.toContain("defenseStatus");
    retake.workbook.submissionId = "retake";
    retake.submittedAt = 2;
    expect(JSON.stringify(await view())).not.toContain("defenseStatus");
    retake.submittedAt = 5;
    tables.class_enrollments[0].enrolledAt = 6;
    expect(await view()).toMatchObject({ rows: [{ cells: [{ assessments: [] }] }] });
  });
  it("keeps current lessons, pending attempts, confirmed scores and standards separate", async () => {
    const { ctx, tables } = classroom();
    const load = async () =>
      (
        (await teacher.getTeacherCourseOverviewData._handler(ctx, { userId: "first" })) as {
          rows: { cells: unknown[] }[];
        }
      ).rows[0].cells[0];
    tables.lesson_standards = [];
    tables.lesson_versions.push({
      _id: "past",
      lessonId: "lesson",
      status: "published",
      version: 0,
    });
    tables.phase_versions.push({ _id: "archived", lessonVersionId: "past", phaseNumber: 1 });
    tables.phase_sections.push({
      ...tables.phase_sections[0],
      _id: "another",
      content: { activityId: "book" },
    });
    tables.activities.push({
      _id: "book",
      displayName: "Ledger",
      componentKey: "spreadsheet-evaluator",
      props: { teacherReview: true },
    });
    const book = (attemptOrdinal: number, status: string) => ({
      _id: "submitted" + attemptOrdinal,
      userId: "learner",
      activityId: "book",
      attemptOrdinal,
      submittedAt: attemptOrdinal + 5,
      submissionData: { mode: "assessment", status, answers: { b1: "private work" } },
      score: 5,
      maxScore: 10,
    });
    tables.activity_submissions.push(
      book(1, "submitted"),
      book(2, "submitted"),
      book(3, "draft"),
      { ...book(4, "submitted"), submittedAt: 0 },
      { ...book(5, "submitted"), userId: "peer" },
    );
    // A preliminary grade cannot remove the work from either teacher filter.
    tables.activity_submissions[1] = book(1, "graded");
    const quiz = { title: "Check", score: 1, maxScore: 1 };
    expect(await load()).toMatchObject({
      avgMastery: null,
      completedLessons: 1,
      totalLessons: 1,
      pendingWorkbooks: 2,
      scores: [quiz],
    });
    expect(JSON.stringify(await load())).not.toContain("private work");
    tables.activity_submissions[2] = {
      ...book(2, "graded"),
      score: 0,
      gradedAt: 12,
      gradedBy: "first",
    };
    const scores = [quiz, { title: "Ledger", score: 0, maxScore: 10 }];
    expect(await load()).toMatchObject({ pendingWorkbooks: 1, scores });
    const unit = () =>
      teacher.getTeacherGradebookData._handler(ctx, { userId: "first", unitNumber: 1 });
    expect(await unit()).toMatchObject({
      rows: [
        {
          cells: [
            {
              assessments: expect.arrayContaining([
                expect.objectContaining({ activityId: "book", score: 0, hasPendingWorkbook: true }),
              ]),
            },
          ],
        },
      ],
    });
    tables.activity_submissions[1] = { ...book(1, "graded"), gradedAt: 18, gradedBy: "first" };
    expect(await load()).toMatchObject({ pendingWorkbooks: 0, scores });
    tables.activity_submissions.push(book(6, "submitted"));
    expect(await load()).toMatchObject({ pendingWorkbooks: 1, scores: [quiz] });
    tables.phase_versions.push({ _id: "second", lessonVersionId: "version", phaseNumber: 2 });
    expect(await load()).toMatchObject({ completedLessons: 0, totalLessons: 1 });
    tables.class_enrollments[0].enrolledAt = 20;
    expect(await load()).toMatchObject({ completedLessons: 0, pendingWorkbooks: 0, scores: [] });
    tables.lesson_versions.push({
      _id: "replacement",
      lessonId: "lesson",
      status: "published",
      version: 2,
    });
    tables.class_enrollments[0].enrolledAt = 1;
    expect(await load()).toMatchObject({ completedLessons: 0, pendingWorkbooks: 0, scores: [] });
  });

  it("counts each open workbook once across classes, even after the lesson changes", async () => {
    const { ctx, tables } = classroom();
    tables.classes[0].name = "Morning";
    tables.classes.push({
      _id: "afternoon",
      teacherId: "first",
      archived: false,
      name: "Afternoon",
    });
    tables.class_enrollments.push({
      ...tables.class_enrollments[0],
      _id: "extra",
      classId: "afternoon",
      enrolledAt: 4,
    });
    tables.activities.push({
      _id: "older",
      componentKey: "spreadsheet-evaluator",
      props: { teacherReview: true },
    });
    const submitted = {
      ...tables.activity_submissions[0],
      activityId: "older",
      submissionData: { mode: "assessment", status: "submitted" },
    };
    tables.activity_submissions.push(
      { ...submitted, _id: "open" },
      { ...submitted, _id: "retake", submittedAt: 6 },
      { ...submitted, _id: "pre-enrollment", submittedAt: 0 },
      { ...submitted, _id: "other-class", userId: "peer" },
      { ...submitted, _id: "other-activity", activityId: "check" },
      { ...submitted, _id: "draft", submissionData: { mode: "assessment", status: "draft" } },
      {
        ...submitted,
        _id: "practice",
        submissionData: { mode: "guided_practice", status: "submitted" },
      },
    );
    const load = () =>
      teacher.getTeacherDashboardData._handler(ctx, { userId: "first", includeWorkbooks: true });
    expect(await load()).toMatchObject({
      students: [
        {
          id: "learner",
          classes: [
            { id: "class-first", name: "Morning" },
            { id: "afternoon", name: "Afternoon" },
          ],
          pendingWorkbooks: 2,
        },
      ],
    });
    await ctx.db.patch("open", { submissionData: { mode: "assessment", status: "graded" } });
    expect(await load()).toMatchObject({ students: [{ pendingWorkbooks: 2 }] });
    await ctx.db.patch("open", { gradedBy: "first" });
    expect(await load()).toMatchObject({ students: [{ pendingWorkbooks: 1 }] });
    tables.classes[0].archived = true;
    expect(await load()).toMatchObject({
      students: [{ classes: [{ id: "afternoon" }], pendingWorkbooks: 1 }],
    });
    tables.class_enrollments.at(-1)!.status = "withdrawn";
    expect(await load()).toMatchObject({ students: [] });
  });

  it("counts an unconfirmed workbook the same way on the dashboard and in the gradebook", async () => {
    const { ctx, tables } = classroom();
    Object.assign(tables.activities[0], {
      componentKey: "spreadsheet-evaluator",
      props: { teacherReview: true },
    });
    const query = { userId: "first", includeWorkbooks: true };
    expect(await teacher.getTeacherDashboardData._handler(ctx, query)).toMatchObject({
      students: [{ pendingWorkbooks: 1 }],
    });
    tables.activity_submissions[0].gradedBy = "first";
    expect(await teacher.getTeacherDashboardData._handler(ctx, query)).toMatchObject({
      students: [{ pendingWorkbooks: 0 }],
    });
  });

  it("reads 2,175 pending submissions in class groups and rechecks transfers", async () => {
    const { ctx, tables } = classroom();
    tables.activities.push({
      _id: "workbook",
      componentKey: "spreadsheet-evaluator",
      props: { teacherReview: true },
    });
    for (let n = 0; n < 25; n++) {
      const id = n === 0 ? "learner" : "member" + n;
      if (n) {
        tables.profiles.push({ ...tables.profiles[2], _id: id, username: id });
        tables.auth_credentials.push({
          ...tables.auth_credentials[2],
          _id: "cred" + n,
          profileId: id,
        });
        tables.class_enrollments.push({
          ...tables.class_enrollments[0],
          _id: "en" + n,
          studentId: id,
        });
      }
      for (let a = 0; a < 87; a++)
        tables.activity_submissions.push({
          _id: id + "-" + a,
          userId: id,
          activityId: "workbook",
          submittedAt: 3,
          submissionData: { mode: "assessment", status: "submitted" },
        });
    }
    const load = async (studentIds?: string[]) =>
      (await teacher.getTeacherDashboardData._handler(ctx, {
        userId: "first",
        includeWorkbooks: true,
        studentIds,
      })) as { students: { id: string; pendingWorkbooks: number }[]; groups: string[][] };
    const first = await load();
    expect(first.students).toHaveLength(5);
    expect(first.groups).toHaveLength(4);
    const rows = [...first.students];
    const read = vi.spyOn(ctx.db, "get");
    const profiles = tables.profiles.filter((p) => p.role === "student").map((p) => p._id);
    for (const ids of first.groups) {
      read.mockClear();
      rows.push(...(await load(ids)).students);
      expect(read.mock.calls.filter(([id]) => profiles.includes(id))).toHaveLength(5);
    }
    expect(new Set(rows.map((row) => row.id)).size).toBe(25);
    expect(rows.reduce((total, s) => total + s.pendingWorkbooks, 0)).toBe(2175);
    tables.classes[0].archived = true;
    expect((await load(first.groups[0])).students).toHaveLength(0);
  });

  it.each(["getTeacherCourseOverviewData", "getTeacherGradebookData"])(
    "bounds full class reads and rechecks each assigned roster group in %s",
    async (query) => {
      const { ctx, tables } = classroom();
      for (let i = 0; i < 24; i++) {
        const id = "p" + i;
        tables.profiles.push({ ...tables.profiles[2], _id: id, username: id });
        tables.auth_credentials.push({
          ...tables.auth_credentials[2],
          _id: "cred" + id,
          profileId: id,
        });
        tables.class_enrollments.push({
          ...tables.class_enrollments[0],
          _id: "en" + id,
          studentId: id,
        });
      }
      const load = async (studentIds?: string[]) =>
        (await teacher[query]._handler(ctx, {
          unitNumber: 1,
          userId: "first",
          studentIds,
        })) as { rows: { studentId: string }[]; groups: string[][] };
      const first = await load();
      expect(first.rows).toHaveLength(5);
      expect(first.groups).toHaveLength(4);
      const read = vi.spyOn(ctx.db, "get");
      const profiles = tables.profiles.filter((p) => p.role === "student").map((p) => p._id);
      const ids = first.rows.map((r) => r.studentId);
      for (const group of first.groups) {
        expect(group).toHaveLength(5);
        read.mockClear();
        const batch = await load(group);
        expect(read.mock.calls.filter(([id]) => profiles.includes(id))).toHaveLength(5);
        ids.push(...batch.rows.map((r) => r.studentId));
      }
      expect(new Set(ids).size).toBe(25);
      expect((await load([...ids, "peer"])).rows).toHaveLength(5);
      expect(
        (await load(["learner", "learner", "peer", "inactive", "foreign"])).rows.map(
          (row) => row.studentId,
        ),
      ).toEqual(["learner"]);
      tables.class_enrollments[0].classId = "class-next";
      expect((await load(["learner"])).rows).toHaveLength(0);
      tables.classes[0].archived = true;
      expect((await load(["learner", "peer", "foreign", "inactive"])).rows).toHaveLength(0);
    },
  );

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

  it("shows only deliberately deactivated students still assigned to this teacher and preserves their prior progress", async () => {
    const { ctx, tables } = classroom();
    const overview = async (userId: string) =>
      (await teacher.getTeacherDashboardData._handler(ctx, { userId, includeWorkbooks: true })) as {
        deactivated: unknown[];
        students: unknown[];
      };
    const update = async (
      teacherProfileId: string,
      studentProfileId: string,
      deactivate: boolean,
    ) =>
      accounts.updateStudentAccount._handler(ctx, {
        teacherProfileId,
        studentProfileId,
        deactivate,
      });
    expect((await overview("first")).deactivated).toEqual([]);
    expect(await update("first", "inactive", false)).toMatchObject({ ok: false });
    expect(await update("first", "learner", true)).toMatchObject({ ok: true });
    const removed = await overview("first");
    expect(removed.students).toEqual([]);
    expect(removed.deactivated).toEqual([
      { id: "learner", username: "learner", displayName: "learner" },
    ]);
    expect((await overview("next")).deactivated).toEqual([]);
    expect(await update("next", "learner", false)).toMatchObject({ ok: false });
    tables.class_enrollments[0].status = "withdrawn";
    expect((await overview("first")).deactivated).toEqual([]);
    expect(await update("first", "learner", false)).toMatchObject({ ok: false });
    tables.class_enrollments[0].status = "active";
    expect(await update("first", "learner", false)).toMatchObject({ ok: true });
    expect(await overview("first")).toMatchObject({
      students: [{ id: "learner", completedPhases: 1 }],
      deactivated: [],
    });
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

it("labels a reset card with the assigned class and school", async () => {
  const { ctx, tables } = classroom();
  tables.organizations = [{ _id: "school", name: "North" }];
  tables.classes[0].name = "Morning";
  tables.login_rate_limits = [
    { _id: "one", username: "learner" },
    { _id: "two", username: "other" },
  ];
  await accounts.resetStudentPassword._handler(ctx, {
    teacherProfileId: "next",
    studentProfileId: "learner",
  });
  expect(tables.login_rate_limits).toHaveLength(2);
  const result = await accounts.resetStudentPassword._handler(ctx, {
    teacherProfileId: "first",
    studentProfileId: "learner",
  });
  expect(result).toMatchObject({ ok: true, className: "Morning", organizationName: "North" });
  expect(tables.login_rate_limits).toEqual([{ _id: "two", username: "other" }]);
});

describe("first Daily Practice assignment", () => {
  const assignment = { userId: "first", classId: "class-first", problemFamilyId: "classification" };
  it("creates schedules once for active assigned students and preserves previous work", async () => {
    const { ctx, tables } = classroom();
    const assign = () => srs.assignDailyPractice._handler(ctx, assignment);
    expect(await assign()).toMatchObject({ affectedCount: 1 });
    expect(tables.srs_cards).toMatchObject([
      { studentId: "learner", problemFamilyId: "classification", reps: 0 },
    ]);
    const card = tables.srs_cards[0];
    Object.assign(card, {
      reps: 3,
      stability: 5,
      lastSubmissionKey: "already-saved",
      dueDate: "2099-01-01T00:00:00.000Z",
    });
    const previous = { ...card };
    expect(await assign()).toMatchObject({ affectedCount: 0 });
    expect(tables.srs_cards).toEqual([previous]);
    expect(await srs.bumpFamilyPriority._handler(ctx, assignment)).toMatchObject({
      affectedCount: 1,
    });
    expect(card.dueDate).not.toBe(previous.dueDate);
    expect(card).toMatchObject({ reps: 3, stability: 5, lastSubmissionKey: "already-saved" });
    expect(tables.srs_review_log).toHaveLength(1);
    expect(tables.learning_evidence).toBeUndefined();
    expect(
      await srs.resetStudentCard._handler(ctx, {
        userId: "first",
        studentId: "learner",
        problemFamilyId: "classification",
      }),
    ).toMatchObject({ success: true });
    expect(card.reps).toBe(0);
    expect(card.lastSubmissionKey).toBeUndefined();
  });
  it("blocks other teachers, future enrollments and withdrawn accounts", async () => {
    const { ctx, tables } = classroom();
    await expect(
      srs.assignDailyPractice._handler(ctx, { ...assignment, userId: "next" }),
    ).rejects.toThrow("Unauthorized");
    tables.class_enrollments[0].enrolledAt = Number.MAX_SAFE_INTEGER;
    expect(await srs.assignDailyPractice._handler(ctx, assignment)).toMatchObject({
      affectedCount: 0,
    });
    tables.class_enrollments[0].enrolledAt = 1;
    tables.class_enrollments[0].status = "withdrawn";
    expect(await srs.assignDailyPractice._handler(ctx, assignment)).toMatchObject({
      affectedCount: 0,
    });
    tables.classes[0].archived = true;
    await expect(srs.assignDailyPractice._handler(ctx, assignment)).rejects.toThrow("Unauthorized");
    expect(tables.srs_cards).toBeUndefined();
  });
});

describe("lesson class results", () => {
  it("keeps a later draft out of submission detail without hiding the latest submitted attempt", async () => {
    const { tables, detail } = classroom();
    const row = tables.activity_submissions[0];
    tables.activity_submissions.push({
      ...row,
      _id: "draft",
      submittedAt: 6,
      submissionData: {
        contractVersion: "practice.v1",
        activityId: "check",
        mode: "assessment",
        status: "draft",
        parts: [],
      },
    });
    expect(await detail()).toMatchObject({
      phases: [{ evidence: [{ submissionId: "response", score: 1 }] }],
    });
    tables.activity_submissions.shift();
    expect(await detail()).toMatchObject({ phases: [{ evidence: [] }] });
  });
  it("counts each assigned student once for the lesson and each mistake across two activities", async () => {
    const { tables, summary } = classroom();
    tables.class_enrollments[1].classId = "class-first";
    tables.profiles[2].displayName = "Ada North";
    tables.activities.push({
      _id: "second",
      componentKey: "accounting-equation-event",
      displayName: "Record effects",
    });
    tables.phase_sections.push({
      ...tables.phase_sections[0],
      _id: "link2",
      content: { activityId: "second" },
    });
    tables.activity_submissions = ["learner", "peer", "inactive", "foreign"].flatMap((userId) =>
      ["check", "second"].map((activityId) => ({
        _id: userId + activityId,
        stableActivityId:
          activityId === "second"
            ? "unit-1-lesson-1-accounting-equation-event-independent"
            : "quiz",
        userId,
        activityId,
        submittedAt: 5,
        attemptOrdinal: 2,
        submissionData: {
          contractVersion: "practice.v1",
          activityId,
          status: "graded",
          mode: "independent_practice",
          parts: [
            {
              partId: "q1",
              isCorrect: activityId === "second",
              misconceptionTags: activityId === "second" ? [] : ["classification-error"],
            },
            ...(activityId === "second"
              ? [{ partId: "explanation", rawAnswer: "private response" }]
              : []),
          ],
        },
      })),
    );
    const first = tables.activity_submissions[0];
    for (const status of ["draft", "graded"])
      tables.activity_submissions.push({
        ...first,
        _id: status,
        submittedAt: 9,
        attemptOrdinal: status === "draft" ? 3 : 1,
        submissionData: {
          contractVersion: "practice.v1",
          activityId: "check",
          status,
          mode: "assessment",
          parts: [{ partId: "q1", isCorrect: true }],
        },
      });
    const result = await summary();
    expect(result).toMatchObject({
      studentCount: 2,
      pendingCount: 2,
      averageAccuracy: 0.5,
      topMisconceptions: [
        { tag: "classification-error", count: 2, affectedStudents: ["learner", "peer"] },
      ],
      partSummaries: [
        {
          activityTitle: "Check",
          questionNumber: 1,
          totalAttempts: 2,
          correctCount: 0,
          missedStudents: [
            { id: "learner", name: "Ada North" },
            { id: "peer", name: "peer" },
          ],
        },
        {
          activityTitle: "Record effects",
          questionNumber: 1,
          totalAttempts: 2,
          correctCount: 2,
          missedStudents: [],
        },
      ],
    });
    expect(JSON.stringify(result)).not.toMatch(/private response|inactive|foreign/);
  });

  it.each([
    ["$1,750", "What is gross pay?", 1750],
    ["＄１，７５０", "What is gross pay?", 1750],
    ["25 %", "What percentage comes from the owner?", 25],
  ] as const)(
    "uses saved amount %s for server-scored quizzes without per-question marks",
    async (amount, text, correctAnswer) => {
      const { tables, summary } = classroom();
      Object.assign(tables.activities[0], {
        componentKey: "comprehension-quiz",
        gradingConfig: { autoGrade: true },
        props: {
          questions: [
            { id: "first", text, correctAnswer },
            { id: "second", correctAnswer: "Equipment" },
          ],
        },
      });
      Object.assign(tables.activity_submissions[0], {
        maxScore: 2,
        submissionData: {
          contractVersion: "practice.v1",
          activityId: "check",
          mode: "assessment",
          status: "graded",
          answers: { first: amount, second: "Liability" },
          parts: [{ partId: "first" }, { partId: "second" }],
        },
      });
      const result = await summary();
      expect(result).toMatchObject({
        studentCount: 1,
        averageAccuracy: 0.5,
        pendingCount: 0,
        partSummaries: [
          { questionNumber: 1, correctCount: 1, missedStudents: [] },
          { questionNumber: 2, correctCount: 0, missedStudents: [{ id: "learner" }] },
        ],
      });
      expect(JSON.stringify(result)).not.toMatch(/Equipment|Liability/);
      tables.activity_submissions[0].score = 2;
      expect(await summary()).toMatchObject({
        averageAccuracy: null,
        pendingCount: 0,
        partSummaries: [],
      });
    },
  );

  it("counts a submitted workbook once and excludes all unconfirmed marks", async () => {
    const { tables, summary } = classroom();
    Object.assign(tables.activities[0], {
      componentKey: "spreadsheet-evaluator",
      props: { teacherReview: true },
    });
    const row = tables.activity_submissions[0];
    const data = {
      contractVersion: "practice.v1",
      activityId: "check",
      mode: "assessment",
      status: "submitted",
      parts: [{ partId: "check", isCorrect: false }],
    };
    row.submissionData = data;
    tables.phase_sections.push({ ...tables.phase_sections[0], _id: "duplicate" });
    tables.spreadsheet_submission_attempts = [
      {
        _id: "sheet",
        workbook: { submissionId: row._id },
        activityId: "check",
        userId: row.userId,
      },
    ];
    expect(await summary()).toMatchObject({
      studentCount: 1,
      pendingCount: 1,
      averageAccuracy: null,
      partSummaries: [],
    });
    data.status = "graded";
    expect(await summary()).toMatchObject({
      pendingCount: 1,
      averageAccuracy: null,
      partSummaries: [],
    });
    data.status = "submitted";
    tables.activity_submissions.push({ ...row, _id: "retake", submittedAt: 6 });
    expect(await summary()).toMatchObject({
      studentCount: 1,
      pendingCount: 2,
      averageAccuracy: null,
      partSummaries: [],
    });
    tables.activity_submissions.pop();
    data.status = "returned";
    data.parts = [];
    expect(await summary()).toMatchObject({
      pendingCount: 0,
      averageAccuracy: null,
      partSummaries: [],
    });
    data.status = "graded";
    row.gradedBy = "first";
    expect(await summary()).toMatchObject({
      pendingCount: 0,
      averageAccuracy: null,
      partSummaries: [],
    });
  });

  it("separates pending, returned, approved and unscored answers and omits drafts and worked examples", async () => {
    const { tables, summary } = classroom();
    tables.activities[0].componentKey = "accounting-equation-event";
    tables.activity_submissions[0].stableActivityId =
      "unit-1-lesson-1-accounting-equation-event-independent";
    const data = {
      contractVersion: "practice.v1",
      activityId: "check",
      mode: "independent_practice",
      status: "graded",
      parts: [{ partId: "explanation" }],
    };
    tables.activity_submissions[0].submissionData = data;
    expect(await summary()).toMatchObject({
      averageAccuracy: null,
      pendingCount: 1,
      partSummaries: [],
    });
    data.mode = "guided_practice";
    tables.activity_submissions[0].stableActivityId =
      "unit-1-lesson-1-accounting-equation-event-guided";
    expect(await summary()).toMatchObject({
      averageAccuracy: null,
      pendingCount: 0,
      partSummaries: [],
    });
    data.status = "submitted";
    expect(await summary()).toMatchObject({
      averageAccuracy: null,
      pendingCount: 0,
      partSummaries: [],
    });
    data.mode = "independent_practice";
    tables.activity_submissions[0].stableActivityId =
      "unit-1-lesson-1-accounting-equation-event-independent";
    data.status = "returned";
    expect(await summary()).toMatchObject({
      averageAccuracy: null,
      pendingCount: 0,
      partSummaries: [],
    });
    data.status = "graded";
    Object.assign(data.parts[0], { isCorrect: true });
    expect(await summary()).toMatchObject({ averageAccuracy: 1, pendingCount: 0 });

    data.status = "draft";
    expect(await summary()).toBeNull();
    data.status = "graded";
    data.mode = "worked_example";
    expect(await summary()).toBeNull();
  });
});

it("reads only the confirmed Week 12 reflection for the matching attempt", async () => {
  const { ctx, tables } = classroom();
  const key = "capstone-week-12-project-evidence";
  Object.assign(tables.activities[0], {
    stableActivityId: key,
    componentKey: "spreadsheet-evaluator",
    props: { teacherReview: true, templateId: key },
  });
  Object.assign(tables.lessons[0], { unitNumber: 9, orderIndex: 12 });
  const first = tables.activity_submissions[0];
  Object.assign(first, { attemptOrdinal: 1, gradedBy: "first", score: 7.5, maxScore: 11 });
  const workbook = {
    submissionId: "response",
    decision: "override",
    criteria: [{ id: "reflection", points: 1 }],
    finalCriteria: [
      { id: "reflection", points: 0.5 },
      { id: "draft", points: 7 },
    ],
    studentFeedback: "Private notes",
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
  const view = () =>
    teacher.getTeacherGradebookData._handler(ctx, { userId: "first", unitNumber: 9 });
  expect(await view()).toMatchObject({
    rows: [
      {
        cells: [{ assessments: [{ approvedTemplate: key, reflectionPoints: 0.5 }] }],
        capstone: { missingReflection: false },
      },
    ],
  });
  expect(JSON.stringify(await view())).not.toMatch(/Private notes|finalCriteria/);
  attempt.submittedAt = 2;
  expect(await view()).toMatchObject({ rows: [{ capstone: { missingReflection: true } }] });
  attempt.submittedAt = 3;
  workbook.finalCriteria = [];
  expect(await view()).toMatchObject({ rows: [{ capstone: { missingReflection: true } }] });
  first.gradedBy = undefined;
  expect(JSON.stringify(await view())).not.toMatch(/approvedTemplate|reflectionPoints/);
  expect(await view()).toMatchObject({
    rows: [{ cells: [{ assessments: [{ status: "submitted", score: null }] }] }],
  });
});

it("requires both the assigned presentation ID and a confirmed teacher score", async () => {
  const { ctx, tables } = classroom();
  Object.assign(tables.activities[0], {
    componentKey: "spreadsheet-evaluator",
    displayName: "Live pitch and final reflection",
    props: { teacherReview: true, templateId: "capstone-presentation-record" },
  });
  Object.assign(tables.lessons[0], { unitNumber: 9, orderIndex: 13 });
  const first = tables.activity_submissions[0];
  Object.assign(first, { score: 12, maxScore: 15 });
  const view = () =>
    teacher.getTeacherGradebookData._handler(ctx, { userId: "first", unitNumber: 9 });
  const grade = (presentation: number | null) => ({
    rows: [{ capstone: { presentation, final: null } }],
  });
  expect(await view()).toMatchObject(grade(null));
  first.gradedBy = "first";
  expect(await view()).toMatchObject(grade(null));
  tables.activities[0].stableActivityId = "capstone-presentation-record";
  expect(await view()).toMatchObject(grade(12));
  tables.activities[0].stableActivityId = "another-workbook";
  expect(await view()).toMatchObject(grade(null));
});

it("rejects a password change verified before a teacher reset", async () => {
  const { ctx, tables } = classroom();
  const row = tables.auth_credentials.find((r) => r.profileId === "learner")!;
  row.updatedAt = 42;
  const update = {
    profileId: "learner",
    expectedUpdatedAt: 41,
    passwordSalt: "test",
    passwordHash: "fixture",
    passwordHashIterations: 120000,
  };
  expect(await accounts.changeOwnPassword._handler(ctx, update)).toMatchObject({ ok: false });
  expect(row.updatedAt).toBe(42);
  const result = await accounts.changeOwnPassword._handler(ctx, {
    ...update,
    expectedUpdatedAt: 42,
  });
  expect(result).toMatchObject({ ok: true, updatedAt: row.updatedAt });
  expect(Number(row.updatedAt)).toBeGreaterThan(42);
});

it("does not give a student a reserved demo username", async () => {
  const { ctx } = classroom();
  const result = await accounts.createStudentAccount._handler(ctx, {
    teacherProfileId: "first",
    student: {
      firstName: "Demo",
      lastName: "Student",
      passwordHash: "fixture",
      passwordSalt: "salt",
      passwordHashIterations: 120000,
    },
  });
  expect(result).toMatchObject({ ok: true, username: "demo_student_02" });
});

it("reads phases only for the latest published version on student and teacher pages", async () => {
  const student = await vi.importActual<Handlers>("@/convex/student");
  const read: string[] = [];
  const { ctx, tables, dashboard } = classroom((table, row) => {
    if (table === "phase_versions") read.push(row._id);
  });
  tables.lesson_versions.push(
    { _id: "older", lessonId: "lesson", version: 0, status: "published" },
    { _id: "next", lessonId: "lesson", version: 2, status: "draft" },
    { _id: "orphan", lessonId: "missing", version: 1, status: "published" },
  );
  for (const lessonVersionId of ["older", "next", "orphan"])
    tables.phase_versions.push({ _id: lessonVersionId, lessonVersionId, phaseNumber: 1 });
  await student.getDashboardData._handler(ctx, { userId: "learner" });
  await dashboard();
  await teacher.getTeacherStudentDetail._handler(ctx, { userId: "first", studentId: "learner" });
  await teacher.getTeacherCourseOverviewData._handler(ctx, { userId: "first" });
  await teacher.getTeacherGradebookData._handler(ctx, { userId: "first", unitNumber: 1 });
  expect(read).toEqual(Array(5).fill("phase"));
});
