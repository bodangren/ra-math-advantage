import { describe, expect, it, vi } from "vitest";
import { capstoneWeeks } from "@/lib/curriculum/capstone-weeks";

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
        normalizeId: (table: string, id: string) =>
          tables[table]?.some((row) => row._id === id) ? id : null,
        get: async (id: string) =>
          Object.values(tables)
            .flat()
            .find((row) => row._id === id) ?? null,
        query: (table: string) => ({
          collect: async () => tables[table] ?? [],
          withIndex: (_name: string, configure: (q: unknown) => void) => {
            const conditions: Array<[string, unknown]> = [];
            const bounds: Array<(row: Row) => boolean> = [];
            let descending = false;
            const q = {
              gte: (key: string, value: number) => {
                bounds.push((row) => Number(row[key]) >= value);
                return q;
              },
              gt: (key: string, value: number) => {
                bounds.push((row) => Number(row[key]) > value);
                return q;
              },
              lt: (key: string, value: number) => {
                bounds.push((row) => Number(row[key]) < value);
                return q;
              },
              eq: (key: string, value: unknown) => {
                conditions.push([key, value]);
                return q;
              },
            };
            configure(q);
            const rows = () =>
              (tables[table] ?? []).filter(
                (row) =>
                  conditions.every(
                    ([key, value]) =>
                      (key === "workbook.decision"
                        ? (row.workbook as { decision?: string })?.decision
                        : row[key]) === value,
                  ) && bounds.every((matches) => matches(row)),
              );
            return {
              filter() {
                return this;
              },
              order(direction: string) {
                descending = direction === "desc";
                return this;
              },
              first: async () => rows().at(-1) ?? null,
              unique: async () => rows()[0] ?? null,
              collect: async () => rows(),
              take: async (n: number) => (descending ? rows().reverse() : rows()).slice(0, n),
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
    tables.auth_credentials = tables.profiles.map(({ _id, role }) => ({
      _id: `credentials-${_id}`,
      profileId: _id,
      organizationId: "org",
      role,
      isActive: true,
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
    tables.activities[0].props = {
      teacherReview: true,
      instructions: "Use the ledger.",
      rubric,
      initialData: [[{ value: "" }]],
    };
    tables.activities[0].standardId = "standard";
    const submit = (
      key = "attempt-1",
      attemptNumber = tables.spreadsheet_submission_attempts.length,
    ) => handler(ctx, { ...args, rubric, attemptNumber, idempotencyKey: key });
    const attemptId = "spreadsheet_submission_attempts:0";
    const preliminary = () =>
      source.saveWorkbookProposal._handler(ctx, {
        attemptId,
        criteria,
        servedModel: "openai/test-snapshot",
      });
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

  async function unitTestFixture(componentKey = "comprehension-quiz") {
    const setup = await workbookFixture();
    const { tables, source, ctx, args } = setup;
    tables.lessons = [{ _id: "test", unitNumber: 1, orderIndex: 11, slug: "unit-1-lesson-11" }];
    tables.lesson_versions = [
      { _id: "published", lessonId: "test", version: 1, status: "published" },
    ];
    tables.phase_versions = [{ _id: "assessment", lessonVersionId: "published", phaseNumber: 2 }];
    tables.phase_sections = [
      {
        _id: "part",
        phaseVersionId: "assessment",
        sectionType: "activity",
        content: { activityId: "activity", required: true },
      },
    ];
    if (componentKey !== "spreadsheet-evaluator")
      Object.assign(tables.activities[0], {
        componentKey,
        gradingConfig: { autoGrade: true },
        props: { maxAttempts: 2 },
      });
    const grant = (index: number, teacherId = "teacher", studentId = "student") =>
      source.grantRetest._handler(ctx, {
        teacherId,
        studentId,
        lessonId: "test",
        submissionId: "activity_submissions:" + index,
      });
    const quiz = (attemptNumber: number, score = 0, key = "check-" + attemptNumber) =>
      source.submitAssessment._handler(ctx, {
        userId: "student",
        activityId: "activity",
        idempotencyKey: key,
        score,
        maxScore: 7,
        submissionData: {
          ...args.submissionData,
          attemptNumber,
          answers: { q1: "response " + attemptNumber },
        },
      });
    const read = () =>
      source.getActivityById._handler(ctx, { userId: "student", activityId: "activity" });
    return { ...setup, grant, quiz, read };
  }

  it.each(["tiered-assessment", "comprehension-quiz"])(
    "opens one %s retest per submission and retains each result",
    async (component) => {
      const { grant, quiz, read, tables } = await unitTestFixture(component);
      await quiz(1);
      await quiz(2);
      await expect(quiz(3)).rejects.toThrow("attempt_limit_reached");
      expect(await grant(0)).toBe("stale");
      expect(await grant(1)).toBe("open");
      expect(await grant(1)).toBe("open");
      expect(await read()).toMatchObject({
        savedQuiz: {
          retestOpen: true,
          maxAttempts: 3,
          score: 0,
          attempts: 2,
          history: [{ answers: { q1: "response 1" }, attempts: 1 }],
        },
      });
      await expect(quiz(2, 0, "outdated")).rejects.toThrow("stale_attempt");
      expect(await quiz(3)).toMatchObject({
        savedQuiz: { retestOpen: false, attempts: 3, maxAttempts: 3 },
      });
      expect(await grant(1)).toBe("stale");
      await expect(quiz(4)).rejects.toThrow("attempt_limit_reached");
      expect(await grant(2)).toBe("open");
      await quiz(4, 7);
      expect(await grant(3)).toBe("open");
      expect(await quiz(5)).toMatchObject({ savedQuiz: { score: 0, maxAttempts: 5, attempts: 5 } });
      expect(await quiz(4, 7)).toMatchObject({
        savedQuiz: {
          score: 0,
          retestOpen: false,
          attempts: 5,
          history: [{ score: 0 }, { score: 0 }, { score: 0 }, { score: 7 }],
        },
      });
      expect(tables.activity_submissions).toHaveLength(5);
      expect(tables.activities[0].props).toMatchObject({ maxAttempts: 2 });
    },
  );

  it("adds a retest without taking away an unused normal attempt", async () => {
    const { grant, quiz } = await unitTestFixture();
    await quiz(1, 7);
    expect(await grant(0)).toBe("open");
    expect(await quiz(2)).toMatchObject({ savedQuiz: { maxAttempts: 3, retestOpen: false } });
    await quiz(3);
    await expect(quiz(4)).rejects.toThrow("attempt_limit_reached");
  });

  it("lets only the current teacher open a retest after a class transfer", async () => {
    const { grant, quiz, tables } = await unitTestFixture();
    await quiz(1);
    await quiz(2);
    tables.class_enrollments[0].status = "withdrawn";
    tables.classes.push({ _id: "new", teacherId: "other", archived: false });
    tables.class_enrollments.push({
      _id: "transfer",
      classId: "new",
      studentId: "student",
      status: "active",
      enrolledAt: 10,
    });
    for (const submission of tables.activity_submissions) submission.submittedAt = 5;
    expect(await grant(1)).toBe("forbidden");
    expect(await grant(1, "other")).toBe("open");
    expect(await grant(1)).toBe("forbidden");
    expect(await quiz(3)).toMatchObject({ savedQuiz: { attempts: 3, maxAttempts: 3 } });
  });

  it("rejects students, inactive accounts, withdrawn teachers, future enrollments and foreign admins", async () => {
    const { grant, quiz, tables } = await unitTestFixture();
    await quiz(1);
    for (const caller of ["student", "other"]) expect(await grant(0, caller)).toBe("forbidden");
    expect(await grant(0, "teacher", "other")).toBe("forbidden");
    for (const i of [0, 2]) {
      tables.auth_credentials[i].isActive = false;
      expect(await grant(0)).toBe("forbidden");
      tables.auth_credentials[i].isActive = true;
    }
    tables.class_enrollments[0].status = "withdrawn";
    expect(await grant(0)).toBe("forbidden");
    tables.class_enrollments[0].status = "active";
    tables.class_enrollments[0].enrolledAt = Number.MAX_SAFE_INTEGER;
    expect(await grant(0)).toBe("forbidden");
    for (const account of [tables.profiles[1], tables.auth_credentials[1]])
      Object.assign(account, { role: "admin", organizationId: "elsewhere" });
    expect(await grant(0, "other")).toBe("forbidden");
    for (const account of [tables.profiles[1], tables.auth_credentials[1]])
      account.organizationId = "org";
    expect(tables.activity_submissions[0].retestGranted).toBeUndefined();
    expect(await grant(0, "other")).toBe("open");
  });

  it("only opens a required part of a current unit test", async () => {
    const { grant, quiz, tables } = await unitTestFixture();
    await quiz(1);
    tables.lessons[0].orderIndex = 10;
    expect(await grant(0)).toBe("forbidden");
    tables.lessons[0].orderIndex = 11;
    tables.activities[0].props = {};
    expect(await grant(0)).toBe("forbidden");
    tables.activities[0].props = { maxAttempts: 2 };
    tables.phase_sections[0].content = { activityId: "another", required: true };
    expect(await grant(0)).toBe("forbidden");
    tables.phase_sections[0].content = { activityId: "activity", required: true };
    tables.lesson_versions.push({ _id: "new", lessonId: "test", version: 2, status: "published" });
    expect(await grant(0)).toBe("forbidden");
    expect(tables.activity_submissions[0].retestGranted).toBeUndefined();
  });

  it("keeps pre-transfer pending work private without blocking the current teacher's retest", async () => {
    const { submit, grade, replay, grant, tables } = await unitTestFixture("spreadsheet-evaluator");
    await submit("old");
    tables.spreadsheet_submission_attempts[0].submittedAt = 10;
    tables.activity_submissions[0].submittedAt = 10;
    tables.class_enrollments[0].enrolledAt = 10;
    expect(await grant(0)).toBe("pending");
    tables.class_enrollments[0].enrolledAt = 11;
    for (const account of [tables.profiles[1], tables.auth_credentials[1]]) account.role = "admin";
    expect(await grant(0, "other")).toBe("pending");
    expect(await grant(0)).toBe("open");
    expect(await replay()).toMatchObject({ retestOpen: true, review: { status: "pending" } });
    await submit("new");
    expect(await grant(1)).toBe("pending");
    await grade("override", 3, "teacher", "spreadsheet_submission_attempts:1");
    expect(await grant(1, "other")).toBe("pending");
    expect(await grant(1)).toBe("open");
    expect(await replay("teacher")).toMatchObject({ attemptHistory: [{ review: { score: 3 } }] });
    expect(await replay()).toMatchObject({
      attemptHistory: [{ review: { status: "pending" } }, { review: { score: 3 } }],
    });
  });

  it("requires grades before adding exactly one workbook attempt and keeps drafts and history", async () => {
    const { submit, grade, replay, grant, tables } = await unitTestFixture("spreadsheet-evaluator");
    for (let i = 0; i < 3; i++) {
      await submit("attempt" + i);
      if (i !== 1)
        await grade("override", i + 1, "teacher", "spreadsheet_submission_attempts:" + i);
    }
    expect(await grant(2)).toBe("pending");
    await grade("override", 2, "teacher", "spreadsheet_submission_attempts:1");
    const response = tables.student_spreadsheet_responses[0];
    delete response.maxAttempts;
    Object.assign(response, { draftRevision: 8, draftData: [[{ value: "=123" }]] });
    await expect(submit("attempt3")).rejects.toThrow("Maximum attempts");
    expect(await grant(2)).toBe("open");
    expect(await grant(2)).toBe("open");
    expect(await replay()).toMatchObject({
      maxAttempts: 4,
      retestOpen: true,
      review: { score: 3 },
      draftRevision: 8,
      draftData: [[{ value: "=123" }]],
    });
    await submit("attempt3");
    expect(await replay()).toMatchObject({
      attempts: 4,
      retestOpen: false,
      attemptHistory: [
        { review: { score: 1 } },
        { review: { score: 2 } },
        { review: { score: 3 } },
        { review: { status: "pending" } },
      ],
    });
    expect(await grant(2)).toBe("stale");
    await expect(submit("attempt4")).rejects.toThrow("Maximum attempts");
    await grade("override", 0, "teacher", "spreadsheet_submission_attempts:3");
    expect(await grant(3)).toBe("open");
    expect(response.maxAttempts).toBe(5);
  });

  it("keeps an earlier proposal with no model readable and available for approval", async () => {
    const { submit, grade, replay, tables } = await workbookFixture();
    await submit();
    const attempt = tables.spreadsheet_submission_attempts[0];
    Object.assign(attempt.workbook as object, { criteria });
    expect(await replay("teacher")).toMatchObject({ review: { preliminary: { criteria } } });
    expect(await grade()).toMatchObject({ review: { status: "final", score: 4 } });
    expect(attempt.workbook).not.toHaveProperty("servedModel");
  });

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
      /rubric|preliminary|validationResult|Link costs|servedModel|test-snapshot/,
    );
    expect(await replay("teacher")).toMatchObject({
      attemptHistory: [{ review: { preliminary: { score: 4, criteria }, rubric } }],
    });
    expect(await replay("other")).toBeNull();
    const review = { status: "final", decision: "approve", score: 4, maxScore: 5 };
    expect(await grade()).toMatchObject({
      success: true,
      review: {
        ...review,
        revision: 1,
        finalCriteria: [{ id: "cost", points: 4, missingEvidence: false }],
      },
    });
    expect(await replay()).toMatchObject({ review, isCompleted: true });
    expect(tables.spreadsheet_submission_attempts[0].workbook).toMatchObject({
      criteria,
      servedModel: "openai/test-snapshot",
    });
    expect(tables.activity_submissions[0]).toMatchObject({
      gradedBy: "teacher",
      score: 4,
      maxScore: 5,
      submissionData: { status: "graded" },
    });
    const before = JSON.stringify(tables);
    expect(await grade()).toMatchObject({
      success: true,
      review: {
        ...review,
        revision: 1,
        finalCriteria: [{ id: "cost", points: 4, missingEvidence: false }],
      },
    });
    expect(await grade("override", 3)).toMatchObject({ error: "conflict" });
    await preliminary();
    expect(JSON.stringify(tables)).toBe(before);
  });

  it("keeps the original grade and practice start date when a second teacher edits feedback", async () => {
    const { submit, preliminary, grade, tables, source, ctx, replay } = await workbookFixture();
    tables.classes.push({ _id: "second", teacherId: "other", archived: false });
    tables.class_enrollments.push({
      ...tables.class_enrollments[0],
      _id: "shared",
      classId: "second",
    });
    await submit();
    await preliminary();
    await grade();
    tables.activity_submissions[0].gradedAt = 123;
    const before = structuredClone(tables.activity_submissions);
    expect(await grade("approve", undefined, "other")).toEqual({ error: "conflict" });
    const correction = {
      teacherId: "other",
      attemptId: "spreadsheet_submission_attempts:0",
      decision: "approve",
      expectedRevision: 1,
      studentFeedback: "Check the date.",
    };
    expect(await source.finalizeWorkbook._handler(ctx, correction)).toMatchObject({
      review: { revision: 2 },
    });
    const saved = structuredClone(tables.spreadsheet_submission_attempts);
    expect(await source.finalizeWorkbook._handler(ctx, correction)).toMatchObject({
      success: true,
      review: { revision: 2, studentFeedback: correction.studentFeedback },
    });
    for (const change of [
      { expectedRevision: 0 },
      { expectedRevision: 3 },
      { studentFeedback: "Check the amount." },
      { studentFeedback: undefined },
      { decision: "override", score: 3 },
    ]) {
      expect(await source.finalizeWorkbook._handler(ctx, { ...correction, ...change })).toEqual({
        error: "conflict",
      });
    }
    expect(tables.spreadsheet_submission_attempts).toEqual(saved);
    expect(tables.activity_submissions).toEqual(before);
    expect(await replay()).toMatchObject({
      review: { studentFeedback: correction.studentFeedback },
    });
    expect(
      await source.finalizeWorkbook._handler(ctx, {
        ...correction,
        decision: "override",
        score: 3,
        expectedRevision: 2,
      }),
    ).toMatchObject({ review: { revision: 3 } });
    expect(tables.activity_submissions[0]).toMatchObject({ gradedBy: "other", score: 3 });
    expect(tables.activity_submissions[0].gradedAt).not.toBe(123);
  });

  it.each([undefined, "  "])(
    "keeps manual review if stored instructions are %s",
    async (instructions) => {
      const { submit, tables, source, ctx, grade } = await workbookFixture();
      await submit();
      const attempt = tables.spreadsheet_submission_attempts[0];
      attempt.submittedAt = Date.now() - 60_000;
      Object.assign(attempt.workbook as object, { instructions });
      const args = { teacherId: "teacher", attemptId: attempt._id };
      expect(await source.retryWorkbookProposal._handler(ctx, args)).toEqual({
        error: "missing_instructions",
      });
      expect(attempt.workbook).not.toHaveProperty("retryRequestedAt");
      expect(await grade("override", 3)).toMatchObject({ success: true });
    },
  );

  it("refuses a proposal retry for observed delivery while allowing manual review", async () => {
    const { submit, tables, source, ctx, grade } = await workbookFixture();
    await submit();
    const attempt = tables.spreadsheet_submission_attempts[0];
    attempt.submittedAt = Date.now() - 60000;
    Object.assign(attempt.workbook as object, { rubric: [{ ...rubric[0], id: "live-delivery" }] });
    expect(
      await source.retryWorkbookProposal._handler(ctx, {
        teacherId: "teacher",
        attemptId: attempt._id,
      }),
    ).toMatchObject({ error: "observation_required" });
    expect(await grade("override", 3)).toMatchObject({ success: true });
  });
  it("shares only confirmed marks and explicit student feedback across retries and corrections", async () => {
    const { submit, preliminary, tables, source, ctx, replay } = await workbookFixture();
    await submit();
    await preliminary();
    tables.activity_submissions[0].feedback = "Private note.";
    const attempt = tables.spreadsheet_submission_attempts[0];
    const decide = (fields: Record<string, unknown>) =>
      source.finalizeWorkbook._handler(ctx, {
        attemptId: attempt._id,
        teacherId: "teacher",
        decision: "approve",
        ...fields,
      });
    expect(await decide({ studentFeedback: "x".repeat(501) })).toMatchObject({
      error: "invalid_feedback",
    });
    expect(JSON.stringify(await replay())).not.toMatch(/studentFeedback|marks|Private note/);
    const studentFeedback = "Check the cost.";
    const first = { studentFeedback: "  Check the cost.  " };
    expect(await decide(first)).toMatchObject({ review: { revision: 1, studentFeedback } });
    expect(await decide({ studentFeedback })).toMatchObject({ review: { revision: 1 } });
    expect(await decide({ studentFeedback: "Different." })).toEqual({ error: "conflict" });
    const review = {
      status: "final",
      decision: "approve",
      maxScore: 5,
      score: 4,
      studentFeedback,
      marks: [{ description: "Criterion 1", points: 4, maxPoints: 5, missingEvidence: false }],
    };
    expect(await submit()).toMatchObject({ replayed: true, review });
    expect(await replay()).toMatchObject({ review, attemptHistory: [{ review }] });
    expect(JSON.stringify(await replay())).not.toMatch(
      /Private note|The sum works|Link costs|finalCriteria|rubric|preliminary|"cells"|"id":"cost"/,
    );
    const correction = { expectedRevision: 1, studentFeedback: "Check the month." };
    tables.activity_submissions[0].gradedAt = 123;
    const previousGrade = JSON.stringify(tables.activity_submissions[0]);
    expect(await decide(correction)).toMatchObject({ review: { revision: 2 } });
    expect(await decide(correction)).toMatchObject({ review: { revision: 2 } });
    expect(JSON.stringify(tables.activity_submissions[0])).toBe(previousGrade);
    expect(await decide({ ...correction, studentFeedback: "" })).toEqual({ error: "conflict" });
    const total = { decision: "override", score: 3 };
    expect(await decide({ ...total, expectedRevision: 2 })).toMatchObject({
      review: { revision: 3, studentFeedback: correction.studentFeedback },
    });
    expect(tables.activity_submissions[0].gradedAt).not.toBe(123);
    expect(JSON.stringify(await replay())).not.toContain("marks");
    const clear = { ...total, expectedRevision: 3, studentFeedback: " " };
    expect(await decide(clear)).toMatchObject({ review: { revision: 4 } });
    expect(await decide(clear)).toMatchObject({ review: { revision: 4 } });
    expect(JSON.stringify(await replay())).not.toMatch(/studentFeedback|Private note/);
  });

  it("scores the submitted rubric once and corrects one criterion without changing the next attempt", async () => {
    const { submit, preliminary, tables, source, ctx, replay } = await workbookFixture();
    await submit();
    await preliminary();
    await submit("revised");
    const second = JSON.stringify(tables.spreadsheet_submission_attempts[1]);
    const decide = (fields: Record<string, unknown>) =>
      source.finalizeWorkbook._handler(ctx, {
        attemptId: "spreadsheet_submission_attempts:0",
        teacherId: "teacher",
        decision: "override",
        ...fields,
      });
    const points = [{ id: "cost", points: 3, missingEvidence: false }];
    for (const invalid of [
      [],
      [...points, ...points],
      [{ ...points[0], id: "other" }],
      ...[-1, 5.1, NaN, Infinity].map((value) => [{ ...points[0], points: value }]),
    ]) {
      expect(await decide({ criteria: invalid })).toMatchObject({ error: "invalid_score" });
    }
    expect(await decide({ criteria: points, score: 3 })).toMatchObject({ error: "invalid_score" });
    expect(await decide({ criteria: points, expectedRevision: 1 })).toMatchObject({
      error: "conflict",
    });
    expect(await decide({ criteria: points })).toMatchObject({
      review: {
        revision: 1,
        score: 3,
        finalCriteria: points,
      },
    });
    const firstGrade = JSON.stringify(tables);
    expect(await decide({ criteria: points, expectedRevision: 1 })).toMatchObject({
      review: { revision: 1 },
    });
    expect(JSON.stringify(tables)).toBe(firstGrade);
    const flagged = [{ ...points[0], missingEvidence: true }];
    expect(await decide({ criteria: flagged })).toMatchObject({ error: "conflict" });
    const correction = { criteria: flagged, expectedRevision: 1 };
    expect(await decide(correction)).toMatchObject({
      review: { score: 3, revision: 2, finalCriteria: flagged },
    });
    const after = JSON.stringify(tables);
    expect(await decide(correction)).toMatchObject({ success: true });
    expect(await decide({ criteria: points, expectedRevision: 1 })).toMatchObject({
      error: "conflict",
    });
    expect(await decide({ criteria: points })).toMatchObject({ error: "conflict" });
    expect(JSON.stringify(tables)).toEqual(after);
    expect(await decide({ score: 4, expectedRevision: 2 })).toMatchObject({
      review: { revision: 3, score: 4 },
    });
    expect(tables.spreadsheet_submission_attempts[0].workbook).toMatchObject({ criteria });
    expect(tables.spreadsheet_submission_attempts[0].workbook).not.toHaveProperty(
      "finalCriteria",
      expect.anything(),
    );
    expect(tables.activity_submissions[0].score).toBe(4);
    expect(JSON.stringify(tables.spreadsheet_submission_attempts[1])).toBe(second);
    expect(tables.activity_submissions[1].score).toBeUndefined();
    expect(await replay()).toMatchObject({ review: { status: "pending" } });
  });

  it("flags blank evidence without a proposal and derives the total from each submitted criterion", async () => {
    const { source, tables, ctx, args, replay } = await workbookFixture();
    const rules = [...rubric, { id: "note", description: "Explain", points: 2, cells: ["B1"] }];
    tables.activities[0].props = {
      teacherReview: true,
      rubric: rules,
      initialData: [[{ value: "" }, { value: "" }]],
    };
    await source.submitSpreadsheet._handler(ctx, {
      ...args,
      rubric: rules,
      attemptNumber: 0,
      spreadsheetData: [[{ value: 0 }, { value: "  " }]],
    });
    expect(await replay("teacher")).toMatchObject({
      attemptHistory: [{ review: { missingCells: ["B1"] } }],
    });
    const manual = [
      { id: "note", points: 1, missingEvidence: false },
      { id: "cost", points: 4.5, missingEvidence: false },
    ];
    const decide = (items: typeof manual) =>
      source.finalizeWorkbook._handler(ctx, {
        attemptId: "spreadsheet_submission_attempts:0",
        teacherId: "teacher",
        decision: "override",
        criteria: items,
      });
    expect(await decide([manual[1], manual[1]])).toMatchObject({ error: "invalid_score" });
    expect(await decide(manual)).toMatchObject({
      review: { score: 5.5, finalCriteria: [manual[1], { ...manual[0], missingEvidence: true }] },
    });
    expect(await decide(manual)).toMatchObject({ success: true });
    expect(await replay("teacher")).toMatchObject({
      attemptHistory: [
        {
          review: {
            revision: 1,
            finalCriteria: [manual[1], { ...manual[0], missingEvidence: true }],
          },
        },
      ],
    });
    expect(JSON.stringify(await replay())).not.toMatch(
      /missingCells|finalCriteria|rubric|preliminary/,
    );
    const workbook = tables.spreadsheet_submission_attempts[0].workbook as {
      finalCriteria: typeof manual;
    };
    workbook.finalCriteria.reverse();
    expect(await replay()).toMatchObject({
      review: {
        marks: [
          { points: 4.5, maxPoints: 5, missingEvidence: false },
          { points: 1, maxPoints: 2, missingEvidence: true },
        ],
      },
    });
    workbook.finalCriteria[0].id = "wrong";
    expect(JSON.stringify(await replay())).not.toContain("marks");
    workbook.finalCriteria.pop();
    expect(JSON.stringify(await replay())).not.toContain("marks");
  });

  it.each(["student", "teacher"])(
    "blocks workbook review when the %s account is inactive",
    async (role) => {
      const { submit, grade, replay, tables } = await workbookFixture();
      await submit();
      const profile = tables.profiles.find((item) => item._id === role)!;
      profile.metadata = { isDeactivated: true };
      expect(await grade("override", 2)).toEqual({ error: "forbidden" });
      profile.metadata = {};
      tables.auth_credentials.find((item) => item.profileId === role)!.isActive = false;
      expect(await replay("teacher")).toBeNull();
      expect(await grade("override", 2)).toEqual({ error: "forbidden" });
      await expect(submit("next")).rejects.toThrow("workbook_teacher_required");
    },
  );

  it("records the observed capstone defense independently and limits changes to the reviewed attempt", async () => {
    const { source, ctx, tables, grade, args, replay } = await workbookFixture();
    const { buildPublishedCurriculumManifest } =
      await import("@/lib/curriculum/published-manifest");
    const activity = buildPublishedCurriculumManifest()
      .lessons.find((lesson) => lesson.slug === "capstone-investor-ready-plan")!
      .activities.find((item) => item.componentKey === "spreadsheet-evaluator")!;
    Object.assign(tables.activities[0], {
      stableActivityId: activity.key,
      componentKey: activity.componentKey,
      props: activity.props,
    });
    const submit = (attemptNumber: number) =>
      source.submitSpreadsheet._handler(ctx, {
        ...args,
        attemptNumber,
        idempotencyKey: "capstone-" + attemptNumber,
        rubric: activity.props.rubric,
        spreadsheetData: activity.props.initialData,
      });
    await submit(0);
    const attemptId = "spreadsheet_submission_attempts:0";
    const argsForTeacher = { teacherId: "teacher", attemptId };
    const defense = { outcome: "revise", feedback: "Explain how a change in sales affects cash." };
    const record = (changes: Record<string, unknown> = {}) =>
      source.recordWorkbookDefense._handler(ctx, {
        ...argsForTeacher,
        ...defense,
        expectedRevision: 0,
        ...changes,
      });
    expect(await source.pendingWorkbooks._handler(ctx, argsForTeacher)).toMatchObject({
      selected: { review: { defenseRevision: 0 } },
    });
    expect(await record({ teacherId: "other" })).toMatchObject({ error: "forbidden" });
    expect(await record({ teacherId: "student" })).toMatchObject({ error: "forbidden" });
    expect(await record({ feedback: "  " })).toMatchObject({ error: "invalid_feedback" });
    expect(await record({ feedback: "x".repeat(501) })).toMatchObject({
      error: "invalid_feedback",
    });
    const before = JSON.stringify(tables.activity_submissions);
    expect(await record()).toMatchObject({ success: true });
    expect(JSON.stringify(tables.activity_submissions)).toBe(before);
    expect(await replay()).toMatchObject({ review: { status: "pending", defense } });
    expect(JSON.stringify(await replay())).not.toMatch(/teacherId|recordedAt|defenseRevision/);
    expect(await replay("teacher")).toMatchObject({ review: { defenseRevision: 1, defense } });
    const saved = JSON.stringify(tables);
    expect(await record()).toMatchObject({ success: true });
    expect(await record({ outcome: "met" })).toMatchObject({ error: "conflict" });
    expect(JSON.stringify(tables)).toBe(saved);
    tables.spreadsheet_submission_attempts[0].submittedAt = Date.now() - 60_000;
    const retry = await source.retryWorkbookProposal._handler(ctx, argsForTeacher);
    expect(JSON.stringify(retry)).not.toContain(defense.feedback);
    expect(await grade("override", 19)).toMatchObject({ review: { status: "final", score: 19 } });
    await submit(1);
    const graded = JSON.stringify(tables.activity_submissions);
    const corrected = { outcome: "met", feedback: "You traced the cash change correctly." };
    expect(await record({ ...corrected, expectedRevision: 1 })).toMatchObject({ success: true });
    expect(await replay("teacher")).toMatchObject({
      attemptHistory: [
        { review: { score: 19, revision: 1, defenseRevision: 2, defense: corrected } },
        { review: { status: "pending", defenseRevision: 0 } },
      ],
    });
    const teacher = await vi.importActual<typeof source>("@/convex/teacher");
    tables.lessons = [{ _id: "capstone", title: "Investor plan" }];
    tables.lesson_versions = [
      { _id: "version", status: "published", lessonId: "capstone", version: 1 },
    ];
    tables.phase_versions = [{ _id: "phase", lessonVersionId: "version", phaseNumber: 3 }];
    tables.phase_sections = [
      {
        _id: "section",
        phaseVersionId: "phase",
        sectionType: "activity",
        content: { activityId: "activity" },
      },
    ];
    const detail = await teacher.getSubmissionDetail._handler(ctx, {
      teacherId: "teacher",
      studentId: "student",
      studentName: "Student",
      lessonId: "capstone",
    });
    expect(detail).toMatchObject({
      phases: [
        {
          evidence: [
            { attemptId, review: { score: 19, defenseRevision: 2, defense: corrected } },
            { review: { status: "pending", defenseRevision: 0 } },
          ],
        },
      ],
    });
    expect(JSON.stringify(tables.activity_submissions)).toBe(graded);
    expect(tables.student_competency).toBeUndefined();
    expect(tables.spreadsheet_submission_attempts[0].workbook).toMatchObject({
      defense: { ...corrected, teacherId: "teacher", recordedAt: expect.any(Number) },
    });
    expect(tables.spreadsheet_submission_attempts[1].workbook).not.toHaveProperty("defense");
    tables.class_enrollments[0].status = "withdrawn";
    expect(await record({ expectedRevision: 2 })).toMatchObject({ error: "forbidden" });
  });

  it("requires a capstone workbook and a matching submitted assessment for the observed defense", async () => {
    const { source, ctx, tables, submit } = await workbookFixture();
    await submit();
    const save = () =>
      source.recordWorkbookDefense._handler(ctx, {
        attemptId: "spreadsheet_submission_attempts:0",
        teacherId: "teacher",
        outcome: "met",
        feedback: "Good trace.",
        expectedRevision: 0,
      });
    expect(await save()).toMatchObject({ error: "forbidden" });
    const key = "capstone-investor-ready-plan-project-evidence";
    const activity = tables.activities[0];
    activity.stableActivityId = key;
    expect(await save()).toMatchObject({ error: "forbidden" });
    activity.props = { teacherReview: true, templateId: key };
    activity.componentKey = "reflection-journal";
    expect(await save()).toMatchObject({ error: "forbidden" });
    activity.componentKey = "spreadsheet-evaluator";
    tables.activity_submissions[0].attemptOrdinal = 2;
    expect(await save()).toMatchObject({ error: "conflict" });
    tables.activity_submissions[0].attemptOrdinal = 1;
    tables.activity_submissions[0].submissionData = { mode: "assessment", status: "draft" };
    expect(await save()).toMatchObject({ error: "conflict" });
    expect(tables.spreadsheet_submission_attempts[0].workbook).not.toHaveProperty("defense");
  });

  it("lists pending attempts from active classes and loads only the selected workbook", async () => {
    const { source, ctx, tables, submit, grade, args } = await workbookFixture();
    tables.profiles[2].displayName = "Ada";
    tables.activities[0].displayName = "Balance sheet";
    const read = (teacherId: string, attemptId?: string) =>
      source.pendingWorkbooks._handler(ctx, { teacherId, attemptId });
    await submit();
    args.spreadsheetData = [[{ value: "updated" }]];
    await submit("again");
    const first = "spreadsheet_submission_attempts:0";
    const second = "spreadsheet_submission_attempts:1";
    expect(await read("other")).toMatchObject({ items: [], selected: null });
    expect(await read("student")).toBeNull();
    expect(await read("teacher", second)).toMatchObject({
      items: [
        { attemptId: first, studentName: "Ada", activityTitle: "Balance sheet" },
        { attemptId: second, attemptNumber: 2 },
      ],
      selected: {
        attemptId: second,
        spreadsheetData: args.spreadsheetData,
        review: { status: "pending" },
      },
    });
    expect(JSON.stringify(await read("teacher", second))).not.toContain("=10+20");
    await grade("override", 3);
    expect(await read("teacher")).toMatchObject({
      items: [{ attemptId: second }],
      selected: { attemptId: second },
    });
    tables.class_enrollments[0].enrolledAt =
      Number(tables.spreadsheet_submission_attempts[1].submittedAt) + 1;
    expect(await read("teacher")).toMatchObject({ items: [], selected: null });
    tables.class_enrollments[0].enrolledAt = 1;
    tables.auth_credentials[2].isActive = false;
    expect(await read("teacher")).toMatchObject({ items: [], selected: null });
  });

  it("limits each batch to twenty pending attempts and replaces a graded attempt", async () => {
    const { source, ctx, tables, submit, grade } = await workbookFixture();
    await submit();
    const attempts = tables.spreadsheet_submission_attempts;
    for (let index = 1; index <= 20; index++)
      attempts.push({ ...attempts[0], _id: "attempt-" + index });
    const read = async () =>
      (await source.pendingWorkbooks._handler(ctx, { teacherId: "teacher" })) as {
        items: unknown[];
        hasMore: boolean;
      };
    const initial = await read();
    expect(initial.items).toHaveLength(20);
    expect(initial.hasMore).toBe(true);
    await grade("override", 1);
    const next = await read();
    expect(next.hasMore).toBe(false);
    expect(next.items.at(-1)).toMatchObject({ attemptId: "attempt-20" });
  });

  it("pages across equal submission times and resolves a direct link beyond the first batch", async () => {
    const { source, ctx, tables, submit } = await workbookFixture();
    await submit();
    const attempts = tables.spreadsheet_submission_attempts;
    const original = attempts[0];
    attempts.length = 0;
    for (let i = 0; i < 43; i++)
      attempts.push({
        ...original,
        _id: "a" + i,
        submittedAt: 5 + Math.floor(i / 3),
        _creationTime: 100 + i,
        spreadsheetData: [[{ value: "work-" + i }]],
      });
    const read = async (fields: Record<string, string> = {}) =>
      (await source.pendingWorkbooks._handler(ctx, { teacherId: "teacher", ...fields })) as {
        items: { attemptId: string }[];
        hasMore: boolean;
        hasPrevious: boolean;
        selected: { attemptId: string } | null;
      };
    const first = await read();
    expect(first.hasPrevious).toBe(false);
    const next = await read({ after: "a19" });
    expect(next.hasPrevious).toBe(true);
    expect(next.hasMore).toBe(true);
    const last = await read({ after: "a39" });
    expect(last.hasMore).toBe(false);
    expect([...first.items, ...next.items, ...last.items].map((item) => item.attemptId)).toEqual(
      attempts.map((row) => row._id),
    );
    expect((await read({ before: "a40" })).items).toEqual(next.items);
    expect((await read({ before: "a20" })).items).toEqual(first.items);
    expect(await read({ attemptId: "a42" })).toMatchObject({
      selected: { attemptId: "a42", spreadsheetData: [[{ value: "work-42" }]] },
    });
    expect(await read({ attemptId: "a39", after: "a19" })).toMatchObject({
      selected: { attemptId: "a39" },
    });
    attempts[19].workbook = { ...(original.workbook as object), decision: "override" };
    expect((await read({ after: "a19" })).items).toEqual(next.items);
    attempts[42].workbook = { ...(original.workbook as object), decision: "approve" };
    expect((await read({ attemptId: "a42" })).selected).toBeNull();
    expect((await read({ after: "a19", before: "a40" })).items).toHaveLength(0);
    expect((await read({ after: "invalid" })).items).toHaveLength(0);
    expect((await read({ attemptId: "invalid" })).selected).toBeNull();
    expect((await read({ teacherId: "other", attemptId: "a41" })).selected).toBeNull();
    expect((await read({ teacherId: "other", after: "a19" })).items).toHaveLength(0);
    tables.class_enrollments[0].enrolledAt = 21;
    expect((await read({ attemptId: "a41" })).selected).toBeNull();
    expect((await read({ after: "a19" })).items).toHaveLength(0);
  });

  it("continues a queue between students in both directions", async () => {
    const { source, ctx, tables, submit } = await workbookFixture();
    await submit();
    tables.profiles[2].displayName = "Ada";
    tables.profiles.push({ ...tables.profiles[2], _id: "ben", displayName: "Ben" });
    tables.auth_credentials.push({
      ...tables.auth_credentials[2],
      _id: "ben-credentials",
      profileId: "ben",
    });
    tables.class_enrollments.push({
      ...tables.class_enrollments[0],
      _id: "other-enrollment",
      studentId: "ben",
    });
    const attempts = tables.spreadsheet_submission_attempts;
    attempts[0]._creationTime = 1;
    attempts.push({ ...attempts[0], studentId: "ben", _id: "ben-attempt", _creationTime: 2 });
    const read = (args: Record<string, string>) =>
      source.pendingWorkbooks._handler(ctx, { teacherId: "teacher", ...args });
    expect(await read({ after: attempts[0]._id })).toMatchObject({
      items: [{ studentName: "Ben" }],
    });
    expect(await read({ before: "ben-attempt" })).toMatchObject({
      items: [{ studentName: "Ada" }],
    });
    tables.auth_credentials[3].isActive = false;
    expect(await read({ attemptId: "ben-attempt" })).toMatchObject({ selected: null });
  });

  it("shows a retried proposal for approval without assigning a grade", async () => {
    const { source, ctx, tables, submit, replay, grade } = await workbookFixture();
    await submit();
    const attempt = tables.spreadsheet_submission_attempts[0];
    attempt.submittedAt = Number(attempt.submittedAt) - 60_000;
    const args = { attemptId: attempt._id, teacherId: "teacher" };
    const { requestedAt } = (await source.retryWorkbookProposal._handler(ctx, args)) as {
      requestedAt: number;
    };
    const save = () =>
      source.saveWorkbookProposal._handler(ctx, {
        ...args,
        requestedAt,
        criteria,
        servedModel: "openai/retry-snapshot",
      });
    expect(await save()).toBe(true);
    expect(await save()).toBe(false);
    expect(attempt.workbook).toMatchObject({ criteria, servedModel: "openai/retry-snapshot" });
    expect(await source.retryWorkbookProposal._handler(ctx, args)).toMatchObject({
      error: "conflict",
    });
    expect(tables.activity_submissions[0].score).toBeUndefined();
    expect(await replay("teacher")).toMatchObject({
      review: { status: "pending", preliminary: { criteria } },
    });
    expect(await grade()).toMatchObject({ review: { status: "final", score: 4 } });
  });

  it("keeps every weekly grading task for the initial request, teacher and retry", async () => {
    for (const [i, week] of capstoneWeeks.entries()) {
      const { source, ctx, tables, submit } = await workbookFixture();
      const question =
        i === 12
          ? week.checkpoint.match(
              /Cite at least three earlier unit models.*disclose any assistance[.]/,
            )![0]
          : week.checkpoint.match(/(?:Write your|In your) 150-word journal.+$/)![0];
      const templateId =
        (i === 12 ? "capstone-investor-ready-plan" : "capstone-week-" + (i + 1)) +
        "-project-evidence";
      Object.assign(tables.activities[0].props as object, { templateId });
      const saved = await submit();
      const expected = expect.stringContaining(question);
      expect(saved).toMatchObject({ gradingInstructions: expected });
      const args = { teacherId: "teacher", attemptId: "spreadsheet_submission_attempts:0" };
      tables.activities[0].props = { instructions: "Later revision" };
      expect(await source.pendingWorkbooks._handler(ctx, args)).toMatchObject({
        selected: { review: { instructions: expected } },
      });
      const clock = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 60_000);
      try {
        expect(await source.retryWorkbookProposal._handler(ctx, args)).toMatchObject({
          input: { instructions: expected },
        });
      } finally {
        clock.mockRestore();
      }
    }
  });

  it("reserves one proposal retry from the saved evidence and rejects late results", async () => {
    const { source, ctx, tables, submit, preliminary, grade, args } = await workbookFixture();
    await submit();
    tables.activities[0].props = { instructions: "Changed instructions." };
    const attemptId = "spreadsheet_submission_attempts:0";
    const reserve = (teacherId = "teacher") =>
      source.retryWorkbookProposal._handler(ctx, { teacherId, attemptId });
    expect(await reserve("other")).toMatchObject({ error: "forbidden" });
    expect(await reserve()).toMatchObject({ error: "busy" });
    const clock = vi.spyOn(Date, "now").mockReturnValue(Date.now() + 60_000);
    try {
      const reserved = (await reserve()) as { requestedAt: number };
      expect(reserved).toMatchObject({
        input: {
          instructions: "Use the ledger.",
          rubric,
          spreadsheetData: args.spreadsheetData,
          validationResult: args.validationResult,
        },
      });
      expect(JSON.stringify(reserved)).not.toContain("student");
      clock.mockReturnValue(reserved.requestedAt + 24_530);
      expect(await reserve()).toMatchObject({ error: "busy", retryAfter: 6 });
      expect(
        await source.pendingWorkbooks._handler(ctx, { teacherId: "teacher", attemptId }),
      ).toMatchObject({
        selected: {
          retryAvailableAt: reserved.requestedAt + 30_000,
          review: { instructions: "Use the ledger." },
        },
      });
      expect(await preliminary()).toBe(false);
      const save = () =>
        source.saveWorkbookProposal._handler(ctx, {
          attemptId,
          criteria,
          servedModel: "openai/retry-snapshot",
          teacherId: "teacher",
          requestedAt: reserved.requestedAt,
        });
      tables.class_enrollments[0].status = "withdrawn";
      expect(await save()).toBe(false);
      tables.class_enrollments[0].status = "active";
      clock.mockReturnValue(reserved.requestedAt + 60_000);
      expect(await reserve()).toMatchObject({ input: { rubric } });
      expect(await save()).toBe(false);
      await grade("override", 3);
      expect(await reserve()).toMatchObject({ error: "conflict" });
      expect(
        await source.saveWorkbookProposal._handler(ctx, {
          attemptId,
          criteria,
          servedModel: "openai/retry-snapshot",
          teacherId: "teacher",
          requestedAt: Date.now(),
        }),
      ).toBe(false);
    } finally {
      clock.mockRestore();
    }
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
    expect(await read("other")).toBeNull();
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
    const saved = await draft(1, "=10+30", 3);
    await expect(draft(1, "=10+30", 3)).resolves.toEqual(saved);
    await expect(draft(1, "=10+40", 3)).rejects.toThrow("stale_draft");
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
      return result.rows[0]?.cells[0].assessments;
    };
    const check = expect.objectContaining({ title: "Price check", isWorkbook: false, score: 1 });
    expect(await read("teacher")).toEqual([
      expect.objectContaining({ title: "Workbook", isWorkbook: true, score: 3 }),
      check,
    ]);
    expect(await read("other")).toBeUndefined();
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
    expect(await read("teacher")).toBeUndefined();
    tables.class_enrollments[0].enrolledAt = 1;
    tables.classes[0].archived = true;
    expect(await read("teacher")).toBeUndefined();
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
    expect(await read("other")).toBeNull();
    tables.class_enrollments[0].status = "withdrawn";
    expect(await read("teacher")).toBeNull();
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
