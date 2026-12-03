import { validate } from "convex-helpers/validators";
import { describe, expect, it } from "vitest";
import schema from "@/convex/schema";
import { buildIm3QuadraticFormulaDraftDocuments } from "@/convex/seed/seed_lesson_1_6";

const validator = schema.tables.activities.validator;
const guided = buildIm3QuadraticFormulaDraftDocuments(
  "guided_practice",
  "activities:guided" as never,
  0,
).activity;
const independent = buildIm3QuadraticFormulaDraftDocuments(
  "independent_practice",
  "activities:independent" as never,
  0,
).activity;
const worked = {
  equation: "x^2 - 1 = 0",
  presentationMode: "worked",
  prompt: "Solve the equation.",
  title: "Quadratic Formula",
  workedSteps: [{ description: "Substitute the coefficients.", expression: "b = 0" }],
};

describe("Quadratic Formula activity storage", () => {
  it("accepts both generated seed documents, worked steps, and legacy coefficients", () => {
    for (const activity of [
      guided,
      independent,
      { ...guided, props: worked },
      {
        ...guided,
        props: { equation: worked.equation, coefficients: { a: 1, b: 0, c: -1 } },
      },
    ])
      expect(validate(validator, activity)).toBe(true);
  });

  it("rejects private answers and fields from a different presentation mode", () => {
    for (const props of [
      { ...guided.props, canonicalAnswers: { x1: 1 } },
      { ...guided.props, fieldHelp: { correctAnswer: "1" } },
      { ...worked, workedSteps: [{ description: "Solve.", correctAnswer: 1 }] },
      { ...independent.props, fieldHelp: { x1: "Enter one root." } },
      { ...worked, workedSteps: undefined },
    ])
      expect(validate(validator, { ...guided, props })).toBe(false);
  });
});
