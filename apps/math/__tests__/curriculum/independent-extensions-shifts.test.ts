import { readFileSync } from "node:fs";
import { createElement } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { shiftExtensions } from "@/curriculum/im3/independent-extensions-shifts";
import { dataAndTrigChecks } from "@/lib/activities/data-trig-checks";
import { authoredPractice } from "@/lib/activities/server-grading";
import {
  gradeLesson11Practice,
  publicLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";

function check(key: string, parent: number, values: string[], plot?: { x: number; y: number }[]) {
  const { after, practice } = shiftExtensions[key];
  expect(after).toBe(parent);
  const [lesson, number] = key.split("-");
  expect(authoredPractice(lesson, Number(number), "independent")).toBe(practice);
  const ids = practice.fields.map(({ id }) => id);
  const checks = dataAndTrigChecks[lesson + "-" + parent];
  const scored = plot ? [...ids, "plot"] : ids;
  expect([...scored].sort()).toEqual(Object.keys(checks).sort());
  expect(ids).toHaveLength(values.length);
  const props = publicLesson11Practice(practice);
  expect(JSON.stringify(props)).not.toMatch(/"(answer|expectedPoints|trigonometricModel)"\s*:/);
  const answers = Object.fromEntries(ids.map((id, i) => [id, values[i]]));
  const missed = (changes: Record<string, unknown>) =>
    gradeLesson11Practice(practice, { ...answers, plot, ...changes }, true)
      .filter((p) => !p.isCorrect)
      .map((p) => p.partId);
  expect(missed({})).toEqual([]);
  for (const id of ids) expect(missed({ [id]: "999" })).toEqual([id]);
  return { props, missed };
}

it.each([
  [6, 1, ["3", "360°", "90°", "0", "(-∞,∞)", "[-3,3]"], 90, [3, 0, -3, 0, 3], "i1-midline"],
  [7, 3, ["4", "360°", "0°", "3", "all real numbers", "[-1,7]"], 0, [3, 7, 3, -1, 3], "i3-shift"],
  [8, 3, ["1", "360°", "0°", "-3", "(-∞,∞)", "[-4,-2]"], 0, [-3, -2, -3, -4, -3], "i3-shift"],
] as const)(
  "draws a complete degree cycle in 9.6-%i and scores five landmarks together",
  (n, parent, values, start, ys, midline) => {
    const plot = ys.map((y, i) => ({ x: start + 90 * i, y }));
    const { props, missed } = check("9.6-" + n, parent, [...values], plot);
    expect(missed({ plot: plot.slice(0, 4) })).toEqual(["plot"]);
    expect(missed({ plot: [...plot.slice(0, 4), plot[0]] })).toEqual(["plot"]);
    expect(props.pointCount).toBe(5);
    expect(props.graph?.sinusoidMidlineFieldId).toBe(midline);
    render(
      createElement(Lesson11PracticeActivity, {
        activityId: "lesson-9-6-" + n,
        mode: "practice",
        ...props,
      }),
    );
    const plane = screen.getByRole("application", { name: "Coordinate plane for graphing" });
    expect(plane.querySelector(".function-curve")).toBeNull();
    fireEvent.change(screen.getByLabelText(/midline/i), { target: { value: values[3] } });
    for (const { x, y } of plot) {
      fireEvent.change(screen.getByLabelText("x-coordinate"), { target: { value: String(x) } });
      fireEvent.change(screen.getByLabelText("y-coordinate"), { target: { value: String(y) } });
      fireEvent.click(screen.getByText("Plot point"));
    }
    expect(plane.querySelectorAll(".point-marker")).toHaveLength(5);
    expect(plane.querySelector(".function-curve")?.getAttribute("d")).toBeTruthy();
  },
);

it.each([
  [9, ["y=3", "2", "pi/2", "2π", "y=2*sin(x-pi/2)+3"], "y=2*sin(x+3*pi/2)+3", "y=2*sin(x+pi/2)+3"],
  [
    10,
    ["y=-1", "3", "3π/4", "pi", "y=3*sin(2*(x-3*pi/4))-1"],
    "y=3*sin(2*x+pi/2)-1",
    "y=3*sin(x+pi/2)-1",
  ],
] as const)(
  "reads cycle %i and accepts equivalent phases only for the equation",
  (n, values, equivalent, wrong) => {
    const { props, missed } = check("9.6-" + n, 5, [...values]);
    expect(missed({ "i5-model": equivalent })).toEqual([]);
    expect(missed({ "i5-model": wrong })).toEqual(["i5-model"]);
    expect(missed({ "i5-phase": "90°", "i5-period": "360°" })).toEqual(["i5-phase", "i5-period"]);
    render(
      createElement(Lesson11PracticeActivity, {
        activityId: "lesson-9-6-" + n,
        mode: "practice",
        ...props,
      }),
    );
    const src = screen.getByRole("img", { name: /radians/i }).getAttribute("src");
    expect(src).toBe("/im3-lesson-9-6-cycle-" + n + ".svg");
    const source = readFileSync("public" + src, "utf8");
    const svg = new DOMParser().parseFromString(source, "image/svg+xml");
    const points = [...svg.querySelectorAll("circle")];
    expect(points).toHaveLength(5);
    const [zero, scale] = n === 9 ? [210, 33] : [94, 25];
    const outputs = points.map((point) => (zero - Number(point.getAttribute("cy"))) / scale);
    expect(outputs).toEqual(n === 9 ? [1, 3, 5, 3, 1] : [2, -1, -4, -1, 2]);
  },
);

it.each([
  [5, "0.32", "0.95"],
  [6, "0.24", "0.97"],
] as const)("grades a ratio without angle units for 9.7-%i", (n, value, sine) => {
  const { missed } = check("9.7-" + n, 2, [value]);
  for (const wrong of [sine, value + "°"])
    expect(missed({ "independent-14-value": wrong })).toEqual(["independent-14-value"]);
});
