import { describe, expect, it } from "vitest";
import { matchesRationalFunction, parseRationalFunction } from "@/lib/activities/rational-function";

describe("parseRationalFunction", () => {
  it("parses one rational term with a polynomial offset", () => {
    const parsed = parseRationalFunction("-1/x+4");
    expect(parsed?.expression).toBe("(4x-1)/(x)");
    expect(parsed?.excludedInputs).toEqual([0]);
    expect(parsed?.evaluate(2)).toBeCloseTo(3.5);
    expect(Number.isNaN(parsed?.evaluate(0))).toBe(true);
  });

  it("supports another exact variable and a function definition", () => {
    const parsed = parseRationalFunction("f(n)=435+5000/n", "n");
    expect(parsed?.expression).toBe("(435x+5000)/(x)");
    expect(parsed?.evaluate(5)).toBeCloseTo(1435);
    expect(parseRationalFunction("y=4-1/x")?.expression).toBe("(4x-1)/(x)");
    expect(parseRationalFunction("I=110/R", "R")?.expression).toBe("(110)/(x)");
    expect(parseRationalFunction("C=435+5000/n", "n")?.expression).toBe("(435x+5000)/(x)");
    expect(parseRationalFunction("r(t)=110/t", "t")?.expression).toBe("(110)/(x)");
    expect(parseRationalFunction("f(x)=435+5000/x", "n")).toBeUndefined();
    expect(parseRationalFunction("435+5000/x", "n")).toBeUndefined();
  });

  it("matches an offset form with its equivalent common fraction", () => {
    expect(matchesRationalFunction("x-10+36/(x+2)", "(x-4)^2/(x+2)")).toBe(true);
    expect(matchesRationalFunction("4-1/x", "(4x-1)/x")).toBe(true);
  });

  it("accepts a parenthesized binomial square and rational denominator coefficients", () => {
    const parsed = parseRationalFunction("x^3/(x+2/3)");
    expect(parsed?.expression).toBe("(x^3)/(x+0.666666666666667)");
    expect(parsed?.evaluate(1)).toBeCloseTo(0.6);
  });

  it("keeps an original excluded input when the canonical rule has a hole", () => {
    const parsed = parseRationalFunction("(x-4)^2/(x-4)");
    expect(parsed?.expression).toBe("x-4");
    expect(parsed?.excludedInputs).toEqual([4]);
    expect(Number.isNaN(parsed?.evaluate(4))).toBe(true);
    expect(matchesRationalFunction("(x-4)^2/(x-4)", "x-4")).toBe(false);
  });

  it("rejects multiple rational terms, nonlinear denominators, and unsafe syntax", () => {
    expect(parseRationalFunction("1/x+1/(x+1)")).toBeUndefined();
    expect(parseRationalFunction("x^3/(x^2+1)")).toBeUndefined();
    expect(parseRationalFunction("x/(x+1);globalThis.alert(1)")).toBeUndefined();
    expect(parseRationalFunction("x/(0x+2)")).toBeUndefined();
  });
});
