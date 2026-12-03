import { describe, expect, it } from "vitest";
import { generateFunctionPath } from "../canvas-utils";

it("plots an x-as-a-function-of-y relation through its sideways vertex", () => {
  const path = generateFunctionPath("(x-6)^2/5+6/5", [0, 5], [0, 10], 500, 500, "horizontal");
  const points = [...path.matchAll(/[ML] ([\d.]+),([\d.]+)/g)];
  expect(
    points.some(([, x, y]) => Math.abs(Number(x) - 120) < 0.01 && Math.abs(Number(y) - 200) < 0.01),
  ).toBe(true);
});

describe("generateFunctionPath SVG coordinates", () => {
  it("emits valid move and line commands through the literal quadratic vertex", () => {
    const path = generateFunctionPath("x^2 + 2x - 3", [-10, 10], [-10, 10], 600, 600);

    expect(path).toMatch(/^M \d+(?:\.\d+)?,\d+(?:\.\d+)?(?: L \d+(?:\.\d+)?,\d+(?:\.\d+)?)+$/);
    expect(path.split(" ")).toContain("270,420");
  });
});
