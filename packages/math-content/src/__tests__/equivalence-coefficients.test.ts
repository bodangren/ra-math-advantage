import { expect, it } from "vitest";
import { checkEquivalence } from "../algebraic/equivalence";

it.each([
  ["0i", "0"],
  ["-0i", "0"],
  ["3 + 0i", "3"],
  ["-3 - 0i", "-3"],
  ["0i + 7", "7 + 0.00i"],
  ["+i", "1i"],
  ["-i", "-1i"],
  ["2 + i", "2 + 1i"],
  ["2 - i", "-1i + 2"],
  ["-1.5 - .50i", "-0.5i - 1.50"],
  ["0√2", "0"],
  ["-0√2", "0"],
  ["0√2 + √2", "√2"],
  ["√3 + 0√3", "√3"],
  ["0√5 + 0√5", "0"],
  ["2√3 + √3", "√27"],
  ["-2√3", "-√12"],
  ["³√8", "√4"],
])("recognizes %s and %s in either order", (a, b) => {
  expect(checkEquivalence(a, b)).toBe(true);
  expect(checkEquivalence(b, a)).toBe(true);
});

it.each([
  ["0i", "i"],
  ["-0i", "-i"],
  ["3+0i", "3+i"],
  ["3-0i", "3-i"],
  ["0i+3", "i+3"],
  ["-3.5+0.0i", "-3.5+i"],
  ["i", "-i"],
  ["i", ".i"],
  ["i", "*i"],
  ["i+2", "i2"],
  ["3+i", "3i"],
  ["9007199254740993i", "9007199254740992i"],
  ["0.10000000000000001i", "0.1i"],
  ["0√2", "√2"],
  ["0√2 + √2", "2√2"],
  ["√2 + 0√2", "2√2"],
  ["√4", "-2"],
  ["√100000001", "10000"],
  ["³√1000000001", "1000"],
])("rejects a false match between %s and %s", (a, b) => {
  expect(checkEquivalence(a, b)).toBe(false);
  expect(checkEquivalence(b, a)).toBe(false);
});
