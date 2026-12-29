import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Diagram } from "@/components/student/Im3SkillPractice";
import type { Chart } from "@/lib/practice/im3-questions";
import { publicQuestion } from "@/lib/practice/skill-questions";

const chart: Chart = {
  kind: "polar",
  description: "Polar curve.",
  inputStart: 0,
  points: [
    [0, 0],
    [1, 0],
    [2, 0],
    [3, 0],
  ],
};
const trace = () => screen.getByRole("img").querySelector("polyline");
const points = () =>
  trace()!
    .getAttribute("points")!
    .split(" ")
    .map((p) => p.split(",").map(Number));

it("draws a rose only from the signed entries and the student's frequency", () => {
  const { rerender } = render(<Diagram chart={chart} answers={["4", "0", "-4", "0", "4", ""]} />);
  expect(trace()).toBeNull();
  rerender(<Diagram chart={chart} answers={["4", "0", "-4", "0", "4", "3"]} />);
  const curve = points();
  const [x, y] = curve[0];
  // The tip r = -4 at θ = π/3 goes down and to the left of the pole.
  const second = curve[(curve.length - 1) / 6];
  expect(second[0]).toBeLessThan(x);
  expect(second[1]).toBeGreaterThan(y);
  expect(screen.getByRole("img").getAttribute("aria-label")).toContain("−4");
  rerender(<Diagram chart={chart} answers={["4", "0", "4", "0", "4", "3"]} />);
  expect(trace()).toBeNull();
  rerender(<Diagram chart={chart} answers={["4", "0", "-4", "0", "4", "100000000"]} />);
  expect(trace()).toBeNull();
});

it("does not complete an entire rose for a partial petal", () => {
  const part: Chart = {
    ...chart,
    turns: 2,
    partial: true,
    points: [
      [1, 0],
      [2, 0],
    ],
  };
  const { rerender } = render(<Diagram chart={part} answers={["0", ""]} />);
  expect(trace()).toBeNull();
  rerender(<Diagram chart={part} answers={["0", "-6"]} />);
  const curve = points();
  const [x, y] = curve[0];
  expect(curve.at(-1)![0]).toBeCloseTo(x, 4);
  expect(curve.at(-1)![1]).toBeGreaterThan(y);
  expect(curve.every(([a, b]) => a <= x + 0.0001 && b >= y - 0.0001)).toBe(true);
});

it("plots the third signed radius of a half petal before tracing the arc", () => {
  const part = publicQuestion("math.us-hs.skill.classify-and-graph-polar-functions", 7)!.chart!;
  const { rerender } = render(<Diagram chart={part} answers={["0", "-6", ""]} />);
  expect(trace()).toBeNull();
  rerender(<Diagram chart={part} answers={["0", "-6", "3"]} />);
  expect(trace()).toBeNull();
  expect(screen.getByRole("img").querySelectorAll('circle[r="4"]')).toHaveLength(3);
  rerender(<Diagram chart={part} answers={["0", "-6", "-3"]} />);
  expect(trace()).toBeInTheDocument();
  const marks = screen.getByRole("img").querySelectorAll('circle[r="4"]');
  expect(Number(marks[2].getAttribute("cx"))).toBeCloseTo(22.5);
  expect(Number(marks[2].getAttribute("cy"))).toBeCloseTo((-45 * Math.sqrt(3)) / 2);
});
it("draws a full circle from a constant signed radius", () => {
  render(<Diagram chart={{ ...chart, turns: 1, points: [[0, 0]] }} answers={["-3"]} />);
  const curve = points();
  expect(curve[0][0]).toBeLessThan(curve[(curve.length - 1) / 2][0]);
  expect(curve.at(-1)![0]).toBeCloseTo(curve[0][0], 4);
});
