import { createElement } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { transformDataToCanvas } from "@math-platform/graphing-core/canvas-utils";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { extremaExtensions } from "@/curriculum/im3/independent-extensions-extrema";
import { lesson22Examples } from "@/curriculum/im3/lesson-2-2-revised";
import { earlyChecks } from "@/lib/activities/early-checks";
import { polynomialSteps } from "@/lib/activities/polynomial-review";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

type Point = { x: number; y: number };

function check(number: number, parent: number, entries: (string | number)[], plot: Point[]) {
  const { practice, after } = extremaExtensions["2.2-" + number];
  expect(after).toBe(parent);
  const original = lesson22Examples[parent - 1].independent;
  const ids = practice.fields.map(({ id }) => id);
  expect(ids).toEqual(original.fields.map(({ id }) => id));
  expect(ids).toHaveLength(entries.length);
  const checks = parent === 5 ? polynomialSteps["2.2-5"] : earlyChecks["2.2-" + parent];
  expect([...ids, "plot"].sort()).toEqual(Object.keys(checks).sort());
  const props = publicLesson11Practice(practice);
  expect(props.table).toEqual(original.table);
  expect(props.prompt).not.toBe(original.prompt);
  expect(JSON.stringify(props)).not.toMatch(/"(answer|expectedPoints)"\s*:/);
  const graph = props.graph!;
  expect(graph.domain).toEqual(original.graph!.domain);
  expect(graph.range).toEqual(original.graph!.range);
  expect(graph.fitDegree).toBe(original.graph!.fitDegree);
  expect(props.pointCount).toBe(plot.length);
  const answers = Object.fromEntries(ids.map((id, i) => [id, String(entries[i])]));
  const missed = (changes: Record<string, unknown>) =>
    gradeLesson11Practice(practice, { ...answers, plot, ...changes }, true)
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(missed({})).toEqual([]);
  for (const id of ids) expect(missed({ [id]: "999999" })).toEqual([id]);
  expect(missed({ plot: plot.slice(1) })).toEqual(["plot"]);
  return { props, missed };
}

function draw(number: number, plot: Point[]) {
  const props = publicLesson11Practice(extremaExtensions["2.2-" + number].practice);
  render(
    createElement(Lesson11PracticeActivity, {
      activityId: "lesson-2-2-" + number,
      mode: "practice",
      ...props,
    }),
  );
  const svg = screen.getByRole("application", { name: "Coordinate plane for graphing" });
  const [, , width, height] = svg.getAttribute("viewBox")!.split(" ").map(Number);
  const { domain, range, coordinateEntry, fitDegree } = props.graph!;
  expect(coordinateEntry).toBe(true);
  const pixel = ({ x, y }: Point) => transformDataToCanvas(x, y, domain, range, width, height);
  expect(svg.querySelector(".function-curve")).toBeNull();
  // Mix one graph click with typed coordinates on each polynomial curve.
  // Enter the endpoints in a different order so the secant must use x, not insertion order.
  for (const point of [...plot.slice(2), ...plot.slice(0, 2)]) {
    const { canvasX, canvasY } = pixel(point);
    expect(canvasX > 0 && canvasX < width && canvasY > 0 && canvasY < height).toBe(true);
    if (point.x !== 0 || fitDegree === 1) {
      fireEvent.change(screen.getByLabelText("x-coordinate"), {
        target: { value: String(point.x) },
      });
      fireEvent.change(screen.getByLabelText("y-coordinate"), {
        target: { value: String(point.y) },
      });
      fireEvent.click(screen.getByText("Plot point"));
    } else fireEvent.click(svg, { clientX: canvasX, clientY: canvasY });
  }
  expect(svg.querySelectorAll(".point-marker")).toHaveLength(plot.length);
  const path = svg.querySelector(".function-curve")?.getAttribute("d");
  expect(path).toBeTruthy();
  const pixels = Array.from(path!.matchAll(/[ML] ([^,]+),([^ ]+)/g), ([, x, y]) => [
    Number(x),
    Number(y),
  ]);
  for (const point of fitDegree === 1 ? [plot[0], plot[plot.length - 1]] : plot) {
    const { canvasX, canvasY } = pixel(point);
    expect(
      pixels.some(([x, y]) => Math.abs(x - canvasX) < 0.01 && Math.abs(y - canvasY) < 0.01),
    ).toBe(true);
  }
}

it.each([
  [6, "2x^4+2x^2-3", (x: number) => 2 * x ** 4 + 2 * x ** 2 - 3],
  [7, "x^4+x^3+x^2+2x-2", (x: number) => (x * x + x - 1) * (x * x + 2)],
] as const)("plots the quartic and checks both sign changes for %i", (number, rule, f) => {
  const plot = [-2, -1, 0, 1, 2].map((x) => ({ x, y: f(x) }));
  const intervals = plot
    .slice(1)
    .flatMap(({ x, y }, i) => (y * plot[i].y < 0 ? ["(" + plot[i].x + ", " + x + ")"] : []));
  expect(intervals).toHaveLength(2);
  const { props, missed } = check(number, 1, [...plot.map((p) => p.y), ...intervals], plot);
  expect(props.prompt).toContain(rule);
  expect(missed({ "left-interval": intervals[1] })).toEqual(["left-interval"]);
  draw(number, plot);
});

it.each([
  [8, "2x^3+3x^2-12x-39", (x: number) => 2 * x ** 3 + 3 * x ** 2 - 12 * x - 39, -2, 1],
  [9, "-2x^3+3x^2+12x-35", (x: number) => -2 * x ** 3 + 3 * x ** 2 + 12 * x - 35, 2, -1],
] as const)(
  "draws the cubic and grades the turning inputs instead of outputs for %i",
  (number, rule, f, max, min) => {
    const plot = [-3, -2, -1, 0, 1, 2, 3].map((x) => ({ x, y: f(x) }));
    for (const offset of [-0.01, 0.01]) {
      expect(f(max + offset)).toBeLessThan(f(max));
      expect(f(min + offset)).toBeGreaterThan(f(min));
    }
    const { props, missed } = check(number, 2, [...plot.map((p) => p.y), max, min], plot);
    expect(props.prompt).toContain(rule);
    expect(missed({ "maximum-x": f(max), "minimum-x": f(min) })).toEqual([
      "maximum-x",
      "minimum-x",
    ]);
    draw(number, plot);
  },
);

it.each([
  [10, 2016, [48300, 51100, 50700, 59400, 63900, 67900], 4000, 3920, "increased"],
  [11, 2018, [73300, 72000, 64000, 67750, 61300, 59550], -3000, -2750, "decreased"],
] as const)(
  "draws an endpoint secant and checks signed change for %i",
  (number, year, salaries, estimate, rate, direction) => {
    const plot = salaries.map((y, x) => ({ x, y }));
    const change = salaries[5] - salaries[0];
    expect(change / 5).toBe(rate);
    const { props, missed } = check(number, 5, [estimate, change, 5, rate, direction], plot);
    expect(props.graph?.axisLabels).toEqual(["Years since " + year, "Annual salary (dollars)"]);
    expect(props.prompt).toContain(year + " to " + (year + 5));
    expect(JSON.stringify(props)).not.toMatch(/2012|2017/);
    for (const { x, y } of plot) expect(props.prompt).toContain("| " + x + " | " + y + " |");
    expect(missed({ estimate: -estimate, elapsed: 6, rate: estimate })).toEqual([
      "estimate",
      "elapsed",
      "rate",
    ]);
    draw(number, plot);
  },
);
