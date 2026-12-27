import { describe, expect, it } from "vitest";
import {
  matchesLogarithmicFunction,
  parseLogarithmicFunction,
  sampleLogarithmicFunction,
} from "@/lib/activities/logarithmic-function";

describe("logarithmic function parser", () => {
  it.each([
    ["log(x)", 1, 10, 0, 0],
    ["log_(1/9)(x)", 1, 1 / 9, 0, 0],
    ["2log_4(x+3)-2", 2, 4, -3, -2],
    ["g(x) = -3 * log_10 ( x - 2 ) + 1", -3, 10, 2, 1],
    ["y=log_2(x)", 1, 2, 0, 0],
  ])("parses %s", (input, coefficient, base, shift, offset) => {
    expect(parseLogarithmicFunction(input)).toMatchObject({ coefficient, base, shift, offset });
  });

  it("compares equivalent forms by their four parameters", () => {
    expect(matchesLogarithmicFunction("2log_4(x+3)-2", "2 * log_(4)(x - (-3)) - 2")).toBe(true);
    expect(matchesLogarithmicFunction("log_4(x)", "log_5(x)")).toBe(false);
  });

  it("exposes a canonical graph expression and evaluates only in the domain", () => {
    const parsed = parseLogarithmicFunction("2log_4(x+3)-2");
    expect(parsed?.expression).toContain("ln(");
    expect(parsed?.asymptote).toBe(-3);
    expect(parsed?.domain).toEqual([-3, Infinity]);
    expect(parsed?.evaluate(-3)).toBeNaN();
    expect(parsed?.evaluate(-2)).toBeCloseTo(-2);
    expect(sampleLogarithmicFunction(parsed!, -4, 2, 4)).toHaveLength(4);
  });

  it.each([
    "log_1(x)",
    "log_0(x)",
    "log_-2(x)",
    "0log_2(x)",
    "*log_2(x)",
    "log_2(x)+Infinity",
    "log_2(x+)",
    "log_2(y)",
    "log_2(x)^2",
    "log_2(x);alert(1)",
    "log_(1/0)(x)",
    "log_(0/2)(x)",
    "2e999log_2(x)",
  ])("rejects %s", (input) => {
    expect(parseLogarithmicFunction(input)).toBeUndefined();
  });
});
