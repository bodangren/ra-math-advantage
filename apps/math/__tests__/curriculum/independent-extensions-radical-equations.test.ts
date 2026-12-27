// @vitest-environment node
import { expect, it } from "vitest";
import { radicalEquationExtensions } from "@/curriculum/im3/independent-extensions-radical-equations";
import { lesson46Examples } from "@/curriculum/im3/lesson-4-6-revised";
import { middleChecks } from "@/lib/activities/middle-checks";
import { parseRadicalFunction } from "@/lib/activities/radical-function";
import {
  bisectGraphIntersection,
  bisectPolynomialIntersection,
  expandedPolynomialCoefficients,
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

const reason = "Multiplication by 4π/3 reverses the division.";
const cases: [number, number, string, string[], [number, number]?][] = [
  [8, 1, "{k-7}-2=6", ["sqrt(k-7)=8", "k-7=64", "71", "6", "6", "{71}"]],
  [9, 1, "{k-13}-3=4", ["7=√(k−13)", "49=k−13", "62", "4", "4", "62"]],
  [
    10,
    3,
    "{x-26}=2-",
    ["x-26=4-4sqrt(x)+x", "sqrt(x)=15/2", "225/4", "11/2", "-5.5", "56.25", "∅"],
  ],
  [
    11,
    6,
    "{n+6}",
    ["sqrt(n+6)", "√(4n−5)", "4n−5=n+6", "11/3", "sqrt(29/3)", "3.67", "3.11"],
    [3.67, 3.11],
  ],
  [
    12,
    6,
    "{n+12}",
    ["y=sqrt(n+12)", "sqrt(6*n-11)", "n+12=6n-11", "23/5", "√415/5", "4.60", "4.07"],
    [4.6, 4.07],
  ],
  [
    13,
    7,
    "148",
    ["y=r^3", "r^3=111/pi", reason, "root(3,111/pi)", "35.33", "3.3 ft"],
    [3.28, 35.33],
  ],
  [14, 7, "624", ["r³", "468/π=r³", reason, "∛(468/π)", "148.97", "5.3"], [5.3, 148.97]],
];

it.each(cases)("grades every scored step for 4.6-%i", (number, after, given, entries, point) => {
  const { practice, after: parent } = radicalEquationExtensions["4.6-" + number];
  expect(parent).toBe(after);
  const source = lesson46Examples[after - 1].independent;
  const ids = source.fields.map(({ id }) => id);
  expect(practice.fields.map(({ id }) => id)).toEqual(ids);
  expect(entries).toHaveLength(ids.length);
  const props = publicLesson11Practice(practice);
  expect(props.prompt).toContain(given);
  expect(JSON.stringify(props)).not.toMatch(/"(answer|polynomial|expectedPoints|hint)":/);
  const answers: Record<string, unknown> = Object.fromEntries(ids.map((id, i) => [id, entries[i]]));
  if (point) {
    const graph = props.graph!;
    expect(props.plot).toBe(true);
    expect(graph.findIntersections).toBe(true);
    expect(graph.axisLabels).toEqual(source.graph?.axisLabels);
    const [x, y] = point;
    expect(y > graph.range[0] && y < graph.range[1]).toBe(true);
    if (after === 6) {
      expect(graph.radicalFunctions).toEqual(source.graph?.radicalFunctions);
      const [first, second] = graph.radicalFunctions!.map(
        ({ fieldId }) => parseRadicalFunction(answers[fieldId], "n")!.evaluate,
      );
      answers.plot = [
        bisectGraphIntersection(first, second, Math.floor(x), Math.ceil(x), graph.domain),
      ];
    } else {
      expect(graph.functionFields).toEqual(["radius-cube"]);
      expect(graph.horizontalTargetField).toBe("normalized-level");
      const target = Number(answers["normalized-level"]);
      expect(target).toBe(Number(((Number(given) * 3) / (4 * Math.PI)).toFixed(2)));
      const coeff = expandedPolynomialCoefficients(answers["radius-cube"])!;
      answers.plot = [
        {
          x: bisectPolynomialIntersection(coeff, target, Math.floor(x), Math.ceil(x), graph.domain),
          y: target,
        },
      ];
      const choices = props.fields!.find(({ id }) => id === "normalized-explanation")!.options!;
      expect(choices).toHaveLength(3);
      expect(
        choices.filter((choice) =>
          gradeLesson11Practice(practice, { "normalized-explanation": choice }).some(
            (p) => p.partId === "normalized-explanation" && p.isCorrect,
          ),
        ),
      ).toEqual([reason]);
    }
    expect(answers.plot).toEqual([{ x, y }]);
  }
  const grade = (patch: Record<string, unknown>) =>
    gradeLesson11Practice(practice, { ...answers, ...patch }, true);
  const parts = grade({});
  expect(parts.map((p) => p.partId)).toEqual(Object.keys(middleChecks["4.6-" + after]));
  const missed = (patch: Record<string, unknown>) =>
    grade(patch)
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(missed({})).toEqual([]);
  for (const { partId } of parts) expect(missed({ [partId]: "999" })).toEqual([partId]);
  if (point) expect(missed({ plot: [{ x: point[0], y: 0 }] })).toEqual(["plot"]);
});

it.each([
  [8, "independent-isolated", "root(2,k-7)=8", "sqrt(k-7)=4"],
  [9, "independent-set", "{62}", "{}"],
  [10, "independent-after-first-square", "(2-sqrt(x))²=x-26", "x-26=4+x"],
  [10, "independent-isolated", "7.5=sqrt(x)", "sqrt(x)=−7.5"],
  [10, "independent-set", "no solutions", "{225/4}"],
  [11, "exact-intersection-y", "sqrt(87)/3", "3.11"],
  [11, "exact-intersection-x", "22/6", "3.67"],
  [12, "exact-intersection-y", "sqrt(83/5)", "sqrt(83)/5"],
  [13, "radius-exact", "cbrt(111/π)", "sqrt(111/pi)"],
  [14, "normalized-equation", "r^3=624*3/(4*pi)", "r^3=468*pi"],
] as const)("recognizes alternatives for 4.6-%i %s", (n, id, right, wrong) => {
  const { practice } = radicalEquationExtensions["4.6-" + n];
  const check = (value: string) =>
    gradeLesson11Practice(practice, { [id]: value }, true).find((p) => p.partId === id)?.isCorrect;
  expect(check(right)).toBe(true);
  expect(check(wrong)).toBe(false);
});
