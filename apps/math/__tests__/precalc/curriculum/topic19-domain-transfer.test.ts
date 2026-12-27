import fs from "node:fs";
import { expect, it } from "vitest";

const notes = fs.readFileSync("curriculum/precalc/topics/unit-1-topic-1.9.md", "utf8");
const { periods } = JSON.parse(
  fs.readFileSync(
    "curriculum/precalc/implementation/class-period-packages/unit-1.json",
    "utf8",
  ),
);
const day = periods[28].dailyPhases;

it("checks signs near 1 in the lesson, teacher notes and loaded graph hints", () => {
  const lesson = fs.readFileSync(
    "curriculum/precalc/modules/unit-01-polynomial-rational/lesson-1-9/lesson.md",
    "utf8",
  );
  const seed = fs.readFileSync("convex/seed/precalc/seed_lesson_1_9.ts", "utf8");
  const learn = lesson.split(/^## .+\n\n### Section: text\n\n/gm)[3].trim();
  expect(learn).toContain("x \\to 1^-} f(x) = +\\infty");
  expect(learn).toContain("x \\to 1^+} f(x) = -\\infty");
  expect(notes).toContain("x → 1⁻, f(x) → +∞");
  expect(notes).toContain("x → 1⁺, f(x) → −∞");
  expect(lesson + notes + seed).not.toContain("1.9.A.3");
  expect(seed).toContain(JSON.stringify(learn));
  const { blueprints } = JSON.parse(
    fs.readFileSync("curriculum/precalc/skill-graph/blueprints.json", "utf8"),
  );
  const drafts = blueprints.filter((b: { nodeId: string }) =>
    b.nodeId.startsWith("math.precalc.skill.1.9."),
  );
  expect(drafts.length).toBeGreaterThan(0);
  for (const draft of drafts)
    expect(draft.guidedPracticeSpec.hints).toEqual([learn]);
  const f = (x: number) => ((x - 3) * (x + 2)) / (x - 1);
  expect(f(0.99999)).toBeGreaterThan(500000);
  expect(f(1.00001)).toBeLessThan(-500000);
});

it("keeps the hole separate from the pole after a cancellation", () => {
  expect(day.guidedPractice).toContain("(x−3)(x+2)");
  expect(day.guidedPractice).not.toContain("x+1");
  expect(day.exitEvidence).toContain("(x²−9)/(x²−x−6)");
  expect(notes).toContain("hole at (3, 6/5)");
  expect(notes).toContain("x → −2⁻, g(x) → −∞");
  expect(notes).toContain("x → −2⁺, g(x) → +∞");
  const g = (x: number) => (x * x - 9) / (x * x - x - 6);
  expect(g(3)).toBeNaN();
  expect(g(3.00001)).toBeCloseTo(6 / 5, 5);
  expect(g(-2.00001)).toBeLessThan(-90000);
  expect(g(-1.99999)).toBeGreaterThan(90000);
});

it("provides complete construction keys and a unique classification for the remaining denominator", () => {
  expect(notes).not.toMatch(/something|\.\.\.|Wait|Actually|hole at x = −1/);
  expect(notes).toContain("hole at (2, 0)");
  expect(notes).toContain("10(x−3)/((x−3)(x−1))");
  expect(notes).toContain("(x−3)/((x−3)(x−1)(x+4))");
  const f = (x: number) => (10 * (x - 3)) / ((x - 3) * (x - 1));
  expect(f(3)).toBeNaN();
  expect(f(2.99999)).toBeCloseTo(5, 4);
  expect(f(1.00001)).toBeGreaterThan(900000);
  expect(f(0.99999)).toBeLessThan(-900000);
});
