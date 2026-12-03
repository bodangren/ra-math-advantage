import { describe, expect, it } from "vitest";
import { bisectGraphIntersection } from "@/lib/activities/lesson-1-1-practice";
import { parseRadicalFunction } from "@/lib/activities/radical-function";

describe("graph intersections for radical equations", () => {
  it("draws a zero from a learner's related function", () => {
    const { evaluate } = parseRadicalFunction("cbrt(5b-4)-2", "b")!;
    expect(bisectGraphIntersection(evaluate, () => 0, 2, 3, [0, 5])).toEqual({ x: 2.4, y: 0 });
  });

  it("finds the intersection only across the shared domain and rounds both coordinates", () => {
    const first = parseRadicalFunction("sqrt(2x+7)")!.evaluate;
    const second = parseRadicalFunction("5-sqrt(3x)")!.evaluate;
    expect(bisectGraphIntersection(first, second, 1, 2, [-4, 5])).toEqual({ x: 1.23, y: 3.08 });
    expect(bisectGraphIntersection(first, second, -1, 2, [-4, 5])).toBeNull();
    expect(bisectGraphIntersection(first, second, 2, 4, [-4, 5])).toBeNull();
    expect(bisectGraphIntersection(first, second, 2, 1, [-4, 5])).toBeNull();
  });

  it("rejects coincident endpoint values and intersections outside the displayed domain", () => {
    const same = (x: number) => x;
    expect(bisectGraphIntersection(same, same, 1, 2, [0, 5])).toBeNull();
    expect(bisectGraphIntersection(same, () => 1, -1, 2, [0, 5])).toBeNull();
  });
});
