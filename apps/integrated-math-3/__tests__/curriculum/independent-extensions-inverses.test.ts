// @vitest-environment node
import { expect, it } from "vitest";
import { inverseExtensions } from "@/curriculum/independent-extensions-inverses";
import { lesson42Examples } from "@/curriculum/lesson-4-2-revised";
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
