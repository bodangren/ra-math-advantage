// @vitest-environment node
import { expect, it } from "vitest";
import { modelExtensions } from "@/curriculum/im3/independent-extensions-models";
import { lesson51Examples } from "@/curriculum/im3/lesson-5-1-revised";
import { lesson55Examples } from "@/curriculum/im3/lesson-5-5-revised";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

const sources: [string, number][] = [
  ["5.1-9", 1],
  ["5.1-10", 1],
  ["5.1-11", 3],
  ["5.1-12", 3],
  ["5.1-13", 4],
  ["5.1-14", 5],
  ["5.1-15", 5],
  ["5.1-16", 6],
  ["5.1-17", 6],
  ["5.1-18", 8],
  ["5.1-19", 8],
  ["5.5-3", 1],
];

function check(key: string, entries: (number | string)[], plot?: { x: number; y: number }[]) {
  const practice = modelExtensions[key].practice;
  expect(practice.fields).toHaveLength(entries.length);
  const answers = Object.fromEntries(
    practice.fields.map(({ id, options }, i) => {
      if (options) expect(options, id).toContain(entries[i]);
      return [id, String(entries[i])];
    }),
  );
  const missed = (changes: Record<string, unknown>) =>
    gradeLesson11Practice(practice, { ...answers, ...(plot && { plot }), ...changes }, true)
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(missed({})).toEqual([]);
  for (const { id } of practice.fields) expect(missed({ [id]: "9999" })).toEqual([id]);
  if (plot) expect(missed({ plot: plot.slice(1) })).toEqual(["plot"]);
  return missed;
}

it.each(sources)(
  "preserves the source steps and graph tools for %s without sending keys",
  (key, after) => {
    const lesson = key.startsWith("5.1-") ? lesson51Examples : lesson55Examples;
    const parent = lesson[after - 1].independent;
    const { practice, after: source } = modelExtensions[key];
    expect(source).toBe(after);
    const parts = (p: typeof practice) =>
      gradeLesson11Practice(p, {}, true).map((part) => part.partId);
    expect(parts(practice)).toEqual(parts(parent));
    const props = publicLesson11Practice(practice);
    expect(props.prompt).not.toBe(parent.prompt);
    expect(props.fields?.every((field) => !("answer" in field))).toBe(true);
    expect(props.graph ?? {}).not.toHaveProperty("expectedPoints");
    expect(props.table).toEqual(parent.table);
    expect(props.graph?.coordinateEntry).toBe(parent.graph?.coordinateEntry);
    expect(props.graph?.restrictedFunctions).toEqual(parent.graph?.restrictedFunctions);
    expect(props.graph?.exponentialFunctions).toEqual(parent.graph?.exponentialFunctions);
    expect(props.plot).toBe(publicLesson11Practice(parent).plot);
  },
);

it.each([
  ["5.1-9", 4],
  ["5.1-10", 9 / 5],
  ["5.1-16", 3 / 4],
  ["5.1-17", 2 / 5],
] as const)("plots exact and rounded powers of %s", (key, base) => {
  const plot = [-2, -1, 0, 1, 2].map((x) => ({ x, y: base ** x }));
  const growth = base > 1;
  const entries = [
    base + "^x",
    ...plot.map(({ y }) => y),
    "ℝ",
    "y>0",
    "(0,1)",
    ...(growth ? ["increasing"] : []),
    "y=0",
    ...(growth ? ["0", "∞"] : ["∞", "0"]),
  ];
  const missed = check(key, entries, plot);
  expect(missed({ rule: 1 / base + "^x" })).toEqual(["rule"]);
  const rounded = plot.map(({ x, y }) => ({ x, y: Number(y.toFixed(2)) }));
  const table = Object.fromEntries(
    modelExtensions[key].practice.table!.rows.map(({ fieldId }, i) => [fieldId, rounded[i].y]),
  );
  expect(missed({ ...table, plot: rounded })).toEqual([]);
  expect(
    missed({ ...table, plot: rounded.map((p) => (p.x === 2 ? { x: 2, y: p.y + 0.01 } : p)) }),
  ).toEqual(["plot"]);
});

it.each([
  ["5.1-11", 2, -5],
  ["5.1-12", 3, 4],
] as const)("reads a signed shift from the plotted points for %s", (key, base, k) => {
  const rule = base + "^x" + (k > 0 ? "+" : "") + k;
  const props = publicLesson11Practice(modelExtensions[key].practice);
  expect(JSON.stringify(props)).not.toContain(rule);
  expect(props.graph?.points).toContainEqual(expect.objectContaining({ x: 0, y: k + 1 }));
  for (const p of props.graph!.points!) expect(p.y).toBeCloseTo(base ** p.x + k);
  const missed = check(key, [k, rule, "ℝ", "y>" + k, k + 1, "y=" + k, k, "∞"]);
  expect(missed({ k: k + 1, range: "y≥" + k })).toEqual(["k", "range"]);
});

it("uses the annual factor for all 25 increases before rounding each price", () => {
  const plot = [0, 5, 10, 15, 20, 25].map((x) => ({
    x,
    y: Number((72.5 * 1.036 ** x).toFixed(2)),
  }));
  const missed = check(
    "5.1-13",
    [1.036, "72.5(1.036)^t", ...plot.map((p) => p.y), "$175.52", 2047],
    plot,
  );
  expect(missed({ factor: 1.04, c10: 103.27, year: 2046 })).toEqual(["factor", "c10", "year"]);
});

it("grades all three bases and their comparisons with 1 separately", () => {
  check("5.1-14", [
    0.62,
    "0<0.62<1",
    "decay",
    "13/8",
    "13/8>1",
    "growth",
    0.995,
    "0<0.995<1",
    "decay",
  ]);
  check("5.1-15", [
    1.018,
    "1.018>1",
    "growth",
    "7/16",
    "0<7/16<1",
    "decay",
    "9/4",
    "9/4>1",
    "growth",
  ]);
});

it.each([
  ["5.1-18", 3, 9, 2, 4, -2, 2, 2],
  ["5.1-19", 2, 8, 1.5, 4.5, -3, 3, 3],
] as const)(
  "uses the included endpoint once and checks both intercepts for %s",
  (key, base, shift, m, b, left, right, g) => {
    const exp = (x: number) => shift - base ** -x;
    const line = (x: number) => b - m * x;
    const peak = line(-1);
    expect(exp(-1)).toBe(peak);
    expect(exp(left)).toBe(0);
    expect(line(right)).toBe(0);
    const plot = [-3, -2, -1, 0, 1].map((x) => ({ x, y: x < -1 ? exp(x) : line(x) }));
    const missed = check(
      key,
      [
        "-(1/" + base + ")^x+" + shift,
        "-" + m + "x+" + b,
        "x<-1",
        "x≥-1",
        exp(-3),
        exp(-2),
        exp(-1),
        peak,
        b,
        line(1),
        "(-1," + peak + ")",
        "ℝ",
        "y≤" + peak,
        "(0," + b + ")",
        left,
        right,
        "increases to x = −1 then decreases",
        "positive between the zeros and negative outside",
        "maximum at x = −1 and no minimum",
        "neither even nor odd",
        "−∞",
        "−∞",
        "(0,0)",
        "ℝ",
        "y<" + g,
        "decreasing",
        "positive for x < 0 and negative for x > 0",
        "no extrema",
        "left to " + g + ", right to −∞",
        "neither even nor odd",
      ],
      plot,
    );
    expect(missed({ "exp-domain": "x≤-1", "line-domain": "x>-1" })).toEqual([
      "exp-domain",
      "line-domain",
    ]);
    expect(missed({ "zero-left": right, "zero-right": left })).toEqual(["zero-left", "zero-right"]);
  },
);

it("requires all nine observations and a feature supporting the model", () => {
  const plot = Array.from({ length: 9 }, (_, i) => ({ x: i - 4, y: (i - 4) ** 2 / 2 + 2 }));
  const missed = check("5.5-3", ["quadratic", "one turning point"], plot);
  expect(missed({ family: "linear", reason: "constant first differences" })).toEqual([
    "family",
    "reason",
  ]);
});
