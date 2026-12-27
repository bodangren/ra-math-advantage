// @vitest-environment node
import { expect, it } from "vitest";
import { graphExtensions } from "@/curriculum/im3/independent-extensions-graphs";
import { lesson11Examples } from "@/curriculum/im3/lesson-1-1-revised";
import { lesson13Examples } from "@/curriculum/im3/lesson-1-3-revised";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

const sources: [string, number][] = [
  ["1.1-7", 1],
  ["1.1-8", 1],
  ["1.1-9", 2],
  ["1.1-10", 2],
  ["1.1-11", 4],
  ["1.1-12", 4],
  ["1.1-13", 5],
  ["1.1-14", 5],
  ["1.3-8", 1],
  ["1.3-9", 1],
];

function missed(key: string, answers: Record<string, unknown>) {
  return gradeLesson11Practice(graphExtensions[key].practice, answers, true)
    .filter((p) => !p.isCorrect)
    .map((p) => p.partId);
}

it.each(sources)(
  "keeps the original scored steps and hides the answer key for %s",
  (key, after) => {
    const lesson = key.startsWith("1.1-") ? lesson11Examples : lesson13Examples;
    const source = lesson.find((example) => example.number === after)!.independent;
    const { practice, after: parent } = graphExtensions[key];
    expect(parent).toBe(after);
    expect(practice.prompt).not.toBe(source.prompt);
    expect(missed(key, {})).toEqual(gradeLesson11Practice(source, {}, true).map((p) => p.partId));
    const props = publicLesson11Practice(practice);
    expect(props.fields?.every((field) => !("answer" in field))).toBe(true);
    expect(props.graph ?? {}).not.toHaveProperty("expectedPoints");
    expect(props.plot).toBe(publicLesson11Practice(source).plot);
  },
);

it.each([
  ["1.1-7", -3, 5, -1],
  ["1.1-8", 2, 7, -2],
] as const)(
  "accepts every allowed offset order and fits the points in the graph for %s",
  (key, h, k, a) => {
    const { practice } = graphExtensions[key];
    const graph = practice.graph!;
    expect(practice.quadraticTable).toEqual({ a, b: -2 * a * h, c: a * h * h + k });
    for (const [u, v] of [
      [1, 2],
      [1, 3],
      [2, 3],
    ]) {
      const inputs = [h - v, h - u, h, h + u, h + v];
      const plot = inputs.map((x) => ({ x, y: a * (x - h) ** 2 + k }));
      for (const { x, y } of plot) {
        expect(x > graph.domain[0] && x < graph.domain[1]).toBe(true);
        expect(y > graph.range[0] && y < graph.range[1]).toBe(true);
      }
      const table = plot.map((p) => String(p.y));
      const correct = {
        axis: "x=" + h,
        vertex: "(" + h + "," + k + ")",
        domain: "ℝ",
        range: "(−∞," + k + "]",
        offsets: [u, v],
        inputs: inputs.map(String),
        table,
        plot,
      };
      expect(missed(key, correct)).toEqual([]);
      expect(missed(key, { ...correct, offsets: [v, u], range: "y ≤ " + k })).toEqual([]);
      expect(missed(key, { ...correct, range: "y ≥ " + k })).toEqual(["range"]);
      expect(missed(key, { ...correct, plot: plot.slice(1) })).toEqual(["plot"]);
      expect(missed(key, { ...correct, table: ["999", ...table.slice(1)] })).toEqual(["table"]);
      expect(missed(key, { ...correct, inputs: inputs.slice(1) })).toContain("inputs");
      expect(missed(key, { ...correct, offsets: [u, u] })).toContain("offsets");
    }
  },
);

it.each([
  ["1.1-9", -2, 6, -2, 1, 3, "s", "6>3"],
  ["1.1-10", 2, -3, -7, -1, -1, "r", "-3<-1"],
] as const)(
  "requires the reflected point and both maxima for %s",
  (key, h, k, b, redX, redY, greater, inequality) => {
    const graph = publicLesson11Practice(graphExtensions[key].practice).graph!;
    expect(graph.points).toContainEqual({ x: redX, y: redY });
    for (const { x, y } of graph.points!) expect(y).toBe(redY - (x - redX) ** 2);
    const plot = [
      { x: 0, y: b },
      { x: 2 * h, y: b },
      { x: h, y: k },
    ];
    const correct = {
      "s-reflection": "(" + 2 * h + "," + b + ")",
      "r-maximum": redY,
      "s-maximum": k,
      greater,
      evidence: inequality,
      plot,
    };
    expect(missed(key, correct)).toEqual([]);
    expect(missed(key, { ...correct, plot: [plot[0], plot[0], plot[2]] })).toEqual(["plot"]);
    expect(missed(key, { ...correct, greater: greater === "s" ? "r" : "s" })).toEqual(["greater"]);
    expect(missed(key, { ...correct, evidence: redY + "=" + k })).toEqual(["evidence"]);
  },
);

it.each([
  ["1.1-11", 50, 5, "-9"],
  ["1.1-12", -29, 1, "5"],
  ["1.1-13", -4, 14, "3"],
  ["1.1-14", 4, 0, "-1/2"],
] as const)(
  "checks each endpoint separately and uses the interval length for %s",
  (key, left, right, rate) => {
    const correct = { "left-output": left, "right-output": right, "average-rate": rate };
    expect(missed(key, correct)).toEqual([]);
    expect(missed(key, { ...correct, "average-rate": right - left })).toEqual(["average-rate"]);
    expect(missed(key, { ...correct, "left-output": right })).toEqual(["left-output"]);
  },
);

it.each([
  ["1.3-8", 432, 12, 3],
  ["1.3-9", 704, 8, 11],
] as const)("requires the principal root and largest square factor for %s", (key, n, k, r) => {
  expect(k * k * r).toBe(n);
  expect(graphExtensions[key].practice.prompt).toContain(String(n));
  const correct = {
    "square-factor": k * k,
    "imaginary-unit": "i",
    "imaginary-coefficient": k,
    "radical-factor": r,
  };
  expect(missed(key, correct)).toEqual([]);
  expect(missed(key, { ...correct, "imaginary-unit": "-i" })).toEqual(["imaginary-unit"]);
  expect(missed(key, { ...correct, "square-factor": 4 })).toEqual(["square-factor"]);
});
