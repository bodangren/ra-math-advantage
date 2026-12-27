// @vitest-environment node
import { expect, it } from "vitest";
import { powerExtensions } from "@/curriculum/im3/independent-extensions-powers";
import { lesson21Examples } from "@/curriculum/im3/lesson-2-1-revised";
import { earlyChecks } from "@/lib/activities/early-checks";
import { polynomialSteps } from "@/lib/activities/polynomial-review";
import {
  gradeLesson11Practice,
  lesson11TableInputs,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

function exercise(n: number, after: number) {
  const extension = powerExtensions["2.1-" + n];
  expect(extension.after).toBe(after);
  const source = lesson21Examples[after - 1].independent;
  const { practice } = extension;
  const props = publicLesson11Practice(practice);
  expect(props.prompt).not.toBe(source.prompt);
  expect(JSON.stringify(props)).not.toMatch(/"(answer|expectedPoints|hint)":/);
  const ids = source.fields.map((f) => f.id);
  expect(props.fields?.map((f) => f.id)).toEqual(ids);
  const checks = after === 1 ? polynomialSteps["2.1-1"] : earlyChecks["2.1-" + after];
  const grade = (answers: Record<string, unknown>) =>
    gradeLesson11Practice(practice, answers, true);
  expect(grade({}).map((p) => p.partId)).toEqual(Object.keys(checks));
  const missed = (answers: Record<string, unknown>) =>
    grade(answers)
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  return { props, ids, missed };
}

it.each([
  [7, 1, "5x^6", ["5", "6", "+∞", "positive infinity", "ℝ", "[0,∞)"]],
  [8, 1, "-4x^7", ["-4", "7", "+infinity", "−∞", "(-∞,+∞)", "all real numbers"]],
  [11, 3, "(2x^3-1)(-5x^2+3x)", ["7", "-9", "5", "-10", "no", "two variables", "4", "11"]],
  [
    12,
    3,
    "(4x^2+1)(3x^5-2)",
    ["3", "8", "7", "12", "not a polynomial in one variable", "contains m and n", "8", "−13"],
  ],
] as const)("checks the signed leading terms in 2.1-%i", (n, after, given, values) => {
  const { props, ids, missed } = exercise(n, after);
  expect(props.prompt).toContain(given);
  expect(values).toHaveLength(ids.length);
  const answers = Object.fromEntries(ids.map((id, i) => [id, values[i]]));
  expect(missed(answers)).toEqual([]);
  for (const id of ids) expect(missed({ ...answers, [id]: "999" })).toEqual([id]);
  if (after === 1) {
    expect(missed({ ...answers, "left-end": "-∞" })).toEqual(["left-end"]);
    expect(missed({ ...answers, range: "(-∞,0]" })).toEqual(["range"]);
  } else {
    expect(missed({ ...answers, "c-classification": "yes", "c-reason": "1" })).toEqual([
      "c-classification",
      "c-reason",
    ]);
    expect(missed({ ...answers, "c-classification": "no", "c-reason": "2" })).toEqual([]);
  }
});

it.each([
  [9, 5, "R"],
  [10, 7, "P"],
] as const)("checks all offset pairs and graph labels in 2.1-%i", (n, a, symbol) => {
  const { props, missed } = exercise(n, 2);
  expect(props.prompt).toContain(symbol + "(x)=" + a + "x^2");
  expect(props.quadraticTable).toEqual({ a, b: 0, c: 0 });
  expect(props.plot).toBe(true);
  const graph = props.graph!;
  expect(graph.axisLabels).toEqual(["Flow x (L/s)", "Pressure " + symbol + " (kPa)"]);
  expect(graph.coordinateEntry).toBe(true);
  for (const [small, large] of [
    [1, 2],
    [1, 3],
    [2, 3],
  ]) {
    const inputs = [-large, -small, 0, small, large];
    const plot = inputs.map((x) => ({ x, y: a * x * x }));
    for (const { x, y } of plot) {
      expect(x > graph.domain[0] && x < graph.domain[1]).toBe(true);
      expect(y > graph.range[0] && y < graph.range[1]).toBe(true);
    }
    const table = plot.map((p) => String(p.y));
    const correct = {
      axis: "x=0",
      "formal-domain": "ℝ",
      "context-domain": "x ≥ 0",
      range: symbol + "(x) ≥ 0",
      inputs: inputs.map(String),
      table,
      plot,
    };
    for (const offsets of [
      [small, large],
      [large, small],
    ]) {
      expect(lesson11TableInputs(correct.axis, offsets)).toEqual(inputs);
      expect(missed({ ...correct, offsets })).toEqual([]);
    }
    const good = { ...correct, offsets: [small, large] };
    expect(
      missed({
        ...good,
        axis: "0",
        "formal-domain": "(-∞,+∞)",
        "context-domain": "[0,+∞)",
        range: "[0,∞)",
      }),
    ).toEqual([]);
    expect(missed({ ...good, "context-domain": "x>0" })).toEqual(["context-domain"]);
    expect(missed({ ...good, "formal-domain": "[0,∞)" })).toEqual(["formal-domain"]);
    expect(missed({ ...good, range: "ℝ" })).toEqual(["range"]);
    expect(missed({ ...good, table: ["999", ...table.slice(1)] })).toEqual(["table"]);
    expect(missed({ ...good, plot: plot.slice(1) })).toEqual(["plot"]);
    expect(missed({ ...good, inputs: inputs.slice(1) })).toContain("inputs");
    expect(missed({ ...good, axis: "1" })).toContain("axis");
    expect(missed({ ...good, offsets: [small, small] })).toContain("offsets");
  }
});
