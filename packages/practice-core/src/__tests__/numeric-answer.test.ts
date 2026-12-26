import { expect, it } from "vitest";
import { numericAnswer } from "../index";

it.each([
  ["0", 0],
  ["+.25", 0.25],
  [" −3 / 4 ", -0.75],
  [".6/-1.5", -0.4],
  ["5.", 5],
  ["９", 9],
  ["＋．２５", 0.25],
  [" －３５ ／ ３７ ", -35 / 37],
  ["−３．５/＋２", -1.75],
  ["１．５／－３", -0.5],
] as const)("reads a signed decimal or a fraction %s", (answer, value) =>
  expect(numericAnswer(answer)).toBeCloseTo(value, 10),
);
it.each([
  " ",
  ".",
  "1/0",
  "１／－０",
  "１／２／３",
  "１ ２",
  "１，５",
  "１、５",
  "２²",
  "½",
  "３．１４％",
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
