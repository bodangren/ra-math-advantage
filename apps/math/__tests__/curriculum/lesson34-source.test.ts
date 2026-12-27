import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { lesson34Examples } from "../../curriculum/im3/lesson-3-4-revised";

const source = readFileSync("curriculum/im3/modules/module-3-lesson-4", "utf8");
const examples = source.split(/^## Example \d+ — /m);

it("keeps all worksheet prompts and reserves the app questions for student work", () => {
  expect(examples).toHaveLength(lesson34Examples.length + 1);
  const numbers = Array.from(source.matchAll(/^\*\*Problem (\d+)\./gm), (m) => Number(m[1]));
  expect(numbers).toEqual(Array.from({ length: 67 }, (_, i) => i + 1));
  expect(source).toContain("Problems 5, 21 and 27");
  expect(source).toContain("Problem 23 for Guided practice");
  for (const n of [5, 21, 23, 27]) {
    const problem = source.split("**Problem " + n + ".**")[1].split("\n\n")[0];
    const mode = n === 23 ? "guided" : "independent";
    const index = n === 5 ? 0 : n === 21 ? 1 : 2;
    const formula = lesson34Examples[index][mode].prompt.split("$").find((s) => s.includes("x^3"));
    expect(formula).toBeDefined();
    expect(
      problem.replaceAll("−", "-").replaceAll("³", "^3").replaceAll("²", "^2").replaceAll(" ", ""),
    ).toContain(formula);
  }
});

it("shows the synthetic calculations for both inputs and the profit model", () => {
  expect(examples[1]).toContain("f(−5) = −59");
  expect(examples[1]).toContain("f(2) = 11");
  expect(examples[1]).toContain("1, 0, 2, 0, −9");
  expect(examples[2]).toContain("1 | 6 | 62 | 630 | 6100");
  expect(examples[2]).toContain("6,100,000");
  expect(examples[2]).toContain("extrapolation");
});

it("retains the worksheet factor for Problem 30 and rescales a nonmonic divisor", () => {
  expect(examples[3]).toContain("**Problem 30.** 3x³ − 19x² − 15x + 7");
  expect(examples[3]).toContain("x − 7");
  expect(examples[3]).toContain("3x² + 3x − 6");
  expect(examples[3]).toContain("(3x + 1)(x + 2)(x − 1)");
});

it("restores both tables and distinguishes an unsupported factor claim from a zero", () => {
  expect(source).not.toContain("![](");
  expect(source).toContain("2003 | 2012 | 2021 | 2025");
  expect(source).toContain("−15,255");
  expect(source).toContain("−3 | −1 | 0 | 1 | 2 | 4");
  expect(source).toContain("−18 | 0 | 6 | 2 | 0 | 122");
  expect(source).toContain("Tyrone");
  expect(source).toContain("Nia");
  expect(source).toContain("P(6)");
  expect(source).toContain("P(0) = 6");
});

it("calls the two nonfactors divisors and checks the original radical exactly", () => {
  expect(source).toContain("divisor x + 5");
  expect(source).toContain("f(−5) = −442");
  expect(source).toContain("divisor x − √3");
  expect(source).toContain("8 + 3√3");
});
