import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { teacherKey } from "@/app/teacher/[course]/review/gradebook/[student]/teacherKey";

const read = (file: string) => readFileSync(file, "utf8");
const { activities } = JSON.parse(
  read("curriculum/precalc/skill-graph/projection/practice-v1-activity-map.json"),
);

const cases = [
  ["1.1", "(0,2),(3,8),(5,8),(7,0)", "water", "cyclist", "(0,0),(4,12),(6,12),(9,3)"],
  ["1.5", "p(-x)=p(x)", "q(-x)", "x^2+x", "x^2-x"],
  ["1.14", "(120+3n)/n", "riders", "concentration", "(40+3x)/(10+x)"],
  ["2.2", "E(x)=2(4)^x", "real", "halfway", "G(1.5)=81"],
  ["2.7", "g(x)=3x-2", "inner", "5-2x", "x<5/2"],
  ["2.8", "(-4,2)", "g(-3)", "(7,0)", "(0,7)"],
  ["2.13", "x>2", "x+1", "(1/4)^{x-1}", "x\\le-1"],
] as const;

it.each(cases)(
  "keeps the worked explanation, guided check and independent task for %s in sync",
  (id, example, support, prompt, answer) => {
    const unit = id[0];
    const folder = unit === "1" ? "unit-01-polynomial-rational" : "unit-02-exponential-logarithmic";
    const source = read(
      "curriculum/precalc/modules/" + folder + "/lesson-" + id.replace(".", "-") + "/lesson.md",
    );
    const [worked, guided, independent] = source
      .split(/^## .+\n\n### Section: text\n\n/gm)
      .slice(-4)
      .map((s) => s.trim());
    expect(worked).toContain(example);
    expect(guided).toContain(support);
    expect(independent).toContain(prompt);
    if (id === "2.7") {
      expect(independent).not.toMatch(/\\ln|logarithm/);
      expect(independent).toContain("1/\\sqrt{5-2x}");
    }
    expect(independent).not.toContain(answer);
    const key = (phaseTitle: string, text: string) =>
      teacherKey({
        topic: id,
        version: ["1.14", "2.13"].includes(id) ? 5 : 4,
        phaseTitle,
        prompts: [text],
      });
    expect(key("Independent Practice", independent)).toContain(answer);
    expect(key("Guided Practice", guided)).toBeTruthy();
    const seed = read("convex/seed/precalc/seed_lesson_" + id.replace(".", "_") + ".ts");
    for (const text of [worked, guided, independent]) expect(seed).toContain(JSON.stringify(text));
    if (id === "1.1") {
      expect(worked).toContain("](/water-volume.svg)");
      expect(read("public/water-volume.svg")).toContain("<desc");
      return;
    }
    const rows = activities.filter(
      (a: { nodeId: string; props: { content?: string } }) =>
        a.nodeId.startsWith("math.precalc.skill." + id + ".") &&
        typeof a.props.content === "string",
    );
    expect(rows.length).toBeGreaterThanOrEqual(2);
    for (const row of rows) {
      expect(row.srsEligible).toBe(false);
      expect(row.props.content).toBe(row.mode === "worked_example" ? worked : guided);
    }
  },
);

it("compares both models on the same interval and checks both inequality types", () => {
  const key = (n: number) =>
    read("curriculum/precalc/topics/unit-2-topic-2." + n + ".md").split("## Independent Practice Key")[1];
  expect(key(2)).toContain("L(1.5)=15");
  expect(key(2)).toContain("factor of 9");
  expect(key(13)).toContain("2<x<6");
  expect(key(13)).toContain("x\\le-1");
});

it.each(["1.11", "1.14", "2.1", "2.13", "2.15", "3.8", "3.10", "3.12", "3.14"])(
  "keeps the %s practice text aligned with the current lesson without granting credit",
  (id) => {
    const unit = id[0];
    const folder = ["polynomial-rational", "exponential-logarithmic", "trigonometric-polar"][
      Number(unit) - 1
    ];
    const lesson = read(
      "curriculum/precalc/modules/unit-0" +
        unit +
        "-" +
        folder +
        "/lesson-" +
        id.replace(".", "-") +
        "/lesson.md",
    );
    const [worked, guided] = lesson
      .split(/^## .+\n\n### Section: text\n\n/gm)
      .slice(-4)
      .map((s) => s.trim());
    const rows = activities.filter(
      (row: { nodeId: string; props: { content?: string } }) =>
        row.nodeId.startsWith("math.precalc.skill." + id + ".") &&
        typeof row.props.content === "string",
    );
    expect(rows.length).toBeGreaterThanOrEqual(2);
    for (const row of rows) {
      expect(row.srsEligible).toBe(false);
      expect(row.props.content).toBe(row.mode === "worked_example" ? worked : guided);
    }
  },
);

it("distinguishes the fitted percentage line from the supplied model and checks both residuals", () => {
  const guide = read("curriculum/precalc/topics/unit-1-topic-1.14.md");
  const years = [0, 4, 7, 13, 17, 22, 25];
  const values = [23, 28, 30.5, 36, 42, 47, 50];
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
  const slope = mean(years.map((x, i) => (x - mean(years)) * (values[i] - mean(values)))) /
    mean(years.map((x) => (x - mean(years)) ** 2));
  const prediction = mean(values) + slope * (33 - mean(years));
  const review = guide.split("## Lesson answers")[0];
  expect(review).toContain(prediction.toFixed(2));
  expect(review).toContain((55 - prediction).toFixed(2).replace("-", "−"));
  expect(review).not.toContain("The model underestimates.");
  expect(guide).toContain("55-58.78=-3.78");
});

it("divides by each input step and subtracts the fitted value from the observation", () => {
  const rates = read("curriculum/precalc/topics/unit-1-topic-1.3.md");
  expect(rates).toContain("1/1 = 3/3 = 5/5 = 1");
  expect(rates).toContain("g(x) = x − 1");
  expect(rates).not.toContain("can't determine from unequal intervals");
  const inputs = [4, 5, 6, 8, 12];
  const weights = [4.2, 4.4, 4.8, 5.1, 5.7];
  const residuals = weights.map((weight, i) => weight - (0.185 * inputs[i] + 3.545));
  expect(residuals.reduce((sum, r) => sum + r, 0)).toBeCloseTo(0);
  expect(residuals.reduce((sum, r, i) => sum + r * inputs[i], 0)).toBeCloseTo(0);
  for (const number of [13, 14]) {
    const guide = read("curriculum/precalc/topics/unit-1-topic-1." + number + ".md");
    expect(guide).toContain("0.185t + 3.545");
    expect(guide).toContain("4.4 − 4.47 = −0.07 kg");
    expect(guide).not.toContain("W(5)_predicted − W(5)_actual");
  }
});

it("distinguishes a factor over an interval from the actual change in output in Topic 2.2", () => {
  const student = read("curriculum/precalc/modules/unit-02-exponential-logarithmic/lesson-2-2/lesson.md");
  const guide = read("curriculum/precalc/topics/unit-2-topic-2.2.md");
  expect(student).toContain("y_2 / y_1 = b^{\\Delta x}");
  expect(guide).not.toContain("the change in y is b^Δx");
  expect(guide).toContain("y₂/y₁ = b^Δx");
  expect(guide).toContain("y₂ − y₁ = y₁(b^Δx − 1)");
  const outputs = [3, 6, 12];
  for (const i of [1, 2]) {
    const first = outputs[i - 1],
      last = outputs[i];
    expect(guide).toContain(last + "/" + first + " = " + last / first);
    expect(guide).toContain(last + " − " + first + " = " + (last - first));
  }
});

it("checks the four-unit shift separately from the three-unit shift in Topic 2.4", () => {
  const student = read("curriculum/precalc/modules/unit-02-exponential-logarithmic/lesson-2-4/lesson.md");
  const guide = read("curriculum/precalc/topics/unit-2-topic-2.4.md").split("## Guided Practice")[0];
  expect(student).toContain("2^{(x+4)}");
  expect(student).toContain("8 \\cdot 2^x");
  expect(guide).toContain("2^(x+4) = " + 2 ** 4 + "·2^x");
  for (const x of [0, 1, 3]) {
    const f = 2 ** (x + 4);
    const g = 8 * 2 ** x;
    expect(guide).toContain("f(" + x + ") = " + f);
    expect(guide).toContain("g(" + x + ") = " + g);
    expect(f / g).toBe(2);
  }
});

const topicGuide = (n: number) => read("curriculum/precalc/topics/unit-2-topic-2." + n + ".md");
it("checks both possible outcomes when a student reverses a composition", () => {
  const guide = topicGuide(7);
  expect(guide).not.toContain("Misconception: f(g(x)) ≠ g(f(x))");
  expect(guide).toContain("f(g(x)) = g(f(x)) = x + 5");
  expect(guide).toContain("2x + 4");
});
it("uses the right domain endpoint for a logarithm of a decreasing input", () => {
  const guide = topicGuide(11);
  expect(guide).not.toContain("the left end behavior of a log function at x → 0⁺");
  expect(guide).toContain("As x → 4⁻, log₆(4 − x) → −∞");
  expect(guide).toContain("As x → −∞, log₆(4 − x) → +∞");
});
it("keeps negative inputs in the domain of the logarithm of a square", () => {
  const notes = topicGuide(12).split("## Passwater Scaffolding Notes")[1].split("## Guided Practice")[0];
  expect(notes).toContain("For x ≠ 0, log(x²) = 2 log|x|");
  expect(notes).toContain("For x > 0");
});
it("checks the shifted model against the exact semi-log line", () => {
  const guide = topicGuide(15);
  const y = [0, 1, 2].map((x) => 2 + 2 ** x);
  expect(guide).toContain(y[1] + "/" + y[0] + " and " + y[2] + "/" + y[1]);
  expect(guide).not.toContain("would appear approximately linear");
});
