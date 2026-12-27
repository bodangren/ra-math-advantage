// @vitest-environment node
import { expect, it } from "vitest";
import { angleExtensions } from "@/curriculum/im3/independent-extensions-angles";
import { lesson92Examples } from "@/curriculum/im3/lesson-9-2-revised";
import { lesson93Examples } from "@/curriculum/im3/lesson-9-3-revised";
import { dataAndTrigChecks } from "@/lib/activities/data-trig-checks";
import { graphSteps } from "@/lib/activities/graph-review";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

function check(key: string, after: number, answers: Record<string, unknown>) {
  const { practice, after: parent } = angleExtensions[key];
  expect(parent).toBe(after);
  const lesson = key.split("-")[0];
  const source = (lesson === "9.2" ? lesson92Examples : lesson93Examples)[after - 1].independent;
  const props = publicLesson11Practice(practice);
  expect(props.prompt).not.toBe(source.prompt);
  expect(props.prompt).not.toContain("Worksheet");
  expect(JSON.stringify(props)).not.toMatch(/"(answer|expectedPoints|hint)":/);
  expect(practice.fields.map(({ id, answerFormat }) => [id, answerFormat])).toEqual(
    source.fields.map(({ id, answerFormat }) => [id, answerFormat]),
  );
  const checks = key === "9.2-8" ? graphSteps["9.2-1"] : dataAndTrigChecks[lesson + "-" + after];
  const grade = (values: Record<string, unknown>) => gradeLesson11Practice(practice, values, true);
  expect(grade({}).map((p) => p.partId)).toEqual(Object.keys(checks));
  const missed = (changes: Record<string, unknown>) =>
    grade({ ...answers, ...changes })
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(missed({})).toEqual([]);
  for (const id of Object.keys(checks)) expect(missed({ [id]: "999" })).toEqual([id]);
  return { props, missed };
}

it("uses the positive adjacent length and accepts exact reciprocal forms", () => {
  const { props, missed } = check("9.2-8", 1, {
    adjacent: "sqrt(105)",
    sine: "8/13",
    cosine: "sqrt(105)/13",
    tangent: "8*sqrt(105)/105",
    cosecant: "13/8",
    secant: "13*sqrt(105)/105",
    cotangent: "sqrt(105)/8",
  });
  expect(props.prompt).toMatch(/hypotenuse.*13.*opposite.*8/);
  expect(missed({ adjacent: "-√105", tangent: "0.78072" })).toEqual(["adjacent", "tangent"]);
});

it("scores a fourth-quadrant terminal point separately from its distance and ratios", () => {
  const { props, missed } = check("9.2-9", 3, {
    radius: 29,
    sine: "-20/29",
    cosine: "21/29",
    tangent: "-20/21",
    cosecant: "-29/20",
    secant: "29/21",
    cotangent: "-21/20",
    plot: [{ x: 21, y: -20 }],
  });
  expect(props.prompt).toContain("(21,-20)");
  expect(props).toMatchObject({
    plot: true,
    pointCount: 1,
    graph: {
      coordinateEntry: true,
      rayFromOrigin: true,
      axisLabels: ["x", "y"],
      points: [],
      domain: [-24, 24],
      range: [-24, 24],
    },
  });
  expect(missed({ plot: [{ x: 21, y: 20 }] })).toEqual(["plot"]);
  expect(missed({ tangent: "20/21" })).toEqual(["tangent"]);
});

it.each([
  ["9.2-10", "-\\frac{10\\pi}{3}", "4pi/6", "II", "pi/3", "-1/2", "1/2"],
  ["9.2-11", "-\\frac{25\\pi}{6}", "11π/6", "IV", "2π/12", "sqrt(3)/2", "-√3/2"],
])(
  "checks the interval, quadrant, reference angle and cosine sign in %s",
  (key, given, angle, quadrant, reference, value, wrong) => {
    const { props, missed } = check(key, 6, {
      "coterminal-angle": angle,
      quadrant,
      "reference-angle": reference,
      "trig-value": value,
    });
    expect(props.prompt).toContain(given);
    expect(props.fields?.find((f) => f.id === "quadrant")?.options).toEqual([
      "I",
      "II",
      "III",
      "IV",
    ]);
    expect(missed({ "coterminal-angle": key === "9.2-10" ? "-4π/3" : "-π/6" })).toEqual([
      "coterminal-angle",
    ]);
    expect(missed({ "trig-value": wrong })).toEqual(["trig-value"]);
  },
);

it("uses a given point on the unit circle without adding plot credit", () => {
  const { props, missed } = check("9.3-6", 1, { cosine: "1/sqrt(2)", sine: "-sqrt(2)/2" });
  expect(props.prompt).toContain("\\frac{\\sqrt{2}}{2},-\\frac{\\sqrt{2}}{2}");
  expect(props.plot).toBeUndefined();
  expect(props.graph).toMatchObject({
    domain: [-1, 1],
    range: [-1, 1],
    axisLabels: ["cos θ", "sin θ"],
    points: [{ x: Math.SQRT1_2, y: -Math.SQRT1_2, label: true }],
    functions: [{ expression: "sqrt(1-x^2)" }, { expression: "-sqrt(1-x^2)" }],
  });
  expect(missed({ cosine: "-√2/2", sine: "√2/2" })).toEqual(["cosine", "sine"]);
});
