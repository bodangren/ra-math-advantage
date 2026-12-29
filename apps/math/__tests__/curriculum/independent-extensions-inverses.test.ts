// @vitest-environment node
import { expect, it } from "vitest";
import { inverseExtensions } from "@/curriculum/im3/independent-extensions-inverses";
import { lesson42Examples } from "@/curriculum/im3/lesson-4-2-revised";
import { lesson61Examples } from "@/curriculum/im3/lesson-6-1-revised";
import { lesson63Examples } from "@/curriculum/im3/lesson-6-3-revised";
import { graphSteps } from "@/lib/activities/graph-review";
import { laterChecks } from "@/lib/activities/later-checks";
import { parseLogarithmicFunction } from "@/lib/activities/logarithmic-function";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

function check(number: number, entries: (number | string)[], coordinates?: number[][]) {
  const practice = inverseExtensions["4.2-" + number].practice;
  expect(practice.fields).toHaveLength(entries.length);
  const answers = Object.fromEntries(
    practice.fields.map(({ id, options }, i) => {
      if (options) expect(options).toContain(entries[i]);
      return [id, String(entries[i])];
    }),
  );
  const plot = coordinates?.map(([x, y]) => ({ x, y }));
  const missed = (changes: Record<string, unknown>) =>
    gradeLesson11Practice(practice, { ...answers, ...(plot && { plot }), ...changes }, true)
      .filter((part) => !part.isCorrect)
      .map((part) => part.partId);
  expect(missed({})).toEqual([]);
  for (const { id } of practice.fields) expect(missed({ [id]: "12345" })).toEqual([id]);
  if (plot) {
    expect(missed({ plot: plot.slice(1) })).toEqual(["plot"]);
    for (const { x, y } of plot) {
      expect(x).toBeGreaterThanOrEqual(practice.graph!.domain[0]);
      expect(x).toBeLessThanOrEqual(practice.graph!.domain[1]);
      expect(y).toBeGreaterThanOrEqual(practice.graph!.range[0]);
      expect(y).toBeLessThanOrEqual(practice.graph!.range[1]);
    }
  }
  return missed;
}

it.each([7, 8, 9, 10, 11, 12, 13, 14, 15])(
  "keeps each earlier check and tool for example %i",
  (number) => {
    const { after, practice } = inverseExtensions["4.2-" + number];
    expect(after).toBe(Math.floor((number - 7) / 2) + 1);
    const parent = lesson42Examples[after - 1].independent;
    const parts = (p: typeof practice) =>
      gradeLesson11Practice(p, {}, true).map(({ partId }) => partId);
    expect(parts(practice)).toEqual(parts(parent));
    const props = publicLesson11Practice(practice);
    expect(props.prompt).not.toBe(parent.prompt);
    expect(JSON.stringify(props)).not.toMatch(/"(answer|polynomial|expectedPoints)"\s*:/);
    expect(props.graph?.coordinateEntry).toBe(parent.graph?.coordinateEntry);
    expect(props.graph?.polygonSizes).toEqual(parent.graph?.polygonSizes);
    expect(props.graph?.functionFields).toEqual(parent.graph?.functionFields);
    expect(props.graph?.restrictedFunctions).toEqual(parent.graph?.restrictedFunctions);
    expect(props.graph?.functions).toEqual(parent.graph?.functions);
  },
);

it.each([
  [
    7,
    [
      [-7, 1],
      [-1, 1],
      [-3, 5],
      [-6, 5],
    ],
  ],
  [
    8,
    [
      [1, -7],
      [1, -3],
      [6, -2],
      [6, -8],
    ],
  ],
] as const)("requires both ordered trapezoids for %i", (number, original) => {
  const reflected = original.map(([x, y]) => [y, x]);
  const plot = [...original.map((p) => [...p]), ...reflected];
  const missed = check(number, reflected.flat(), plot);
  expect(missed({ plot: plot.reverse().map(([x, y]) => ({ x, y })) })).toEqual(["plot"]);
});

it("accepts reordered expanded lines and exact fractions", () => {
  const first = check(
    9,
    ["x=3y-5", "-5+3x", "x/3+5/3"],
    [
      [0, -5],
      [3, 4],
      [-5, 0],
      [4, 3],
    ],
  );
  expect(first({ "inverse-function": "x/3-5/3" })).toEqual(["inverse-function"]);
  const second = check(
    10,
    ["x=1-4y", "-4x+1", "1/4-x/4"],
    [
      [-1, 5],
      [2, -7],
      [5, -1],
      [-7, 2],
    ],
  );
  expect(second({ "inverse-function": "−0.25x+0.25" })).toEqual([]);
});

it.each([
  [11, 5, "x-5", "+5"],
  [12, -5, "x+5", "-5"],
] as const)(
  "requires the decreasing branch and closed domains for %i",
  (number, shift, inside, term) => {
    const root = "sqrt(" + inside + ")";
    const original = [-2, -1, 0].map((x) => [x, x * x + shift]);
    const missed = check(
      number,
      [
        "x=y²" + term,
        "±√(" + inside + ")",
        "−(√(" + inside + "))",
        "(−∞,0]",
        "[" + shift + ",∞)",
        "x^2" + term,
      ],
      [...original, ...original.map(([x, y]) => [y, x])],
    );
    expect(
      missed({
        "inverse-relation": "-" + root + ", " + root,
        "inverse-domain": "x>=" + shift,
        "original-domain": "x≤0",
      }),
    ).toEqual([]);
    expect(missed({ "inverse-relation": "+/-" + root })).toEqual([]);
    expect(
      missed({
        "inverse-relation": root,
        "inverse-function": root,
        "original-domain": "x<0",
        "inverse-domain": "x>" + shift,
      }),
    ).toEqual(["inverse-relation", "inverse-function", "original-domain", "inverse-domain"]);
  },
);

it.each([
  [13, "QUADRATIC", 5, 8, "x=5y+8", "x/5-8/5"],
  [14, "REFLECTED", 6, -5, "x=6y-5", "x/6+5/6"],
] as const)(
  "maps the table to letter numbers in order and checks each return value for %i",
  (number, word, m, b, equation, inverse) => {
    const letters = [...word].map((letter) => letter.charCodeAt(0) - 64);
    const codes = letters.map((x) => m * x + b);
    const { fields, table } = inverseExtensions["4.2-" + number].practice;
    expect(table?.rows).toEqual(
      codes.map((code, i) => ({ input: "Code " + code, fieldId: fields[i + 2].id })),
    );
    const missed = check(number, [
      equation,
      inverse,
      ...letters,
      ...codes,
      word.toLowerCase(),
      "Code to letter number",
    ]);
    expect(missed({ message: "FUNCTIONS", "inverse-meaning": "Letter number to code" })).toEqual([
      "message",
      "inverse-meaning",
    ]);
  },
);

it("checks the identity and domain in both directions", () => {
  const missed = check(15, ["x", "x", "ℝ", "(-∞,+∞)", "Yes"]);
  expect(missed({ "domain-g": "x≥0", "inverse-conclusion": "No" })).toEqual([
    "domain-g",
    "inverse-conclusion",
  ]);
});

function logCheck(key: string, after: number, answers: Record<string, unknown>) {
  const { practice, after: parent } = inverseExtensions[key];
  expect(parent).toBe(after);
  const lesson = key.split("-")[0];
  const source = (lesson === "6.1" ? lesson61Examples : lesson63Examples)[after - 1].independent;
  const props = publicLesson11Practice(practice);
  expect(props.prompt).not.toBe(source.prompt);
  expect(JSON.stringify(props)).not.toMatch(/"(answer|expectedPoints|hint)":|#\d|worksheet/i);
  expect(practice.fields.map(({ id, answerFormat }) => [id, answerFormat])).toEqual(
    source.fields.map(({ id, answerFormat }) => [id, answerFormat]),
  );
  const steps = after === 4 ? graphSteps["6.1-4"] : laterChecks[lesson + "-" + after];
  const grade = (values: Record<string, unknown>) => gradeLesson11Practice(practice, values, true);
  expect(
    grade({})
      .map((p) => p.partId)
      .sort(),
  ).toEqual(Object.keys(steps).sort());
  const missed = (changes: Record<string, unknown>) =>
    grade({ ...answers, ...changes })
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(missed({})).toEqual([]);
  for (const id of Object.keys(steps)) expect(missed({ [id]: "999" })).toEqual([id]);
  return { props, missed };
}

it.each([
  ["6.1-9", 750, 1.06],
  ["6.1-10", 1200, 1.03],
] as const)("checks division and the inverse model independently in %s", (key, start, base) => {
  const ratio = "A/" + start;
  const { props, missed } = logCheck(key, 4, {
    "independent-44-divide": base + "^x=" + ratio,
    "independent-44-solution": "x=log_(" + base + ")(" + ratio + ")",
    "independent-44-base": base,
    "independent-44-argument": ratio,
    "independent-44-exponent": "x",
  });
  expect(props.prompt).toContain("A=" + start + "(" + base + ")^x");
  expect(props.fields?.[0].label).toContain(String(start));
  for (const log of ["ln", "log"]) {
    const quotient = log + "(" + ratio + ")/" + log + "(" + base + ")";
    expect(missed({ "independent-44-solution": quotient + "=x" })).toEqual([]);
  }
  expect(missed({ "independent-44-divide": "A-" + start + "=" + base + "^x" })).toEqual([
    "independent-44-divide",
  ]);
  expect(missed({ "independent-44-solution": "x=log(" + base + ")/log(" + ratio + ")" })).toEqual([
    "independent-44-solution",
  ]);
});

it("draws one decreasing and one increasing logarithm and grades five distinct points", () => {
  const plot = [
    { x: 8, y: -1 },
    { x: 1, y: 0 },
    { x: 0.125, y: 1 },
    { x: 0.2, y: -1 },
    { x: 5, y: 1 },
  ];
  const { props, missed } = logCheck("6.1-11", 5, {
    "independent-25-rule": "-log_8(x)",
    "independent-27-rule": "g(x)=log_5(x)",
    domain: "(0,∞)",
    range: "ℝ",
    asymptote: "x=0",
    "x-intercept": "1",
    "y-intercept": "none",
    "first-direction": "decreasing",
    "second-direction": "increasing",
    "first-left": "+∞",
    "first-right": "−∞",
    "second-left": "-∞",
    "second-right": "∞",
    plot,
  });
  expect(props.prompt).toContain("log_{1/8}");
  expect(props.prompt).toContain("log_5");
  expect(props).toMatchObject({
    plot: true,
    pointCount: 5,
    graph: {
      coordinateEntry: true,
      logarithmicFunctions: [
        { fieldId: "independent-25-rule" },
        { fieldId: "independent-27-rule" },
      ],
    },
  });
  for (const { x, y } of plot) {
    const rule = x === 8 || x === 0.125 ? "log_(1/8)(x)" : "log_5(x)";
    expect(parseLogarithmicFunction(rule)?.evaluate(x)).toBeCloseTo(y);
    expect(x).toBeLessThan(props.graph!.domain[1]);
    expect(x).toBeGreaterThan(props.graph!.domain[0]);
  }
  expect(missed({ domain: "(0,+∞)", range: "(-∞,+∞)", "y-intercept": "DNE" })).toEqual([]);
  expect(
    missed({ "independent-25-rule": "log_8(x)", plot: [...plot.slice(0, 4), plot[1]] }),
  ).toEqual(["independent-25-rule", "plot"]);
  expect(missed({ "first-left": "-∞", "second-left": "+∞" })).toEqual([
    "first-left",
    "second-left",
  ]);
});

it.each([
  ["6.3-7", 7, 3, 2, 90, "1.4375"],
  ["6.3-8", 4, 5, 3, 72, "1.2170"],
] as const)(
  "uses the whole exponent and checks the rounded solution in %s",
  (key, base, a, b, target, solution) => {
    const exponent = "(" + a + "x-" + b + ")";
    const ratio = "log(" + target + ")/log(" + base + ")";
    const { props, missed } = logCheck(key, 3, {
      "independent-12-log-equation": "log(" + target + ")=log(" + base + "^" + exponent + ")",
      "independent-12-power-property": exponent + "*log(" + base + ")=log(" + target + ")",
      "independent-12-isolate": "x=(" + ratio + "+" + b + ")/" + a,
      "independent-12-solution": solution,
    });
    expect(props.prompt).toContain(base + "^{" + a + "x-" + b + "}=" + target);
    expect(((b + Math.log10(target) / Math.log10(base)) / a).toFixed(4)).toBe(solution);
    expect(missed({ "independent-12-isolate": "x=(" + b + "+" + ratio + ")/" + a })).toEqual([]);
    expect(
      missed({
        "independent-12-isolate":
          "x=(log(" + target + ")+" + b + "log(" + base + "))/(" + a + "log(" + base + "))",
      }),
    ).toEqual([]);
    expect(
      missed({
        "independent-12-power-property": a + "x-" + b + "log(" + base + ")=log(" + target + ")",
      }),
    ).toEqual(["independent-12-power-property"]);
    expect(missed({ "independent-12-solution": Number(solution) + 0.0001 })).toEqual([
      "independent-12-solution",
    ]);
  },
);

it("keeps the argument below one and the base above one in change of base", () => {
  const { props, missed } = logCheck("6.3-9", 5, {
    "independent-26-change-base": "log(.60)/log(3)=log_3(.6)",
    "independent-26-common-logs": "log(0.6)/log(3)",
    "independent-26-numerator": Math.log10(0.6).toFixed(8),
    "independent-26-denominator": Math.log10(3).toFixed(8),
    "independent-26-value": "-0.4650",
  });
  expect(props.prompt).toContain("log_3");
  expect(props.prompt).toContain("0.6");
  expect(missed({ "independent-26-common-logs": "log_10(0.6)/log_10(3)" })).toEqual([]);
  expect(missed({ "independent-26-common-logs": "log(3)/log(0.6)" })).toEqual([
    "independent-26-common-logs",
  ]);
  expect(
    missed({ "independent-26-numerator": "0.22184875", "independent-26-value": "0.4650" }),
  ).toEqual(["independent-26-numerator", "independent-26-value"]);
});
