// @vitest-environment node
import { expect, it } from "vitest";
import { lessonReview } from "@/convex/lib/lesson_review";
import { AUTHORED_LESSON_EXAMPLES } from "@/lib/activities/server-grading";
import { gradeLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import credit from "@/curriculum/skill-graph/im3-independent-practice-credit.json";
import written from "@/curriculum/independent-written-review.json";

it("selects a short check for each scored field on every assigned paper review", () => {
  let fields = 0;
  let tasks = 0;
  const missing: string[] = [];
  for (const key of Object.keys(credit.assigned)) {
    if (!Object.hasOwn(written, key)) continue;
    tasks++;
    const [lesson, example] = key.split("-");
    const practice = AUTHORED_LESSON_EXAMPLES[lesson].find(
      (e) => e.number === Number(example),
    )!.independent;
    const stable = "math.im3.lesson." + lesson + ".example-" + example + ".independent";
    const rubric = gradeLesson11Practice(practice, {}, true);
    const answers = Object.fromEntries(
      rubric.map(({ partId }) => [
        partId,
        partId === "plot"
          ? (practice.graph?.expectedPoints ?? Array.from({ length: 5 }, (_, x) => ({ x, y: 1 })))
          : partId === "offsets"
            ? ["1", "2"]
            : partId === "inputs" || partId === "table"
              ? ["1", "2", "3", "4", "5"]
              : "response",
      ]),
    );
    // Exercise each possible error position independently of the order in storage.
    for (const missed of rubric) {
      const parts = rubric
        .map(({ partId }) => ({
          partId,
          rawAnswer: answers[partId],
          isCorrect: partId !== missed.partId,
          score: Number(partId !== missed.partId),
          maxScore: 1,
        }))
        .reverse();
      const data = {
        contractVersion: "practice.v1",
        status: "graded",
        mode: "independent_practice",
        answers,
        parts,
      } as Parameters<typeof lessonReview>[1];
      const receipt = lessonReview(stable, data, parts.length - 1, parts.length)?.writtenReview;
      const check = receipt?.check;
      const name = key + " / " + missed.partId;
      fields++;
      if (!check) {
        missing.push(name);
        continue;
      }
      expect(receipt.partId, name).toBe(missed.partId);
      expect(receipt.problem, name).toBe(written[key as keyof typeof written][2]);
      expect(check.source, name).toMatch(/^(?:IM[123] Lesson \d+\.\d+|Entry skill|Current step)$/);
      if (check.source.startsWith("IM3 Lesson ")) {
        const [m, l] = check.source.slice(11).split(".").map(Number);
        const [module, number] = lesson.split(".").map(Number);
        expect(m < module || (m === module && l < number), name).toBe(true);
      }
      expect(new Set(check.choices).size, name).toBe(3);
      expect(check.choices, name).toContain(check.answer);
      for (const text of [check.prompt, ...check.choices, check.hint, check.explanation])
        expect(text.trim(), name).not.toBe("");
      expect(check.prompt, name).not.toBe(receipt.problem);
    }
  }
  expect({ tasks, fields }).toEqual({ tasks: 172, fields: 1354 });
  expect(missing.slice(0, 10), missing.length + " uncovered fields").toEqual([]);
});
