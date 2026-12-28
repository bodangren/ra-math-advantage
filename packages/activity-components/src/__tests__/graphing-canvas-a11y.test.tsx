import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { GraphingCanvas } from "../components/graphing/GraphingCanvas";
import { GraphingExplorer } from "../components/graphing/GraphingExplorer";
import { GraphingExplorerActivity } from "../components/graphing/GraphingExplorerActivity";

it("reads the cursor position after each arrow key", () => {
  render(<GraphingCanvas snapToGrid domain={[-1, 5]} range={[-5, 5]} onPointAdd={vi.fn()} />);
  const graph = screen.getByRole("application", { name: "Coordinate plane for graphing" });
  fireEvent.keyDown(graph, { key: "ArrowRight" });
  fireEvent.keyDown(graph, { key: "ArrowDown" });
  expect(screen.getByRole("status").textContent).toBe("x 1, y -1");
  for (let i = 0; i < 4; i++) fireEvent.keyDown(graph, { key: "ArrowLeft" });
  expect(screen.getByRole("status").textContent).toBe("x -1, y -1");
});

it("gives each read-only graph its own description of the curve and points", () => {
  render(
    <>
      <GraphingCanvas
        readonly
        domain={[-4, 3]}
        range={[-5, 5]}
        functions={[{ expression: "2^x-3" }, { expression: "-2", orientation: "horizontal" }]}
      />
      <GraphingCanvas
        readonly
        domain={[-5, 5]}
        range={[-5, 5]}
        points={[
          { x: 0.5, y: 2 },
          { x: 1, y: 3, type: "openEndpoint" },
        ]}
      />
    </>,
  );
  const [curve, points] = screen
    .getAllByRole("img", { name: "Completed coordinate plane graph" })
    .map((graph) => document.getElementById(graph.getAttribute("aria-describedby")!)!.textContent);
  // Lesson 5.1 asks for the rule of this curve. The description must not give it.
  expect(curve).toBe(
    "This is a completed coordinate graph. Curve 1 goes through (-4, -2.94), (-3, -2.88), (-2, -2.75), (-1, -2.5), (0, -2), (1, -1), (2, 1), (3, 5). Line x = -2.",
  );
  expect(points).toBe(
    "This is a completed coordinate graph. Points: (0.5, 2), open circle at (1, 3).",
  );
});

it.each([
  ["maximum_value", "Use the graph. Find the greatest y-value of the function."],
  ["domain_range", "Use the graph. State the domain and range of the function."],
  ["table_graph", "Complete the table. Then plot the five points on the graph."],
] as const)("tells the student what to do in a %s task", (responseVariant, instruction) => {
  render(
    <GraphingExplorerActivity
      activityId="task"
      mode="practice"
      equation="y = -x^2 + 4"
      responseVariant={responseVariant}
    />,
  );
  expect(screen.getByText(instruction)).toBeTruthy();
});

it("gives an explore graph a task when the lesson has no question", () => {
  render(<GraphingExplorer activityId="explore" mode="explore" equation="y = x^2" />);
  expect(
    screen.getByText("Move one slider at a time. How does each slider change the graph?"),
  ).toBeTruthy();
  for (const slider of screen.getAllByRole("slider")) expect(slider.className).toContain("h-11");
});
