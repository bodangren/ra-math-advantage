// @vitest-environment node
import { expect, it } from "vitest";
import { sequenceExtensions } from "@/curriculum/im3/independent-extensions-sequences";
import { lesson54Examples } from "@/curriculum/im3/lesson-5-4-revised";
import { middleChecks } from "@/lib/activities/middle-checks";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

// Student entries in display order. A domain or range can be in any order.
const solutions: [number, number, string, (string | number)[]][] = [
  [
    10,
    1,
    "80, 40, 30, 15, 12",
    ["1/2,3/4,1/2,4/5", "no", "not geometric", "−1/5,−1/5,−1/5", "-0.2", "yes"],
  ],
  [
    11,
    1,
    "8, 12, 24, 36, 45",
    ["1.5,2,1.5,1.25", "not constant", "no", "-1.5,-1.5,-1.5", "-3/2", "geometric"],
  ],
  [
    12,
    2,
    "-112,56,-28",
    ["-1/2", -112, 56, -28, 14, -7, 3.5, "{6,5,4,3,2,1}", "{-112,-28,-7,7/2,14,56}"],
  ],
  [13, 2, "7,-14,28", [-2, 7, -14, 28, -56, 112, -224, "{1,2,3,4,5,6}", "{7,28,112,-14,-56,-224}"]],
  [14, 3, "16 months", [1, 4, "4^n", 3, "4^3", 64, "times as many"]],
  [15, 3, "15 months", [1, 5, "5^n", 4, "5^4", 625, "fold"]],
  [16, 4, "6,-24,96", [6, -4, "a_n=6*(-4)^(n-1)", "1/3", "11=a_1*(1/3)^2", 99, "99(1/3)^(n-1)"]],
  [17, 4, "-5,25,-125", [-5, -5, "-5(-5)^(n-1)", "0.25", "a_1/16=7", 112, "a_n=112*(1/4)^(n-1)"]],
  [18, 5, "a_1=-6", [-6, "1/5", "a_n=-6(1/5)^(n-1)", "n>=1", "3/4", 7, "a_n=7a_(n-1)", "n≥2"]],
  [19, 5, "a_1=11", [11, "-1/2", "11*(-1/2)^(n-1)", "n≥1", "-5/3", -3, "a_n=-3*a_(n-1)", "n>=2"]],
  [
    20,
    6,
    "768",
    [3, 768, 4, 4, "12,48,192", -4, "-12,48,-192", "3,12,48,192,768", "3,-12,48,-192,768"],
  ],
  [
    21,
    6,
    "1250",
    [2, 1250, 4, 5, "10;50;250", -5, "−10,50,−250", "2,10,50,250,1250", "2,-10,50,-250,1250"],
  ],
];

it.each(solutions)(
  "grades 5.4-%i against the original step checks",
  (number, after, given, entries) => {
    const extension = sequenceExtensions["5.4-" + number];
    expect(extension.after).toBe(after);
    const { practice } = extension;
    const parent = lesson54Examples[after - 1].independent;
    const ids = parent.fields.map(({ id }) => id);
    expect(entries).toHaveLength(ids.length);
    expect(practice.fields.map(({ id }) => id)).toEqual(ids);
    const props = publicLesson11Practice(practice);
    expect(JSON.stringify(props)).not.toMatch(
      /"(answer|answerFormat|hint|expectedPoints)":|Worksheet|#\d/,
    );
    expect(props.prompt).toContain(given);
    const answers: Record<string, unknown> = Object.fromEntries(
      ids.map((id, i) => [id, String(entries[i])]),
    );
    const plot = entries
      .slice(1, 7)
      .map((y, i) => ({ x: i + 1, y: Number(y) }))
      .reverse();
    if (parent.graph) {
      expect(props.table).toEqual(parent.table);
      expect(props).toMatchObject({
        plot: true,
        pointCount: 6,
        graph: { axisLabels: ["n", "aₙ"], coordinateEntry: true, discretePoints: true },
      });
      answers.plot = plot;
      const [min, max] = practice.graph!.range;
      for (const { y } of plot) expect(y > min && y < max).toBe(true);
    }
    const grade = (patch: Record<string, unknown>) =>
      gradeLesson11Practice(practice, { ...answers, ...patch }, true);
    const parts = grade({});
    expect(parts.map(({ partId }) => partId)).toEqual(Object.keys(middleChecks["5.4-" + after]));
    const misses = (patch: Record<string, unknown>) =>
      grade(patch)
        .filter((p) => !p.isCorrect)
        .map((p) => p.partId);
    expect(misses({})).toEqual([]);
    for (const { partId } of parts) expect(misses({ [partId]: "9999" })).toEqual([partId]);
    if (parent.graph) {
      expect(misses({ plot: plot.slice(1) })).toEqual(["plot"]);
      expect(misses({ "independent-domain": "{0,1,2,3,4,5}" })).toEqual(["independent-domain"]);
    }
  },
);

it.each([
  [10, "independent-5-ratios", "1/2,1/2,3/4,4/5"],
  [14, "independent-model", "4^(n-1)"],
  [16, "independent-17-formula", "6(-4)^n"],
  [17, "independent-20-substitution", "7=a_1*(1/4)^3"],
  [18, "independent-24-recursive-domain", "n>=1"],
  [19, "independent-24-recursive", "a_n=3a_(n-1)"],
  [20, "triple-negative", "12,48,192"],
  [21, "check-negative", "2,-10,50,250,1250"],
] as const)("rejects a plausible error on 5.4-%i in %s", (number, id, entry) => {
  const { practice } = sequenceExtensions["5.4-" + number];
  const part = gradeLesson11Practice(practice, { [id]: entry }, true).find((p) => p.partId === id);
  expect(part?.isCorrect).toBe(false);
});
