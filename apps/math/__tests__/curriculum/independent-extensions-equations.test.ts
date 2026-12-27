// @vitest-environment node
import { expect, it } from "vitest";
import { equationExtensions } from "@/curriculum/im3/independent-extensions-equations";
import { lesson31Examples } from "@/curriculum/im3/lesson-3-1-revised";
import { lesson32Examples } from "@/curriculum/im3/lesson-3-2-revised";
import { earlyChecks } from "@/lib/activities/early-checks";
import {
  bisectPolynomialIntersection,
  expandedPolynomialCoefficients,
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { polynomialSteps } from "@/lib/activities/polynomial-review";
import { lesson11PracticePropsSchema } from "@/lib/activities/schemas/lesson-1-1-practice.schema";

function check(key: string, after: number, answers: Record<string, unknown>) {
  const { practice, after: parent } = equationExtensions[key];
  expect(parent).toBe(after);
  const lesson = key.split("-")[0];
  const source = (lesson === "3.1" ? lesson31Examples : lesson32Examples)[after - 1].independent;
  const props = publicLesson11Practice(practice);
  expect(lesson11PracticePropsSchema.safeParse(props).success).toBe(true);
  expect(props.prompt).not.toBe(source.prompt);
  expect(props.fields).toEqual(publicLesson11Practice(source).fields);
  expect(JSON.stringify(props)).not.toMatch(/"(answer|polynomial|expectedPoints|hint)":/);
  const steps = after === 4 ? polynomialSteps["3.2-4"] : earlyChecks[lesson + "-" + after];
  const grade = (values: Record<string, unknown>) => gradeLesson11Practice(practice, values, true);
  expect(grade({}).map((p) => p.partId)).toEqual(Object.keys(steps));
  const missed = (changes: Record<string, unknown>) =>
    grade({ ...answers, ...changes })
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(missed({})).toEqual([]);
  for (const id of Object.keys(steps)) expect(missed({ [id]: "999" })).toEqual([id]);
  return { props, missed };
}

it("grades the positive cylinder intersection separately from the model and dimensions", () => {
  const model = "V(x)=15.7x²+3.14x³";
  const target = 4710;
  const { props, missed } = check("3.1-3", 2, {
    "volume-function": model,
    "target-volume": target,
    "solution-x": 10,
    radius: 10,
    height: 15,
    plot: [{ x: 10, y: target }],
  });
  expect(props.prompt).toMatch(/x\+5.*4710.*3\.14/);
  expect(props).toMatchObject({
    plot: true,
    pointCount: 1,
    graph: {
      domain: [0, 12],
      range: [0, 8000],
      axisLabels: ["x", "Volume (in³)"],
      functionFields: ["volume-function"],
      horizontalTargetField: "target-volume",
      findIntersections: true,
    },
  });
  const coefficients = expandedPolynomialCoefficients(model);
  expect(coefficients).toEqual([0, 0, 15.7, 3.14]);
  expect(bisectPolynomialIntersection(coefficients!, target, 8, 11, props.graph!.domain)).toBe(10);
  expect(bisectPolynomialIntersection(coefficients!, target, 1, 9, props.graph!.domain)).toBeNull();
  expect(missed({ plot: [{ x: 10, y: 0 }] })).toEqual(["plot"]);
  expect(missed({ "volume-function": "3.14x²(x+5)" })).toEqual(["volume-function"]);
  expect(missed({ height: 10, radius: 15 })).toEqual(["radius", "height"]);
});

it("distinguishes the repeated zero from the signed roots of the linear factors", () => {
  const { props, missed } = check("3.2-8", 4, {
    "common-power": "t³",
    "negative-root-factor": "9+t",
    "positive-root-factor": "t-6",
    "negative-root": -9,
    "zero-root": 0,
    "positive-root": 6,
    "zero-multiplicity": 3,
  });
  expect(props.prompt).toContain("t^5+3t^4-54t^3=0");
  expect(missed({ "zero-multiplicity": 1 })).toEqual(["zero-multiplicity"]);
  expect(missed({ "negative-root-factor": "t-6", "positive-root-factor": "t+9" })).toEqual([
    "negative-root-factor",
    "positive-root-factor",
  ]);
});

it.each([
  ["3.2-9", "x^4+4x^2-60=0", "u²+4u-60", -10, 6],
  ["3.2-10", "x^4-5x^2-66=0", "u²-5u-66", -6, 11],
] as const)(
  "checks the signed factors and both positive radicands for %s",
  (key, equation, quadratic, negative, positive) => {
    const { props, missed } = check(key, 7, {
      substitution: "x²",
      "quadratic-form": quadratic,
      "negative-factor": "u+" + -negative,
      "positive-factor": "u-" + positive,
      "negative-u": negative,
      "positive-u": positive,
      "real-root-radicand": positive,
      "imaginary-root-radicand": -negative,
    });
    expect(props.prompt).toContain(equation);
    expect(missed({ "imaginary-root-radicand": negative })).toEqual(["imaginary-root-radicand"]);
    expect(
      missed({ "real-root-radicand": -negative, "imaginary-root-radicand": positive }),
    ).toEqual(["real-root-radicand", "imaginary-root-radicand"]);
  },
);
