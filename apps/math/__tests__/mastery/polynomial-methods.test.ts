// @vitest-environment node
import { expect, it } from "vitest";
import links from "@/curriculum/skill-links.json";
import { checkQuestion, publicQuestion } from "@/lib/practice/skill-questions";

// Each row gives the method entries, then the solutions or the quotient and remainder.
const examples: [number, number, string, string][] = [
  [779, 0, "-4 -12", "1 4 3 0"],
  [779, 1, "3 24", "2 6 7 8 6"],
  [779, 4, "-4 -64", "1 -4 16 2"],
  [1164, 0, "1/3 2/3 1/3", "-1 -3 2 1"],
  [784, 0, "-4 3 1", "-1/3 1/3 4"],
  [1166, 0, "1 1 -3 4", "-4 0 3"],
  [1166, 1, "4 1 -5 -1", "0 1 5"],
  [1166, 14, "1 2 -8 3", "-3 0 8"],
  [1166, 27, "2 2 -7 3", "-3 0 7"],
  [785, 0, "2 -36 -4", "-6 -2 2 6"],
  [785, 1, "2 -11 -3", "-3.32 -1.73 1.73 3.32"],
  [785, 3, "2 -12 4", "-3.46 3.46"],
  [1167, 0, "2 -11 1", "3.32 1"],
  [1167, 7, "2 -1 25", "1 5"],
];

it.each(examples)("checks the method for skill %i form %i", (index, form, steps, result) => {
  const id = links.skills[index].id;
  const answers = result.split(" ");
  const method = steps.split(" ");
  const work = [...method, ...answers];
  const { prompt, fields } = publicQuestion(id, form)!;
  if (index === 779 || index === 1164) expect(fields[1].label).toMatch(/product/i);
  else expect(prompt).toMatch(/factor/i);
  expect(checkQuestion(id, form, answers)).toBeNull();
  expect(checkQuestion(id, form, work)?.correct).toEqual(work.map(() => true));
  for (const i of method.keys()) {
    const wrong = work.map((value, j) => (i === j ? "99" : value));
    expect(checkQuestion(id, form, wrong)?.correct).toEqual(work.map((_, j) => i !== j));
  }
});
