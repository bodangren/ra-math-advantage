import { readFileSync } from "node:fs";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson93Examples } from "@/curriculum/im3/lesson-9-3-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const id = `lesson-9-3-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: `math.im3.lesson.9.3.example-${number}.${mode}`,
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

describe("Lesson 9.3 circular and periodic functions", () => {
  it.each(["guided", "independent"] as const)("grades each %s example", (mode) => {
    for (const example of lesson93Examples) {
      const practice = example[mode];
      const answers: Record<string, unknown> = Object.fromEntries(
        practice.fields.map(({ id, answer }) => [id, Array.isArray(answer) ? answer[0] : answer]),
      );
      if (practice.graph?.expectedPoints) answers.plot = practice.graph.expectedPoints;
      const expected =
        practice.fields.filter(({ reviewText }) => !reviewText).length +
        Number(Boolean(practice.graph?.expectedPoints));
      expect(grade(example.number, mode, answers).score).toBe(expected);
      const field = practice.fields.find(({ reviewText }) => !reviewText);
      if (!field) throw new Error("Missing a scored response.");
      expect(grade(example.number, mode, { ...answers, [field.id]: "99999" }).score).toBe(
        expected - 1,
      );

      const publicProps = publicLesson11Practice(practice);
      expect(JSON.stringify(publicProps)).not.toContain('"answer"');
    }
  });

  it("accepts a translated cosine model and scores its plot independently", () => {
    const practice = lesson93Examples[3].independent;
    const answers = {
      ...Object.fromEntries(practice.fields.map(({ id, answer }) => [id, answer])),
      plot: practice.graph?.expectedPoints,
      model: "d(t)=22+12cos(pi*(t-2)/2)",
    };
    expect(grade(4, "independent", answers).score).toBe(practice.fields.length + 1);
    expect(grade(4, "independent", { ...answers, model: "d(t)=22+12cos(pi*t/2)" }).score).toBe(
      practice.fields.length,
    );
  });
});

it("requires the requested coterminal representative and accepts the degree symbol", () => {
  const answers = (angle: string) =>
    grade(5, "independent", { "coterminal-angle": angle, sine: "1/sqrt(2)" });
  expect(answers("135°").score).toBe(2);
  for (const wrong of ["495°", "-225°", "135°°", "135 rad"]) {
    expect(answers(wrong).score, wrong).toBe(1);
  }
});

it("distinguishes a four-second rotation from a faster rotation with matching sampled heights", () => {
  const answers = { model: "d(t)=22-12cos(25*pi*t/2)" };
  expect(grade(4, "independent", answers).score).toBe(0);
});

it("states the reading method and the starting point for each model", () => {
  const [, , cycle, motion] = lesson93Examples;
  expect(cycle.guided.prompt).toMatch(/^Determine the period of this graph\./);
  expect(cycle.independent.prompt).toMatch(/^Determine the period of this graph\./);
  expect(motion.worked).toMatch(/closest to the wall/);
  expect(motion.guided.prompt).toMatch(/height.*next high point/);
  expect(motion.independent.prompt).toMatch(/seconds/);
});

it("keeps the source formulas and complete cases in the teacher notes", () => {
  const s = readFileSync("curriculum/im3/modules/module-9-lesson-3", "utf8");
  expect(s).toMatch(/\[360°\/\|b\|\]/);
  expect(s).toContain("d(t) = 22 − 12 cos(πt/2)");
  expect(s).toContain("h(t) = 2.25 − 0.75 cos(πt/3)");
  expect(s).toContain("sin 495°");
  expect(s).not.toContain("![](media/");
});

it("distinguishes reciprocal values from sign errors at 7π/6", () => {
  const values = {
    sine: "-1/2",
    cosine: "-sqrt(3)/2",
    tangent: "1/sqrt(3)",
    cosecant: "-2",
    secant: "-2/sqrt(3)",
    cotangent: "sqrt(3)",
  };
  expect(grade(2, "independent", values)).toMatchObject({ score: 6, maxScore: 6 });
  expect(
    grade(2, "independent", { ...values, secant: "2/sqrt(3)", tangent: "sqrt(3)" }).score,
  ).toBe(4);
});

it("checks the exact ratio at a special angle without rounding a near miss", () => {
  for (const tangent of [
    "√3/3.0000000001",
    "0.5773502692*sqrt(1)",
    "√3/3+0.00000000001",
    "1/√0",
    "-1/√3",
    "√-3/3",
    "√3/3x",
  ]) {
    expect(grade(2, "independent", { tangent }).score, tangent).toBe(0);
  }
  for (const tangent of ["1/√3", "2√3/6", "√(1/3)", "sqrt(12)/6", "√３／３", "√3/(1+2)"]) {
    expect(grade(2, "independent", { tangent }).score, tangent).toBe(1);
  }
  expect(grade(2, "independent", { cotangent: "√12 − √3", sine: "(1−√4)/2" }).score).toBe(2);
  expect(
    grade(2, "independent", { cotangent: "√12 − √3.00000000001", sine: "1/(√4−2)" }).score,
  ).toBe(0);
  expect(grade(2, "independent", { sine: "−.5", secant: "−２／√３" }).score).toBe(2);
});

it("checks every authored exact ratio in Lesson 9.3 in both practice modes", () => {
  for (const { number, guided, independent } of lesson93Examples) {
    for (const mode of ["guided", "independent"] as const) {
      const task = mode === "guided" ? guided : independent;
      for (const field of task.fields) {
        if (!("answerFormat" in field) || field.answerFormat !== "trigExact") continue;
        for (const answer of [field.answer].flat()) {
          const result = grade(number, mode, { [field.id]: answer });
          expect(
            result.submissionData.parts.find((p) => p.partId === field.id)?.isCorrect,
            String(answer),
          ).toBe(true);
        }
      }
    }
  }
});
