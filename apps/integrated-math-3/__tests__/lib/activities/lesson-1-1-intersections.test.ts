import { describe, expect, it } from "vitest";
import {
  bisectPolynomialIntersection,
  expandedPolynomialCoefficients,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { lesson11PracticePropsSchema } from "@/lib/activities/schemas/lesson-1-1-practice.schema";

describe("Lesson 1-1 graph intersections", () => {
  it("finds a quartic crossing and rounds its x-coordinate to hundredths", () => {
    const coefficients = expandedPolynomialCoefficients("x^4+4x^3+3x^2-5");
    expect(coefficients).toBeDefined();
    expect(bisectPolynomialIntersection(coefficients!, 0, -4, -3, [-4, 4])).toBe(-3.22);
  });

  it("rejects bounds that do not straddle a crossing", () => {
    const coefficients = expandedPolynomialCoefficients("x^4+4x^3+3x^2-5");
    expect(bisectPolynomialIntersection(coefficients!, 0, -3, -2, [-4, 4])).toBeNull();
  });

  it("finds a cubic crossing a student-entered horizontal target", () => {
    const coefficients = expandedPolynomialCoefficients("x^3");
    expect(bisectPolynomialIntersection(coefficients!, 8, 1, 3, [0, 4])).toBe(2);
  });

  it("publishes the control without exposing expected intersections", () => {
    const props = publicLesson11Practice({
      prompt: "Graph and find the crossing.",
      fields: [{ id: "function", label: "Function", answer: { polynomial: "x^3-2" } }],
      graph: {
        domain: [-4, 4],
        range: [-10, 10],
        functionFields: ["function"],
        findIntersections: true,
        freePlot: true,
        expectedPoints: [{ x: 1.26, y: 0 }],
      },
    });

    expect(lesson11PracticePropsSchema.safeParse(props).success).toBe(true);
    expect(props.graph).toMatchObject({ findIntersections: true });
    expect(props.graph).not.toHaveProperty("expectedPoints");
    expect(props).not.toHaveProperty("pointCount");
    expect(JSON.stringify(props)).not.toContain('"polynomial"');
  });
});
