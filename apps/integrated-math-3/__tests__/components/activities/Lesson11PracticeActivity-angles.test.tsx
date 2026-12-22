import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import {
  publicLesson11Practice,
  gradeLesson11Practice,
} from "@/lib/activities/lesson-1-1-practice";
import { lesson95Examples } from "@/curriculum/lesson-9-5-revised";

vi.mock("@math-platform/activity-components/graphing", () => ({
  GraphingCanvas: ({ functions }: { functions: unknown }) => (
    <output data-testid="functions">{JSON.stringify(functions)}</output>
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
