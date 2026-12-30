import { expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import { lesson15Examples } from "../../curriculum/im3/lesson-1-5-revised";
import { lesson74Examples } from "../../curriculum/im3/lesson-7-4-revised";
import { lesson12Examples } from "../../curriculum/im3/lesson-1-2-revised";
import {
  gradeLesson11Practice,
  lesson11NumericInput,
  lessonZeroEstimate,
  practicePolynomial,
  publicLesson11Practice,
} from "../../lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "../../lib/activities/server-grading";

it("keeps mixed numbers distinct from split digits on a full-width keyboard", () => {
  expect(lesson11NumericInput("－２ １／２")).toBe(-2.5);
  expect(lesson11NumericInput("１ ２")).toBeNaN();
  expect(lesson11NumericInput("１／０")).toBeNaN();
  expect(lesson11NumericInput("２²")).toBeNaN();
});

it("graphs the student's height rule and requires a sign-changing interval for a calculator zero", () => {
  const rule = practicePolynomial("h(t) = 8 + 32t − 16t²");
  expect(rule).toEqual([8, 32, -16]);
  expect(lessonZeroEstimate(rule!, 2, 3)).toBeCloseTo(2.22474487, 7);
  expect(lessonZeroEstimate(rule!, 0, 1)).toBeNull();
  expect(lessonZeroEstimate(rule!, -1, 3)).toBeNull();
  expect(practicePolynomial("h(t) = -16t^2 + 32t + 8 = 1")).toBeUndefined();
});

for (const example of lesson12Examples) {
  for (const mode of ["guided", "independent"] as const) {
    it(`grades private answers for Example ${example.number} in ${mode}`, () => {
      const practice = example[mode];
      const activity = {
        id: "lesson12-test",
        componentKey: "lesson-1-1-practice",
        stableActivityId: `math.im3.lesson.1.2.example-${example.number}.${mode}`,
        props: publicLesson11Practice(practice),
      };
      expect(JSON.stringify(activity.props)).not.toMatch(/"answer"|"expectedPoints"/);
      expect(new Set(practice.fields.map(({ id }) => id)).size).toBe(practice.fields.length);
      const answers = Object.fromEntries(
        practice.fields.map(({ id, answer }) => [
          id,
          String(
            Array.isArray(answer)
              ? answer[0]
              : typeof answer === "object"
                ? "polynomial" in answer
                  ? answer.polynomial
                  : answer.value
                : answer,
          ),
        ]),
      );
      if (example.number === 2 && mode === "guided") {
        answers.roots = "12, 8";
        answers["zero-form"] = "0 = 96 − 20x + x²";
      }
      if (example.number === 5 && mode === "independent") answers.height = "h(t) = 6 + 48t − 16t²";
      const points = practice.graph?.expectedPoints;
      const envelope = buildPracticeSubmissionEnvelope({
        activityId: activity.id,
        mode: mode === "guided" ? "guided_practice" : "independent_practice",
        answers: { ...answers, ...(points ? { plot: [...points].reverse() } : {}) },
      });
      const correct = gradeServerOwnedSubmission(activity, envelope);
      expect(correct.score).toBe(correct.maxScore);
      expect(correct.maxScore).toBe(practice.fields.length + Number(Boolean(points)));

      if (mode === "independent") {
        const fullWidth = { ...envelope.answers };
        for (const { id, answer } of practice.fields) {
          if (typeof answer !== "number") continue;
          fullWidth[id] = String(answer).replace(/[0-9.-]/g, (char) =>
            String.fromCharCode(char.charCodeAt(0) + 0xfee0),
          );
        }
        const result = gradeServerOwnedSubmission(activity, { ...envelope, answers: fullWidth });
        expect(result.score).toBe(correct.maxScore);
        expect(result.submissionData.answers).toMatchObject(fullWidth);
      }

      const wrongId = ["root", "sum-check", "left-bracket", "left-root", "negative-root"][
        example.number - 1
      ];
      const wrong = gradeServerOwnedSubmission(activity, {
        ...envelope,
        answers: {
          ...envelope.answers,
          [wrongId]: "-999",
          ...(points
            ? { plot: points.map(({ x, y }, index) => ({ x, y: y + Number(index === 0) })) }
            : {}),
        },
      });
      expect(wrong.score).toBe(wrong.maxScore! - (points ? 2 : 1));
      expect(() =>
        gradeServerOwnedSubmission({ ...activity, stableActivityId: "wrong-activity" }, envelope),
      ).toThrow();
    });
  }
}

it("publishes four plot slots and table labels without answers", () => {
  const activity = {
    prompt: "Graph the function.",
    fields: [{ id: "out", label: "Output at 2", answer: 3 }],
    graph: {
      domain: [-5, 5] as [number, number],
      range: [-5, 5] as [number, number],
      expectedPoints: [
        { x: -2, y: 3 },
        { x: -1, y: 0 },
        { x: 1, y: 0 },
        { x: 2, y: 3 },
      ],
    },
    table: { rows: [{ input: "2", fieldId: "out" }] },
  };
  const props = publicLesson11Practice(activity);
  expect(props.pointCount).toBe(4);
  expect(props.table).toEqual(activity.table);
  expect(JSON.stringify(props)).not.toMatch(/"answer"|"expectedPoints"/);
  expect(
    gradeLesson11Practice(activity, { out: "3", plot: activity.graph.expectedPoints }).every(
      (p) => p.isCorrect,
    ),
  ).toBe(true);
});

it("requires coefficient 3 in the zero equation and the related function for the given table", () => {
  const practice = lesson12Examples[0].independent;
  const activity = {
    id: "lesson12-test",
    componentKey: "lesson-1-1-practice",
    stableActivityId: "math.im3.lesson.1.2.example-1.independent",
    props: publicLesson11Practice(practice),
  };
  const answers = Object.fromEntries(
    practice.fields.map(({ id, answer }) => [
      id,
      String(Array.isArray(answer) ? answer[0] : answer),
    ]),
  );
  const envelope = buildPracticeSubmissionEnvelope({
    activityId: activity.id,
    mode: "independent_practice",
    answers: { ...answers, plot: practice.graph!.expectedPoints },
  });
  for (const [id, good, bad] of [
    [
      "zero-form",
      ["0 = 3x² − 12x + 12", "12 - 12x + 3x² = 0"],
      [
        "0 = x² − 4x + 4",
        "1.5x² − 6x + 6 = 0",
        "0=0.1x²-0.4x+0.4",
        "0=.1x²-.4x+.4",
        "0 = -x² + 4x - 4",
        "0 = x² − 4x + 5",
        "y = 3x² − 12x + 12",
        "0=3t²-12x+12",
        "3x²-12x+12",
        "0=0.0000000001x²",
        "0=2x²-8x+8.000000000001",
        "0=2x²-8x+8.00000000000000001",
        "0=3x²-1 2x+12",
      ],
    ],
    [
      "related-function",
      ["y=3x²-12x+12", "f(x) = 12 + 3x² − 12x", "3x²-12x+12"],
      [
        "x=3x²-12x+12",
        "x(x)=3x²-12x+12",
        "y=3t²-12x+12",
        "y=3t²-12t+12",
        "f(t)=3x²-12x+12",
        "3x²-12x+12=0",
        "y=x²-4x+4",
        "y=3x²-12x+12.0000000001",
        "y=3x²-1 2x+12",
      ],
    ],
  ] as const) {
    for (const value of [...good, ...bad]) {
      const result = gradeServerOwnedSubmission(activity, {
        ...envelope,
        answers: { ...envelope.answers, [id]: value },
      });
      const missed = (bad as readonly string[]).includes(value);
      expect.soft(result.score, value).toBe(missed ? 11 : 12);
      expect
        .soft(
          result.submissionData.parts.filter((p) => !p.isCorrect).map((p) => p.partId),
          value,
        )
        .toEqual(missed ? [id] : []);
    }
  }
});

it("keeps the height variable, input and output labels consistent", () => {
  const practice = lesson12Examples[4].independent;
  for (const height of ["h(t)=−16t²+48t+6", "6+48t−16t²", "y=48t-16t²+6"]) {
    expect(gradeLesson11Practice(practice, { height })[0].isCorrect, height).toBe(true);
  }
  for (const height of ["h(t)=−16t²+48x+6", "h(x)=−16t²+48t+6", "t=−16t²+48t+6"]) {
    expect.soft(practicePolynomial(height), height).toBeUndefined();
    expect.soft(gradeLesson11Practice(practice, { height })[0].isCorrect, height).toBe(false);
  }
});

it("requires the stated form for normalized equations and reduced graph rules", () => {
  const normalized = lesson15Examples[7].independent;
  for (const expression of ["3x² + 18x + 57 = 0", "t² + 6x + 19 = 0"]) {
    expect
      .soft(
        gradeLesson11Practice(normalized, { normalized: expression }).find(
          (p) => p.partId === "normalized",
        )?.isCorrect,
        expression,
      )
      .toBe(false);
  }
  const reduced = lesson74Examples[4].independent;
  const field = "independent-22-reduced-function";
  for (const [expression, correct] of [
    ["x-1", true],
    ["y=x-1", true],
    ["f(x)=x-1", true],
    ["x=x-1", false],
    ["y=t-1", false],
  ] as const) {
    expect
      .soft(
        gradeLesson11Practice(reduced, { [field]: expression }).find((p) => p.partId === field)
          ?.isCorrect,
        expression,
      )
      .toBe(correct);
  }
});

it("compares a decimal multiple of the product equation after scaling", () => {
  const practice = lesson12Examples[1].independent;
  for (const [expression, correct] of [
    ["0.3x²−2.7x−10.8=0", true],
    ["0.3x²−2.7x−10.81=0", false],
  ] as const) {
    expect
      .soft(
        gradeLesson11Practice(practice, { "zero-form": expression }).find(
          (p) => p.partId === "zero-form",
        )?.isCorrect,
        expression,
      )
      .toBe(correct);
  }
});
