import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { lesson32Examples } from "../../curriculum/im3/lesson-3-2-revised";

const lesson = readFileSync("curriculum/im3/modules/module-3-lesson-2", "utf8");
const examples = lesson.split(/^## Example \d+ — /m);

it("matches the seven activities and keeps every numbered worksheet problem", () => {
  expect(examples).toHaveLength(8);
  for (const { number, title } of lesson32Examples)
    expect(examples[number].split("\n")[0]).toBe(title);
  const ids = Array.from(lesson.matchAll(/^\*\*(\d+)\./gm), (m) => Number(m[1]));
  expect(ids).toEqual(Array.from({ length: 73 }, (_, i) => i + 1));
  expect(lesson).not.toContain("![](");
  expect(lesson).toContain("4, 7, 13, 19, 20, 23, 29, 31 and 34a–b");
});

it("specifies integer factorization and verifies both cube formulas and grouping", () => {
  expect(lesson).toContain("over the integers");
  expect(examples[1]).toContain("(2x + 5y⁴)(4x² − 10xy⁴ + 25y⁸)");
  expect(examples[1]).toContain("2x²(3x − 4y)(9x² + 12xy + 16y²)");
  expect(examples[2]).toContain("(7x² − 4y)(2a + 4b − 5c)");
  expect(examples[3]).toContain("(2x − y)(2x + y)(4x² + 2xy + y²)(4x² − 2xy + y²)");
  expect(examples[4]).toContain("(2x + 3)(2x − 3)(x + 3) = 0");
});

it("describes the three diagrams and distinguishes algebraic roots from side lengths", () => {
  expect(examples[5]).toContain("(4x)³ − x³ = 1,701");
  expect(examples[5]).toContain("(−3 ± 3i√3)/2");
  expect(examples[5]).toContain("four identical concrete legs");
  expect(examples[5]).toContain("40%");
  expect(examples[5]).toContain("12,636");
  expect(lesson).toContain("six cube-shaped boxes");
  expect(lesson).toContain("7,784");
  expect(lesson).toContain("2,457");
  expect(lesson).toContain("x + 5");
  expect(lesson).toContain("x − 2");
  expect(lesson).toContain("30x");
});

it("distinguishes a power substitution from solving for the original variable", () => {
  expect(examples[6]).toContain("5u² + 3u − 28");
  expect(examples[6]).toContain("6 ≠ 2 × 2");
  expect(examples[7]).toContain("(2u − 3)(u + 4) = 0");
  expect(examples[7]).toContain("±√3/2");
  expect(examples[7]).toContain("±i√2");
});

it("restores both fractional exponents and checks all real solutions to Problem 53", () => {
  const prompt = lesson.split("**53.")[1].split("**54.")[0];
  expect(prompt).toContain("x^(1/2) − 8x^(1/4) + 15 = 0");
  expect(lesson).toContain("u = x^(1/4)");
  expect(lesson).toContain("(u − 3)(u − 5) = 0");
  for (const u of [3, 5]) {
    const x = u ** 4;
    expect(lesson).toContain("x = " + x);
    expect(Math.sqrt(x) - 8 * x ** 0.25 + 15).toBe(0);
  }
});
