import { readFileSync } from "node:fs";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { it, expect } from "vitest";
import { lesson94Examples } from "@/curriculum/im3/lesson-9-4-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";
function grade(n: number, mode: Mode, answers: Record<string, unknown>) {
  const id = "lesson-9-4-" + n + "-" + mode;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: "math.im3.lesson.9.4.example-" + n + "." + mode,
      componentKey: LESSON11_COMPONENT,
      props: {},
    },
    buildPracticeSubmissionEnvelope({
      activityId: id,
      mode: mode === "guided" ? "guided_practice" : "independent_practice",
      answers,
    }),
  );
}

it.each(["guided", "independent"] as const)(
  "checks period and midline in %s without awarding construction credit for parameters",
  (mode) => {
    const prefix = mode === "guided" ? "guided-1" : "independent-4";
    const period = mode === "guided" ? 360 : 180;
    const gradeGraph = (line: string, value: string) =>
      grade(1, mode, {
        [prefix + "-amplitude"]: period / 180,
        [prefix + "-midline"]: line,
        [prefix + "-period"]: value,
      });
    for (const line of ["0", "y = 0"]) {
      expect(gradeGraph(line, period + "°")).toMatchObject({ score: 3, maxScore: 3 });
    }
    expect(gradeGraph("x=0", String(period)).score).toBe(2);
    expect(gradeGraph("0", 2 * period + "°").score).toBe(2);
    expect(gradeGraph("0", period + " rad").score).toBe(2);
  },
);

it("grades the quarter-cycle coordinates independently of degree notation", () => {
  const points = [
    { x: 0, y: 4 },
    { x: 45, y: 0 },
    { x: 90, y: -4 },
    { x: 135, y: 0 },
    { x: 180, y: 4 },
  ];
  const values = {
    "independent-15-amplitude": 4,
    "independent-15-period": "180°",
    "independent-15-midline": "y=0",
    plot: points,
  };
  expect(grade(4, "independent", values)).toMatchObject({ score: 4, maxScore: 4 });
  expect(grade(4, "independent", { ...values, plot: points.slice(0, -1) }).score).toBe(3);
  expect(grade(4, "independent", { ...values, "independent-15-period": "90°" }).score).toBe(3);
});

it("accepts equivalent time domains and signed displacement ranges but rejects open endpoints", () => {
  const answers = {
    "independent-18-period": "pi",
    "independent-18-cycle-frequency": "0.3183",
    "independent-18-angular-frequency": 2,
    "independent-18-domain": "0 ≤ t",
    "independent-18-range": "-pi/5 ≤ y ≤ pi/5",
    "independent-18-interpretation": "One cycle takes π seconds, about 0.3183 cycles per second.",
  };
  expect(grade(5, "independent", answers)).toMatchObject({ score: 5, maxScore: 5 });
  expect(
    grade(5, "independent", {
      ...answers,
      "independent-18-domain": "0 < t",
      "independent-18-range": "(-π/5, π/5)",
    }).score,
  ).toBe(3);
  expect(
    grade(5, "independent", {
      ...answers,
      "independent-18-domain": "[0,∞)",
      "independent-18-range": "[-π/5,π/5]",
    }).score,
  ).toBe(5);
  const spring = {
    "guided-17-interpretation": "One cycle takes two seconds.",
    "guided-17-domain": "0<=t",
    "guided-17-range": "-25<=y<=25",
    "guided-17-period": 2,
    "guided-17-frequency": "1/2",
  };
  expect(grade(5, "guided", spring)).toMatchObject({ score: 4, maxScore: 4 });
});

it("separates the duration of one cycle from cycles per second", () => {
  const [first, , , , fifth, sixth] = lesson94Examples;
  expect(first.guided.prompt).toMatch(/consecutive/);
  expect(fifth.guided.prompt).toMatch(/period in seconds.*frequency in cycles per second/);
  expect(sixth.guided.prompt).toMatch(/six complete cycles/);
  for (const example of lesson94Examples) {
    for (const mode of ["guided", "independent"] as const) {
      expect(JSON.stringify(publicLesson11Practice(example[mode]))).not.toContain('"answer"');
    }
  }
});

it("uses the degree convention and the input unit from each application in the teacher guide", () => {
  const notes = readFileSync("curriculum/im3/modules/module-9-lesson-4", "utf8");
  expect(notes).not.toContain("non-sinusoidal variations");
  expect(notes).toContain("360°/|b|");
  expect(notes).toContain("0.3183 cycles per second");
  expect(notes).toContain("−32.5 cos(8πt)");
  expect(notes).not.toContain("![](media/");
});

it("rejects a vertical line as the midline of a cosine graph", () => {
  expect(grade(4, "independent", { "independent-15-midline": "x = 0" }).score).toBe(0);
});

it("checks rotations per minute and the starting point independently of the graph", () => {
  const score = (model: string) => grade(6, "independent", { "independent-20-model": model }).score;
  expect(score("-65/2*cos(8*pi*x)")).toBe(1);
  expect(score("32.5*cos(8*pi*x)")).toBe(0);
  expect(score("-32.5*cos(168*pi*x)")).toBe(0);
});

it.each(["guided", "independent"] as const)(
  "retains each %s score and keeps interpretations for review",
  (mode) => {
    const maxima = mode === "guided" ? [3, 2, 4, 4, 4, 6] : [3, 2, 4, 4, 5, 7];
    for (const example of lesson94Examples) {
      const practice = example[mode];
      const interpretation =
        "The period measures the time needed for one cycle. Frequency counts cycles per second.";
      const answers: Record<string, unknown> = Object.fromEntries(
        practice.fields.map(({ id, answer, answerFormat, reviewText }) => [
          id,
          reviewText
            ? interpretation
            : answerFormat === "degrees"
              ? String(answer) + "°"
              : Array.isArray(answer)
                ? answer[0]
                : answer,
        ]),
      );
      if (practice.graph?.expectedPoints) answers.plot = practice.graph.expectedPoints;
      const score = maxima[example.number - 1];
      const graded = grade(example.number, mode, answers);
      expect(graded).toMatchObject({ score, maxScore: score });
      for (const field of practice.fields.filter(({ reviewText }) => reviewText)) {
        expect(graded.submissionData).toMatchObject({ answers: { [field.id]: interpretation } });
      }
    }
  },
);
