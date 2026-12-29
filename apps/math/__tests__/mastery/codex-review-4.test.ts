// @vitest-environment node
/** The student histories that failed the fourth independent review. */
import { afterAll, describe, expect, it, vi } from "vitest";
import practiceSets from "@/curriculum/im3/practice-set-skills.json";
import { VERSION } from "@/convex/mastery";
import { getSkill, objectivesOf } from "@/lib/mastery/graph";
import { checkResults, practiceSetResult } from "@/lib/mastery/lesson-evidence";
import { checkProblem, im3SkillSets } from "@/lib/practice/im3-skills";
import { transferSkills, transferTask } from "@/lib/precalc/practice/transfer-questions";
import { question, skillsWithQuestions } from "@/lib/practice/skill-questions";
import { FORMS } from "@/lib/practice/skill-questions/types";
import { at, world } from "./world";

vi.setConfig({ testTimeout: 600_000 });
afterAll(() => void vi.useRealTimers());

type Course = "im1" | "im2" | "im3" | "precalc";
/** `ALL_OBJECTIVES=im1` checks each objective of one course. This takes some minutes. */
const all = process.env.ALL_OBJECTIVES as Course | undefined;
const cases: [Course, string[]][] = all
  ? [[all, objectivesOf(all).map(({ name }) => name)]]
  : [
      ["im1", ["Write equations for parallel or perpendicular lines"]],
      ["im2", ["Add polynomials"]],
      ["im3", ["6b."]],
      ["precalc", ["3.2.A"]],
    ];

describe("a missed review", () => {
  it.each(cases)("comes back until it is repaired in %s", async (courseKey, names) => {
    at(0);
    const w = await world();
    const studentId = w.students.Ana;
    const add = (skillId: string, form: number, correct = true) =>
      w.ctx.db.insert("skill_answers", {
        studentId,
        courseKey,
        reason: "class",
        skillId,
        form,
        version: VERSION,
        answers: [],
        correct: [correct],
        submittedAt: Date.now(),
      });
    const ask = (name: string) => w.run(name, { studentId, courseKey, now: Date.now() });
    /** One day of correct answers. */
    const practice = async (day: number) => {
      for (let i = 0; i < 60; i++) {
        at(day, i);
        const { question: item } = await ask("dailyPractice:getNext");
        if (!item) return i;
        await add(item.skillId, item.form);
        Object.assign(w.rows.skill_answers.at(-1)!, { reason: item.reason });
      }
      return 60;
    };
    for (const name of names) {
      const objective = objectivesOf(courseKey).find((o) => o.name.startsWith(name))!;
      const [lesson] = objective.lessons;
      at(0);
      const [unitNumber, orderIndex] = lesson.split(".").map(Number);
      const lessonId = await w.ctx.db.insert("lessons", {
        courseKey,
        unitNumber,
        orderIndex,
        title: lesson,
        slug: `review-${lesson}`,
        createdAt: 0,
        updatedAt: 0,
      });
      w.rows.lessons = w.rows.lessons.filter((row) => row._id === lessonId);
      w.rows.class_lessons = [];
      await w.ctx.db.insert("class_lessons", {
        classId: w.rows.classes.find((row) => row.courseKey === courseKey)!._id,
        lessonId,
        assignedAt: 0,
        createdAt: 0,
        updatedAt: 0,
      } as never);
      for (const missed of objective.skills) {
        w.rows.skill_answers = [];
        // Late forms, so that Daily Practice still has the first ones.
        let count = 0;
        for (let round = 0; count < 14; round++)
          for (const skill of objective.skills) {
            at(count % 2, count++);
            await add(skill.id, 59 - round);
          }
        at(60);
        await add(missed.id, 30, false);
        for (let day = 61; day < 66; day++) await practice(day);
        await practice(200);
        await practice(201);
        const report = (await ask("mastery:getObjectives")).find(
          (o: { name: string }) => o.name === objective.name,
        );
        expect(report.state, `${name} ${missed.title}`).toBe("mastered");
      }
    }
  });
});

it("offers practice for an unproven objective of a lesson that is not assigned now", async () => {
  at(0);
  const w = await world();
  await w.lesson("im1", "9.1");
  const studentId = w.students.Ana;
  const { name, skills } = objectivesOf("im1").find((o) => o.lessons.includes("7.1"))!;
  const add = (skillId: string, form: number, correct: boolean, reason = "repair") =>
    w.ctx.db.insert("skill_answers", {
      ...{ studentId, courseKey: "im1", reason, skillId, form, version: VERSION, answers: [] },
      ...{ correct: [correct], submittedAt: Date.now() },
    });
  // Six early misses, then correct answers. The latest answers are correct.
  for (let i = 0; i < 14; i++) {
    at(i);
    await add(skills[i % skills.length].id, 59 - i, i > 5);
  }
  const ask = (query: string) => w.run(query, { studentId, courseKey: "im1", now: Date.now() });
  const state = async () =>
    (await ask("mastery:getObjectives")).find((o: { name: string }) => o.name === name).state;
  expect(await state()).toBe("not yet proficient");
  for (let i = 0; i < 80; i++) {
    at(14 + Math.floor(i / 40), i % 40);
    const { question: item } = await ask("dailyPractice:getNext");
    if (item) await add(item.skillId, item.form, true, item.reason);
  }
  expect(await state()).toBe("mastered");
});

it("makes each question in much less than the time limit of the server", () => {
  const slow: string[] = [];
  for (const id of skillsWithQuestions())
    for (let form = 0; form < FORMS; form++) {
      const start = performance.now();
      question(id, form);
      if (performance.now() - start > 500) slow.push(`${id} ${form}`);
    }
  expect(slow).toEqual([]);
});

it("reads the 24 different questions of AP check 776", async () => {
  at(0);
  const w = await world();
  const check = transferSkills.find(({ row }) => row === 776)!;
  const activity = `${check.nodeId}.transfer.v1`;
  const rows = Array.from({ length: 25 }, (_, i) => {
    const { parts } = transferTask(776, i + 1);
    return {
      attemptOrdinal: i + 1,
      score: 1,
      maxScore: 1,
      submittedAt: i + 1,
      submissionData: { parts: parts.map(({ id }) => ({ partId: id, isCorrect: true })) },
    };
  });
  const questions = rows.flatMap((row) => checkResults(activity, row)).map((r) => r.question);
  expect(new Set(questions).size).toBe(24);
  const { studentResults } = await import("@/convex/mastery");
  w.rows.activity_submissions = rows.map((row, i) => ({
    ...row,
    _id: `activity_submissions|${i}`,
    _creationTime: i,
    userId: w.students.Ana,
    courseKey: "precalc",
    stableActivityId: activity,
  }));
  expect(await studentResults(w.ctx as never, w.students.Ana as never)).toHaveLength(24);
});

describe("the older IM3 skill practice", () => {
  const SKILL = "math.us-hs.skill.";
  const proves = (id: string, form = 0) =>
    practiceSetResult({ id: SKILL + id, form, correct: [true], submittedAt: 1 }).map(
      ({ skillId }) => skillId,
    );

  it("gives no credit when the question gives the result that the skill must find", () => {
    // The medians and the standard deviations are in the question. The skills read box plots.
    expect(proves("compare-distribution-centers-using-given-evidence")).toEqual([]);
    expect(proves("compare-distribution-spreads-using-given-evidence")).toEqual([]);
    expect(proves("recover-the-first-term-from-a-finite-geometric-sum", 0)).toHaveLength(1);
    expect(proves("recover-the-first-term-from-a-finite-geometric-sum", 1)).toEqual([]);
  });

  it("credits the skill that the question asks", () => {
    expect(proves("analyze-expressions-and-functions-involving-the-natural-base")).toEqual([
      `${SKILL}determine-the-horizontal-asymptote-of-an-exponential-function`,
    ]);
  });

  it.each([
    [0, ["120", "2", "-0.5"]],
    [1, ["60", "-2", "0.5"]],
    [2, ["60", "1", "0.5"]],
  ] as const)(
    "keeps periodicity form %i as practice without credit for reference angles",
    (form, answers) => {
      const id = SKILL + "use-periodicity-to-evaluate-a-trigonometric-value";
      const correct = checkProblem(id, form, [...answers])!.correct;
      expect(correct).toEqual([true, true, true]);
      expect(practiceSetResult({ id, form, correct, submittedAt: 1 })).toEqual([]);
    },
  );

  it("names real sets and skills", () => {
    const sets = new Set(im3SkillSets.map(({ id }) => id));
    for (const [key, skill] of Object.entries(practiceSets)) {
      expect(sets).toContain(key.split(" ")[0]);
      if (skill) expect(getSkill(skill), key).toBeTruthy();
    }
  });
});

describe("the parts of an AP check", () => {
  const proves = (row: number, attemptOrdinal: number, right: string[]) => {
    const check = transferSkills.find((item) => item.row === row)!;
    const parts = transferTask(row, attemptOrdinal).parts.map(({ id }) => ({
      partId: id,
      isCorrect: right.includes(id),
    }));
    return checkResults(`${check.nodeId}.transfer.v1`, {
      attemptOrdinal,
      score: 0,
      maxScore: parts.length,
      submittedAt: 1,
      submissionData: { parts },
    }).filter(({ correct }) => correct);
  };

  it("gives no credit for a part of an operation", () => {
    expect(proves(923, 1, ["missing", "square", "domain"])).toEqual([]);
    expect(proves(930, 1, ["vx", "vy"])).toEqual([]);
  });
});
