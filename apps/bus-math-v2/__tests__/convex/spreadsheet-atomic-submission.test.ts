import { describe, expect, it, vi } from "vitest";

describe("spreadsheet attempt transaction", async () => {
  const source =
    await vi.importActual<
      Record<string, { _handler: (ctx: unknown, args: unknown) => Promise<unknown> }>
    >("@/convex/activities");
  async function fixture() {
    type Row = Record<string, unknown> & { _id: string };
    const tables: Record<string, Row[]> = {
      activities: [{ _id: "activity", props: {}, componentKey: "spreadsheet-evaluator" }],
      student_spreadsheet_responses: [],
      spreadsheet_submission_attempts: [],
      activity_submissions: [],
    };
    const ctx = {
      db: {
        get: async (id: string) =>
          Object.values(tables)
            .flat()
            .find((row) => row._id === id) ?? null,
        query: (table: string) => ({
          collect: async () => tables[table] ?? [],
          withIndex: (_name: string, configure: (q: unknown) => void) => {
            const conditions: Array<[string, unknown]> = [];
            const q = {
              eq: (key: string, value: unknown) => {
                conditions.push([key, value]);
                return q;
              },
            };
            configure(q);
            const rows = () =>
              (tables[table] ?? []).filter((row) =>
                conditions.every(([key, value]) => row[key] === value),
              );
            return {
              filter() {
                return this;
              },
              order() {
                return this;
              },
              first: async () => rows().at(-1) ?? null,
              unique: async () => rows()[0] ?? null,
              collect: async () => rows(),
              take: async (n: number) => rows().slice(0, n),
              [Symbol.asyncIterator]: async function* () {
                yield* rows();
              },
            };
          },
        }),
        insert: async (table: string, data: Record<string, unknown>) => {
          const row = { _id: `${table}:${(tables[table] ?? []).length}`, ...data };
          (tables[table] ??= []).push(row);
          return row._id;
        },
        patch: async (id: string, data: Record<string, unknown>) => {
          Object.assign(
            Object.values(tables)
              .flat()
              .find((row) => row._id === id)!,
            data,
          );
        },
      },
    };
    const args = {
      userId: "student",
      activityId: "activity",
      idempotencyKey: "attempt-1",
      spreadsheetData: [[{ value: "=10+20" }]],
      isCompleted: true,
      validationResult: {
        isComplete: true,
        totalCells: 1,
        correctCells: 1,
        feedback: [],
        timestamp: new Date().toISOString(),
      },
      submissionData: {
        contractVersion: "practice.v1",
        activityId: "activity",
        mode: "assessment",
        status: "submitted",
        attemptNumber: 999,
        submittedAt: new Date().toISOString(),
        answers: { A1: "=10+20" },
        parts: [],
      },
    };
    return { source, tables, ctx, args, handler: source.submitSpreadsheet._handler };
  }

  it("writes the attempt and assessment together and replays the last allowed attempt", async () => {
    const { tables, ctx, args, handler } = await fixture();
    for (let attempt = 1; attempt <= 3; attempt++) {
      await handler(ctx, { ...args, idempotencyKey: `attempt-${attempt}` });
    }
    const before = JSON.stringify(tables);
    expect(await handler(ctx, { ...args, idempotencyKey: "attempt-3" })).toMatchObject({
      success: true,
      attemptNumber: 3,
    });
    expect(JSON.stringify(tables)).toBe(before);
    expect(tables.spreadsheet_submission_attempts).toHaveLength(3);
    expect(tables.activity_submissions).toHaveLength(3);
    expect(tables.activity_submissions[0].submissionData).toMatchObject({ attemptNumber: 1 });
    await expect(handler(ctx, { ...args, idempotencyKey: "attempt-4" })).rejects.toThrow(
      "Maximum attempts",
    );
    await expect(
      handler(ctx, { ...args, idempotencyKey: "attempt-3", spreadsheetData: [[{ value: 30 }]] }),
    ).rejects.toThrow("idempotency_conflict");
    expect(JSON.stringify(tables)).toBe(before);
  });

  const rubric = [{ id: "cost", description: "Link costs", cells: ["A1"], points: 5 }];
  const criteria = [
    { id: "cost", points: 4, cells: ["A1"], explanation: "The sum works.", missingEvidence: false },
  ];
  async function workbookFixture() {
    const { source, tables, ctx, args, handler } = await fixture();
    tables.profiles = ["teacher", "other", "student"].map((_id) => ({
      _id,
      organizationId: "org",
      role: _id === "student" ? "student" : "teacher",
    }));
    tables.classes = [{ _id: "class", teacherId: "teacher", archived: false }];
    tables.class_enrollments = [
      {
        _id: "enrollment",
        classId: "class",
        studentId: "student",
        status: "active",
        enrolledAt: 1,
      },
    ];
    tables.activities[0].props = { teacherReview: true, rubric, initialData: [[{ value: "" }]] };
    tables.activities[0].standardId = "standard";
    const submit = (
      key = "attempt-1",
      attemptNumber = tables.spreadsheet_submission_attempts.length,
    ) => handler(ctx, { ...args, rubric, attemptNumber, idempotencyKey: key });
    const attemptId = "spreadsheet_submission_attempts:0";
    const preliminary = () => source.saveWorkbookProposal._handler(ctx, { attemptId, criteria });
    const grade = (decision = "approve", score?: number, teacherId = "teacher", id = attemptId) =>
      source.finalizeWorkbook._handler(ctx, { attemptId: id, teacherId, decision, score });
    const replay = (requesterId = "student") =>
      source.getSpreadsheetResponse._handler(ctx, {
        requesterId,
        studentId: "student",
        activityId: "activity",
      });
    return { submit, grade, replay, preliminary, tables, source, ctx, args };
  }

  it("keeps the grade pending on retry, hides proposals from students and records approval once", async () => {
    const { submit, preliminary, grade, replay, tables } = await workbookFixture();
    expect(await submit()).toMatchObject({ review: { status: "pending", maxScore: 5 } });
    expect(tables.activity_submissions[0].score).toBeUndefined();
    expect(tables.activity_submissions[0].gradedAt).toBeUndefined();
    expect(tables.activity_submissions[0].submissionData).toMatchObject({ status: "submitted" });
    expect(tables.student_competency).toBeUndefined();
    await preliminary();
    expect(await submit()).toMatchObject({ replayed: true, review: { status: "pending" } });
    expect(tables.spreadsheet_submission_attempts).toHaveLength(1);
    expect(await replay()).toMatchObject({ review: { status: "pending" }, isCompleted: false });
    expect(JSON.stringify(await replay())).not.toMatch(
      /rubric|preliminary|validationResult|Link costs/,
    );
    expect(await replay("teacher")).toMatchObject({
      attemptHistory: [{ review: { preliminary: { score: 4, criteria }, rubric } }],
    });
    expect(await replay("other")).toBeNull();
    const review = { status: "final", decision: "approve", score: 4, maxScore: 5 };
    expect(await grade()).toEqual({ success: true, review });
    expect(await replay()).toMatchObject({ review, isCompleted: true });
    expect(tables.activity_submissions[0]).toMatchObject({
      gradedBy: "teacher",
      score: 4,
      maxScore: 5,
      submissionData: { status: "graded" },
    });
    const before = JSON.stringify(tables);
    expect(await grade()).toEqual({ success: true, review });
    expect(await grade("override", 3)).toMatchObject({ error: "conflict" });
    await preliminary();
    expect(JSON.stringify(tables)).toBe(before);
  });

  it("allows a manual grade after provider failure and protects later attempts from stale decisions", async () => {
    const { submit, preliminary, grade, replay, tables } = await workbookFixture();
    await submit();
    expect(await grade()).toMatchObject({ error: "no_proposal" });
    expect(await grade("override", 6)).toMatchObject({ error: "invalid_score" });
    await submit("attempt-2");
    expect(await grade("override", 3)).toMatchObject({
      review: { status: "final", score: 3, decision: "override" },
    });
    await preliminary();
    expect(tables.spreadsheet_submission_attempts[0].workbook).not.toHaveProperty("criteria");
    expect(tables.activity_submissions[1].score).toBeUndefined();
    expect(await replay()).toMatchObject({
      isCompleted: false,
      review: { status: "pending" },
      attemptHistory: [
        { review: { status: "final", score: 3 } },
        { review: { status: "pending" } },
      ],
    });
    expect(tables.student_competency).toBeUndefined();
  });

  it("requires an eligible reviewer before a new attempt but permits a replay", async () => {
    const { submit, tables } = await workbookFixture();
    const teacher = tables.profiles[0];
    teacher.organizationId = "other";
    await expect(submit()).rejects.toThrow("workbook_teacher_required");
    teacher.organizationId = "org";
    tables.classes[0].archived = true;
    await expect(submit()).rejects.toThrow("workbook_teacher_required");
    expect(tables.spreadsheet_submission_attempts).toHaveLength(0);
    tables.classes[0].archived = false;
    await submit();
    tables.class_enrollments[0].status = "withdrawn";
    expect(await submit()).toMatchObject({ replayed: true });
    await expect(submit("next")).rejects.toThrow("workbook_teacher_required");
    expect(tables.spreadsheet_submission_attempts).toHaveLength(1);
  });

  it("restricts review to the active teacher and blocks generic submission", async () => {
    const { submit, grade, source, tables, ctx, args } = await workbookFixture();
    await expect(source.submitAssessment._handler(ctx, args)).rejects.toThrow(
      "workbook_submission_required",
    );
    await submit();
    for (const id of ["other", "student"]) {
      expect(await grade("override", 1, id)).toMatchObject({ error: "forbidden" });
    }
    tables.class_enrollments[0].status = "withdrawn";
    expect(await grade("override", 1)).toMatchObject({ error: "forbidden" });
    expect(tables.activity_submissions[0].score).toBeUndefined();
  });

  it("shows the assigned teacher only the original grid and preserves the proposal after override", async () => {
    const teacher = await vi.importActual<typeof source>("@/convex/teacher");
    const { submit, preliminary, grade, tables, ctx, source: activities } = await workbookFixture();
    tables.lessons = [{ _id: "lesson", title: "Balance sheet" }];
    tables.lesson_versions = [
      { _id: "version", status: "published", lessonId: "lesson", version: 1 },
    ];
    tables.phase_versions = [{ _id: "phase", lessonVersionId: "version", phaseNumber: 5 }];
    tables.phase_sections = [
      {
        _id: "section",
        phaseVersionId: "phase",
        sectionType: "activity",
        content: { activityId: "activity" },
      },
    ];
    await submit();
    await preliminary();
    await grade("override", 2);
    await activities.saveSpreadsheetDraft._handler(ctx, {
      userId: "student",
      activityId: "activity",
      draftData: [[{ value: "changed" }]],
      attemptNumber: 1,
    });
    const read = (teacherId: string) =>
      teacher.getSubmissionDetail._handler(ctx, {
        teacherId,
        lessonId: "lesson",
        studentId: "student",
        studentName: "Student",
      });
    expect(await read("teacher")).toMatchObject({
      phases: [
        {
          evidence: [
            {
              attemptId: "spreadsheet_submission_attempts:0",
              spreadsheetData: [[{ value: "=10+20" }]],
              validationResult: { isComplete: true },
              review: {
                status: "final",
                score: 2,
                decision: "override",
                rubric,
                preliminary: { score: 4, criteria },
              },
            },
          ],
        },
      ],
    });
    expect(await read("other")).toMatchObject({
      phases: [{ spreadsheetData: null, evidence: [] }],
    });
  });

  it("clears submitted drafts and rejects stale writes without losing a new revision", async () => {
    const { ctx, source, submit, replay, tables } = await workbookFixture();
    const draft = (attemptNumber: number, value: string, draftRevision = 1) =>
      source.saveSpreadsheetDraft._handler(ctx, {
        userId: "student",
        activityId: "activity",
        draftRevision,
        draftData: [[{ value, className: "untrusted" }]],
        attemptNumber,
      });
    await draft(0, "=10+10");
    expect(await replay()).toMatchObject({ draftData: [[{ value: "=10+10" }]] });
    await submit();
    expect(tables.student_spreadsheet_responses[0].draftData).toBeUndefined();
    await draft(1, "=10+30", 3);
    await expect(draft(1, "=10+20", 2)).rejects.toThrow("stale_draft");
    expect(await replay()).toMatchObject({ draftRevision: 3 });
    await expect(draft(0, "=10+10")).rejects.toThrow("stale_draft");
    expect(tables.student_spreadsheet_responses[0].draftData).toEqual([[{ value: "=10+30" }]]);
    tables.activities[0].props = {
      teacherReview: true,
      rubric,
      initialData: [[{ value: "locked", readOnly: true }]],
    };
    await expect(draft(1, "wrong", 4)).rejects.toThrow("invalid_workbook");
  });

  it("carries only the signed-in student's latest submitted edits across project versions", async () => {
    const { ctx, source, tables, replay } = await workbookFixture();
    const key = "unit-7-lesson-9-project-evidence";
    const priorKey = "unit-7-lesson-8-project-evidence";
    const priorData = [[{ value: "Expense", readOnly: true }, { value: "" }]];
    const nextData = [...priorData, [{ value: "Review", readOnly: true }, { value: "" }]];
    Object.assign(tables.activities[0], {
      stableActivityId: key,
      props: { templateId: key, teacherReview: true, initialData: nextData },
    });
    for (const id of ["first", "second"]) {
      tables.activities.push({
        _id: id,
        componentKey: "spreadsheet-evaluator",
        stableActivityId: priorKey,
        props: { templateId: priorKey, teacherReview: true, initialData: priorData },
      });
    }
    const saved = {
      _id: "old",
      studentId: "student",
      activityId: "first",
      workbook: { rubric },
      submittedAt: 1,
      spreadsheetData: [[{ value: "spoofed" }, { value: "old" }]],
    };
    tables.spreadsheet_submission_attempts.push(
      saved,
      {
        ...saved,
        _id: "new",
        activityId: "second",
        submittedAt: 3,
        spreadsheetData: [[{ value: "spoofed" }, { value: "=42", className: "bad" }]],
      },
      { ...saved, _id: "unrelated", studentId: "other", submittedAt: 5 },
    );
    expect(await replay("teacher")).toBeNull();
    expect(await replay()).toMatchObject({
      attempts: 0,
      attemptHistory: [],
      isCompleted: false,
      spreadsheetData: [[{ value: "Expense" }, { value: "=42" }], nextData[1]],
    });
    expect(tables.student_spreadsheet_responses).toHaveLength(0);
    await source.saveSpreadsheetDraft._handler(ctx, {
      userId: "student",
      activityId: "activity",
      draftData: [[{ value: "Expense" }, { value: "draft" }], nextData[1]],
    });
    expect(await replay()).toMatchObject({
      draftData: [[{ value: "Expense" }, { value: "draft" }], nextData[1]],
    });
  });
  it("copies only formulas in B18:B39 from Unit 8 Lesson 10 to the capstone", async () => {
    const { tables, replay } = await workbookFixture();
    const key = "capstone-investor-ready-plan-project-evidence";
    const previous = "unit-8-lesson-10-project-evidence";
    const initialData = Array.from({ length: 40 }, () => [{ value: "" }, { value: "" }]);
    const spreadsheetData = initialData.map((_, i) => [
      { value: "=40" },
      { value: i === 20 ? "private" : "=42" },
    ]);
    Object.assign(tables.activities[0], {
      stableActivityId: key,
      props: { templateId: key, teacherReview: true, initialData },
    });
    tables.activities.push({
      _id: "previous",
      stableActivityId: previous,
      componentKey: "spreadsheet-evaluator",
      props: { templateId: previous, teacherReview: true, initialData },
    });
    tables.spreadsheet_submission_attempts.push({
      _id: "prior",
      submittedAt: 1,
      activityId: "previous",
      studentId: "student",
      workbook: { rubric },
      spreadsheetData,
    });
    const expected = initialData.map((row, i) =>
      i >= 17 && i < 39 && i !== 20 ? [{ value: "" }, { value: "=42" }] : row,
    );
    expect(await replay()).toMatchObject({ attempts: 0, spreadsheetData: expected });
    tables.activities[1].componentKey = "reflection-journal";
    expect(await replay()).toBeNull();
  });

  it("limits workbook grades to the teacher's active students and retains the separate check", async () => {
    const teacher = await vi.importActual<typeof source>("@/convex/teacher");
    const { submit, grade, tables, ctx } = await workbookFixture();
    tables.lessons = [{ _id: "lesson", title: "Balance sheet", unitNumber: 1, orderIndex: 1 }];
    tables.lesson_versions = [
      { _id: "version", status: "published", lessonId: "lesson", version: 1 },
    ];
    tables.phase_versions = [{ _id: "phase", lessonVersionId: "version", phaseNumber: 5 }];
    tables.phase_sections = [
      {
        _id: "section",
        phaseVersionId: "phase",
        sectionType: "activity",
        content: { activityId: "activity" },
      },
    ];
    tables.activities[0].displayName = "Workbook";
    await submit();
    await grade("override", 3);
    tables.activities.push({
      _id: "check",
      displayName: "Price check",
      componentKey: "multiple-choice",
    });
    tables.phase_sections.push({
      _id: "other-section",
      phaseVersionId: "phase",
      sectionType: "activity",
      content: { activityId: "check" },
    });
    tables.activity_submissions.push({
      _id: "check-submission",
      activityId: "check",
      userId: "student",
      submittedAt: 1,
      submissionData: { mode: "assessment", status: "graded" },
      score: 1,
      maxScore: 1,
    });
    const read = async (userId: string) => {
      const result = (await teacher.getTeacherGradebookData._handler(ctx, {
        userId,
        unitNumber: 1,
      })) as { rows: { cells: { assessments: unknown[] }[] }[] };
      return result.rows[0].cells[0].assessments;
    };
    const check = expect.objectContaining({ title: "Price check", isWorkbook: false, score: 1 });
    expect(await read("teacher")).toEqual([
      expect.objectContaining({ title: "Workbook", isWorkbook: true, score: 3 }),
      check,
    ]);
    expect(await read("other")).toEqual([check]);
    await submit("attempt-2");
    expect(await read("teacher")).toEqual([
      expect.objectContaining({
        title: "Workbook",
        isWorkbook: true,
        status: "submitted",
        score: null,
      }),
      check,
    ]);
    tables.class_enrollments[0].enrolledAt = Number.MAX_SAFE_INTEGER;
    expect(await read("teacher")).toEqual([check]);
    tables.class_enrollments[0].enrolledAt = 1;
    tables.classes[0].archived = true;
    expect(await read("teacher")).toEqual([check]);
  });
  it("shows old journal evidence without marking current phases complete", async () => {
    const teacher = await vi.importActual<typeof source>("@/convex/teacher");
    const { tables, ctx } = await workbookFixture();
    tables.lessons = [{ _id: "lesson", title: "Balance sheet" }];
    tables.lesson_versions = [
      { _id: "version", status: "published", lessonId: "lesson", version: 2 },
      { _id: "older", status: "published", lessonId: "lesson", version: 1 },
    ];
    tables.phase_versions = [
      { _id: "phase", lessonVersionId: "version", phaseNumber: 5 },
      { _id: "previous", lessonVersionId: "older", phaseNumber: 5 },
    ];
    tables.phase_sections = [
      {
        _id: "section",
        phaseVersionId: "phase",
        sectionType: "activity",
        content: { activityId: "activity" },
      },
      {
        _id: "legacy",
        phaseVersionId: "previous",
        sectionType: "activity",
        content: { activityId: "journal" },
      },
    ];
    tables.activities.push({
      _id: "journal",
      displayName: "Journal",
      componentKey: "reflection-journal",
    });
    tables.activity_submissions.push({
      _id: "old",
      activityId: "journal",
      userId: "student",
      submittedAt: 5,
      submissionData: { mode: "independent_practice", answers: { note: "Earlier answer" } },
    });
    tables.student_progress = [
      { _id: "old-progress", phaseId: "previous", userId: "student", status: "completed" },
    ];
    const read = (teacherId: string) =>
      teacher.getSubmissionDetail._handler(ctx, {
        teacherId,
        studentId: "student",
        studentName: "Student",
        lessonId: "lesson",
      });
    expect(await read("teacher")).toMatchObject({
      phases: [
        {
          phaseId: "phase",
          status: "not_started",
          evidence: [
            {
              activityId: "journal",
              earlierVersion: 1,
              submissionData: { answers: { note: "Earlier answer" } },
            },
          ],
        },
      ],
    });
    expect(JSON.stringify(await read("student"))).not.toContain("Earlier answer");
    tables.profiles[0].organizationId = "other-org";
    expect(await read("teacher")).toBeNull();
  });

  it("keeps earlier workbook attempts visible to the original active teacher only", async () => {
    const teacher = await vi.importActual<typeof source>("@/convex/teacher");
    const { tables, ctx, submit, grade } = await workbookFixture();
    tables.lessons = [{ _id: "lesson", title: "Balance sheet" }];
    tables.lesson_versions = [
      { _id: "version", status: "published", lessonId: "lesson", version: 2 },
      { _id: "older", status: "published", lessonId: "lesson", version: 1 },
    ];
    tables.phase_versions = [
      { _id: "phase", lessonVersionId: "version", phaseNumber: 1 },
      { _id: "previous", lessonVersionId: "older", phaseNumber: 5 },
    ];
    tables.phase_sections = [
      {
        _id: "legacy",
        phaseVersionId: "previous",
        sectionType: "activity",
        content: { activityId: "activity" },
      },
    ];
    tables.activities[0].displayName = "Draft workbook";
    await submit();
    await grade("override", 2);
    const read = (teacherId: string) =>
      teacher.getSubmissionDetail._handler(ctx, {
        teacherId,
        studentId: "student",
        studentName: "Student",
        lessonId: "lesson",
      });
    expect(await read("teacher")).toMatchObject({
      phases: [
        {
          phaseId: "phase",
          status: "not_started",
          spreadsheetData: null,
          evidence: [
            {
              activityTitle: "Draft workbook (earlier lesson version 1)",
              earlierVersion: 1,
              review: { status: "final", score: 2 },
            },
          ],
        },
      ],
    });
    expect(await read("other")).toMatchObject({ phases: [{ evidence: [] }] });
    tables.class_enrollments[0].status = "withdrawn";
    expect(await read("teacher")).toMatchObject({ phases: [{ evidence: [] }] });
  });

  it("replays a saved submission and rejects a stale tab without clearing newer work", async () => {
    const { submit, ctx, tables, source, args } = await workbookFixture();
    await submit();
    await source.saveSpreadsheetDraft._handler(ctx, {
      userId: "student",
      activityId: "activity",
      draftData: [[{ value: "revision" }]],
      attemptNumber: 1,
    });
    const saved = JSON.stringify(tables);
    expect(await submit("attempt-1", 0)).toMatchObject({ attemptNumber: 1, replayed: true });
    await expect(submit("attempt-2", 0)).rejects.toThrow("stale_attempt");
    await expect(
      source.submitSpreadsheet._handler(ctx, { ...args, rubric, idempotencyKey: "other" }),
    ).rejects.toThrow("stale_attempt");
    expect(JSON.stringify(tables)).toEqual(saved);
  });
  it("shows only attempts submitted after the teacher received the student", async () => {
    const { submit, tables, replay, args } = await workbookFixture();
    await submit();
    tables.spreadsheet_submission_attempts[0].submittedAt = 1;
    tables.class_enrollments[0].enrolledAt = 2;
    args.spreadsheetData = [[{ value: "=100" }]];
    await submit("attempt-2");
    expect(await replay("teacher")).toMatchObject({
      attempts: 1,
      spreadsheetData: args.spreadsheetData,
      attemptHistory: [{ attemptNumber: 2, spreadsheetData: args.spreadsheetData }],
    });
    expect(JSON.stringify(await replay("teacher"))).not.toContain("10+20");
    expect(await replay()).toMatchObject({ attempts: 2 });
  });
});
