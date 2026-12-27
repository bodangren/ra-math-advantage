import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const read = (file: string) => readFileSync("curriculum/precalc/" + file, "utf8");
const { periods } = JSON.parse(read("implementation/class-period-packages/unit-3.json"));
const phases = (day: number): Record<string, string> => periods[day - 1].dailyPhases;
const plan = read("unit-3-class-period-plan.md");

it("provides a complete cycle and the missing values for periodic compositions", () => {
  expect(phases(1).scaffoldedExamples).toMatch(/line segments.*\(0, 2\).*\(3, 8\).*\(6, 2\)/);
  expect(phases(1).independentPractice).toContain("(3, 9), (5, 12)");
  const table = phases(2).guidedPractice;
  expect(table).toContain("w(4) = 9");
  expect(table).toContain("w(w(8))");
  expect(table).toContain("integer k");
  const task = phases(2).independentPractice;
  for (const input of [0, 3, 7]) expect(task).toContain("g(" + input + ") =");
  expect(task).toContain("g(g(10))");
});

it("builds the special right triangles and identifies each reflection", () => {
  expect(phases(4).independentPractice).toMatch(/origin.*[xy]-axis|[xy]-axis.*origin/);
  expect(phases(7).warmUp).toMatch(/altitude/i);
  expect(phases(7).warmUp).not.toContain("inscribed");
  expect(phases(7).exitEvidence).toContain("sin(4π/3)");
});

it("uses neighboring extrema, a signed slope and consecutive quarter cycles", () => {
  expect(phases(11).guidedPractice).toMatch(/more negative.*steeper/);
  for (const day of [11, 13, 14]) expect(phases(day).scaffoldedExamples).toContain("next minimum");
  expect(phases(15).independentPractice).toContain("consecutive quarter");
  const example = phases(15).scaffoldedExamples;
  expect(example).toContain("5 sin(πt/6 + π/6) + 11");
  for (const [t, height] of [[2, 16], [5, 11], [8, 6], [11, 11], [14, 16]]) {
    expect(5 * Math.sin((Math.PI * (t + 1)) / 6) + 11).toBeCloseTo(height);
  }
  expect(phases(16).topicIntroduction).toContain("−c/b");
});

it("keeps vertical clearance, horizontal position and the fitted seasonal model distinct", () => {
  expect(phases(17).warmUp).toMatch(/lowest.*4 inches/);
  expect(phases(17).guidedPractice).toMatch(/horizontal.*right/i);
  const example = phases(18).scaffoldedExamples;
  expect(example).toContain("3.209 cos((π/6)(t − 0.729)) + 8.413");
  const prediction = 3.209 * Math.cos((Math.PI / 6) * (6 - 0.729)) + 8.413;
  expect(example).toContain(prediction.toFixed(2) + " hours");
  expect(phases(18).independentPractice).toContain("3.2 cos(0.52(t − 1)) + 8.3");
  expect(phases(20).guidedPractice).toMatch(/center.*above/i);
  expect(phases(21).independentPractice).toMatch(/hours.*(height|feet|meters)/i);
});

it("keeps the sign chart in order and distinguishes exclusions from zeros", () => {
  expect(phases(28).scaffoldedExamples).toContain("π < θ < 7π/6 or 11π/6 < θ < 2π");
  expect(phases(28).guidedPractice).toContain("π + 2kπ");
  expect(phases(31).topicIntroduction).toContain("cot(π/2) = 0");
  expect(phases(33).scaffoldedExamples).toMatch(/sin x ≠ 0.*cos x ≠ 0/);
  expect(phases(34).guidedPractice).toContain("sin x/(1 − sin²x)");
  expect(phases(35).independentPractice).toMatch(/domain/i);
});

it("distinguishes signed radius, cardioids, dimples and convex curves", () => {
  expect(phases(37).topicIntroduction).toContain("|r|");
  expect(phases(39).topicIntroduction).not.toMatch(/never sketch|only in multiple choice/);
  expect(phases(40).topicIntroduction).toContain("|b| < |a| < 2|b|");
  expect(phases(40).guidedPractice).toMatch(/2 \+ 2 cos\(θ\).*2 − 2 cos\(θ\)/);
  expect(phases(41).scaffoldedExamples).toContain("−6, −3√2, 0");
  expect(phases(41).guidedPractice).toContain("−6, 0, 6");
  expect(phases(42).independentPractice).toMatch(/separate|independent/);
});

it("collects work on all three unit strands before the final assessment", () => {
  expect(phases(44).independentPractice).toMatch(/π.*sin|cos.*π/);
  expect(phases(45).exitEvidence).toMatch(/period|amplitude/i);
  expect(phases(45).exitEvidence).toContain("sin");
  expect(phases(45).exitEvidence).toMatch(/polar|petal|radius/i);
});

it("uses all four actual test days and the quiz day in the plan", () => {
  const window = plan.split("## Assessment Windows")[1].split("## Period-by-Period Plan")[0];
  for (const day of [12, 22, 30, 36, 47]) {
    const { cedScope } = periods[day - 1].nonInstructionArtifact;
    const row = window.split("\n").find((line) => line.endsWith("| " + day + " |"));
    expect(row).toContain(cedScope);
  }
  expect(periods[11].nonInstructionArtifact.evidence).toContain("3.1.B");
});

it("asks for a graph and a separate description of the same periodic motion", () => {
  expect(phases(3).independentPractice).toMatch(/3\.1\.A.*[Ss]ketch two cycles/);
  expect(phases(3).independentPractice).toMatch(/height increases.*rate of change increases/);
  expect(periods[2].competencyTarget.learningObjectiveFamily).toBe("3.1.B");
});

it("builds tangent from slopes before checking its features and transformations", () => {
  expect(phases(23).independentPractice).toMatch(/unit circle.*slope table.*graph/i);
  expect(phases(23).independentPractice).toMatch(/3\.8\.B.*period.*asymptotes/);
  expect(periods[23].competencyTarget.learningObjectiveFamily).toBe("3.8.C");
  expect(phases(24).independentPractice).toMatch(/transformations.*5 tan\(\(θ − π\)\/4\) − 2/);
  expect(periods[29].nonInstructionArtifact.evidence).toContain("3.8.B");
});

it("checks both sum identities, rewriting an equation and excluding invalid roots", () => {
  expect(periods[33].competencyTarget.learningObjectiveFamily).toBe("3.12.B");
  const task = phases(34).independentPractice;
  expect(task).toMatch(/sin\(5x\).*cos\(4x\)/);
  expect(task).toMatch(/3\.12\.C.*cos\(2x\) = cos x.*original equation/);
  expect(periods[34].competencyTarget.learningObjectiveFamily).toContain("3.12.C");
  expect(phases(35).independentPractice).toMatch(/tan x · csc x = 1.*original equation/);
});
