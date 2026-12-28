// @vitest-environment node
/** Scenarios 1, 9 and 10 of measure/tracks/mastery-advantage-foundation_20261228/spec.md. */
import { afterAll, describe, expect, it, vi } from "vitest";
import { resolveDailyPracticeQueueResult } from "@/convex/queue/queue";
import { loadMathGraph } from "@/lib/curriculum/skill-graph-loader";
import { at, world, type Course, type Student } from "./world";

// The full seed is slow under load.
vi.setConfig({ testTimeout: 60_000 });

type World = Awaited<ReturnType<typeof world>>;
type Shown = { nodeId: string; title: string; state: string };

const SHARED = "math.us-hs.skill.";
const RATIONAL = SHARED + "simplify-rational-expressions";
const FACTORING = SHARED + "solve-quadratic-equations-by-factoring";
const RATE = "math.im3.skill.1.1.calculate-average-rate-of-change-from-an-equation";
const INVERSES = SHARED + "find-inverses-of-exponential-and-logarithmic-functions";

afterAll(() => void vi.useRealTimers());

const knowledge = (w: World, student: Student, courseKey: Course) =>
  w.run("student/knowledge_state:getStudentKnowledgeState", {
    studentId: w.students[student],
    courseKey,
  });
const ids = (nodes: Shown[]) => nodes.map((node) => node.nodeId);
/** Each entry of the student page that names the skill, in any list. */
const shown = (state: object, title: RegExp) =>
  Object.values(state)
    .filter(Array.isArray)
    .flat()
    .filter((node: Shown) => title.test(node.title ?? "")) as Shown[];

describe("Scenario 1: a new student has no work", () => {
  // One skill for each course that a student cannot start without earlier skills.
  const courses: [Course, number, RegExp][] = [
    ["im1", 105, /^Solve multi-step linear inequalities/],
    ["im2", 131, /^(11h: )?Factor polynomials using GCF/],
    ["im3", 0, /^(7a: )?Simplify rational expressions$/],
    ["precalc", 0, /^Find inverses of exponential and logarithmic functions$/],
  ];
  const newStudent = async (course: Course) => {
    at(0);
    const w = await world();
    return { w, state: await knowledge(w, "Ana", course) };
  };

  it.each(courses)("today %s shows %i ready skills", async (course, ready, title) => {
    const { w, state } = await newStudent(course);
    expect(w.rows.activity_submissions ?? []).toEqual([]);
    expect(loadMathGraph().nodes.some((node) => title.test(node.title))).toBe(true);
    expect(state.ready).toHaveLength(ready);
    expect(state.recommendedNext).toHaveLength(ready ? 5 : 0);
    for (const list of ["mastered", "nearlyReady", "blocked", "reviewDue"])
      expect(state[list]).toEqual([]);
    expect(new Set(shown(state, title).map((node) => node.state))).toEqual(
      new Set(ready ? ["ready"] : []),
    );
  });
});

describe("Scenario 9: a student cannot factor and fails 7a", () => {
  const queue = (w: World, student: Student) =>
    w.run(resolveDailyPracticeQueueResult, { studentId: w.students[student] });
  const skills = (items: { card: { objectiveId: string } }[]) =>
    items.map((item) => item.card.objectiveId);

  const failed = async () => {
    at(0);
    const w = await world();
    await w.run("seed:seedAll");
    at(1);
    const factoring = [
      await w.answer("Ana", "im2", "11.6", 0, { wrong: true }),
      await w.answer("Ana", "im3", "1.4", 1, { wrong: true }),
      await w.answer("Ana", "im3", "1.4", 2, { wrong: true }),
    ];
    const rational = await w.answer("Ana", "im3", "7.1", 1, { wrong: true });
    // Thirty minutes later no review is due. Thus only a repair step can offer factoring.
    at(1, 30);
    return { w, factoring, rational };
  };
  const repaired = async () => {
    const { w } = await failed();
    at(2);
    const answers = [
      await w.checkpoint("Ana", "im2", "11.6"),
      await w.answer("Ana", "im2", "11.7"),
      await w.checkpoint("Ana", "im2", "11.7"),
      await w.answer("Ana", "im3", "1.4", 4),
      await w.answer("Ana", "im3", "1.4", 5),
      await w.answer("Ana", "im3", "1.4", 6),
    ];
    at(3);
    return { w, answers };
  };
  /**
   * The teacher confirmation that the queue needs for each new question. The only function that
   * writes this row, recordIm3GraphTeacherExposure (convex/learningEvidence.ts), now stops with
   * "unpublished_curriculum". Thus this test writes the row.
   */
  const confirm = (w: World, student: Student) =>
    w.ctx.db.insert("learning_evidence", {
      learnerId: w.students[student],
      nodeId: RATE,
      origin: "teacher_led",
      mode: "teaching",
      occurredAt: Date.now(),
    });

  it("today the queue ignores the errors", async () => {
    const { w, factoring, rational } = await failed();
    expect([...factoring, rational].map((row) => row.score)).toEqual([0, 0, 0, 0]);
    expect(w.rows.srs_cards.map((card) => [card.objectiveId, card.dueDate.slice(0, 10)])).toEqual([
      [FACTORING, "2027-01-06"],
      [FACTORING, "2027-01-06"],
      [RATIONAL, "2027-01-06"],
    ]);
    expect(await queue(w, "Ana")).toMatchObject({ items: [], dueReviewCount: 0 });

    // The empty queue is not a fault of this setup. After a confirmation, the queue offers the
    // first question of its fixed list. The student with four errors and the student with no work
    // get the same question.
    for (const student of ["Ana", "Ben"] as const) {
      await confirm(w, student);
      expect(skills((await queue(w, student)).items)).toEqual([RATE]);
    }
  });

  it("today the queue also offers no 7a question after the repair", async () => {
    const { w, answers } = await repaired();
    expect(answers.map(({ score, maxScore }) => score === maxScore)).toEqual(Array(6).fill(true));
    expect(await queue(w, "Ana")).toMatchObject({ items: [], dueReviewCount: 0 });
  });
});

describe("Scenario 10: a student proves a skill in IM3 and starts AP Precalculus", () => {
  const title = /inverses of exponential and logarithmic functions/i;
  /** The two students give the same answers. Ana works on day 0 and Ben on day 2. */
  const proven = async () => {
    at(0);
    const w = await world();
    await w.lesson("precalc", "2.13");
    const before = await knowledge(w, "Ana", "precalc");
    const work = async (student: Student) => [
      await w.answer(student, "im3", "6.1", 4),
      await w.answer(student, "im3", "6.1", 9),
      await w.answer(student, "im3", "6.1", 10),
    ];
    const answers = await work("Ana");
    at(2);
    answers.push(...(await work("Ben")));
    at(3);
    return { w, before, answers };
  };

  it("today AP Precalculus shows no trace of the skill", async () => {
    const { w, before, answers } = await proven();
    expect(answers.map((row) => [row.score, row.maxScore])).toEqual(Array(6).fill([5, 5]));
    expect(new Set(w.rows.srs_cards.map((card) => card.objectiveId))).toEqual(new Set([INVERSES]));
    expect(ids((await knowledge(w, "Ana", "im3")).mastered)).toEqual([INVERSES]);
    // The AP graph has the same skill with an older ID.
    expect(loadMathGraph().nodes.map((node) => node.id)).toContain(
      "math.precalc.skill.2.13.find-inverses-of-exponential-and-logarithmic-functions",
    );
    const after = await knowledge(w, "Ana", "precalc");
    expect(after).toEqual(before);
    expect(shown(after, title)).toEqual([]);
  });
});
