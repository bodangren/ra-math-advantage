import { describe, expect, it } from "vitest";
import {
  reconstructAsymptoticBranches,
  reconstructSinusoid,
  sampleAsymptoticBranches,
} from "../../../lib/activities/trigonometric-plot";

describe("reconstructSinusoid", () => {
  it("samples a cosine cycle from five quarter-period landmarks", () => {
    const result = reconstructSinusoid(
      [
        { x: 0, y: 5 },
        { x: 2, y: 2 },
        { x: 4, y: -1 },
        { x: 6, y: 2 },
        { x: 8, y: 5 },
      ],
      2,
    );

    expect(result?.amplitude).toBe(3);
    expect(result?.period).toBe(8);
    expect(result?.points).toHaveLength(81);
    expect(result?.points[0]).toEqual({ x: 0, y: 5 });
    expect(result?.points[20]?.y).toBeCloseTo(2);
    expect(result?.points[40]?.y).toBeCloseTo(-1);
    expect(result?.points[60]?.y).toBeCloseTo(2);
    expect(result?.points[80]).toEqual({ x: 8, y: 5 });
  });

  it("accepts a sine-oriented cycle and a nonzero start coordinate", () => {
    const result = reconstructSinusoid(
      [
        { x: 10, y: 1 },
        { x: 12, y: 4 },
        { x: 14, y: 7 },
        { x: 16, y: 4 },
        { x: 18, y: 1 },
      ],
      4,
      5,
    );

    expect(result?.amplitude).toBe(3);
    expect(result?.period).toBe(8);
    expect(result?.points).toHaveLength(5);
    result?.points.forEach(({ y }, index) => expect(y).toBeCloseTo([1, 4, 7, 4, 1][index]!));
  });

  it("returns undefined until all five landmarks are finite and coherent", () => {
    expect(reconstructSinusoid([{ x: 0, y: 0 }], 0)).toBeUndefined();
    expect(
      reconstructSinusoid(
        [
          { x: 0, y: 5 },
          { x: 2, y: 2 },
          { x: 4, y: -1 },
          { x: 6, y: 2 },
          { x: 8, y: 1 },
        ],
        2,
      ),
    ).toBeUndefined();
    expect(
      reconstructSinusoid(
        [
          { x: 0, y: 5 },
          { x: 2, y: 2 },
          { x: 4, y: -1 },
          { x: 6, y: 2 },
          { x: 9, y: 5 },
        ],
        2,
      ),
    ).toBeUndefined();
  });

  it("rejects zero amplitude and invalid sampling requests", () => {
    const flat = Array.from({ length: 5 }, (_, index) => ({ x: index, y: 2 }));
    const valid = [
      { x: 0, y: 1 },
      { x: 1, y: 2 },
      { x: 2, y: 3 },
      { x: 3, y: 2 },
      { x: 4, y: 1 },
    ];

    expect(reconstructSinusoid(flat, 2)).toBeUndefined();
    expect(reconstructSinusoid(valid, 2, 1)).toBeUndefined();
    expect(reconstructSinusoid(valid, 2, 2050)).toBeUndefined();
  });
});

describe("sampleAsymptoticBranches", () => {
  it("returns separate tangent branches around each asymptote", () => {
    const result = sampleAsymptoticBranches((x) => Math.tan(x), [-Math.PI / 2, Math.PI / 2], {
      x: [-Math.PI, Math.PI],
      y: [-4, 4],
    });

    expect(result?.segments.length).toBe(3);
    for (const segment of result?.segments ?? []) {
      expect(segment.length).toBeGreaterThan(1);
      expect(segment.every(({ y }) => y >= -4 && y <= 4)).toBe(true);
    }
    expect(result?.segments[0]?.at(-1)?.x).toBeLessThan(-Math.PI / 2);
    expect(result?.segments[1]?.[0]?.x).toBeGreaterThan(-Math.PI / 2);
    expect(result?.segments[1]?.at(-1)?.x).toBeLessThan(Math.PI / 2);
    expect(result?.segments[2]?.[0]?.x).toBeGreaterThan(Math.PI / 2);
  });

  it("splits visible pieces when a branch goes outside the y bounds", () => {
    const result = sampleAsymptoticBranches((x) => x, [], { x: [-2, 2], y: [-0.5, 0.5] }, 21);

    expect(result?.segments).toHaveLength(1);
    expect(result?.segments[0]?.every(({ y }) => y >= -0.5 && y <= 0.5)).toBe(true);
    expect(result?.segments[0]?.[0]?.x).toBeGreaterThan(-1);
    expect(result?.segments[0]?.at(-1)?.x).toBeLessThan(1);
  });

  it("rejects invalid bounds and unsorted asymptotes", () => {
    expect(sampleAsymptoticBranches(Math.tan, [1, -1], { x: [-2, 2], y: [-4, 4] })).toBeUndefined();
    expect(sampleAsymptoticBranches(Math.tan, [], { x: [2, -2], y: [-4, 4] })).toBeUndefined();
  });
  it("samples reciprocal and cotangent branches without crossing their poles", () => {
    const cases = [
      { evaluate: (x: number) => 1 / Math.sin(x), asymptotes: [0, Math.PI] },
      { evaluate: (x: number) => 1 / Math.cos(x), asymptotes: [-Math.PI / 2, Math.PI / 2] },
      { evaluate: (x: number) => Math.cos(x) / Math.sin(x), asymptotes: [0, Math.PI] },
    ];

    for (const { evaluate, asymptotes } of cases) {
      const result = sampleAsymptoticBranches(evaluate, asymptotes, {
        x: [-1, Math.PI + 1],
        y: [-5, 5],
      });
      expect(result?.segments.length).toBeGreaterThanOrEqual(2);
      for (const segment of result?.segments ?? []) {
        expect(segment.every(({ y }) => Number.isFinite(y) && y >= -5 && y <= 5)).toBe(true);
      }
    }
  });
});

describe("reconstructAsymptoticBranches", () => {
  it("fits an increasing tangent branch from ordered poles and landmarks", () => {
    const result = reconstructAsymptoticBranches(
      "tangent",
      [-Math.PI / 2, Math.PI / 2, (3 * Math.PI) / 2],
      [
        { x: -Math.PI / 4, y: -1 },
        { x: 0, y: 0 },
        { x: Math.PI / 4, y: 1 },
      ],
      0,
      { x: [-Math.PI, 2 * Math.PI], y: [-4, 4] },
    );

    expect(result?.period).toBeCloseTo(Math.PI);
    expect(result?.amplitude).toBeCloseTo(1);
    expect(result?.segments).toHaveLength(4);
    expect(result?.segments.every((segment) => segment.length > 1)).toBe(true);
  });

  it("fits a decreasing cotangent orientation from the point order", () => {
    const result = reconstructAsymptoticBranches(
      "tangent",
      [-Math.PI / 2, Math.PI / 2],
      [
        { x: -Math.PI / 4, y: 1 },
        { x: 0, y: 0 },
        { x: Math.PI / 4, y: -1 },
      ],
      0,
      { x: [-1.5, 1.5], y: [-4, 4] },
    );

    expect(result?.amplitude).toBeCloseTo(1);
    expect(result?.scale).toBeCloseTo(-1);
    expect(result?.segments).toHaveLength(1);
  });

  it("fits secant or cosecant branches with alternating orientation", () => {
    const result = reconstructAsymptoticBranches(
      "reciprocal",
      [-Math.PI / 2, Math.PI / 2, (3 * Math.PI) / 2],
      [
        { x: 0, y: 2 },
        { x: Math.PI / 4, y: 2 * Math.SQRT2 },
        { x: Math.PI, y: -2 },
      ],
      0,
      { x: [-1.5, 4.5], y: [-5, 5] },
    );

    expect(result?.period).toBeCloseTo(Math.PI);
    expect(result?.amplitude).toBeCloseTo(2);
    expect(result?.segments.length).toBeGreaterThanOrEqual(2);
    for (const segment of result?.segments ?? []) {
      expect(segment.every(({ y }) => Number.isFinite(y) && y >= -5 && y <= 5)).toBe(true);
    }
  });

  it("rejects unequal poles and incoherent learner landmarks", () => {
    expect(
      reconstructAsymptoticBranches(
        "tangent",
        [0, Math.PI, 2 * Math.PI + 1e-3],
        [
          { x: Math.PI / 4, y: -1 },
          { x: Math.PI / 2, y: 0 },
          { x: (3 * Math.PI) / 4, y: 1 },
        ],
        0,
        { x: [0, 2 * Math.PI], y: [-4, 4] },
      ),
    ).toBeNull();
    expect(
      reconstructAsymptoticBranches(
        "tangent",
        [-Math.PI / 2, Math.PI / 2],
        [
          { x: -Math.PI / 4, y: -1 },
          { x: Math.PI / 4, y: 3 },
        ],
        0,
        { x: [-1.5, 1.5], y: [-4, 4] },
      ),
    ).toBeNull();
  });

  it("accepts pole spacing that differs only by floating-point rounding", () => {
    const result = reconstructAsymptoticBranches(
      "tangent",
      [0, Math.PI, 2 * Math.PI + 1e-10],
      [
        { x: Math.PI / 4, y: -1 },
        { x: Math.PI / 2, y: 0 },
        { x: (3 * Math.PI) / 4, y: 1 },
      ],
      0,
      { x: [0, 2 * Math.PI], y: [-4, 4] },
    );
    expect(result?.period).toBeCloseTo(Math.PI);
  });
});
