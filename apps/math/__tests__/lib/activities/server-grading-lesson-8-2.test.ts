import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson82Examples } from "@/curriculum/im3/lesson-8-2-revised";
import { LESSON11_COMPONENT, publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import {
  PROBABILITY_SIMULATION_SEED,
  readPracticeSimulation,
  runPracticeSimulation,
  simulationAnswer,
} from "@/lib/activities/probability-simulation";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";

type Mode = "guided" | "independent";

function grade(number: number, mode: Mode, answers: Record<string, unknown>) {
  const id = `lesson-8-2-${number}-${mode}`;
  return gradeServerOwnedSubmission(
    {
      id,
      stableActivityId: `math.im3.lesson.8.2.example-${number}.${mode}`,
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

describe("Lesson 8.2 probability comparison", () => {
  it.each([
    ["guided", "guided-1", "25%", "38%", 13],
    ["independent", "independent-3", "16.7%", "18.0 %", 1.3],
  ] as const)(
    "scores the %s comparison separately from both percentages",
    (mode, prefix, predicted, observed, gap) => {
      const field = prefix + "-compare";
      const practice = publicLesson11Practice(lesson82Examples[0][mode]);
      expect(practice.prompt).toMatch(/compare/i);
      expect(practice.prompt).toMatch(/percentage points/i);
      expect(practice.fields?.find(({ id }) => id === field)).toEqual({
        id: field,
        label: expect.stringMatching(/experimental.*theoretical/i),
        options: ["Below the model", "Equal to the model", "Above the model"],
      });
      const answers = {
        [prefix + "-theoretical"]: predicted,
        [prefix + "-experimental"]: observed,
        [field]: "Above the model",
        [prefix + "-gap"]: gap,
      };
      expect(grade(1, mode, answers)).toMatchObject({ score: 4, maxScore: 4 });
      const missedGap = grade(1, mode, { ...answers, [prefix + "-gap"]: gap / 100 });
      expect(missedGap).toMatchObject({ score: 3, maxScore: 4 });
      expect(
        missedGap.submissionData.parts.find((part) => part.partId === prefix + "-gap")?.isCorrect,
      ).toBe(false);
      for (const wrong of ["Below the model", "Equal to the model", ""]) {
        const result = grade(1, mode, { ...answers, [field]: wrong });
        expect(result).toMatchObject({ score: 3, maxScore: 4 });
        expect(
          result.submissionData.parts.filter((part) => !part.isCorrect).map((part) => part.partId),
        ).toEqual([field]);
      }
    },
  );

  it("requires percentages rounded to tenths even with a correct comparison", () => {
    for (const wrong of ["1/6", "0.167", "16.7%%", "16.6%", "50/3%", "16.67%"]) {
      const result = grade(1, "independent", {
        "independent-3-theoretical": wrong,
        "independent-3-experimental": 18,
        "independent-3-compare": "Above the model",
        "independent-3-gap": 1.3,
      });
      expect(result, wrong).toMatchObject({ score: 3, maxScore: 4 });
      expect(
        result.submissionData.parts.find((part) => part.partId === "independent-3-theoretical")
          ?.isCorrect,
      ).toBe(false);
    }
  });
});

describe("Lesson 8.2 simulation grading", () => {
  it("runs the submitted model and grades a wrong model separately from the outcome", () => {
    const practice = lesson82Examples[1].guided;
    const simulation = practice.probabilitySimulation;
    if (!simulation) throw new Error("Expected a simulation.");
    const answers: Record<string, unknown> = Object.fromEntries(
      practice.fields.map(({ id, answer }) => [id, answer]),
    );
    answers["guided-4-random-cutoff"] = 0;
    const model = readPracticeSimulation(simulation, (field) => Number(answers[field]));
    if (!model) throw new Error("Expected a valid model.");
    const seed = 23;
    const result = runPracticeSimulation(model, seed);
    expect(result.runs[0].successes).toBe(0);
    answers[PROBABILITY_SIMULATION_SEED] = seed;
    for (const { fieldId, statistic, referenceFrequency } of simulation.resultBindings) {
      answers[fieldId] = simulationAnswer(model, result, statistic, referenceFrequency);
    }
    const graded = grade(2, "guided", answers);
    expect(graded.score).toBe(practice.fields.length - 1);
    expect(
      graded.submissionData.parts.find(({ partId }) => partId === "guided-4-random-cutoff")
        ?.isCorrect,
    ).toBe(false);
  });

  it.each(["guided", "independent"] as const)("grades every %s example", (mode) => {
    for (const example of lesson82Examples) {
      const activity = example[mode];
      const simulation = activity.probabilitySimulation;
      const answers: Record<string, unknown> = Object.fromEntries(
        activity.fields.map(({ id, answer }) => [id, answer]),
      );
      if (!simulation) {
        expect(grade(example.number, mode, answers).score).toBe(activity.fields.length);
        continue;
      }

      expect(() => grade(example.number, mode, answers)).toThrow(
        "Invalid probability simulation seed",
      );
      expect(publicLesson11Practice(activity).probabilitySimulation).not.toHaveProperty(
        "resultBindings",
      );
      const model = readPracticeSimulation(simulation, (field) => Number(answers[field]));
      if (!model) throw new Error("Expected a valid model.");
      for (const seed of [17, 2026, 8192]) {
        const result = runPracticeSimulation(model, seed);
        answers[PROBABILITY_SIMULATION_SEED] = seed;
        for (const { fieldId, statistic, referenceFrequency } of simulation.resultBindings) {
          answers[fieldId] = simulationAnswer(model, result, statistic, referenceFrequency);
        }
        const graded = grade(example.number, mode, answers);
        expect(graded.score).toBe(activity.fields.length);
        if (example.number === 3 && mode === "independent") {
          const raffle = {
            ...answers,
            "independent-15-first-draw": "5/14",
            "independent-15-second-draw": "14/41",
            "independent-15-third-draw": "13/40",
            "independent-15-theoretical-probability": "3.963%",
          };
          expect(grade(3, mode, raffle).score).toBe(activity.fields.length);
          expect(grade(3, mode, { ...raffle, "independent-15-second-draw": "15/42" }).score).toBe(
            activity.fields.length - 1,
          );
        }
        expect(graded.submissionData.answers[PROBABILITY_SIMULATION_SEED]).toBe(seed);
        const countId = simulation.resultBindings[0].fieldId;
        const wrong = grade(example.number, mode, {
          ...answers,
          [countId]: Number(answers[countId]) + 1,
        });
        expect(wrong.score).toBe(activity.fields.length - 1);
      }
    }
  });
});
