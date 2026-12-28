import { createElement } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { periodExtensions } from "@/curriculum/im3/independent-extensions-periods";
import { lesson94Examples } from "@/curriculum/im3/lesson-9-4-revised";
import { lesson95Examples } from "@/curriculum/im3/lesson-9-5-revised";
import { dataAndTrigChecks } from "@/lib/activities/data-trig-checks";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import {
  reconstructAsymptoticBranches,
  reconstructSinusoid,
} from "@/lib/activities/trigonometric-plot";

function check(key: string, parent: number, entries: (string | number)[], pairs: number[][]) {
  const { practice, after } = periodExtensions[key];
  const lesson = key.split("-")[0];
  expect(after).toBe(parent);
  const source = (lesson === "9.4" ? lesson94Examples : lesson95Examples)[parent - 1].independent;
  expect(practice.fields.map((f) => [f.id, f.answerFormat])).toEqual(
    source.fields.map((f) => [f.id, f.answerFormat]),
  );
  const ids = practice.fields.map((f) => f.id);
  expect([...ids, "plot"].sort()).toEqual(
    Object.keys(dataAndTrigChecks[lesson + "-" + parent]).sort(),
  );
  const props = publicLesson11Practice(practice);
  expect(JSON.stringify(props)).not.toMatch(/"(answer|expectedPoints)"\s*:|Worksheet|#\d/);
  const graph = props.graph!;
  expect(graph.coordinateEntry).toBe(true);
  expect(graph.sinusoidMidlineFieldId).toBe(source.graph!.sinusoidMidlineFieldId);
  expect(graph.trigModelFieldId).toBe(source.graph!.trigModelFieldId);
  expect(graph.trigBranches).toEqual(source.graph!.trigBranches);
  expect(props.pointCount ?? 3).toBe(pairs.length);
  const plot = pairs.map(([x, y]) => ({ x, y }));
  const answers = Object.fromEntries(ids.map((id, i) => [id, String(entries[i])]));
  const missed = (patch: Record<string, unknown>) =>
    gradeLesson11Practice(practice, { ...answers, plot, ...patch }, true)
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(missed({})).toEqual([]);
  for (const id of ids) expect(missed({ [id]: "999999" })).toEqual([id]);
  expect(missed({ plot: [{ x: plot[0].x, y: plot[0].y + 1 }, ...plot.slice(1)] })).toEqual([
    "plot",
  ]);

  render(createElement(Lesson11PracticeActivity, { activityId: key, mode: "practice", ...props }));
  const enter = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  for (const { id, label } of practice.fields) enter(label, answers[id]);
  for (const { x, y } of plot) {
    enter("x-coordinate", String(x) + (graph.axisLabels![0].includes("degrees") ? "°" : ""));
    enter("y-coordinate", String(y));
    fireEvent.click(screen.getByText("Plot point"));
  }
  const svg = screen.getByRole("application", { name: "Coordinate plane for graphing" });
  expect(svg.querySelectorAll(".point-marker")).toHaveLength(plot.length);
  const path = svg.querySelector(
    graph.trigBranches ? ".polygon-line" : ".function-curve:not([stroke-dasharray])",
  );
  expect(path?.getAttribute("d")).toMatch(/^M .+L /);
  return { graph, plot, missed };
}

it("draws a shifted cosine cycle in degrees and separates its midline from its amplitude", () => {
  const { plot, missed } = check(
    "9.4-7",
    4,
    [3, "90°", "y=-1"],
    [
      [0, 2],
      [22.5, -1],
      [45, -4],
      [67.5, -1],
      [90, 2],
    ],
  );
  const fit = reconstructSinusoid(plot, -1)!;
  expect(fit).toMatchObject({ period: 90, amplitude: 3, midline: -1 });
  for (const { x, y } of fit.points)
    expect(y).toBeCloseTo(3 * Math.cos((4 * x * Math.PI) / 180) - 1);
  expect(missed({ "independent-15-midline": "x=-1", "independent-15-period": 360 })).toEqual([
    "independent-15-period",
    "independent-15-midline",
  ]);
});

it.each([
  ["9.4-10", "y=\\sin(4\\theta)", 1, 4, 90, 22.5],
  ["9.4-11", "y=5\\sin(\\frac{2\\theta}{3})", 5, 2 / 3, 540, 135],
] as const)(
  "plots a complete sine cycle in degrees for %s",
  (key, equation, amplitude, frequency, period, step) => {
    const { graph, plot, missed } = check(
      key,
      3,
      [amplitude, period + "°", "y=0"],
      [
        [0, 0],
        [step, amplitude],
        [2 * step, 0],
        [3 * step, -amplitude],
        [period, 0],
      ],
    );
    expect(publicLesson11Practice(periodExtensions[key].practice).prompt).toContain(equation);
    expect(graph.axisLabels).toEqual(["θ (degrees)", "y"]);
    expect(graph.xTickStep).toBe(step);
    const fit = reconstructSinusoid(plot, 0)!;
    expect(fit).toMatchObject({ period, amplitude, midline: 0 });
    for (const { x, y } of fit.points)
      expect(y).toBeCloseTo(amplitude * Math.sin((frequency * x * Math.PI) / 180));
    expect(missed({ plot: plot.slice(0, 4) })).toEqual(["plot"]);
    expect(missed({ "independent-14-period": 360 })).toEqual(["independent-14-period"]);
  },
);

it.each([
  [8, 36, 6, 3, 5, "-18*cos(4*pi*x)", "-18cos(4πt)"],
  [9, 51, 2, 4, 10, "-25.5*cos(pi*x)", "-51/2*cos(pi*x)"],
] as const)(
  "checks axle heights, equivalent models and time units for 9.4-%i",
  (number, diameter, turns, minutes, duration, model, equivalent) => {
    const radius = diameter / 2;
    const frequency = turns / minutes;
    const period = minutes / turns;
    const pairs = [-radius, 0, radius, 0, -radius].map((y, i) => [(i * period) / 4, y]);
    const { graph, plot, missed } = check(
      "9.4-" + number,
      6,
      [radius, period, frequency, 0, duration * frequency, model],
      pairs,
    );
    expect(graph.axisLabels).toEqual(["Time x (minutes)", "Height from axle (feet)"]);
    const fit = reconstructSinusoid(plot, 0)!;
    expect(fit).toMatchObject({ period, amplitude: radius, midline: 0 });
    for (const { x, y } of fit.points)
      expect(y).toBeCloseTo(-radius * Math.cos(2 * Math.PI * frequency * x));
    const id = graph.trigModelFieldId!;
    expect(missed({ [id]: equivalent })).toEqual([]);
    expect(missed({ [id]: model.slice(1) })).toEqual([id]);
    expect(missed({ [id]: "-" + radius + "*cos(" + 10 * frequency + "*pi*x)" })).toEqual([id]);
    expect(
      missed({ "independent-20-period": frequency, "independent-20-frequency": period }),
    ).toEqual(["independent-20-period", "independent-20-frequency"]);
  },
);

it.each([
  [
    6,
    2,
    [-450, 450],
    ["900°", "y=0", "x=-450°", "x=450°", "0°", -4, 5],
    [
      [-225, 4],
      [0, 0],
      [225, -4],
    ],
  ],
  [
    7,
    4,
    [0, 60],
    ["60°", "y=0", "x=0°", "x=60°", "30°"],
    [
      [15, -3],
      [30, 0],
      [45, 3],
    ],
  ],
] as const)(
  "reconstructs only the branch inside the poles for 9.5-%i",
  (number, parent, poles, entries, pairs) => {
    const { graph, plot, missed } = check(
      "9.5-" + number,
      parent,
      [...entries],
      pairs.map((pair) => [...pair]),
    );
    const fit = reconstructAsymptoticBranches(graph.trigBranches!.kind, poles, plot, 0, {
      x: [...poles],
      y: graph.range,
    })!;
    expect(fit.period).toBe(poles[1] - poles[0]);
    expect(fit.segments).toHaveLength(1);
    expect(fit.segments[0].length).toBeGreaterThan(3);
    for (const { x, y } of fit.segments[0]) {
      expect(x).toBeGreaterThan(poles[0]);
      expect(x).toBeLessThan(poles[1]);
      const radians = (x * Math.PI) / 180;
      expect(y).toBeCloseTo(number === 6 ? -4 * Math.tan(radians / 5) : -3 / Math.tan(3 * radians));
    }
    expect(missed({ "left-pole": poles[1], "right-pole": poles[0] })).toEqual([
      "left-pole",
      "right-pole",
    ]);
    if (number === 6)
      expect(missed({ "vertical-factor": 4, "horizontal-factor": "1/5" })).toEqual([
        "vertical-factor",
        "horizontal-factor",
      ]);
  },
);
