// @vitest-environment node
/**
 * Scenarios 2, 3, 4, 7 and 12 of the Mastery Advantage foundation: what one answer proves.
 * They compare the objective report with the old class report, which reads the review cards.
 * daily-practice.test.ts has the results of Daily Practice.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getTeacherClassProficiencyHandler } from "@/convex/objectiveProficiency";
import { resolveDailyPracticeQueueResult } from "@/convex/queue/queue";
import { getNextIndependent } from "@/convex/student/knowledge_state";
import exerciseSkills from "@/curriculum/im3/exercise-skills.json";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import { authoredPractice } from "@/lib/activities/server-grading";
import { INDEPENDENT_MODULES } from "@/lib/courses/independent";
import { checkResults, lessonResults, practiceSetResult } from "@/lib/mastery/lesson-evidence";
import { im3SkillSets, publicProblem } from "@/lib/practice/im3-skills";
import { stepProgressLimit } from "@/lib/precalc/practice/transfer-question";
import { transferSkills, transferTask } from "@/lib/precalc/practice/transfer-questions";
import { at, world, type AnswerOptions, type Student } from "./world";

// The full seed is slow under load.
vi.setConfig({ testTimeout: 60_000 });

type World = Awaited<ReturnType<typeof world>>;
type Option = { lesson: string; example: number; reviewStep?: string };

// Objective 7a: Lesson 7.1, examples 1, 2 and 4. Objective 7k: Lesson 7.6, examples 1 to 5.
const RATIONAL = "math.us-hs.skill.simplify-rational-expressions";
const EQUATIONS = "math.us-hs.skill.solve-rational-equations-in-one-variable";
const EXAMPLES = [1, 2, 4];

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("the chance of a correct guess on the question that supplied the result", () => {
  const submission = (fields: { id: string }[], attemptOrdinal = 1) => ({
    attemptOrdinal,
    score: 0,
    maxScore: fields.length,
    submittedAt: 1,
    submissionData: { parts: fields.map(({ id }) => ({ partId: id, isCorrect: false })) },
  });
  // A required open answer makes the chance of a correct guess negligible.
  const chance = (counts: (number | undefined)[]) => {
    const combinations = counts.reduce<number>((total, n) => total * (n ?? 0), 1);
    return combinations ? 1 / combinations : undefined;
  };

  it.each(["im1", "im2"] as const)(
    "uses the options of each credited %s Independent question",
    (course) => {
      for (const unit of INDEPENDENT_MODULES[course]) {
        for (const [slug, { questions }] of Object.entries(unit)) {
          const lesson = slug.replace("module-", "").replace("-lesson-", ".");
          const activity = `math.${course}.lesson.${lesson}.independent`;
          for (const q of questions) {
            if (!q.skill) continue;
            const [result] = lessonResults(activity, submission([q]));
            expect(result.guessChance, result.question).toBe(chance([q.options?.length]));
          }
        }
      }
    },
  );

  it("uses all fields of each credited IM3 Independent exercise", () => {
    for (const key of Object.keys({ ...credit.assigned, ...exerciseSkills })) {
      const [lesson, example] = key.split("-");
      const activity = `math.im3.lesson.${lesson}.example-${example}.independent`;
      const { fields } = authoredPractice(lesson, Number(example), "independent")!;
      for (const result of lessonResults(activity, submission(fields)))
        expect(result.guessChance, key).toBe(chance(fields.map((field) => field.options?.length)));
    }
  });

  it("uses each credited form of the earlier IM3 practice sets", () => {
    for (const { id } of im3SkillSets) {
      for (let form = 0; form < 3; form++) {
        const { fields } = publicProblem(id, form)!;
        const correct = fields.map(() => false);
        for (const result of practiceSetResult({ id, form, correct, submittedAt: 1 }))
          expect(result.guessChance, id).toBe(chance(fields.map((field) => field.options?.length)));
      }
    }
  });

  it("uses the parts that supply each AP skill result", () => {
    for (const { row, nodeId } of transferSkills) {
      const activity = `${nodeId}.transfer.v1`;
      for (let attempt = 1; attempt <= stepProgressLimit(row); attempt++) {
        const { parts } = transferTask(row, attempt);
        for (const result of checkResults(activity, submission(parts, attempt))) {
          const ids = result.question
            .slice(activity.length + 1)
            .split(".")
            .slice(1);
          const counts = parts
            .filter(({ id }) => ids.includes(id))
            .map((part) => part.choices?.length);
          expect(result.guessChance, result.question).toBe(chance(counts));
        }
      }
    }
  });
});

/** The state of one lesson goal. The student, parent and teacher pages show it. */
async function objective(w: World, student: Student, goal: string) {
  const rows = await w.run("mastery:getObjectives", {
    studentId: w.students[student],
    courseKey: "im3",
    now: Date.now(),
  });
  const [{ state, results }] = rows.filter((row: { name: string }) =>
    row.name.startsWith(goal + ". "),
  );
  return { state, results };
}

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

/** What the objective report and the class report say now about one student. */
async function result(w: World, student: Student, skill = RATIONAL) {
  const row = (await report(w, student)).find(
    (item: { objectiveId: string }) => item.objectiveId === skill,
  );
  return {
    ...(await objective(w, student, skill === RATIONAL ? "7a" : "7k")),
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

  it("the objective report is equal, but the class report calls Ben struggling", async () => {
    const { ana, ben, first, now } = await scenario();
    for (const saved of [ana, ben])
      expect(saved).toMatchObject(fullMarks.map((marks) => ({ ...marks, ...reviewed })));
    // Exercise 4 needs only a common factor. It proves an earlier skill, not 7a.
    const evidence = { state: "not enough evidence", results: 2 };
    const proven = { ...evidence, proficient: true, struggling: false };
    expect(first).toEqual({ ...proven, memory: 1 });
    expect(now).toEqual([
      { ...proven, memory: 0.64 },
      { ...evidence, proficient: false, struggling: true, memory: 0.8 },
    ]);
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

  it("today: the lesson has only two fresh questions and a repeat is not evidence", async () => {
    const { w, miss, correct, now } = await scenario();
    expect(miss).toMatchObject({ score: 0, maxScore: 6, ...reviewed });
    expect(correct.every(({ score, maxScore }) => score === maxScore)).toBe(true);
    expect(correct.map(({ jobs }) => jobs.length)).toEqual([1, 1]);
    expect(now).toMatchObject({
      state: "not enough evidence",
      results: 2,
      proficient: false,
      struggling: true,
    });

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

  it("the objective report gains one result, but the class report removes proficiency", async () => {
    const { saved, before, after } = await scenario();
    expect(saved).toMatchObject([7, 6, 10, 5].map((n) => ({ score: n, maxScore: n, ...reviewed })));
    expect(before).toEqual({
      state: "not enough evidence",
      results: 2,
      proficient: true,
      struggling: false,
      memory: 0.72,
    });
    expect(after).toEqual({
      state: "not enough evidence",
      results: 3,
      proficient: false,
      struggling: true,
      memory: 0.79,
    });
  });
});

describe("Scenario 7: a student has one correct answer of one", () => {
  async function scenario() {
    at(0);
    const w = await world();
    const saved = await w.answer("Ana", "im3", "7.1", 1);
    return {
      saved,
      ana: await result(w, "Ana"),
      ben: await objective(w, "Ben", "7a"),
    };
  }

  it("the objective report asks for more evidence, but the class report says struggling", async () => {
    const { saved, ana, ben } = await scenario();
    expect(saved).toMatchObject({ score: 6, maxScore: 6, ...reviewed });
    expect(ana).toEqual({
      state: "not enough evidence",
      results: 1,
      proficient: false,
      struggling: true,
      memory: 1,
    });
    // Ben has no work.
    expect(ben).toEqual({ state: "not measured", results: 0 });
  });
});

describe("Scenario 12: help, Guided work and an immediate correction in IM3 lessons", () => {
  const noEvidence = { state: "not measured", results: 0, proficient: false, struggling: false };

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
    expect(before).toMatchObject({
      state: "not enough evidence",
      results: 2,
      proficient: false,
    });
    expect(w.rows.srs_review_log).toHaveLength(3);
  });

  async function withHints() {
    at(0);
    const w = await world();
    const saved = await answer7a(w, "Ana", [0, 0, 0], { hints: 1 });
    return { w, saved, now: await result(w, "Ana") };
  }

  // The lesson form has no hint control. Only a direct submission can report a hint.
  it("answers with hints are not evidence, but the class report says struggling", async () => {
    const { w, saved, now } = await withHints();
    expect(saved).toMatchObject(fullMarks.map((marks) => ({ ...marks, ...reviewed })));
    expect(w.rows.srs_review_log.map((row) => row.rating)).toEqual(["Hard", "Hard", "Hard"]);
    expect(now).toEqual({ ...noEvidence, struggling: true, memory: 0 });
  });
});
