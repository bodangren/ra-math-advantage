// @vitest-environment node
/** The student histories that failed the fourth independent review. */
import { afterAll, describe, expect, it, vi } from "vitest";
import { objectivesOf } from "@/lib/mastery/graph";
import { checkResults } from "@/lib/mastery/lesson-evidence";
import { transferSkills, transferTask } from "@/lib/precalc/practice/transfer-questions";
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
        version: 2,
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
