import { describe, expect, it } from "vitest";
import { matchesFactoredProduct } from "@/lib/activities/factored-product-answer";

describe("matchesFactoredProduct", () => {
  it("accepts reordered equivalent factors", () => {
    expect(matchesFactoredProduct("(x-6)(x+4)", "(x+4)(x-6)")).toBe(true);
  });

  it("accepts a squared factor or repeated copies", () => {
    expect(matchesFactoredProduct("(x-8)^2(x+2)", "(x-8)(x+2)(x-8)")).toBe(true);
  });

  it("normalizes signs, coefficient order, and monomial factors", () => {
    expect(matchesFactoredProduct("2x(1-x)", "-2x(x-1)")).toBe(true);
    expect(matchesFactoredProduct("x*x(x+1)", "x^2(x+1)")).toBe(true);
  });

  it("compares multivariate factors without depending on term order", () => {
    expect(matchesFactoredProduct("x(9y^2+6xy+4x^2)", "(4x^2+6xy+9y^2)x")).toBe(true);
  });

  it("keeps factors intact and rejects an expanded product", () => {
    expect(matchesFactoredProduct("x^2-2x-24", "(x+4)(x-6)")).toBe(false);
  });

  it("rejects malformed syntax and unrelated tokens", () => {
    expect(matchesFactoredProduct("(x+4)(x-6)garbage", "(x+4)(x-6)")).toBe(false);
    expect(matchesFactoredProduct("(x+4)^", "(x+4)^2")).toBe(false);
    expect(matchesFactoredProduct("(x+4)+(x-6)", "(x+4)(x-6)")).toBe(false);
    expect(matchesFactoredProduct("x-7(x+2)", "(x-7)(x+2)")).toBe(false);
    expect(matchesFactoredProduct("(x**y)", "xy")).toBe(false);
  });
  it("applies multiplication before a sum that has no grouping", () => {
    expect(matchesFactoredProduct("x-7*2", "2(x-7)")).toBe(false);
    expect(matchesFactoredProduct("4*3x", "12x")).toBe(true);
    expect(matchesFactoredProduct("(4*3x+5)(x-1)", "(43x+5)(x-1)")).toBe(false);
  });
});
