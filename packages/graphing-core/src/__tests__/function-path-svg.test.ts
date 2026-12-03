import { describe, expect, it } from "vitest";
import { generateFunctionPath, generateFunctionShadePath } from "../canvas-utils";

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

  it("restricts sampling to closed x-bounds without changing the viewport scale", () => {
    const path = generateFunctionPath("x^2", [-5, 5], [0, 25], 100, 100, undefined, [-2, 2]);
    const points = [...path.matchAll(/[ML] ([\d.-]+),([\d.-]+)/g)].map(([, x, y]) => ({
      x: Number(x),
      y: Number(y),
    }));

    expect(points.length).toBeGreaterThan(1);
    expect(Math.min(...points.map(({ x }) => x))).toBeCloseTo(30);
    expect(Math.max(...points.map(({ x }) => x))).toBeCloseTo(70);
    expect(points.every(({ x }) => x >= 30 && x <= 70)).toBe(true);
    expect(points.some(({ x, y }) => x === 50 && y === 100)).toBe(true);
  });

  it("applies sampling bounds to the independent coordinate for horizontal graphs", () => {
    const path = generateFunctionPath("x", [0, 10], [0, 10], 100, 100, "horizontal", [2, 4]);
    const points = [...path.matchAll(/[ML] ([\d.-]+),([\d.-]+)/g)].map(([, x, y]) => ({
      x: Number(x),
      y: Number(y),
    }));

    expect(Math.max(...points.map(({ y }) => y))).toBeCloseTo(80);
    expect(Math.min(...points.map(({ y }) => y))).toBeCloseTo(60);
    expect(points.every(({ y }) => y >= 60 && y <= 80)).toBe(true);
  });

  it("handles empty intersections and singleton bounds", () => {
    expect(generateFunctionPath("x", [-5, 5], [-5, 5], 100, 100, undefined, [6, 8])).toBe("");
    expect(generateFunctionPath("x^2", [-5, 5], [0, 25], 100, 100, undefined, [2, 2])).toBe(
      "M 70,84",
    );
  });

  it("keeps legacy sampling when bounds are omitted", () => {
    expect(generateFunctionPath("x", [0, 1], [0, 1], 2, 2)).toBe("M 0,2 L 1,1 L 2,0");
  });
});

it("clips radical inequality shading to the closed domain endpoint", () => {
  const path = generateFunctionShadePath(
    "sqrt(2*(x+2.5))",
    "below",
    [-5, 5],
    [-5, 5],
    100,
    100,
    [-2.5, 5],
  );
  expect(path).toMatch(/^M 25,100 L 25,50 L /);
  expect(path.endsWith("L 100,100 Z")).toBe(true);
});
