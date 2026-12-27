import { describe, expect, it } from "vitest";
import {
  matchesExpandedPolynomial,
  parseExpandedUnivariatePolynomial,
} from "@/lib/activities/expanded-polynomial-answer";

describe("expanded polynomial answers", () => {
  it.each([
    ["−y³−y²*x+y*x²+x³", "x³+x²y−xy²−y³"],
    ["-21x/4 + 14*x³ - (7/2)*x²", "14x³−3.5x²−5.25x"],
    ["15 + 11*x + x^2", "x²+11x+15"],
    ["a¹²z*b^2/2 − 1/3", "-2/6 + .5b²za^12"],
    ["z − x + 0.25", "1/4 - x + z"],
    ["400 + 20L + L²", "L^2+20L+400"],
    ["0", "0"],
  ])("accepts %s as %s", (raw, expected) => {
    expect(matchesExpandedPolynomial(raw, expected)).toBe(true);
  });

  it.each([
    ["(x+3)(x+5)", "x²+8x+15"],
    ["x(x+1)", "x²+x"],
    ["x²+3x+8x+15", "x²+11x+15"],
    ["xy+yx", "2xy"],
    ["x*x", "x²"],
    ["x^-1", "x"],
    ["x⁻²", "x²"],
    ["x^0.5", "x"],
    ["x + 0z", "x"],
    ["x² + 11x + 15 + y", "x²+11x+15"],
    ["1/0*x", "x"],
    ["1//2x", ".5x"],
    ["x*", "x"],
    ["1 1x", "11x"],
    ["9007199254740993x", "9007199254740992x"],
    ["0.3333333333333333x", "x/3"],
    ["l²", "L²"],
  ])("rejects %s as %s", (raw, expected) => {
    expect(matchesExpandedPolynomial(raw, expected)).toBe(false);
  });

  it("treats numeric inputs as constants", () => {
    expect(matchesExpandedPolynomial(1e-7, "0.0000001")).toBe(true);
    expect(matchesExpandedPolynomial(1e-7, "e-7")).toBe(false);
    expect(matchesExpandedPolynomial(-1.25e21, "-1250000000000000000000")).toBe(true);
  });

  it.each([
    ["x^4+4x^3+3x^2-5", [-5, 0, 3, 4, 1]],
    ["1/2x⁴−4x²−x+1", [1, -1, -4, 0, 0.5]],
    ["y=3.14x^3+9.42x²", [0, 0, 9.42, 3.14]],
    ["f(t)=t³−4t²+1", [1, 0, -4, 1]],
    ["y=x^2+3x-1", [-1, 3, 1]],
    ["-2x+3", [3, -2]],
    ["7", [7]],
  ])("parses %s for plotting", (raw, expected) => {
    expect(parseExpandedUnivariatePolynomial(raw)).toEqual(expected);
  });

  it.each(["x^5+1", "xy+1", "x^2+x^2", "x^2=1", "x^2 +", "0x^2+1"])(
    "rejects unsupported plot function %s",
    (raw) => {
      expect(parseExpandedUnivariatePolynomial(raw)).toBeUndefined();
    },
  );

  it.each(["f(t)=x²+4", "x(x)=x²+4", "f(X)=x²+4", "y=y²+4"])(
    "rejects inconsistent input and output variables in %s",
    (raw) => {
      expect(parseExpandedUnivariatePolynomial(raw)).toBeUndefined();
      expect(matchesExpandedPolynomial(raw, raw.split("=")[1], true)).toBe(false);
    },
  );

  it("rejects invalid or oversized inputs", () => {
    for (const raw of [null, {}, Infinity, NaN, "", "x".repeat(1200)]) {
      expect(matchesExpandedPolynomial(raw, "x")).toBe(false);
    }
    expect(matchesExpandedPolynomial("x", "(x)")).toBe(false);
  });
});
