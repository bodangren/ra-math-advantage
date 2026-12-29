import { lesson94Examples } from "@/curriculum/im3/lesson-9-4-revised";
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

it.each(["x=2×π", "2×π=x"])("plots %s at the corresponding radian tick", (value) => {
  render(
    <Lesson11PracticeActivity
      activityId="cosecant"
      mode="practice"
      {...publicLesson11Practice(lesson95Examples[2].independent)}
    />,
  );
  expect(screen.getByTestId("ticks")).toHaveTextContent("0 π/2 π 2π");
  fireEvent.change(screen.getByLabelText(/Right pole x-value/), {
    target: { value },
  });
  expect(JSON.parse(screen.getByTestId("functions").textContent!)).toContainEqual(
    expect.objectContaining({ expression: String(2 * Math.PI), dashed: true }),
  );
});

it("checks the axes in a radian graph and rejects a degree value at a radian pole", () => {
  const p = lesson95Examples[2].independent;
  for (const [midline, pole, ok] of [
    ["y=0", "x=π", true],
    ["0=y", "π=x", true],
    ["0=y", "π=y", false],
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

it.each(["guided", "practice"] as const)(
  "clarifies the order of %s landmarks without changing the task",
  (mode) => {
    const data = lesson94Examples[2][mode === "guided" ? "guided" : "independent"];
    render(
      <Lesson11PracticeActivity activityId="sine" mode={mode} {...publicLesson11Practice(data)} />,
    );
    expect(screen.getByText(/Enter the points in any order/)).toBeVisible();
    expect(document.body.textContent).not.toContain(" in order.");
    expect(data.prompt).toContain(" in order.");
  },
);

function plot(x: string, y: string) {
  fireEvent.change(screen.getByLabelText("x-coordinate"), { target: { value: x } });
  fireEvent.change(screen.getByLabelText("y-coordinate"), { target: { value: y } });
  fireEvent.click(screen.getByRole("button", { name: "Plot point" }));
}

it("compares partial landmarks with the student's period, midline and amplitude without grading", () => {
  const submit = vi.fn();
  render(
    <Lesson11PracticeActivity
      activityId="sine"
      mode="guided"
      {...publicLesson11Practice(lesson94Examples[2].guided)}
      onSubmit={submit}
    />,
  );
  const set = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  set("Period, degrees", "180°");
  set("Midline y-value", "1=y");
  set("Amplitude", "2");
  plot("360", "0");
  plot("90", "3");
  expect(screen.getByText(/one quarter of your period/i)).toBeVisible();
  set("Period, degrees", "360°");
  expect(screen.queryByText(/one quarter of your period/i)).toBeNull();
  plot("270", "-3");
  expect(screen.getByText(/half a period apart/i)).toBeVisible();
  set("Midline y-value", "0");
  expect(screen.queryByText(/half a period apart/i)).toBeNull();
  plot("180", "0");
  plot("0", "0");
  expect(screen.getByText(/check your amplitude/i)).toBeVisible();
  set("Amplitude", "3");
  expect(screen.getByText(/match your period, midline and amplitude/i)).toBeVisible();
  expect(submit).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "Clear plotted points" }));
  expect(screen.queryByText(/match your period/i)).toBeNull();
});
it("does not coach an independent cosine plot", () => {
  render(
    <Lesson11PracticeActivity
      activityId="cosine"
      mode="practice"
      {...publicLesson11Practice(lesson94Examples[3].independent)}
    />,
  );
  fireEvent.change(screen.getByLabelText("Period, degrees"), { target: { value: "180°" } });
  plot("0", "4");
  plot("20", "1");
  expect(screen.queryByText(/one quarter of your period/i)).toBeNull();
});

it("checks both endpoints even if the middle three points are missing", () => {
  render(
    <Lesson11PracticeActivity
      activityId="cosine"
      mode="guided"
      {...publicLesson11Practice(lesson94Examples[3].guided)}
    />,
  );
  plot("0", "1");
  plot("120", "-1");
  expect(screen.getByText(/positive period/i)).toBeVisible();
  fireEvent.change(screen.getByLabelText("Period, degrees"), { target: { value: "120°" } });
  expect(screen.getByText(/one period apart/i)).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Clear plotted points" }));
  plot("120", "1");
  plot("0", "1");
  expect(screen.getByText(/enter the midline/i)).toBeVisible();
});

it("keeps a period in seconds separate from an angle in degrees", () => {
  render(
    <Lesson11PracticeActivity
      activityId="boat"
      mode="guided"
      {...publicLesson11Practice(lesson94Examples[5].guided)}
    />,
  );
  const field = screen.getByLabelText("Period, seconds");
  fireEvent.change(field, { target: { value: "5°" } });
  plot("0", "1.5");
  plot("5", "1.5");
  expect(screen.getByText(/positive period/i)).toBeVisible();
  fireEvent.change(field, { target: { value: "5" } });
  expect(screen.getByText(/enter the midline/i)).toBeVisible();
});
