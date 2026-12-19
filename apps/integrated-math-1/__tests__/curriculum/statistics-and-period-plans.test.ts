import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(__dirname, "../..", path), "utf8");
const lessons = read("convex/seed/seed_module_9_lessons.ts").split(/slug: "module-9-lesson-\d+"/);

it("counts only scores strictly below the selected score, including when scores tie", () => {
  const center = lessons[1];
  expect(center).not.toMatch(/less than or equal to a given value|at or below that value/i);
  expect(center).toMatch(/Percentile Rank\*\*.*strictly below/);
  expect(center).toContain("number of values less than the selected value");
  expect(center).toContain("9 ÷ 12 × 100 = 75");
});

it("uses the population variance to calculate standard deviation", () => {
  const spread = lessons[4];
  expect(spread).not.toContain("average distance of each data point");
  expect(spread).toMatch(/population standard deviation.*square root of the population variance/i);
  expect(spread).toContain("14}{5} = 2.8");
  expect(spread).toContain("sqrt{2.8}");
});

it("uses both middle observations in the two halves of the six smartphone prices", () => {
  const prices = lessons[4].split("## Example 2")[1].split("## Example 3")[0];
  expect(prices).toContain("309, 311, 312");
  expect(prices).toContain("312, 314, 399");
  expect(prices).toMatch(/Q_1 = 311,.*Median.* = 312,.*Q_3 = 314,/);
});

it("omits only the middle observation when the number of observations is odd", () => {
  const spread = lessons[4];
  expect(spread).toContain("If the count is odd, exclude the middle observation from both halves");
  expect(spread).toContain("27, 33, 36, 38, 43, 50, 51, 68, 81");
  expect(spread).toContain("IQR = 59.5 - 34.5 = 25");
});

it.each([7, 8, 9])("matches the Module %i budget to the scheduled periods", (unit) => {
  const plan = read(`curriculum/module-${unit}-class-period-plan.md`);
  const periods = Array.from(plan.matchAll(/^\| (\d+) \| `(\w+)` \|/gm));
  const budget = Array.from(plan.matchAll(/^\| `(\w+)` \| (\d+) \|$/gm));
  expect(budget).toHaveLength(5);
  for (const [, type, count] of budget) {
    expect(periods.filter((row) => row[2] === type)).toHaveLength(Number(count));
  }
  expect(plan).toContain(`| **Total** | **${periods.length}** |`);
  expect(plan).not.toMatch(/final IM1 module|entire IM1 course|combines with Lesson 8-5/);
});
