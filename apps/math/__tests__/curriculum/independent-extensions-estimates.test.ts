// @vitest-environment node
import { expect, it } from "vitest";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import { authoredPractice, gradeServerOwnedSubmission } from "@/lib/activities/server-grading";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";

function submit(lesson: string, n: number, values: (string | number)[], simulationSeed?: number) {
  const task = authoredPractice(lesson, n, "independent")!;
  expect(task).toBeDefined();
  const id = "lesson-" + lesson + "-" + n;
  const answers = Object.fromEntries(task.fields.map((f, i) => [f.id, String(values[i])]));
  expect(values).toHaveLength(task.fields.length);
  const props = publicLesson11Practice(task);
  expect(JSON.stringify(props)).not.toMatch(/"answer"|"resultBindings"|#\d/);
  return gradeServerOwnedSubmission(
    {
      id,
      componentKey: LESSON11_COMPONENT,
      stableActivityId: "math.im3.lesson." + lesson + ".example-" + n + ".independent",
      props,
    },
    buildPracticeSubmissionEnvelope({
      activityId: id,
      mode: "independent_practice",
      answers: simulationSeed === undefined ? answers : { ...answers, simulationSeed },
    }),
  );
}

it("checks each simulated count, frequency and comparison against its own run", () => {
  const values = [
    0.42,
    42,
    100,
    40,
    0.4,
    "Below the model",
    "One run can differ from the model by chance.",
  ];
  expect(submit("8.2", 4, values, 2)).toMatchObject({ score: 7, maxScore: 7 });
  expect(submit("8.2", 4, values, 1)).toMatchObject({ score: 4, maxScore: 7 });
  expect(
    submit("8.2", 4, [0.42, 42, 100, 47, 0.47, "Above the model", values[6]], 1),
  ).toMatchObject({ score: 7, maxScore: 7 });
  expect(() => submit("8.2", 4, values)).toThrow("Invalid probability simulation seed");
});

it.each([
  [5, 144, 42.8, 2.4, 2.576, 0.52, 42.28, 43.32],
  [6, 225, 19.7, 4.5, 1.96, 0.59, 19.11, 20.29],
])(
  "scores the critical value and the bounds separately in 8.5-%i",
  (n, size, mean, sigma, z, margin, low, high) => {
    const error = (z * sigma) / Math.sqrt(size);
    for (const response of [
      [z, error, mean - error, mean + error],
      [z, margin, low, high],
    ])
      expect(submit("8.5", n, response)).toMatchObject({ score: 4, maxScore: 4 });
    expect(submit("8.5", n, [z, margin, high, high])).toMatchObject({ score: 3, maxScore: 4 });
  },
);

it.each([
  [7, 187, 76, 0.406, 0.594, 0.07, 0.336, 0.477],
  [8, 310, 207, 0.668, 0.332, 0.052, 0.615, 0.72],
])(
  "uses the full counts before rounding a proportion interval in 8.5-%i",
  (n, size, count, phat, qhat, margin, low, high) => {
    const p = count / size;
    const error = 1.96 * Math.sqrt((p * (1 - p)) / size);
    const assumption =
      "Use the course formula without a finite-population correction, as directed.";
    for (const response of [
      [p, 1 - p, count, size - count, error, p - error, p + error, assumption],
      [phat, qhat, count, size - count, margin, low, high, assumption],
    ])
      expect(submit("8.5", n, response)).toMatchObject({ score: 8, maxScore: 8 });
    const premature = submit("8.5", n, [
      phat,
      qhat,
      count,
      size - count,
      margin,
      phat - margin,
      phat + margin,
      assumption,
    ]);
    expect(
      premature.submissionData.parts.filter((part) => !part.isCorrect).map((part) => part.partId),
    ).toEqual(["independent-8-" + (n === 7 ? "upper" : "lower")]);
  },
);
