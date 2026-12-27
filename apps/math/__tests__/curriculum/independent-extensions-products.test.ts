// @vitest-environment node
import { it, expect } from "vitest";
import { authoredPractice } from "@/lib/activities/server-grading";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

const cases: [string, number, number, (number | string)[]][] = [
  [
    "2.3",
    8,
    1,
    ["yes", 4, "no", "Variable in a denominator", "yes", 8, "no", "Fractional exponent"],
  ],
  [
    "2.3",
    9,
    1,
    ["yes", 6, "no", "Variable in a denominator", "yes", 9, "no", "Fractional exponent"],
  ],
  ["2.3", 10, 6, ["3a^4+9a^3-12a^2", "-2a^3-6a^2+8a", "a^2+3a-4", "3a^4+7a^3-17a^2+11a-4"]],
  ["2.3", 11, 6, ["4a^4-2a^3+4a^2", "-6a^3+3a^2-6a", "10a^2-5a+10", "4a^4-8a^3+17a^2-11a+10"]],
  ["2.4", 6, 3, ["3t", "3t^2+15t", "-4t-13", "-4", "-4t-20", 7, "3t-4", "t ≠ -5"]],
  [
    "2.4",
    7,
    4,
    [-3, 1, 0, 0, -17, -3, 9, -27, 1, -3, 9, -44, "y^2-3y+9", -44, "y != -3", 27, "y^3-17"],
  ],
  ["2.5", 4, 1, [1, 6, 15, 20, 15, 6, 1, "x^6-12x^5z+60x^4z^2-160x^3z^3+240x^2z^4-192xz^5+64z^6"]],
];

it.each(cases)("grades the separate steps in %s-%i", (lesson, n, parent, answers) => {
  const task = authoredPractice(lesson, n, "independent")!;
  expect(task).toBeDefined();
  const base = authoredPractice(lesson, parent, "independent")!;
  expect(task.fields.map((f) => f.id)).toEqual(base.fields.map((f) => f.id));
  expect(task.fields.length).toBe(answers.length);
  const props = publicLesson11Practice(task);
  const response = Object.fromEntries(task.fields.map(({ id }, i) => [id, String(answers[i])]));
  for (const field of props.fields ?? [])
    if (field.options) expect(field.options).toContain(response[field.id]);
  expect(gradeLesson11Practice(task, response, true).filter((p) => !p.isCorrect)).toEqual([]);
  for (const field of task.fields) {
    const wrong =
      field.id === "restriction"
        ? "x != -5"
        : field.id === "excluded"
          ? "t != -3"
          : (field.options?.find((s) => s !== response[field.id]) ?? "789");
    const parts = gradeLesson11Practice(task, { ...response, [field.id]: wrong }, true);
    expect(parts.filter((p) => !p.isCorrect).map((p) => p.partId)).toEqual([field.id]);
  }
});
