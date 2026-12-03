import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core";
import { describe, expect, it } from "vitest";
import { lesson82Examples } from "@/curriculum/lesson-8-2-revised";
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
