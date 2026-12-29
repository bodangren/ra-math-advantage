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
    lesson: "2.12",
    done: { lesson: "6.2", examples: [3, 4, 5] },
    proven: SHARED + "expand-and-condense-logarithmic-expressions",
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
      w.run((name === "getNext" ? "dailyPractice:" : "mastery:") + name, {
        studentId: w.students.Ana,
        courseKey: course,
        now: Date.now(),
      });
    const before = await ask("getObjectives");
    expect(before).toContainEqual(
      expect.objectContaining({
        lessons: [lesson],
        state: "not enough evidence",
        results: item.course === "im3" ? 2 : 3,
      }),
    );
    const next = (await ask("getNext")).question;
    expect(next.reason).toBe("class");
    expect(await ask("getPractice")).toMatchObject({ reviews: 0, help: [] });

    at(80);
    expect(await ask("getObjectives")).toEqual(before);
    expect(await ask("getPractice")).toMatchObject({
      reviews: course === "im3" ? 2 : 1,
      help: [],
    });
    // The day starts with class work.
    const save = (item: { skillId: string; form: number; version: number }) =>
      w.run("dailyPractice:saveAnswer", {
        studentId: w.students.Ana,
        courseKey: course,
        skillId: item.skillId,
        form: item.form,
        version: item.version,
        answers: question(item.skillId, item.form)!.fields.map(([, key]) => String(key)),
      });
    const first = (await ask("getNext")).question;
    expect(first.reason).toBe("class");
    await save(first);
    at(80, 1);
    const { question: review } = await ask("getNext");
    expect(review).toMatchObject({ skillId: proven, reason: "review" });
    // One review is sufficient. Then the class work continues.
    await save(review);
    expect((await ask("getNext")).question.reason).toBe("class");
  });
});
