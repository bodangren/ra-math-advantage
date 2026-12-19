import { expect, it } from "vitest";
import { numericAnswer } from "../index";

it.each([
  ["0", 0],
  ["+.25", 0.25],
  [" −3 / 4 ", -0.75],
  [".6/-1.5", -0.4],
  ["5.", 5],
] as const)("reads a signed decimal or a fraction %s", (answer, value) =>
  expect(numericAnswer(answer)).toBeCloseTo(value, 10),
);
it.each([
  " ",
  ".",
  "1/0",
  "1/−0",
  "1 2",
  "1/2/3",
  "pi",
  "NaN",
  "1e5",
  "0x11",
  "5 cm",
  "1/" + "9".repeat(400),
])("does not grade an invalid response %s", (answer) =>
  expect(numericAnswer(answer)).toBeUndefined(),
);
