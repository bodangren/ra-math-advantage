import { describe, expect, it } from "vitest";
import { buildSkillReview } from "@/lib/practice/skill-review";
import * as api from "@/convex/student";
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
        content: { activityId: "exercise" },
      },
    ],
    student_progress: [
      { userId: studentId, phaseId: "guided", status: "completed", completedAt: now - 3000 },
    ],
    activities: [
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
    learning_evidence: [],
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
describe("skill reports and individual retrieval", () => {
  it("counts only independent notebook classification after instruction", async () => {
    const { ctx, tables } = fixture();
    Object.assign(tables.lessons[0], { unitNumber: 1, orderIndex: 2, slug: "unit-1-lesson-2" });
    tables.activities[0].componentKey = "notebook-organizer";
    const evidence = tables.activity_submissions[0].submissionData;
    evidence.mode = "guided_practice";
    const read = async () => (await get(ctx, { ...request, unit: 1 })).skills[1];
    expect((await read()).question).toBeUndefined();
    evidence.mode = "independent_practice";
    expect((await read()).question.ordinal).toBe(1);
    tables.class_enrollments[0].enrolledAt = now - 300;
    expect((await read()).question).toBeUndefined();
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
    expect(tables.learning_evidence).toHaveLength(0);
  });
});
