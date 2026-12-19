import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (file: string) => readFileSync("curriculum/" + file, "utf8");
const { periods } = JSON.parse(read("implementation/class-period-packages/unit-2.json"));
const phases = (day: number): Record<string, string> => periods[day - 1].dailyPhases;
const plan = read("unit-2-class-period-plan.md");

it("counts the topic days and practice days in the 41 instruction periods", () => {
  expect(periods).toHaveLength(47);
  expect(plan).toContain("Topic instruction subtotal: 34 days");
  expect(plan).toContain("Practice/review subtotal: 7 days");
  for (const day of [42, 43, 44]) {
    const line = plan.split("\n").find((row) => row.startsWith("| " + day + " |"));
    expect(line).toContain("Review day " + (day - 41) + " of 3");
  }
});

it("preserves the sign of a geometric term and uses the full three-day factor", () => {
  expect(phases(2).scaffoldedExamples).toContain("g_6 = " + (5 * (-2) ** 5).toString().replace("-", "−"));
  const example = phases(4).scaffoldedExamples;
  expect(example).toContain(((140 / 43) ** (1 / 3)).toFixed(4));
  expect(example).toContain(Math.round(43 * (140 / 43) ** (7 / 3)) + " people");
  expect(phases(5).topicIntroduction).toContain("a > 0");
  expect(phases(7).exitEvidence).toContain("3^(2x − 1)");
  for (const day of [8, 42]) expect(phases(day).scaffoldedExamples).toContain("2^(3x + 2)");
});

it("supplies the revised composition table and separates finite sets from intervals", () => {
  const composition = phases(16).independentPractice;
  expect(composition).toContain("g(5) = 1");
  expect(composition).toContain("f(g(3))");
  expect(composition).toContain("g(f(3))");
  expect(phases(18).guidedPractice).toContain("{−7, −3, −1, 1, 3, 6}");
  expect(phases(18).independentPractice).toMatch(/continuous and one-to-one/i);
  expect(phases(19).scaffoldedExamples).toMatch(/x ≠ 0.*x ≠ 4/);
});

it("computes change of base and uses the corrected inverse and dilation tasks", () => {
  const value = (Math.log(135) / Math.log(7)).toFixed(4);
  expect(phases(23).scaffoldedExamples).toContain(value);
  expect(plan).toContain(value);
  expect(phases(24).independentPractice).toContain("24, 12, 6, 3");
  expect(phases(24).independentPractice).toContain("[3, 27]");
  expect(phases(27).independentPractice).toMatch(/log₈\(x\).*log₄\(x\)/);
  expect(phases(27).exitEvidence).toMatch(/a > 0.*b > 0.*counterexample/i);
});

it("checks both kinds of decreasing inequalities and rejects invalid log inputs", () => {
  expect(phases(28).guidedPractice).toMatch(/\(1\/2\).*≥.*x ≤ 2/);
  expect(phases(29).independentPractice).toContain("log_(1/2)(x − 2) > −2");
  expect(phases(30).guidedPractice).toMatch(/−13\/2.*no real solution/i);
  expect(phases(31).guidedPractice).toMatch(/log₃\(x − 1\) \+ 2.*x > 1/);
  expect(phases(33).scaffoldedExamples).toContain("log(|x|)");
});

it("uses a logarithmic fit, a reference displacement and a separate distance model", () => {
  const slope = (4 / Math.log(5 / 2)).toFixed(3);
  expect(plan).toContain(slope);
  expect(phases(35).scaffoldedExamples).toContain(slope);
  expect(phases(36).guidedPractice).toMatch(/2 micrometers.*20.*200/);
  expect(phases(37).independentPractice).toMatch(/6 meters.*54 meters.*18 meters/);
  expect(phases(38).scaffoldedExamples).toContain("400 ln(m)/ln(2)");
  for (const day of [35, 36, 37, 38]) {
    expect(JSON.stringify(phases(day))).not.toMatch(/Richter|Lillie/i);
  }
});

it("distinguishes an exact geometric pattern, a log slope and a fractional rate", () => {
  expect(phases(39).scaffoldedExamples).toContain("40, 60, 90, 135, 202.5");
  expect(phases(41).topicIntroduction).toContain("10^m − 1");
  expect(phases(41).exitEvidence).toContain("320, 160, 80, 40");
  expect(plan).not.toContain("interpret slope as growth rate");
  expect(phases(44).exitEvidence).toMatch(/log|ln\(/);
});
