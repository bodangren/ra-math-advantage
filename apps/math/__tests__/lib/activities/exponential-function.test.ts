import { describe, expect, it } from "vitest";
import {
  matchesExponentialFunction,
  parseExponentialFunction,
} from "@/lib/activities/exponential-function";

describe("learner exponential curves", () => {
  it("reads decimal bases and positive rational bases", () => {
    expect(parseExponentialFunction("1.5^x")?.evaluate(2)).toBe(2.25);
    expect(parseExponentialFunction("(5/2)^x")?.evaluate(-1)).toBe(0.4);
  });

  it("accepts common forms of the same transformed exponential", () => {
    expect(parseExponentialFunction("-4*(3/5)^(x+4)+3")?.evaluate(-4)).toBeCloseTo(-1);
    expect(parseExponentialFunction("-0.5*(3/8)^(x+2)+9")?.evaluate(-2)).toBeCloseTo(8.5);
    expect(matchesExponentialFunction("4^x*4-5", "4^(x+1)-5")).toBe(true);
    expect(matchesExponentialFunction("-2(4^x)", "-2*4^x")).toBe(true);
    expect(matchesExponentialFunction("-0.4(3^(x+2))+4", "-0.4*3^(x+2)+4")).toBe(true);
    expect(matchesExponentialFunction("A(t)=40(1+0.2)^t", "40*1.2^t", "t")).toBe(true);
    expect(parseExponentialFunction("e^(2x-1)")?.evaluate(1 / 2)).toBeCloseTo(1);
  });

  it("distinguishes a reflected curve from an invalid negative base", () => {
    const reflected = parseExponentialFunction("-(1/2)^x+3");
    expect(reflected?.evaluate(-1)).toBe(1);
    expect(parseExponentialFunction("(-1/2)^x+3")).toBeUndefined();
    expect(parseExponentialFunction("1^x")).toBeUndefined();
    expect(parseExponentialFunction("3^(x^2)")).toBeUndefined();
    expect(parseExponentialFunction("3^x+1/0")).toBeUndefined();
    expect(parseExponentialFunction("3^x;alert(1)")).toBeUndefined();
    expect(parseExponentialFunction("3^t", "x")).toBeUndefined();
  });
});
