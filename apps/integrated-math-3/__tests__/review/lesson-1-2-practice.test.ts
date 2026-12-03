import { expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import { lesson12Examples } from "../../curriculum/lesson-1-2-revised";
import {
  gradeLesson11Practice,
  lessonZeroEstimate,
  practicePolynomial,
  publicLesson11Practice,
} from "../../lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "../../lib/activities/server-grading";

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
