import { fireEvent, render, screen, within } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { lesson11Examples } from "@/curriculum/im3/lesson-1-1-revised";
import { lesson17Examples } from "@/curriculum/im3/lesson-1-7-revised";
import { publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";

const enter = (label: string, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });

it("explains which parts are empty and moves to the first one", async () => {
  const submit = vi.fn();
  render(
    <Lesson11PracticeActivity
      activityId="graph"
      mode="practice"
      {...publicLesson11Practice(lesson11Examples[0].independent)}
      onSubmit={submit}
    />,
  );
  enter("Axis of symmetry", "3");
  enter("Offset 1", "1");
  enter("Offset 2", "2");
  expect(screen.getByText("2 of 16 parts complete.")).toBeVisible();
  expect(screen.queryByRole("alert")).toBeNull();
  const vertex = screen.getByLabelText("Vertex");
  expect(vertex).toHaveAccessibleDescription("Example: (15, -12)");
  expect(vertex).not.toHaveAttribute("aria-invalid");

  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  expect(submit).not.toHaveBeenCalled();
  expect(screen.getByRole("alert")).toHaveTextContent("Complete these parts.");
  expect(vertex).toHaveFocus();
  expect(vertex).toHaveAttribute("aria-invalid", "true");

  fireEvent.click(screen.getByRole("button", { name: "Go to Output for row 4" }));
  expect(screen.getByLabelText("Output for row 4")).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "Go to Points on the graph" }));
  expect(screen.getByRole("figure")).toHaveFocus();

  enter("Vertex", "(3,4)");
  expect(vertex).not.toHaveAttribute("aria-invalid");
  expect(screen.queryByRole("button", { name: "Go to Vertex" })).toBeNull();
  enter("Domain", "R");
  enter("Range", "y<=4");
  ["0", "3", "4", "3", "0"].forEach((y, i) => {
    enter("Input x for row " + (i + 1), String(i + 1));
    enter("Output for row " + (i + 1), y);
    if (screen.queryByLabelText("x-coordinate")) {
      enter("x-coordinate", String(i + 1));
      enter("y-coordinate", y);
      fireEvent.click(screen.getByRole("button", { name: "Plot point" }));
    }
  });
  expect(screen.queryByRole("alert")).toBeNull();
  expect(screen.queryByText(/parts complete/)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  expect(await screen.findByText("Responses submitted.")).toBeVisible();
  expect(submit).toHaveBeenCalledTimes(1);
});

it("lets the student type a point and remove only the last one", () => {
  const task = lesson17Examples[0].independent;
  render(
    <Lesson11PracticeActivity
      activityId="inequality"
      mode="practice"
      {...publicLesson11Practice(task)}
      onSubmit={vi.fn()}
    />,
  );
  for (const [x, y] of [
    ["1", "2"],
    ["2", "-3"],
  ]) {
    enter("x-coordinate", x);
    enter("y-coordinate", y);
    fireEvent.click(screen.getByRole("button", { name: "Plot point" }));
  }
  fireEvent.click(screen.getByRole("button", { name: "Remove last point (2, -3)" }));
  expect(screen.getByRole("button", { name: "Remove last point (1, 2)" })).toBeVisible();
  // A long decimal, such as a third, is short in the button.
  enter("x-coordinate", "1/3");
  enter("y-coordinate", "2");
  fireEvent.click(screen.getByRole("button", { name: "Plot point" }));
  expect(screen.getByRole("button", { name: "Remove last point (0.333, 2)" })).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  // A choice group moves focus to its first option.
  expect(screen.getByRole("radio", { name: "Solid" })).toHaveFocus();
  expect(screen.getByRole("group", { name: /boundary/i })).toHaveAttribute("aria-invalid", "true");
});

it("opens the matching worked example after a wrong answer", async () => {
  const load = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
    Response.json({
      receipt: {
        answers: { sum: "3" },
        parts: [{ partId: "sum", isCorrect: false }],
        score: 0,
        maxScore: 1,
      },
    }),
  );
  const open = vi.fn();
  const { container } = render(
    <Lesson11PracticeActivity
      activityId="sum"
      mode="practice"
      fields={[{ id: "sum", label: "Sum" }]}
      onSubmissionRestored={vi.fn()}
      onSubmit={vi.fn()}
      onOpenExample={open}
    />,
  );
  try {
    fireEvent.click(await screen.findByRole("button", { name: "See the matching worked example" }));
    expect(open).toHaveBeenCalledTimes(1);
    expect(within(container).getByText("Not correct")).toBeVisible();
  } finally {
    load.mockRestore();
  }
});
