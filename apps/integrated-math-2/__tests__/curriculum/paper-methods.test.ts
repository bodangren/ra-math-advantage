// @vitest-environment node
import { expect, it } from "vitest";
import paper from "../../curriculum/independent-paper.json";
import forms from "../../curriculum/assessment-forms.json";

it("connects each arc to its radian measure on the unit circle in Lesson 5.2", () => {
  const { prompt, solution, criteria } = paper["module-5-lesson-2"];
  expect(prompt).toMatch(/both arcs.*unit circle/);
  expect(prompt).toContain("s/r");
  expect(solution).toContain("6π/8 = 3π/4");
  expect(solution).toContain("10π/8 = 5π/4");
  expect(solution).toContain("1/r");
  expect(criteria).toMatch(/both unit circle lengths.*scaling/);
});

it("distinguishes equal outputs from a constant interval in Lesson 8.2", () => {
  const { prompt, solution, criteria } = paper["module-8-lesson-2"];
  expect(prompt).toMatch(/rises.*falls.*constant/);
  expect(solution).toContain("falls for x < 0");
  expect(solution).toContain("rises for x > 0");
  expect(solution).toMatch(/f\(−1\) = f\(1\) = −8.*f\(0\) = −9/);
  expect(criteria).toMatch(/symmetry.*constant interval/);
});

it("interprets both zeros within the time limits in Lesson 12.3", () => {
  const { prompt, solution, criteria } = paper["module-12-lesson-3"];
  expect(prompt).toMatch(/original graph.*seconds.*marker/);
  expect(solution).toMatch(/−1 second.*before the start/);
  expect(solution).toMatch(/marker.*3 seconds/);
  expect(criteria).toMatch(/time domain.*units/);
});

it("checks the expansion and the equation separately in Lesson 11.2", () => {
  const { prompt, solution, criteria } = paper["module-11-lesson-2"];
  expect(prompt).toContain("Explain why the degree decreases");
  expect(prompt).toContain("3u(u + 2) − 4 = u(3u + 1) + 11");
  expect(solution).toContain("10t³ − 8t²");
  expect(solution).toContain("3u² + 6u − 4 = 3u² + u + 11");
  expect(solution).toContain("5u = 15");
  expect(solution).toContain("u = 3");
  expect(solution).toContain("41");
  expect(criteria).toMatch(/both sides.*original equation/);
});

it("requires a symbolic identity in addition to exact values in Lesson 13.3", () => {
  const { prompt, solution, criteria } = paper["module-13-lesson-3"];
  expect(prompt).toContain("sin 75° and sin 15°");
  expect(prompt).toContain("cos(30° + x) = sin(60° − x)");
  expect(prompt).toContain("every real angle");
  expect(solution).toContain("cos 30° cos x − sin 30° sin x");
  expect(solution).toContain("sin 60° cos x − cos 60° sin x");
  expect(solution).toContain("(√3/2)cos x − (1/2)sin x");
  expect(criteria).toContain("both expansions");
});

it("checks all four double-angle and half-angle values with the quadrant in Lesson 13.4", () => {
  const { prompt, solution, criteria } = paper["module-13-lesson-4"];
  for (const [name, value] of [
    ["sin(2θ)", "−24/25"],
    ["cos(2θ)", "−7/25"],
    ["sin(θ/2)", "2√5/5"],
    ["cos(θ/2)", "√5/5"],
  ]) {
    expect(prompt).toContain(name);
    expect(solution.split(name)[1].split(".")[0]).toContain(value);
  }
  expect(solution).toContain("45° < θ/2 < 90°");
  expect(criteria).toContain("five exact values");
});

it.each([
  ["initial", "2x² + 7x − 15", "10x − 3x", "2x(x + 5) − 3(x + 5)", "(2x − 3)(x + 5)"],
  ["retake", "3x² + 7x − 6", "9x − 2x", "3x(x + 3) − 2(x + 3)", "(3x − 2)(x + 3)"],
] as const)(
  "requires grouping within the two points for the Lesson 11.6 %s form",
  (form, polynomial, split, grouping, factors) => {
    const { prompt, solution, criteria } = forms["module-11-lesson-6"][form];
    expect(prompt).toContain(polynomial);
    expect(prompt).toContain("by grouping");
    expect(prompt).not.toContain(split);
    expect(solution).toContain(split);
    expect(solution).toContain(grouping);
    expect(solution).toContain(factors);
    expect(criteria.match(/1 point/g)).toHaveLength(2);
    expect(criteria).toContain("split");
    expect(criteria).toContain("common binomial");
  },
);

it("uses a rational exponent to model a cube instead of only converting radicals", () => {
  const { prompt, solution, criteria } = paper["module-10-lesson-4"];
  expect(prompt).toContain("343 cm³");
  expect(solution).toContain("6V^(2/3)");
  expect(solution).toContain("294 cm²");
  expect(criteria).toContain("square units");
  expect(prompt).toContain("∛(x²) · x^(1/6)");
  expect(solution).toContain("∛(x²) = x^(2/3)");
  expect(solution).toContain("2/3 + 1/6 = 5/6");
  expect(solution).toContain("x^(5/6)");
  expect(criteria).toMatch(/reverse conversion.*product rule/);
});

it("uses angle measures alone for the separate side order in Lesson 4.5", () => {
  const { prompt, solution, criteria } = paper["module-4-lesson-5"];
  expect(prompt).toContain("Find sin A, cos A and tan A");
  expect(prompt).toMatch(/triangle DEF.*35°.*90°.*55°.*shortest to longest/i);
  expect(solution).toContain("EF < DE < DF");
  expect(solution).toContain("sin A = 12/13");
  expect(criteria).toMatch(/side order separately/i);
});

it("compares an impossible equation with a universal inequality in Lesson 9.9", () => {
  const { prompt, solution, criteria } = paper["module-9-lesson-9"];
  expect(prompt).toContain("|2x + 4| < 6");
  expect(prompt).toContain("3|x + 2| + 5 = 2");
  expect(prompt).toContain("3|x + 2| + 5 > 2");
  expect(solution).toContain("−5 < x < 1");
  expect(solution).toMatch(/\|x \+ 2\| = −1.*no real solution/i);
  expect(solution).toMatch(/\|x \+ 2\| > −1.*every real/i);
  expect(criteria).toMatch(/negative bound.*separately/i);
});
