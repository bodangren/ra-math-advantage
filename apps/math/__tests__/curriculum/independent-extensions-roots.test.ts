// @vitest-environment node
import { expect, it } from "vitest";
import { rootExtensions } from "@/curriculum/im3/independent-extensions-roots";
import { lesson12Examples } from "@/curriculum/im3/lesson-1-2-revised";
import { lesson17Examples } from "@/curriculum/im3/lesson-1-7-revised";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

// Independent student responses in field order. The last entry in each row gives the plot.
const cases: [string, number, string, (number | string)[], [number, number][]][] = [
  [
    "1.2-6",
    1,
    "7-2x^2=12x+25",
    ["x²+6x+9=0", "y=2x²+12x+18", -3, 8, 2, 0, 2, 8, -3, 1, "touches"],
    [
      [-5, 8],
      [-4, 2],
      [-3, 0],
      [-2, 2],
      [-1, 8],
    ],
  ],
  [
    "1.2-7",
    1,
    "11-4x^2=-32x+75",
    ["0=4x²−32x+64", "y=4x²−32x+64", 4, 16, 4, 0, 4, 16, 4, 1, "touch"],
    [
      [2, 16],
      [3, 4],
      [4, 0],
      [5, 4],
      [6, 16],
    ],
  ],
  [
    "1.2-8",
    2,
    "−12",
    ["4-x", "x(4-x)=-12", "x²−4x−12=0", 0, -12, -16, -12, 0, "6,−2", "(−2,6)", 4, -12],
    [
      [-2, 0],
      [0, -12],
      [2, -16],
      [4, -12],
      [6, 0],
    ],
  ],
  [
    "1.2-9",
    2,
    "27",
    ["12-x", "x(12-x)=27", "x²−12x+27=0", 0, -8, -9, -8, 0, "3,9", "9,3", 12, 27],
    [
      [3, 0],
      [5, -8],
      [6, -9],
      [7, -8],
      [9, 0],
    ],
  ],
  [
    "1.2-10",
    3,
    "x^2-6x+2",
    [2, -3, -3, 2, "0<x<1", "(5,6)"],
    [
      [0, 2],
      [1, -3],
      [5, -3],
      [6, 2],
    ],
  ],
  [
    "1.2-11",
    3,
    "-x^2-4x+7",
    [-5, 2, 2, -5, "(-6,-5)", "2>x>1"],
    [
      [-6, -5],
      [-5, 2],
      [1, 2],
      [2, -5],
    ],
  ],
  [
    "1.7-6",
    1,
    "-x^2+2x+2",
    ["solid", 1, 4, 3, "true", "above"],
    [
      [-1, -1],
      [0, 2],
      [1, 3],
      [2, 2],
      [3, -1],
    ],
  ],
  [
    "1.7-7",
    3,
    "-x^2-2x+8",
    ["between", "open", "(-4,2)"],
    [
      [-4, 0],
      [2, 0],
    ],
  ],
];

it.each(cases)("grades the graph and responses for %s", (key, after, given, entries, coords) => {
  const lesson = key.startsWith("1.2-") ? lesson12Examples : lesson17Examples;
  const source = lesson[after - 1].independent;
  const { practice, after: parent } = rootExtensions[key];
  expect(parent).toBe(after);
  const ids = source.fields.map(({ id }) => id);
  expect(practice.fields.map(({ id }) => id)).toEqual(ids);
  expect(entries).toHaveLength(ids.length);
  expect(practice.prompt).toContain(given);
  const props = publicLesson11Practice(practice);
  expect(props.plot).toBe(true);
  expect(props.pointCount).toBe(coords.length);
  expect(JSON.stringify(props)).not.toMatch(/"(answer|hint|expectedPoints|testPoint)":/);
  if (source.table) {
    expect(props.table?.rows).toEqual(
      coords.map(([x], i) => ({ input: String(x), fieldId: "table-" + (i + 1) })),
    );
  }
  if (source.graph?.plotInequality) expect(props.graph?.plotInequality).toBe(true);
  if (source.graph?.interval) {
    expect(practice.prompt).toContain(given + ">0");
    expect(props.graph?.functions).toEqual([{ expression: given }]);
    expect(props.graph?.interval).toEqual({ domain: props.graph?.domain });
  }
  const plot = coords.map(([x, y]) => ({ x, y }));
  for (const { x, y } of plot) {
    const { domain, range } = practice.graph!;
    expect(x > domain[0] && x < domain[1] && y > range[0] && y < range[1]).toBe(true);
  }
  const answers = Object.fromEntries(ids.map((id, i) => [id, String(entries[i])]));
  const grade = (patch: Record<string, unknown>) =>
    gradeLesson11Practice(practice, { ...answers, plot, ...patch }, true)
      .filter((part) => !part.isCorrect)
      .map((part) => part.partId);
  expect(grade({})).toEqual([]);
  expect(grade({ plot: [...plot].reverse() })).toEqual([]);
  expect(grade({ plot: plot.slice(1) })).toEqual(["plot"]);
  for (const id of ids) {
    const wrong = grade({ [id]: "999" });
    if (id === "test-x" || id === "test-y") expect(wrong).toContain(id);
    else expect(wrong).toEqual([id]);
  }
  if (practice.testPoint) {
    expect(
      grade({ "test-x": "0", "test-y": "0", "test-value": "2", "test-satisfies": "false" }),
    ).toEqual([]);
    expect(grade({ "test-y": "3" })).toContain("test-y");
  }
});
