import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import {
  publicLesson11Practice,
  gradeLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { lesson95Examples } from "@/curriculum/im3/lesson-9-5-revised";

vi.mock("@math-platform/activity-components/graphing", () => ({
  GraphingCanvas: ({
    functions,
    formatXTick,
  }: {
    functions: unknown;
    formatXTick?: (x: number) => string;
  }) => (
    <>
      <output data-testid="functions">{JSON.stringify(functions)}</output>
      {formatXTick && (
        <output data-testid="ticks">
          {[0, Math.PI / 2, Math.PI, 2 * Math.PI].map(formatXTick).join(" ")}
        </output>
      )}
    </>
  ),
}));

it("draws a signed terminal angle with one degree sign and rejects a duplicate unit", () => {
  render(
    <Lesson11PracticeActivity
      activityId="angle"
      mode="practice"
      fields={[{ id: "angle", label: "Angle" }]}
      angleDrawing={{ angleFieldId: "angle" }}
    />,
  );
  const slider = screen.getByRole("slider");
  for (const [value, expected] of [
    ["−60°", "-60"],
    ["135 °", "135"],
    ["135°°", "0"],
    ["135%", "0"],
    ["$135°", "0"],
    ["1 35°", "0"],
    ["135 dollars", "0"],
  ]) {
    fireEvent.change(screen.getByLabelText("Angle"), { target: { value } });
    expect(slider).toHaveAttribute("aria-valuenow", expected);
  }
});

it("plots poles and x values with degree units only on the degree axis", () => {
  const practice = lesson95Examples[0].independent;
  render(
    <Lesson11PracticeActivity
      activityId="branch"
      mode="practice"
      {...publicLesson11Practice(practice)}
    />,
  );
  fireEvent.change(screen.getByLabelText(/Left vertical asymptote/), {
    target: { value: "x=−180°" },
  });
  expect(JSON.parse(screen.getByTestId("functions").textContent!)).toContainEqual(
    expect.objectContaining({ expression: "-180", dashed: true }),
  );
  fireEvent.change(screen.getByLabelText("x-coordinate"), { target: { value: "90°" } });
  fireEvent.change(screen.getByLabelText("y-coordinate"), { target: { value: "2°" } });
  const plot = screen.getByRole("button", { name: "Plot point" });
  expect(plot).toBeDisabled();
  fireEvent.change(screen.getByLabelText("y-coordinate"), { target: { value: "2" } });
  expect(plot).toBeEnabled();
});

it("plots a typed multiple of π at the corresponding radian tick", () => {
  render(
    <Lesson11PracticeActivity
      activityId="cosecant"
      mode="practice"
      {...publicLesson11Practice(lesson95Examples[2].independent)}
    />,
  );
  expect(screen.getByTestId("ticks")).toHaveTextContent("0 π/2 π 2π");
  fireEvent.change(screen.getByLabelText(/Right pole x-value/), {
    target: { value: "x=2×π" },
  });
  expect(JSON.parse(screen.getByTestId("functions").textContent!)).toContainEqual(
    expect.objectContaining({ expression: String(2 * Math.PI), dashed: true }),
  );
});

it("checks the axes in a radian graph and rejects a degree value at a radian pole", () => {
  const p = lesson95Examples[2].independent;
  for (const [midline, pole, ok] of [
    ["y=0", "x=π", true],
    ["x=0", "π", false],
    ["0", "π°", false],
    ["0", "y=π", false],
    ["0", "180°", false],
  ] as const) {
    const fields = gradeLesson11Practice(p, { midline, "middle-pole": pole }, true);
    expect(
      fields
        .filter((x) => x.partId === "midline" || x.partId === "middle-pole")
        .every((x) => x.isCorrect),
      pole,
    ).toBe(ok);
  }
});
