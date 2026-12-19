import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";

const source = readFileSync(resolve(__dirname, "../../convex/seed/seed_module_10_lessons.ts"), "utf8");
const lesson = source.split('slug: "module-10-lesson-1"')[1].split('slug: "module-10-lesson-2"')[0];

it("uses a price rule in the stated direction and gives a counterexample to its converse", () => {
  const example = lesson.split("## Example 1")[1].split("## Example 2")[0];
  expect(example).not.toContain("conclude which item they purchased");
  expect(example).toContain("A badge costs 4 credits");
  expect(example).toContain("A pencil also costs 4 credits");
  expect(example).toContain("Mina buys one badge");
  expect(example).toContain("Mina pays 4 credits");
  expect(example).toContain("The price alone does not identify the item");
});

it("compares a geometric proof and a coordinate method for the same length", () => {
  expect(lesson).not.toMatch(/No coordinates or formulas are used|If present, the figure represents/);
  const example = lesson.split("## Example 2")[1].split("## Mixed Exercises")[0];
  expect(example).toContain("All sides of a square have equal lengths");
  expect(example).toContain("B = (6, 0) and C = (6, 6)");
  expect(example).toContain("6 − 0 = 6 units");
  expect(example).toContain("A grid alone does not tell you which method");
});

it("uses corresponding angle positions to prove parallelism and test the second reading", () => {
  const source = readFileSync(resolve(__dirname, "../../convex/seed/seed_module_12_lessons.ts"), "utf8");
  const example = source.split('slug: "module-12-lesson-9"')[1]
    .split("## Example 3")[1].split("## Mixed Exercises")[0];
  expect(example).not.toMatch(/the books are parallel|rearranged|fireworks|not symmetric/i);
  expect(example).toContain("D lies between A and B");
  expect(example).toContain("E lies between A and C");
  expect(example).toContain("Angles ADE and ABC are corresponding angles");
  expect(example).toContain("converse of the corresponding angles theorem");
  expect(example).toContain("Angles AED and ACB must then be equal");
  expect(example).toContain("Check the readings and the angle labels");
  expect(example).toContain("Angle BDE measures 180° − 115° = 65°");
  expect(example).toContain("The corresponding angles differ, so DE and BC are not parallel");
});
