import { expect, it } from "vitest";
import { checkEquivalence } from "../algebraic/equivalence";
it.each([
  ["2*3", "23"],
  ["(x+1)^2+5", "x^2+2x+1"],
  ["x--1", "x-1"],
  ["1/2+4", "1/2"],
])("does not equate %s with %s", (a, b) => expect(checkEquivalence(a, b)).toBe(false));

it("compares the x-coefficient and the constant separately", () => {
  expect(checkEquivalence("(1/2)x+3", "(3/2)x+2")).toBe(false);
  expect(checkEquivalence("(1/2)x+3", "7/2")).toBe(false);
  expect(checkEquivalence("(1/2)x+3", "(2/4)x+3")).toBe(true);
});
