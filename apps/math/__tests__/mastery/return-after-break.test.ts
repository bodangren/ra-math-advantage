// @vitest-environment node
/** Scenario 11 of measure/tracks/mastery-advantage-foundation_20261228/spec.md. */
import { afterAll, describe, expect, it, vi } from "vitest";
import { question } from "@/lib/practice/skill-questions";
import { at, world } from "./world";

// The full seed is slow under load.
vi.setConfig({ testTimeout: 60_000 });

const SHARED = "math.us-hs.skill.";
const courses = [
  {
    course: "im3",
    lesson: "7.1",
    done: { lesson: "7.1", examples: [1, 2, 4] },
    proven: SHARED + "simplify-rational-expressions",
  },
  {
    course: "precalc",
    lesson: "1.8",
    done: { lesson: "7.4", examples: [2, 7, 8] },
    proven: SHARED + "find-rational-function-zeros-with-domain-restrictions",
  },
] as const;

afterAll(() => void vi.useRealTimers());

describe("Scenario 11: a student returns after 80 days without practice", () => {
  it.each(courses)("$course offers a review and keeps the evidence", async (item) => {
    const { course, lesson, done, proven } = item;
    at(0);
    const w = await world();
    for (const example of done.examples) {
      const { score, maxScore } = await w.answer("Ana", "im3", done.lesson, example);
      expect(score).toBe(maxScore);
    }
    await w.lesson(course, lesson);
    const ask = (name: string) =>
      w.run("mastery:" + name, {
        studentId: w.students.Ana,
        courseKey: course,
        now: Date.now(),
      });
    const before = await ask("getObjectives");
    expect(before).toContainEqual(
      expect.objectContaining({ lessons: [lesson], state: "not enough evidence", results: 3 }),
    );
    const next = (await ask("getNext")).question;
    expect(next.reason).toBe("class");
    expect(await ask("getPractice")).toMatchObject({ reviews: 0, help: [] });

    at(80);
    expect(await ask("getObjectives")).toEqual(before);
    expect(await ask("getPractice")).toMatchObject({ reviews: 1, help: [] });
    const { question: review } = await ask("getNext");
    expect(review).toMatchObject({ skillId: proven, reason: "review" });
    // One review is sufficient. Then the class work continues.
    const answers = question(review.skillId, review.form)!.fields.map(([, key]) => String(key));
    await w.run("mastery:saveAnswer", {
      studentId: w.students.Ana,
      courseKey: course,
      skillId: review.skillId,
      form: review.form,
      answers,
    });
    expect((await ask("getNext")).question).toMatchObject({
      skillId: next.skillId,
      reason: "class",
    });
  });
});
