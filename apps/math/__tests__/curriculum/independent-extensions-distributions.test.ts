// @vitest-environment node
import { expect, it } from "vitest";
import { distributionExtensions } from "@/curriculum/im3/independent-extensions-distributions";
import { lesson84Examples } from "@/curriculum/im3/lesson-8-4-revised";
import { dataAndTrigChecks } from "@/lib/activities/data-trig-checks";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import {
  areaBetweenNormalBounds,
  normalRegionFromInputs,
} from "@/lib/activities/statistical-display";

function check(number: number, parent: number, entries: (number | string)[]) {
  const { practice, after } = distributionExtensions["8.4-" + number];
  expect(after).toBe(parent);
  const ids = practice.fields.map(({ id }) => id);
  expect(ids).toEqual(lesson84Examples[parent - 1].independent.fields.map(({ id }) => id));
  expect(ids).toEqual(Object.keys(dataAndTrigChecks["8.4-" + parent]));
  const props = publicLesson11Practice(practice);
  expect(props.prompt).toMatch(/fictional/i);
  expect(JSON.stringify(props)).not.toMatch(
    /"answer":|Worksheet|#\d|Fresh data|salary|earnings|115/,
  );
  expect(entries).toHaveLength(ids.length);
  const answers = Object.fromEntries(
    practice.fields.map(({ id, options }, i) => {
      if (options) expect(options).toContain(entries[i]);
      return [id, String(entries[i])];
    }),
  );
  const missed = (patch: Record<string, unknown>) =>
    gradeLesson11Practice(practice, { ...answers, ...patch }, true)
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(missed({})).toEqual([]);
  for (const id of ids) expect(missed({ [id]: "9999" })).toEqual([id]);
  return { props, ids, missed };
}

it.each([
  [9, [280, 140, 60, 20], 1.68],
  [10, [370, 100, 25, 5], 0.65],
] as const)(
  "turns token counts into separate bars and a weighted mean for %i",
  (number, counts, mean) => {
    const prizes = [0, 1, 5, 20];
    const { props, ids, missed } = check(number, 2, [
      ...counts.map((count) => count + "/500"),
      mean,
    ]);
    expect(props.chartBuilder).toMatchObject({
      kind: "discrete-bar",
      categories: prizes,
      resultFieldIds: ids.slice(0, 4),
    });
    expect(props.chartBuilder).not.toHaveProperty("heights");
    for (const [i, count] of counts.entries())
      expect(props.prompt).toContain("| " + prizes[i] + " | " + count + " |");
    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(500);
    expect(counts.reduce((sum, count, i) => sum + count * prizes[i], 0) / 500).toBe(mean);
    expect(missed({ [ids[4]]: 6.5 })).toEqual([ids[4]]);
  },
);

it.each([
  [11, [0.21, 0.29, 0.24, 0.26], 0.2, "No"],
  [12, [0.22, 0.2, 0.27, 0.31], 0.15, "Yes"],
] as const)(
  "compares the upper two groups against a strict majority in %i",
  (number, heights, minimum, verdict) => {
    const total = heights[2] + heights[3];
    expect(heights[0] + heights[1] + total).toBeCloseTo(1);
    const { props, ids, missed } = check(number, 3, [
      total,
      verdict,
      minimum,
      "The scale exaggerates differences in bar heights.",
      "Start the vertical axis at zero.",
    ]);
    expect(props.referenceChart).toMatchObject({
      kind: "discrete-bar",
      categories: ["11–20", "21–30", "31–40", "41–50"],
      heights,
      minimum,
    });
    expect(Math.min(...heights)).toBeGreaterThan(minimum);
    expect(props.referenceChart!.maximum).toBeGreaterThan(Math.max(...heights));
    expect(missed({ [ids[1]]: verdict === "Yes" ? "No" : "Yes", [ids[2]]: 0 })).toEqual([
      ids[1],
      ids[2],
    ]);
  },
);

it.each([
  [
    13,
    [10, 12, 14, 16, 18, 20, 22],
    [1, 4, 9, 8, 4, 1],
    "Yes",
    "The bars form one roughly symmetric mound.",
  ],
  [
    14,
    [0, 3, 6, 9, 12, 15, 18],
    [10, 6, 3, 2, 1, 0],
    "No",
    "The highest bar is on the left with a long tail to the right.",
  ],
] as const)(
  "counts every raw value once at the stated histogram boundaries for %i",
  (number, edges, bins, model, reason) => {
    const { props, ids } = check(number, 4, [...bins, model, reason]);
    expect(props.chartBuilder).toMatchObject({
      kind: "histogram",
      binEdges: edges,
      resultFieldIds: ids.slice(0, 6),
    });
    expect(props.chartBuilder).not.toHaveProperty("heights");
    const data = props.prompt!.split("\n\n")[1].split(", ").map(Number);
    expect(data.length).toBe(bins.reduce<number>((sum, n) => sum + n, 0));
    expect(data).toContain(edges[1]);
    expect(
      edges.slice(0, -1).map((edge, i) => data.filter((v) => v >= edge && v < edges[i + 1]).length),
    ).toEqual(bins);
  },
);

it.each([
  [15, 86.3, 7.8],
  [16, 135, 16.5],
])("uses two standard deviations and an unbounded upper end in %i", (number, mean, sd) => {
  const cutoff = mean + 2 * sd;
  const { props, ids, missed } = check(number, 5, [cutoff, cutoff, "+∞"]);
  expect(props.prompt).toContain("mean " + mean);
  expect(props.prompt).toContain("standard deviation " + sd);
  expect(missed({ [ids[2]]: "infinity" })).toEqual([]);
  expect(missed({ [ids[0]]: mean - 2 * sd, [ids[2]]: mean + 3 * sd })).toEqual([ids[0], ids[2]]);
});

it.each([
  [17, 145, 14, 157, 0.857, 0.19568, 19.6],
  [18, 46, 8.5, 57, 1.294, 0.09781, 9.8],
])(
  "computes the right tail from the original score before rounding in %i",
  (number, mean, sd, score, z, probability, percent) => {
    const region = "Right of the lower bound";
    const { props, ids, missed } = check(number, 8, [score, region, z, probability, percent + "%"]);
    expect(props.normalCdf).toEqual({
      mean,
      standardDeviation: sd,
      lowerFieldId: ids[0],
      regionFieldId: ids[1],
    });
    const area = normalRegionFromInputs(score, NaN, region, mean, sd)!;
    expect(Number(area.lower!.toFixed(3))).toBe(z);
    expect(Number(areaBetweenNormalBounds(area).toFixed(5))).toBe(probability);
    expect(Number(areaBetweenNormalBounds({ lower: z }).toFixed(5))).not.toBe(probability);
    expect(Number((100 * probability).toFixed(1))).toBe(percent);
    expect(missed({ [ids[4]]: percent })).toEqual([]);
    expect(
      missed({
        [ids[1]]: "Left of the lower bound",
        [ids[3]]: 1 - probability,
        [ids[4]]: probability,
      }),
    ).toEqual([ids[1], ids[3], ids[4]]);
  },
);
