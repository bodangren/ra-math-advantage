// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect, it } from "vitest";
import practice from "../../curriculum/lesson-practice.json";

const read = (path: string) => readFileSync(resolve(__dirname, "../..", path), "utf8");
const lesson = read("curriculum/modules/module-12-lesson-8");
const seed = read("convex/seed/seed_module_12_lessons.ts")
  .split('slug: "module-12-lesson-8"')[1]
  .split('slug: "module-12-lesson-9"')[0];

it("keeps the nine lesson sections in the published seed", () => {
  const sections = lesson
    .split(/^## /m)
    .filter((s) => /^(Explore|Vocabulary|Learn|Example|Mixed)/.test(s));
  expect(sections).toHaveLength(9);
  for (const section of sections) {
    expect(seed).toContain(JSON.stringify("## " + section.trim()).slice(1, -1));
  }
});

it("separates zero and undefined slopes before taking a reciprocal", () => {
  expect(lesson).toContain("A vertical line has undefined slope.");
  expect(lesson).toContain("A horizontal line has slope 0.");
  expect(lesson).toContain("For a nonzero slope m, the perpendicular slope is −1/m.");
  expect(lesson).toContain("x = 4 and y = −2 are perpendicular");
  expect(lesson).not.toMatch(
    /If the slopes are equal, the lines are parallel|Convert each equation to/,
  );
});

it("distinguishes coincident lines from distinct parallel lines", () => {
  expect(lesson).toContain("2y = 6x + 8");
  expect(lesson).toContain("y = 3x + 4");
  expect(lesson).toContain("coincident");
  expect(lesson).toContain("different intercepts");
  expect(lesson).toContain("no distinct parallel line");
});

it("requires independent horizontal, vertical and coincident cases alongside the oblique lines", () => {
  const { prompt, solution, criteria } = practice["module-12-lesson-8"].paper;
  expect(prompt).toContain("y = 5");
  expect(prompt).toContain("x = −3");
  expect(prompt).toContain("2y = 10");
  expect(solution).toContain("vertical line x = 2");
  expect(solution).toContain("horizontal line y = −1");
  expect(solution).toContain("coincident");
  expect(criteria).toContain("undefined slope");
});

it("uses the five scheduled examples and asks when the product test applies", () => {
  const [first, second] = [16, 17].map((n) =>
    JSON.parse(read("curriculum/implementation/class-period-packages/module-12-p" + n + ".json")),
  );
  const titles = Array.from(
    lesson.matchAll(/^## (Example .+)$/gm),
    ([, title]) => "12-8, " + title,
  );
  expect(titles).toEqual([...first.workedExamples, ...second.workedExamples]);
  expect(second.capReflection).toContain("vertical");
});
