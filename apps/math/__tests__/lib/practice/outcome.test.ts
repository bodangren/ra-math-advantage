import { expect, it } from "vitest";
import { outcomeText } from "@/lib/practice/outcome";

it.each([
  [2, 2, "Correct"],
  [1.5, 1.5, "Correct"],
  [3, 4, "Partly correct"],
  [0, 4, "Not correct yet"],
  [0, 0, "Not correct yet"],
])("states %d of %d as %s", (score, maxScore, text) => {
  expect(outcomeText(score, maxScore)).toBe(text);
});
