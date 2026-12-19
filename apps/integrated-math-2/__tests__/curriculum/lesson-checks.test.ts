// @vitest-environment node
import { expect, it } from "vitest";
import questions from "../../curriculum/questions.json";
import reviews from "../../curriculum/checkpoint-review.json";
import { lessonChecks } from "../../lib/lesson-checks";

it("places seven different checks and reuses only substitution in the algebra lesson", () => {
  expect(
    Object.fromEntries(
      Object.entries(lessonChecks).map(([slug, checks]) => [
        slug,
        checks.map((check) => check.earlierLesson),
      ]),
    ),
  ).toEqual({
    "module-8-lesson-3": ["Integrated Math 1, Lesson 3.5"],
    "module-9-lesson-1": ["Integrated Math 1, Lesson 6.1"],
    "module-9-lesson-4": ["Integrated Math 1, Lesson 7.1", "Integrated Math 1, Lesson 7.2"],
    "module-9-lesson-5": ["Integrated Math 1, Lesson 7.2"],
    "module-9-lesson-6": ["Integrated Math 1, Lesson 6.5"],
    "module-9-lesson-9": ["Integrated Math 1, Lesson 6.4"],
    "module-11-lesson-2": ["Integrated Math 1, Lesson 1.4"],
  });
  expect(lessonChecks["module-9-lesson-5"][0]).toBe(lessonChecks["module-9-lesson-4"][1]);
});

it("gives a fresh earlier check and a new target without repeating a checkpoint or review", () => {
  const checks = new Set(Object.values(lessonChecks).flat());
  expect(checks.size).toBe(7);
  const prompts = new Set([
    ...Object.values(questions).map((question) => question.prompt),
    ...Object.values(reviews).flatMap((review) => [review.step.prompt, review.retry.prompt]),
  ]);
  for (const check of checks) {
    expect(check.title.trim()).not.toBe("");
    for (const task of [check.entry, check.step, check.retry, check.returnTask]) {
      expect(prompts.has(task.prompt)).toBe(false);
      prompts.add(task.prompt);
      expect(task.prompt.trim()).not.toBe("");
      expect(task.explanation.trim()).not.toBe("");
      expect(task.choices.length).toBeGreaterThanOrEqual(3);
      expect(task.choices.length).toBeLessThanOrEqual(4);
      expect(new Set(task.choices.map((choice) => choice.trim())).size).toBe(task.choices.length);
      expect(task.choices).toContain(task.answer);
    }
  }
});

function answers(slug: string, index = 0) {
  const { entry, step, retry, returnTask } = lessonChecks[slug][index];
  return [entry.answer, step.answer, retry.answer, returnTask.answer];
}

it("checks interior turns separately from the extrema at included endpoints", () => {
  expect(answers("module-8-lesson-3")).toEqual(["6 and 9", "3", "5", "−5 and −9"]);
});

it("checks number-line endpoints and reverses the sign only when solving by negative division", () => {
  expect(answers("module-9-lesson-1")).toEqual([
    "Closed circle at −4, shade right",
    "Open circle at −6, shade left",
    "Closed circle at 7, shade right",
    "Open circle at 6, shade left",
  ]);
});

it("distinguishes reading a crossing from substituting an entire expression", () => {
  expect(answers("module-9-lesson-4")).toEqual(["(3, 4)", "(−4, 3)", "(2, −5)", "(4, 2)"]);
  expect(answers("module-9-lesson-4", 1)).toEqual([
    "(3, 5)",
    "5x − 2(2x + 3) = −4",
    "2x + 3(4 − x) = 7",
    "(−4, 14)",
  ]);
});

it("checks both inequalities and distinguishes strict and inclusive boundaries", () => {
  expect(answers("module-9-lesson-6")).toEqual([
    "No. Only the second inequality holds.",
    "On the boundary and included",
    "On the boundary and excluded",
    "Yes. Both inequalities hold.",
  ]);
});

it("checks both outcomes for an absolute value compared with a negative bound", () => {
  expect(answers("module-9-lesson-9")).toEqual([
    "No real numbers",
    "All real numbers",
    "No real numbers",
    "All real numbers",
  ]);
});

it("keeps signed distribution and combining like terms separate from multiplying powers", () => {
  expect(answers("module-11-lesson-2")).toEqual([
    "−6x³ + 12x² − 15x",
    "−3t + 12",
    "−7m − 8",
    "−8t⁴ − 6t³ + 12t²",
  ]);
});
