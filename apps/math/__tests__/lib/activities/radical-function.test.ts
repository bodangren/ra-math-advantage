import { describe, expect, it } from "vitest";
import { matchesRadicalFunction, parseRadicalFunction } from "@/lib/activities/radical-function";

describe("learner radical curves", () => {
  it("finds the endpoint and direction of a reflected radicand", () => {
    const parsed = parseRadicalFunction("q(x)=√(2−x)+5");
    expect(parsed?.bounds).toEqual([-Infinity, 2]);
    expect(parsed?.evaluate(2)).toBe(5);
    expect(parsed?.evaluate(-2)).toBe(7);
    expect(parsed?.evaluate(3)).toBeNaN();
  });

  it("accepts equivalent scales and offsets while preserving the sign and root index", () => {
    expect(matchesRadicalFunction("-sqrt(4x+4)/6", "-(1/3)sqrt(x+1)")).toBe(true);
    expect(matchesRadicalFunction("9-cbrt(x-2)", "cbrt(2-x)+9")).toBe(true);
    expect(matchesRadicalFunction("sqrt(x+1)/3", "-(1/3)sqrt(x+1)")).toBe(false);
    expect(matchesRadicalFunction("sqrt(x+1)", "cbrt(x+1)")).toBe(false);
  });

  it("draws a model in its named variable and rejects other expression forms", () => {
    const parsed = parseRadicalFunction("d(t)=sqrt(9+36t²)", "t");
    expect(parsed?.evaluate(2 / 3)).toBe(5);
    expect(parseRadicalFunction("sqrt(9+36x^2)", "t")).toBeUndefined();
    expect(parseRadicalFunction("sqrt(x+y)")).toBeUndefined();
    expect(parseRadicalFunction("0sqrt(x)")).toBeUndefined();
    expect(parseRadicalFunction("sqrt(x-2)+1/0")).toBeUndefined();
    expect(parseRadicalFunction("sqrt(x);alert(1)")).toBeUndefined();
  });
});
