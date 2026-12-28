// @vitest-environment node
/**
 * Scenarios 2, 3, 4, 7 and 12 of the Mastery Advantage foundation: what one answer proves.
 * A normal test proves the setup and today's result. `it.fails` holds the required result only.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getTeacherClassProficiencyHandler } from "@/convex/objectiveProficiency";
import { resolveDailyPracticeQueueResult } from "@/convex/queue/queue";
import { getNextIndependent, getStudentKnowledgeState } from "@/convex/student/knowledge_state";
import { at, world, type AnswerOptions, type Student } from "./world";

// The full seed is slow under load. A test with the mark it.fails must not "fail" from the time limit.
vi.setConfig({ testTimeout: 60_000 });

type World = Awaited<ReturnType<typeof world>>;
type Item = { nodeId: string };
type Option = { lesson: string; example: number; reviewStep?: string };

// Objective 7a: Lesson 7.1, examples 1, 2 and 4. Objective 7k: Lesson 7.6, examples 1 to 5.
const RATIONAL = "math.us-hs.skill.simplify-rational-expressions";
const EQUATIONS = "math.us-hs.skill.solve-rational-equations-in-one-variable";
const EXAMPLES = [1, 2, 4];

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const page = (w: World, student: Student) =>
  w.run(getStudentKnowledgeState, { studentId: w.students[student], courseKey: "im3" });

/** The teacher report about one student. The student ID is removed, so that two students can be compared. */
const report = async (w: World, student: Student) =>
  JSON.parse(
    JSON.stringify(
      await w.run(getTeacherClassProficiencyHandler, {
        classId: w.classes.im3,
        studentIds: [w.students[student]],
        now: Date.now(),
      }),
    ).replaceAll(w.students[student], "student"),
  );

/** What the student page and the teacher report say now about one skill of one student. */
async function result(w: World, student: Student, skill = RATIONAL) {
  const { mastered, reviewDue } = await page(w, student);
  const has = (list: Item[]) => list.some(({ nodeId }) => nodeId === skill);
  const row = (await report(w, student)).find(
    (item: { objectiveId: string }) => item.objectiveId === skill,
  );
  return {
    student: has(mastered) ? "mastered" : has(reviewDue) ? "review due" : "not shown",
    proficient: row?.isProficient ?? false,
    struggling: row?.classStrugglingStudents.includes("student") ?? false,
    memory: row?.classAvgRetention,
  };
}

/** Answers the three 7a exercises, one minute apart, on the given days. */
async function answer7a(w: World, student: Student, days: number[], options?: AnswerOptions) {
  const saved = [];
  for (const [i, example] of EXAMPLES.entries()) {
    at(days[i], i);
    saved.push(await w.answer(student, "im3", "7.1", example, options));
  }
  return saved;
}

const fullMarks = [
  { score: 6, maxScore: 6 },
  { score: 7, maxScore: 7 },
  { score: 6, maxScore: 6 },
];
const reviewed = { jobs: [{ ok: true, skipped: false }] };

describe("Scenario 2: the same correct answers on days 0, 0, 0 and on days 0, 7, 14", () => {
  async function scenario() {
    at(0);
    const w = await world();
    const ana = await answer7a(w, "Ana", [0, 0, 0]);
    at(0, 5);
    const first = await result(w, "Ana");
    const ben = await answer7a(w, "Ben", [0, 7, 14]);
    at(14, 5);
    return { ana, ben, first, now: [await result(w, "Ana"), await result(w, "Ben")] };
  }

  it("today: Ana is proficient and Ben is struggling", async () => {
    const { ana, ben, first, now } = await scenario();
    for (const saved of [ana, ben])
      expect(saved).toMatchObject(fullMarks.map((marks) => ({ ...marks, ...reviewed })));
    const proven = { proficient: true, struggling: false };
    expect(first).toEqual({ student: "mastered", ...proven, memory: 1 });
    expect(now).toEqual([
      { student: "review due", ...proven, memory: 0.64 },
      { student: "not shown", proficient: false, struggling: true, memory: 0.8 },
    ]);
  });

  // RC6: isProficient uses memory. cardsAtTime (convex/objectiveProficiency.ts:639) ages the first
  // answers, and computeObjectiveProficiency (objective-proficiency.ts:281) needs a mean of 0.80.
  // LIMIT: three answers prove a skill today. Rule 2 needs 12. Before you remove the mark, add answers
  // until Ana is proficient. Without them, "not enough evidence" is equal for both and proves nothing.
  it.fails("required: proficiency is equal and only memory differs", async () => {
    const [ana, ben] = (await scenario()).now;
    expect(ben.memory).not.toBe(ana.memory);
    expect([ben.proficient, ben.struggling]).toEqual([ana.proficient, ana.struggling]);
  });
});

describe("Scenario 3: the first question is missed, then fresh questions are correct", () => {
  const fresh = async (w: World): Promise<Option[]> =>
    (await w.run(getNextIndependent, { studentId: w.students.Ana })).filter(
      (option: Option) => !option.reviewStep,
    );

  /** One miss, then up to 11 fresh correct answers. Rule 2 is met after 12 answers (0.727). */
  async function scenario() {
    at(0);
    const w = await world();
    await w.run("seed:seedAll");
    const miss = await w.answer("Ana", "im3", "7.1", 1, { wrong: true });
    const correct = [];
    const unused = EXAMPLES.slice(1);
    for (let day = 1; day <= 11; day++) {
      at(day);
      // Use the question that the app offers, or a 7a exercise that Ana did not answer. A repeat is
      // not a fresh question, so stop if there is none.
      const [next] = await fresh(w);
      const example = next?.example ?? unused[0];
      if (!example) break;
      if (unused.includes(example)) unused.splice(unused.indexOf(example), 1);
      correct.push(await w.answer("Ana", "im3", next?.lesson ?? "7.1", example));
    }
    return { w, miss, correct, now: await result(w, "Ana") };
  }

  it("today: only two fresh questions exist and Ana is struggling", async () => {
    const { w, miss, correct, now } = await scenario();
    expect(miss).toMatchObject({ score: 0, maxScore: 6, ...reviewed });
    expect(correct.every(({ score, maxScore }) => score === maxScore)).toBe(true);
    expect(correct.map(({ jobs }) => jobs.length)).toEqual([1, 1]);
    expect(now).toMatchObject({ student: "not shown", proficient: false, struggling: true });

    // The complete IM3 seed has three questions for 7a. Ana used all of them.
    const questions = w.rows.practice_variants.filter((row) => row.objectiveIds.includes(RATIONAL));
    expect(questions.map((row) => row.variantKey).sort()).toEqual(
      EXAMPLES.map((n) => `math.im3.lesson.7.1.example-${n}.independent`),
    );
    expect(await fresh(w)).toEqual([]);
    const queue = await w.run(resolveDailyPracticeQueueResult, { studentId: w.students.Ana });
    expect(queue.items).toEqual([]);

    // A repeat gives no evidence. This is correct and must continue.
    const repeat = await w.answer("Ana", "im3", "7.1", 1);
    expect(repeat).toMatchObject({ score: 6, maxScore: 6, jobs: [] });
    expect(await result(w, "Ana")).toEqual(now);
  });

  // RC7: a repeat gives no evidence (repeatedLesson, convex/activities.ts:2636), and
  // unusedIndependentExercises (convex/lib/independent_history.ts:177) has no other question.
  // RC8: an essential skill needs three correct types (objective-proficiency.ts:126). Two are left.
  it.fails("required: Ana is proficient after the calculated 12 answers", async () => {
    const { now } = await scenario();
    expect(now).toMatchObject({ proficient: true, struggling: false });
  });
});

describe("Scenario 4: a proven skill has one more correct answer", () => {
  async function scenario() {
    at(0);
    const w = await world();
    const saved = [];
    for (const example of [1, 2, 3]) {
      at(0, example);
      saved.push(await w.answer("Ana", "im3", "7.6", example));
    }
    at(9);
    const before = await result(w, "Ana", EQUATIONS);
    saved.push(await w.answer("Ana", "im3", "7.6", 4));
    return { saved, before, after: await result(w, "Ana", EQUATIONS) };
  }

  it("today: the correct answer removes the mastered state", async () => {
    const { saved, before, after } = await scenario();
    expect(saved).toMatchObject([7, 6, 10, 5].map((n) => ({ score: n, maxScore: n, ...reviewed })));
    expect(before).toEqual({
      student: "mastered",
      proficient: true,
      struggling: false,
      memory: 0.72,
    });
    expect(after).toEqual({
      student: "not shown",
      proficient: false,
      struggling: true,
      memory: 0.79,
    });
  });

  // RC6: the last answer date moves. cardsAtTime (convex/objectiveProficiency.ts:639) then ages the
  // three old answers to 0.72, and their mean with the new answer is below 0.80.
  // The same memory of 0.79 cannot enter "mastered" again: determineState
  // (packages/knowledge-space-core/src/knowledge-state-engine.ts) needs masteryEnter, 0.90.
  // LIMIT: before you remove the mark, add answers until Ana is proficient under rule 2 (12 answers).
  it.fails("required: no result falls", async () => {
    const { before, after } = await scenario();
    const rank = ["not shown", "review due", "mastered"];
    expect(rank.indexOf(after.student)).toBeGreaterThanOrEqual(rank.indexOf(before.student));
    expect(Number(after.proficient)).toBeGreaterThanOrEqual(Number(before.proficient));
    expect(Number(after.struggling)).toBeLessThanOrEqual(Number(before.struggling));
  });
});

describe("Scenario 7: a student has one correct answer of one", () => {
  async function scenario() {
    at(0);
    const w = await world();
    const saved = await w.answer("Ana", "im3", "7.1", 1);
    return {
      saved,
      teacher: await result(w, "Ana"),
      reports: [await report(w, "Ana"), await report(w, "Ben")],
      ana: await page(w, "Ana"),
      ben: await page(w, "Ben"),
    };
  }

  it("today: the teacher sees a struggling student and the student sees nothing", async () => {
    const { saved, teacher, ana, ben } = await scenario();
    expect(saved).toMatchObject({ score: 6, maxScore: 6, ...reviewed });
    expect(teacher).toEqual({
      student: "not shown",
      proficient: false,
      struggling: true,
      memory: 1,
    });
    // Ben has no work.
    expect(ana).toEqual(ben);
  });

  // RC10: strugglingStudents (convex/objectiveProficiency.ts:849) holds each student who has an answer
  // and is not proficient. There is no state for "not enough evidence".
  it.fails("required: the teacher report shows the evidence and does not say struggling", async () => {
    const { teacher, reports } = await scenario();
    expect(reports[0]).not.toEqual(reports[1]);
    expect(teacher).toMatchObject({ proficient: false, struggling: false });
  });

  // RC10: getStudentKnowledgeStateHandler (convex/student/knowledge_state.ts:153) keeps only the
  // mastered and decaying states. It drops "inProgress".
  it.fails("required: the student page differs from the page of a student with no work", async () => {
    const { ana, ben } = await scenario();
    expect(ana).not.toEqual(ben);
  });
});

describe("Scenario 12: help, Guided work and an immediate correction in IM3 lessons", () => {
  const noEvidence = { student: "not shown", proficient: false, struggling: false };

  it("Guided answers record no evidence", async () => {
    at(0);
    const w = await world();
    const saved = await answer7a(w, "Ana", [0, 0, 0], { mode: "guided" });
    const skipped = { jobs: [{ ok: false, skipped: true, reason: "no_blueprint" }] };
    expect(saved).toMatchObject([6, 6, 10].map((n) => ({ score: n, maxScore: n, ...skipped })));
    expect(await result(w, "Ana")).toMatchObject(noEvidence);
    expect(w.rows.srs_review_log ?? []).toEqual([]);
  });

  it("a correction does not change the result of the first answer", async () => {
    at(0);
    const w = await world();
    const first = await answer7a(w, "Ana", [0, 0, 0], { wrong: true });
    expect(first).toMatchObject([6, 7, 6].map((maxScore) => ({ score: 0, maxScore, ...reviewed })));
    const before = await result(w, "Ana");
    const corrections = await answer7a(w, "Ana", [0, 0, 0]);
    expect(corrections).toMatchObject(fullMarks.map((marks) => ({ ...marks, jobs: [] })));
    expect(await result(w, "Ana")).toEqual(before);
    expect(before).toMatchObject({ student: "not shown", proficient: false });
    expect(w.rows.srs_review_log).toHaveLength(3);
  });

  async function withHints() {
    at(0);
    const w = await world();
    const saved = await answer7a(w, "Ana", [0, 0, 0], { hints: 1 });
    return { w, saved, now: await result(w, "Ana") };
  }

  // The lesson form has no hint control. Only a direct submission can report a hint.
  it("today: answers with hints give no mastery, but the teacher sees a struggling student", async () => {
    const { w, saved, now } = await withHints();
    expect(saved).toMatchObject(fullMarks.map((marks) => ({ ...marks, ...reviewed })));
    expect(w.rows.srs_review_log.map((row) => row.rating)).toEqual(["Hard", "Hard", "Hard"]);
    expect(now).toEqual({ ...noEvidence, struggling: true, memory: 0 });
  });

  // RC5: submitActivity (convex/activities.ts:2679) schedules a review for an answer with help, and
  // reviewEvidence (convex/objectiveProficiency.ts:472) counts it as an unsuccessful answer.
  it.fails("required: answers with hints record no evidence", async () => {
    // Ben has no work. Help must leave no trace in the evidence of Ana.
    const { w } = await withHints();
    expect(await page(w, "Ana")).toEqual(await page(w, "Ben"));
    expect(await report(w, "Ana")).toEqual(await report(w, "Ben"));
  });
});
