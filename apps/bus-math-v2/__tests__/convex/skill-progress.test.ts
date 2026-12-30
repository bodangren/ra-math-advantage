import { describe, expect, it, vi } from "vitest";
import { buildSkillReview } from "@/lib/practice/skill-review";
import * as api from "@/convex/student";
import * as teacherApi from "@/convex/teacher";
const subject = api as unknown as Record<
  string,
  { _handler: (ctx: unknown, args: unknown) => Promise<any> }
>;
const get = (ctx: unknown, args: unknown) => subject.getSkillProgress._handler(ctx, args);
const answer = (ctx: unknown, args: unknown) => subject.recordSkillReview._handler(ctx, args);
const now = Date.now();
const studentId = "student";
const nodeId = "math.bm2.skill.2.1";
const request = { studentId, unit: 2, enabled: true, now };
const submission = { studentId, nodeId, ordinal: 1, choice: 0 };
const teach = (ctx: unknown, extra = {}) =>
  (teacherApi as unknown as typeof subject).recordSkillInstruction._handler(ctx, {
    teacherId: "teacher",
    nodeId,
    studentIds: [studentId],
    version: "version",
    ...extra,
  });
function fixture() {
  type Row = Record<string, any>;
  const tables: Record<string, Row[]> = {
    profiles: [
      { _id: studentId, role: "student", organizationId: "school" },
      { _id: "teacher", role: "teacher", organizationId: "school" },
    ],
    auth_credentials: [
      { profileId: studentId, role: "student", organizationId: "school", isActive: true },
      { profileId: "teacher", role: "teacher", organizationId: "school", isActive: true },
    ],
    classes: [{ _id: "class", teacherId: "teacher" }],
    class_enrollments: [{ studentId, classId: "class", enrolledAt: now - 9000, status: "active" }],
    lessons: [{ _id: "lesson", slug: "unit-2-lesson-1", unitNumber: 2, orderIndex: 1 }],
    lesson_versions: [{ _id: "version", lessonId: "lesson", version: 3, status: "published" }],
    phase_versions: [
      { _id: "guided", lessonVersionId: "version", phaseNumber: 3 },
      { _id: "independent", lessonVersionId: "version", phaseNumber: 4 },
    ],
    phase_sections: [
      {
        phaseVersionId: "independent",
        sectionType: "activity",
        content: { activityId: "exercise", required: true },
      },
      {
        phaseVersionId: "guided",
        sectionType: "activity",
        content: { activityId: "guide", required: true },
      },
    ],
    student_progress: [
      { userId: studentId, phaseId: "guided", status: "completed", completedAt: now - 3000 },
    ],
    activities: [
      { _id: "guide", componentKey: "quiz" },
      { _id: "exercise", componentKey: "spreadsheet-evaluator", props: { teacherReview: true } },
    ],
    spreadsheet_submission_attempts: [
      {
        _id: "attempt",
        studentId,
        activityId: "exercise",
        attemptNumber: 1,
        submittedAt: now - 2000,
        workbook: {
          submissionId: "submitted",
          decision: "approve",
          rubric: [{ id: "entry", points: 5, description: "Post the debit." }],
          finalCriteria: [{ id: "entry", points: 5, missingEvidence: false }],
        },
      },
    ],
    activity_submissions: [
      {
        _id: "submitted",
        userId: studentId,
        activityId: "exercise",
        attemptOrdinal: 1,
        gradedBy: "teacher",
        submittedAt: now - 2000,
        gradedAt: now - 1500,
        score: 5,
        maxScore: 5,
        submissionData: { status: "graded", mode: "assessment", parts: [] },
      },
    ],
    learning_evidence: [
      {
        origin: "teacher_led",
        mode: "teaching",
        studentId,
        nodeId,
        activityId: "guide",
        occurredAt: now - 4000,
        instruction: { teacherId: "teacher", classId: "class", lessonVersionId: "version" },
      },
    ],
  };
  const ctx = {
    db: {
      get: async (id: string) =>
        Object.values(tables)
          .flat()
          .find((r) => r._id === id) ?? null,
      insert: async (table: string, value: Row) => {
        const _id = table + tables[table].length;
        tables[table].push({ ...value, _id });
        return _id;
      },
      query: (table: string) => ({
        withIndex: (_: string, filter: (q: unknown) => unknown) => {
          let rows = tables[table].slice();
          const q = {
            eq: (k: string, v: unknown) => {
              rows = rows.filter((r) => r[k] === v);
              return q;
            },
          };
          filter(q);
          const out = {
            unique: async () => rows[0] ?? null,
            first: async () => rows[0] ?? null,
            order: () => {
              rows.reverse();
              return out;
            },
            take: async (n: number) => rows.slice(0, n),
            [Symbol.asyncIterator]: async function* () {
              yield* rows;
            },
          };
          return out;
        },
      }),
    },
  };
  return { ctx, tables };
}
describe("assigned class skill reports", () => {
  const summary = (ctx: unknown, extra = {}) =>
    (teacherApi as unknown as typeof subject).getTeacherSkillSummary._handler(ctx, {
      teacherId: "teacher",
      unit: 2,
      ...extra,
    });
  it("lists only a current independent miss until the student recovers", async () => {
    const { ctx, tables } = fixture();
    const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    const read = async () => (await summary(ctx, { now: Date.now() })).skills[0];
    try {
      expect((await read()).missed).toEqual([]);
      const first = buildSkillReview(nodeId, 1);
      const miss = { ...submission, choice: (first.correctIndex + 1) % 4 };
      await answer(ctx, miss);
      await answer(ctx, miss);
      const row = await read();
      expect(row).toMatchObject({ missed: [studentId], revise: [], unscored: [], pending: [] });
      expect(row).not.toHaveProperty("question");
      expect(row).not.toHaveProperty("remediation");
      expect(row).not.toHaveProperty("missedCheck");
      expect((await summary(ctx, { now: now - 1 })).skills[0].missed).toEqual([]);
      expect((await summary(ctx, { now, studentIds: ["unassigned"] })).skills[0].missed).toEqual(
        [],
      );
      const due = (await get(ctx, request)).skills[0].dueAt;
      clock.mockReturnValue(due);
      expect((await read()).missed).toEqual([studentId]);
      await answer(ctx, {
        ...submission,
        ordinal: 2,
        choice: buildSkillReview(nodeId, 2).correctIndex,
      });
      expect((await read()).missed).toEqual([]);
      expect(tables.learning_evidence).toHaveLength(3);
    } finally {
      clock.mockRestore();
    }
  });
  it("drops stale misses after instruction, grade, attempt or enrollment changes", async () => {
    const { ctx, tables } = fixture();
    const read = async () => (await summary(ctx, { now: now + 5000 })).skills[0];
    await answer(ctx, {
      ...submission,
      choice: (buildSkillReview(nodeId, 1).correctIndex + 1) % 4,
    });
    expect((await read()).missed).toEqual([studentId]);
    const [instruction, attempt] = tables.learning_evidence;
    attempt.mode = "guided_practice";
    expect((await read()).missed).toEqual([]);
    attempt.mode = "independent_practice";
    instruction.instruction.lessonVersionId = "old";
    expect((await read()).missed).toEqual([]);
    instruction.instruction.lessonVersionId = "version";
    instruction.occurredAt = attempt.occurredAt;
    expect((await read()).missed).toEqual([]);
    instruction.occurredAt = now - 4000;
    const grade = tables.activity_submissions[0];
    grade.gradedAt = attempt.occurredAt;
    expect((await read()).missed).toEqual([]);
    grade.gradedAt = now - 1500;
    grade.submissionData.status = "returned";
    expect(await read()).toMatchObject({ missed: [], revise: [studentId] });
    grade.submissionData.status = "graded";
    expect((await read()).missed).toEqual([studentId]);
    tables.class_enrollments[0].enrolledAt = now - 500;
    expect((await read()).missed).toEqual([]);
  });
  it("matches revision status after a correction, a total-only grade, a draft, and a transfer", async () => {
    const { ctx, tables } = fixture();
    const first = async () => (await summary(ctx)).skills[0];
    const workbook = tables.spreadsheet_submission_attempts[0].workbook;
    expect(await first()).toMatchObject({
      nodeId,
      lesson: 1,
      teachingVersion: "version",
      revise: [],
      unscored: [],
      pending: [],
    });
    workbook.finalCriteria[0].missingEvidence = true;
    expect((await first()).revise).toEqual([studentId]);
    expect((await get(ctx, { ...request, teacherId: "teacher" })).skills[0].status).toBe("revise");
    workbook.finalCriteria = undefined;
    expect(await first()).toMatchObject({ revise: [], pending: [], unscored: [studentId] });
    const student = (await get(ctx, request)).skills[0];
    expect(student.status).toBe("unscored");
    expect(student).not.toHaveProperty("unscored");
    expect(student.question).toBeUndefined();
    const row = tables.activity_submissions[0];
    row.submissionData.status = "draft";
    expect(await first()).toMatchObject({ revise: [], pending: [], unscored: [] });
    row.submissionData.status = "returned";
    expect(await first()).toMatchObject({ revise: [studentId], unscored: [] });
    row.submissionData.status = "graded";
    tables.class_enrollments[0].enrolledAt = now - 1000;
    expect(await first()).toMatchObject({ revise: [], pending: [], unscored: [] });
    tables.class_enrollments[0].status = "withdrawn";
    expect((await summary(ctx)).roster).toEqual([]);
    expect(await summary(ctx, { teacherId: studentId })).toBeNull();
  });
  it("uses the current workbook attempt only in teacher reports and links event analysis separately", async () => {
    const { ctx, tables } = fixture();
    const row = tables.activity_submissions[0];
    row.submissionData.status = "submitted";
    const workbook = tables.spreadsheet_submission_attempts[0].workbook;
    workbook.decision = undefined;
    const pending = { studentId, pendingAttemptId: "attempt" };
    expect((await summary(ctx)).skills[0]).toMatchObject({ revise: [], pending: [pending] });
    expect((await get(ctx, { ...request, teacherId: "teacher" })).skills[0].pendingAttemptId).toBe(
      "attempt",
    );
    expect((await get(ctx, request)).skills[0].pendingAttemptId).toBeUndefined();
    workbook.submissionId = "earlier";
    expect((await summary(ctx)).skills[0].pending).toEqual([]);
    tables.lessons[0].slug = "unit-1-lesson-1";
    tables.lessons[0].unitNumber = 1;
    tables.activities[1].componentKey = "accounting-equation-event";
    row.submissionData.mode = "independent_practice";
    expect((await summary(ctx, { unit: 1 })).skills[0].pending).toEqual([{ studentId }]);
  });
  it("does not replace an instructional skill with a later unit test retest", async () => {
    const { ctx, tables } = fixture();
    const before = await get(ctx, request);
    const classBefore = await summary(ctx);
    tables.lessons.push({ _id: "test", slug: "unit-2-lesson-11", unitNumber: 2, orderIndex: 11 });
    tables.lesson_versions.push({
      _id: "test-version",
      lessonId: "test",
      status: "published",
      version: 3,
    });
    tables.phase_versions.push({
      _id: "assessment",
      lessonVersionId: "test-version",
      phaseNumber: 2,
    });
    for (const part of ["quiz", "workbook"]) {
      tables.phase_sections.push({
        phaseVersionId: "assessment",
        sectionType: "activity",
        content: { activityId: part, required: true },
      });
      tables.activities.push({
        _id: part,
        componentKey: part === "quiz" ? "comprehension-quiz" : "spreadsheet-evaluator",
        props: { teacherReview: part === "workbook" },
      });
      for (const n of [1, 2, 3])
        tables.activity_submissions.push({
          ...tables.activity_submissions[0],
          _id: part + n,
          activityId: part,
          attemptOrdinal: n,
          retestGranted: n === 2,
          submittedAt: now - 500 + n,
          gradedAt: now - 400 + n,
          score: n === 3 ? 0 : 5,
        });
    }
    expect(await get(ctx, request)).toEqual(before);
    expect(await summary(ctx)).toEqual(classBefore);
  });
  it("replaces the earlier revision with a pending retake and honors its corrected criterion", async () => {
    const { ctx, tables } = fixture();
    const original = tables.spreadsheet_submission_attempts[0];
    original.workbook.finalCriteria[0].points = 0;
    const retake = {
      ...tables.activity_submissions[0],
      _id: "next",
      submittedAt: now - 1000,
      attemptOrdinal: 2,
      submissionData: { status: "submitted", mode: "assessment", parts: [] },
    };
    tables.activity_submissions.push(retake);
    const workbook = {
      ...original.workbook,
      submissionId: retake._id,
      decision: undefined,
      finalCriteria: [{ id: "entry", points: 5, missingEvidence: false }],
    };
    tables.spreadsheet_submission_attempts.push({
      ...original,
      _id: "second",
      attemptNumber: 2,
      submittedAt: retake.submittedAt,
      workbook,
    });
    const read = async () => (await summary(ctx)).skills[0];
    expect(await read()).toMatchObject({
      revise: [],
      unscored: [],
      pending: [{ studentId, pendingAttemptId: "second" }],
    });
    original.workbook.finalCriteria = undefined;
    expect(await read()).toMatchObject({
      unscored: [],
      pending: [{ studentId, pendingAttemptId: "second" }],
    });
    retake.submissionData.status = "graded";
    const marks = workbook.finalCriteria;
    Object.assign(workbook, { decision: "override", finalCriteria: undefined });
    expect(await read()).toMatchObject({ revise: [], pending: [], unscored: [studentId] });
    Object.assign(workbook, { decision: "approve", finalCriteria: marks });
    expect(await read()).toMatchObject({ revise: [], pending: [], unscored: [] });
    workbook.finalCriteria[0].points = 3;
    expect(await read()).toMatchObject({ revise: [studentId], pending: [], unscored: [] });
  });
  it("reports all 56 skills and excludes the capstone task", async () => {
    const { ctx } = fixture();
    const ids = new Set<string>();
    for (let unit = 1; unit <= 8; unit++) {
      const { skills } = await summary(ctx, { unit });
      expect(skills).toHaveLength(7);
      for (const skill of skills) ids.add(skill.nodeId);
    }
    expect(ids.size).toBe(56);
    expect(await summary(ctx, { unit: 9 })).toBeNull();
  });
  it("counts each current student once across five groups and shares lesson lookups", async () => {
    const { ctx, tables } = fixture();
    tables.profiles[0].username = "student";
    tables.activity_submissions[0].submissionData.status = "returned";
    tables.class_enrollments.push({ ...tables.class_enrollments[0], enrolledAt: now - 1200 });
    for (let i = 1; i < 25; i++) {
      const id = "student" + i;
      tables.profiles.push({ ...tables.profiles[0], _id: id, username: id });
      tables.auth_credentials.push({ ...tables.auth_credentials[0], profileId: id });
      tables.class_enrollments.push({ ...tables.class_enrollments[0], studentId: id });
      tables.student_progress.push({ ...tables.student_progress[0], userId: id });
      tables.activity_submissions.push({
        ...tables.activity_submissions[0],
        userId: id,
        _id: "submission" + i,
      });
      const attempt = tables.spreadsheet_submission_attempts[0];
      tables.spreadsheet_submission_attempts.push({
        ...attempt,
        studentId: id,
        _id: "attempt" + i,
        workbook: { ...attempt.workbook, submissionId: "submission" + i },
      });
    }
    const reads = vi.spyOn(ctx.db, "query");
    const { groups, roster, skills } = await summary(ctx);
    expect(groups).toHaveLength(4);
    expect(roster).toHaveLength(25);
    expect(skills).toHaveLength(7);
    expect(reads.mock.calls.filter(([name]) => name === "lessons")).toHaveLength(7);
    expect(reads.mock.calls.some(([name]) => name === "learning_evidence")).toBe(false);
    const revisions = [...skills[0].revise];
    for (const studentIds of groups)
      revisions.push(...(await summary(ctx, { studentIds })).skills[0].revise);
    expect(revisions).toEqual(roster.map(({ id }: { id: string }) => id));
    tables.auth_credentials[0].isActive = false;
    expect(
      (await summary(ctx, { studentIds: [studentId, "unassigned"] })).skills[0].revise,
    ).toEqual([]);
  });
});
describe("skill reports and individual retrieval", () => {
  it("does not infer teacher instruction from a grade, completed phases or student checks", async () => {
    const { ctx, tables } = fixture();
    tables.learning_evidence = [];
    const [item] = (await get(ctx, request)).skills;
    expect(item.status).toBe("awaiting_instruction");
    expect(item.question).toBeUndefined();
    expect(item.teachingVersion).toBeUndefined();
    expect(await answer(ctx, submission)).toBeNull();
    expect(tables.learning_evidence).toHaveLength(0);
    const teacher = { ...request, teacherId: "teacher" };
    expect((await get(ctx, teacher)).skills[0].teachingVersion).toBe("version");
    expect(
      (await get(ctx, { ...teacher, enabled: false })).skills[0].teachingVersion,
    ).toBeUndefined();
  });
  it("records instruction once per learner in the current class and version without awarding credit", async () => {
    const { ctx, tables } = fixture();
    tables.learning_evidence = [];
    tables.student_progress = [];
    expect(await teach(ctx)).toEqual({ recorded: 1 });
    expect(await teach(ctx)).toEqual({ recorded: 0 });
    expect(tables.learning_evidence).toHaveLength(1);
    const [record] = tables.learning_evidence;
    expect(record).toMatchObject({
      origin: "teacher_led",
      mode: "teaching",
      studentId,
      nodeId,
      activityId: "guide",
      instruction: { classId: "class", lessonVersionId: "version", teacherId: "teacher" },
    });
    expect(record.gradedEvidence).toBeUndefined();
    const [item] = (await get(ctx, { ...request, now: Date.now() + 1 })).skills;
    expect(item).toMatchObject({ status: "unseen", taughtAt: record.occurredAt, history: [] });
    expect(item.question).toBeUndefined();
    expect(await answer(ctx, submission)).toBeNull();
  });
  it("rejects a stale version or invalid roster atomically", async () => {
    const { ctx, tables } = fixture();
    tables.learning_evidence = [];
    for (const invalid of [
      { teacherId: studentId },
      { studentIds: [] },
      { studentIds: [studentId, "other"] },
      { studentIds: [studentId, studentId] },
      { version: "old" },
      { nodeId: "invented" },
    ])
      expect(await teach(ctx, invalid)).toBeNull();
    tables.class_enrollments[0].status = "withdrawn";
    expect(await teach(ctx)).toBeNull();
    tables.class_enrollments[0].status = "active";
    tables.lesson_versions[0].status = "draft";
    expect(await teach(ctx)).toBeNull();
    expect(tables.learning_evidence).toEqual([]);
  });
  it("excludes earlier class records, unauthenticated introductions and reviews before instruction", async () => {
    const { ctx, tables } = fixture();
    const record = tables.learning_evidence[0];
    const read = async () => (await get(ctx, request)).skills[0];
    for (const invalid of [
      { classId: "another" },
      { teacherId: "other" },
      { lessonVersionId: "old" },
    ]) {
      tables.learning_evidence[0] = {
        ...record,
        instruction: { ...record.instruction, ...invalid },
      };
      expect((await read()).question).toBeUndefined();
    }
    tables.learning_evidence[0] = { ...record, instruction: undefined };
    expect((await read()).question).toBeUndefined();
    tables.learning_evidence[0] = { ...record, occurredAt: now - 10000 };
    expect((await read()).question).toBeUndefined();
    tables.learning_evidence[0] = { ...record, occurredAt: now - 50 };
    tables.learning_evidence.push({
      origin: "mastery_advantage",
      mode: "independent_practice",
      nodeId,
      studentId,
      activityId: "bm2-review-" + nodeId,
      attemptOrdinal: 1,
      occurredAt: now - 100,
      gradedEvidence: { isCorrect: true },
    });
    expect(await read()).toMatchObject({
      history: [],
      status: "introduced",
      question: { ordinal: 2 },
    });
  });
  it("uses only a unique required assignment, even when optional activities come first", async () => {
    const { ctx, tables } = fixture();
    const section = tables.phase_sections[0];
    const read = async () => (await get(ctx, request)).skills[0].question;
    section.content.required = false;
    expect(await read()).toBeUndefined();
    expect(await answer(ctx, submission)).toBeNull();
    tables.phase_sections.push({ ...section, content: { activityId: "exercise", required: true } });
    section.content.activityId = "optional";
    expect((await read()).ordinal).toBe(1);
    section.content.required = true;
    expect(await read()).toBeUndefined();
  });
  it("excludes assisted or ungraded history from the review schedule", async () => {
    const { ctx, tables } = fixture();
    await answer(ctx, submission);
    const review = tables.learning_evidence.at(-1)!;
    const read = async () => (await get(ctx, { ...request, now: Date.now() })).skills[0];
    review.mode = "guided_practice";
    expect((await read()).history).toEqual([]);
    review.mode = "independent_practice";
    review.gradedEvidence = undefined;
    expect((await read()).history).toEqual([]);
  });
  it("keeps the next review and exact receipt after other practice on the same skill", async () => {
    const { ctx, tables } = fixture();
    const first = await answer(ctx, submission);
    const original = tables.learning_evidence.at(-1)!;
    for (let i = 1; i <= 100; i++) {
      tables.learning_evidence.push({
        ...original,
        activityId: "other-practice",
        attemptOrdinal: i,
      });
    }
    expect(await answer(ctx, submission)).toEqual(first);
    expect(
      tables.learning_evidence.filter((row) => row.activityId === original.activityId),
    ).toHaveLength(1);
    const [row] = (await get(ctx, { ...request, now: Date.now() })).skills;
    expect(row.history).toHaveLength(1);
    const [due] = (await get(ctx, { ...request, now: row.dueAt })).skills;
    expect(due.question.ordinal).toBe(2);
  });
  it("shows only the original missed question and choice until the next review", async () => {
    const { ctx, tables } = fixture();
    const first = buildSkillReview(nodeId, 1);
    const choice = (first.correctIndex + 1) % 4;
    const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    try {
      const read = async (teacherId?: string) =>
        (await get(ctx, { ...request, teacherId, now: Date.now() })).skills[0];
      expect((await read()).missedCheck).toBeUndefined();
      const missed = await answer(ctx, { ...submission, choice });
      expect(missed.correct).toBe(false);
      const row = await read();
      const context = { prompt: first.prompt, selectedAnswer: first.choices[choice] };
      const saved = tables.activity_submissions[1];
      expect(saved.submissionData.artifact).toEqual(context);
      for (const report of [row, await read("teacher")]) {
        expect(report.remediation).toBe(missed.explanation);
        expect(report.missedCheck).toEqual(context);
        expect(report.question).toBeUndefined();
      }
      // An older attempt keeps its wording even when the generator has changed.
      const original = { prompt: "Original question", selectedAnswer: "Original choice" };
      saved.submissionData.artifact = { ...original, correctIndex: 3, extra: "unused" };
      expect((await read()).missedCheck).toEqual(original);
      expect(await answer(ctx, { ...submission, choice })).toEqual(missed);
      expect((await read("teacher")).missedCheck).toEqual(original);
      for (const artifact of [
        undefined,
        { prompt: "No answer" },
        { ...original, selectedAnswer: 1 },
        { ...original, prompt: ["invalid"] },
      ]) {
        saved.submissionData.artifact = artifact;
        const previous = await read();
        expect(previous.remediation).toBe(missed.explanation);
        expect(previous.missedCheck).toBeUndefined();
      }
      saved.submissionData.artifact = context;
      saved.userId = "different";
      expect((await read()).remediation).toBeUndefined();
      expect((await read("teacher")).missedCheck).toBeUndefined();
      saved.userId = studentId;
      clock.mockReturnValue(row.dueAt);
      for (const report of [await read(), await read("teacher")]) {
        expect(report.remediation).toBeUndefined();
        expect(report.missedCheck).toBeUndefined();
      }
      expect((await read()).question.ordinal).toBe(2);
    } finally {
      clock.mockRestore();
    }
  });
  it("keeps student and teacher reports in sync from a lapse through recovery and correction", async () => {
    const { ctx, tables } = fixture();
    const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    try {
      const read = async (teacherId?: string) =>
        (await get(ctx, { ...request, teacherId, now: Date.now() })).skills[0];
      for (let ordinal = 1; ordinal <= 8; ordinal++) {
        const correct = ordinal !== 1 && ordinal !== 5;
        const expected = buildSkillReview(nodeId, ordinal);
        expect((await read()).question).toMatchObject({ ordinal, prompt: expected.prompt });
        const attempt = {
          ...submission,
          ordinal,
          choice: (expected.correctIndex + Number(!correct)) % 4,
        };
        const outcome = await answer(ctx, attempt);
        expect(outcome.correct).toBe(correct);
        expect(await answer(ctx, attempt)).toEqual(outcome);
        const row = await read();
        expect(row.history).toHaveLength(ordinal);
        if (correct) {
          expect(row.missedCheck).toBeUndefined();
          expect(tables.activity_submissions[ordinal].submissionData.artifact).toBeUndefined();
        } else {
          expect(row.missedCheck).toEqual({
            prompt: expected.prompt,
            selectedAnswer: expected.choices[attempt.choice],
          });
        }
        expect(row.status).toBe(ordinal % 4 === 0 ? "mastered" : "practicing");
        expect(row.retention).toBe(correct ? 1 : null);
        expect(await read("teacher")).toMatchObject({
          status: row.status,
          history: row.history,
          dueAt: row.dueAt,
          retention: row.retention,
        });
        clock.mockReturnValue(row.dueAt - 1);
        expect((await read()).question).toBeUndefined();
        if (correct) expect((await read()).retention).toBeLessThan(1);
        clock.mockReturnValue(row.dueAt);
        expect((await read()).status).toBe("due");
      }
      tables.activity_submissions[0].gradedAt = Date.now();
      clock.mockReturnValue(Date.now() + 1);
      expect(await read()).toMatchObject({
        question: { ordinal: 9 },
        history: [],
        retention: null,
      });
      expect(await read("teacher")).toMatchObject({
        status: "introduced",
        history: [],
        dueAt: null,
      });
      expect(tables.learning_evidence.filter((r) => r.origin === "mastery_advantage")).toHaveLength(
        8,
      );
    } finally {
      clock.mockRestore();
    }
  });
  it("enforces due times, replays earlier saved answers and restarts history after correction", async () => {
    const { ctx, tables } = fixture();
    const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    try {
      const read = async () => (await get(ctx, { ...request, now: Date.now() })).skills[0];
      const first = { ...submission, choice: (buildSkillReview(nodeId, 1).correctIndex + 1) % 4 };
      const receipt = await answer(ctx, first);
      expect(receipt.correct).toBe(false);
      const dueAt = (await read()).dueAt;
      expect(dueAt).toBeGreaterThan(now);
      const second = {
        ...submission,
        ordinal: 2,
        choice: buildSkillReview(nodeId, 2).correctIndex,
      };
      clock.mockReturnValue(dueAt - 1);
      expect(await answer(ctx, second)).toBeNull();
      clock.mockReturnValue(dueAt);
      expect((await read()).question.ordinal).toBe(2);
      expect((await answer(ctx, second)).correct).toBe(true);
      expect(await answer(ctx, first)).toEqual(receipt);
      expect(await answer(ctx, { ...first, choice: (first.choice + 1) % 4 })).toBeNull();
      const reviewCount = () =>
        tables.learning_evidence.filter((row) => row.origin === "mastery_advantage").length;
      expect(reviewCount()).toBe(2);
      tables.activity_submissions[0].gradedAt = dueAt + 1;
      clock.mockReturnValue(dueAt + 2);
      expect(await read()).toMatchObject({
        history: [],
        status: "introduced",
        question: { ordinal: 3 },
      });
      expect(
        (
          await answer(ctx, {
            ...submission,
            ordinal: 3,
            choice: buildSkillReview(nodeId, 3).correctIndex,
          })
        ).correct,
      ).toBe(true);
      expect((await read()).history).toEqual([{ at: dueAt + 2, correct: true }]);
      expect(reviewCount()).toBe(3);
    } finally {
      clock.mockRestore();
    }
  });
  it("counts only independent notebook classification after instruction", async () => {
    const { ctx, tables } = fixture();
    Object.assign(tables.lessons[0], { unitNumber: 1, orderIndex: 2, slug: "unit-1-lesson-2" });
    tables.activities[1].componentKey = "notebook-organizer";
    tables.learning_evidence[0].nodeId = "math.bm2.skill.1.2";
    const evidence = tables.activity_submissions[0].submissionData;
    evidence.mode = "guided_practice";
    const read = async () => (await get(ctx, { ...request, unit: 1 })).skills[1];
    expect((await read()).question).toBeUndefined();
    evidence.mode = "independent_practice";
    expect((await read()).question.ordinal).toBe(1);
    tables.class_enrollments[0].enrolledAt = now - 300;
    expect((await read()).question).toBeUndefined();
  });
  it.each([true, false])("keeps marking notes private when reviews are %s", async (enabled) => {
    const { ctx, tables } = fixture();
    const attempt = tables.spreadsheet_submission_attempts[0];
    attempt.spreadsheetData = [[{ value: "Loan amount", readOnly: true }, { value: 500 }]];
    attempt.workbook.rubric = [
      { id: "accounts", points: 3, description: "Credit Loan Payable." },
      { id: "B1", points: 2, description: "The answer is 500." },
    ];
    attempt.workbook.finalCriteria = [
      { id: "B1", points: 2, missingEvidence: false },
      { id: "accounts", points: 1, missingEvidence: true },
    ];
    tables.activity_submissions[0].score = 3;
    const view = await get(ctx, { ...request, enabled });
    expect(JSON.stringify(view)).not.toMatch(/Credit Loan Payable|The answer is 500/);
    expect(view.skills[0]).toMatchObject({
      nodeId,
      status: "revise",
      criteria: [
        {
          description: "Identify the accounts and check each entry against its source.",
          points: 1,
          maxPoints: 3,
          missing: true,
        },
        { description: "Loan amount", points: 2, maxPoints: 2, missing: false },
      ],
    });
    const teacher = await get(ctx, { ...request, enabled, teacherId: "teacher" });
    expect(teacher.skills[0].criteria).toMatchObject([
      { description: "Credit Loan Payable." },
      { description: "The answer is 500." },
    ]);
  });
  it("opens a single operation after class instruction without sending answers or opening other skills", async () => {
    const { ctx } = fixture();
    const progress = await get(ctx, request);
    expect(progress.skills).toHaveLength(7);
    const item = progress.skills[0];
    expect(item).toMatchObject({ nodeId, status: "introduced", question: { ordinal: 1 } });
    expect(Object.keys(item.question).sort()).toEqual(["choices", "ordinal", "prompt"]);
    expect(progress.skills.slice(1).every((row: any) => !row.question)).toBe(true);
    expect((await get(ctx, { ...request, enabled: false })).skills[0].question).toBeUndefined();
  });
  it("uses the student's schedule for co-teachers during shared enrollment only", async () => {
    const { ctx, tables } = fixture();
    tables.profiles.push({ ...tables.profiles[1], _id: "other" });
    tables.auth_credentials.push({ ...tables.auth_credentials[1], profileId: "other" });
    tables.classes.push({ _id: "second", teacherId: "other" });
    const enrollment = { studentId, classId: "second", enrolledAt: now - 5000, status: "active" };
    tables.class_enrollments.push(enrollment);
    const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    try {
      const read = async (teacherId?: string) =>
        (await get(ctx, { ...request, teacherId, now: Date.now() })).skills[0];
      await answer(ctx, { ...submission, choice: buildSkillReview(nodeId, 1).correctIndex });
      clock.mockReturnValue(now + 1);
      expect(await teach(ctx, { teacherId: "other" })).toEqual({ recorded: 1 });
      expect(await teach(ctx, { teacherId: "other" })).toEqual({ recorded: 0 });
      clock.mockReturnValue((await read()).dueAt);
      await answer(ctx, {
        ...submission,
        ordinal: 2,
        choice: buildSkillReview(nodeId, 2).correctIndex,
      });
      const student = await read();
      expect(student.history).toHaveLength(2);
      for (const teacherId of ["teacher", "other"]) {
        expect(await read(teacherId)).toMatchObject({
          history: student.history,
          dueAt: student.dueAt,
          retention: student.retention,
        });
      }
      enrollment.enrolledAt = now + 2;
      expect(await read("other")).toMatchObject({ history: [], criteria: [], status: "unseen" });
      expect((await read("other")).taughtAt).toBeUndefined();
    } finally {
      clock.mockRestore();
    }
  });
  it("keeps the guided step after transfer but requires fresh classwork, instruction and checks", async () => {
    const { ctx, tables } = fixture();
    const clock = vi.spyOn(Date, "now").mockReturnValue(now);
    try {
      const first = { ...submission, choice: buildSkillReview(nodeId, 1).correctIndex };
      expect((await answer(ctx, first)).correct).toBe(true);
      tables.class_enrollments[0].status = "withdrawn";
      tables.profiles.push({ ...tables.profiles[1], _id: "newTeacher" });
      tables.auth_credentials.push({ ...tables.auth_credentials[1], profileId: "newTeacher" });
      tables.classes.push({ _id: "newClass", teacherId: "newTeacher" });
      tables.class_enrollments.push({
        studentId,
        classId: "newClass",
        enrolledAt: now + 10,
        status: "active",
      });
      const read = async (teacherId?: string) =>
        (await get(ctx, { ...request, teacherId, now: Date.now() }))?.skills[0];
      clock.mockReturnValue(now + 20);
      expect(await read("teacher")).toBeUndefined();
      expect(await read("newTeacher")).toMatchObject({
        status: "unseen",
        criteria: [],
        history: [],
      });
      expect(await answer(ctx, first)).toBeNull();
      tables.activity_submissions.push({
        ...tables.activity_submissions[0],
        _id: "newWork",
        submittedAt: now + 12,
        gradedAt: now + 16,
        gradedBy: "newTeacher",
        attemptOrdinal: 2,
      });
      const previous = tables.spreadsheet_submission_attempts[0];
      tables.spreadsheet_submission_attempts.push({
        ...previous,
        _id: "newAttempt",
        submittedAt: now + 12,
        attemptNumber: 2,
        workbook: { ...previous.workbook, submissionId: "newWork" },
      });
      expect((await read()).status).toBe("awaiting_instruction");
      expect(await teach(ctx, { teacherId: "newTeacher" })).toEqual({ recorded: 1 });
      clock.mockReturnValue(now + 21);
      expect(await read()).toMatchObject({
        status: "introduced",
        question: { ordinal: 2 },
        history: [],
      });
      expect((await read("newTeacher")).history).toEqual([]);
      expect(await answer(ctx, first)).toBeNull();
      const second = {
        ...submission,
        ordinal: 2,
        choice: buildSkillReview(nodeId, 2).correctIndex,
      };
      expect((await answer(ctx, second)).correct).toBe(true);
      expect((await read("newTeacher")).history).toEqual([{ at: now + 21, correct: true }]);
      expect(tables.student_progress[0].completedAt).toBe(now - 3000);
    } finally {
      clock.mockRestore();
    }
  });
  it("requires assigned teacher access, current evidence and earlier guided work", async () => {
    const { ctx, tables } = fixture();
    const teacher = { ...request, teacherId: "teacher" };
    expect((await get(ctx, teacher)).skills[0].question).toBeUndefined();
    tables.class_enrollments[0].enrolledAt = now - 500;
    expect((await get(ctx, teacher)).skills[0].status).toBe("unseen");
    tables.class_enrollments[0].status = "withdrawn";
    expect(await get(ctx, teacher)).toBeNull();
    expect(await answer(ctx, submission)).toBeNull();
    tables.class_enrollments[0].status = "active";
    tables.student_progress[0].completedAt = now - 1000;
    expect((await get(ctx, request)).skills[0].question).toBeUndefined();
    expect(await answer(ctx, submission)).toBeNull();
  });
  it("records a new scored check once, rejects changed retries and applies a later correction", async () => {
    const { ctx, tables } = fixture();
    const q = (await get(ctx, request)).skills[0].question;
    const expected = buildSkillReview(nodeId, 1);
    expect(q.prompt).toBe(expected.prompt);
    const choice = expected.correctIndex;
    const result = await answer(ctx, { ...submission, choice });
    expect(result).toEqual({ correct: true, explanation: expected.explanation });
    expect(await answer(ctx, { ...submission, choice })).toEqual(result);
    expect(await answer(ctx, { ...submission, choice: (choice + 1) % 4 })).toBeNull();
    expect(await answer(ctx, { ...submission, ordinal: 2 })).toBeNull();
    expect(tables.learning_evidence.map((e) => e.origin)).toEqual([
      "teacher_led",
      "mastery_advantage",
    ]);
    expect(tables.activity_submissions).toHaveLength(2);
    expect(tables.activity_submissions[1].submissionData.answers).toEqual({ choice });
    expect((await get(ctx, { ...request, now: Date.now() })).skills[0]).toMatchObject({
      status: "practicing",
      history: [{ correct: true }],
    });
    tables.spreadsheet_submission_attempts[0].workbook.finalCriteria[0].points = 2;
    expect((await get(ctx, request)).skills[0].status).toBe("revise");
    expect(await answer(ctx, { ...submission, ordinal: 2 })).toBeNull();
  });
  it("refuses wrong units, missing decisions, stale versions, invented attempts and assisted credit", async () => {
    const { ctx, tables } = fixture();
    expect(await answer(ctx, { ...submission, ordinal: 3 })).toBeNull();
    expect(await answer(ctx, { ...submission, nodeId: "math.bm2.skill.2.8" })).toBeNull();
    tables.spreadsheet_submission_attempts[0].workbook.decision = undefined;
    expect(await answer(ctx, submission)).toBeNull();
    tables.lesson_versions[0].status = "archived";
    expect((await get(ctx, request)).skills[0].status).toBe("unseen");
    expect(tables.learning_evidence).toHaveLength(1);
  });
});
