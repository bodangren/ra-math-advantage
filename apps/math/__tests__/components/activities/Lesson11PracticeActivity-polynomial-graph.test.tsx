import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { lesson21Examples } from "@/curriculum/im3/lesson-2-1-revised";
import { lesson52Examples } from "@/curriculum/im3/lesson-5-2-revised";
import { publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";

vi.mock("@math-platform/activity-components/graphing", () => ({
  GraphingCanvas: ({
    functions,
    points,
    exactPointLabels,
    polylines,
    onPointAdd,
  }: {
    functions: { expression: string }[];
    points: { x: number; y: number }[];
    exactPointLabels?: boolean;
    polylines?: {
      points: { x: number; y: number }[];
      closed?: boolean;
      label: string;
      color: string;
    }[];
    onPointAdd?: (point: { x: number; y: number }) => void;
  }) => (
    <>
      <output data-testid="graph-functions">{JSON.stringify(functions)}</output>
      <output data-testid="graph-points">{JSON.stringify(points)}</output>
      <output data-testid="graph-polylines">{JSON.stringify(polylines)}</output>
      <output data-testid="exact-point-labels">{String(exactPointLabels)}</output>
      {onPointAdd && (
        <button type="button" onClick={() => onPointAdd({ x: -3, y: 0 })}>
          Mark an intercept
        </button>
      )}
      {polylines?.length ? (
        <button
          type="button"
          onClick={() => {
            const point = [
              { x: 0, y: 0 },
              { x: 4, y: 0 },
              { x: 4, y: 4 },
              { x: 0, y: 0 },
              { x: 0, y: 4 },
              { x: 4, y: 4 },
            ][points.length];
            if (point) onPointAdd?.(point);
          }}
        >
          Place next polygon vertex
        </button>
      ) : null}
    </>
  ),
}));

describe("Lesson 1-1 polynomial function fields", () => {
  it("requires a mark for a positive intercept count and accepts an explicit zero", () => {
    render(
      <Lesson11PracticeActivity
        activityId="intercepts"
        mode="practice"
        {...publicLesson11Practice(lesson21Examples[4].independent)}
      />,
    );
    const count = screen.getByLabelText("Number of distinct real zeros");
    const submit = screen.getByRole("button", { name: "Submit" });
    fireEvent.change(count, { target: { value: "4" } });
    fireEvent.click(submit);
    expect(screen.getByRole("alert")).toHaveTextContent("Complete these parts.");
    expect(screen.getByText("Mark the x-intercepts on the graph.")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Mark an intercept" }));
    expect(screen.queryByRole("alert")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Clear plotted points" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Complete these parts.");
    fireEvent.change(count, { target: { value: "0" } });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByText("Mark the x-intercepts on the graph.")).toBeNull();
  });

  it("draws a learner-entered quartic with rational coefficients", () => {
    render(
      <Lesson11PracticeActivity
        activityId="polynomial-graph"
        mode="guided"
        prompt="Enter a polynomial."
        fields={[{ id: "related", label: "Related polynomial" }]}
        graph={{
          domain: [-4, 4],
          range: [-32, 40],
          functionFields: ["related"],
        }}
        plot
        pointCount={2}
      />,
    );

    fireEvent.change(screen.getByLabelText("Related polynomial"), {
      target: { value: "1/2x⁴−4x²−x+1" },
    });

    const functions = JSON.parse(screen.getByTestId("graph-functions").textContent ?? "[]");
    expect(functions).toEqual([{ expression: "(1)+(-1)*x+(-4)*x^2+(0.5)*x^4", color: "#a44216" }]);
    fireEvent.change(screen.getByLabelText("Related polynomial"), {
      target: { value: "f(t)=1/2x⁴−4x²−x+1" },
    });
    expect(screen.getByTestId("graph-functions").textContent).toBe("[]");
  });

  it("uses a horizontal target to mark the battery life crossing", () => {
    render(
      <Lesson11PracticeActivity
        activityId="battery"
        mode="practice"
        {...publicLesson11Practice(lesson52Examples[1].independent)}
      />,
    );
    const target = screen.getByLabelText("Target battery life in hours");
    for (const value of ["x=2", "y=x=2"]) {
      fireEvent.change(target, { target: { value } });
      expect(screen.getByTestId("graph-functions").textContent).toBe("[]");
    }
    fireEvent.change(target, { target: { value: "y=2" } });
    expect(screen.getByTestId("graph-functions")).toHaveTextContent('"expression":"2"');
    fireEvent.change(screen.getByLabelText("Battery-life model"), {
      target: { value: "8*(0.7)^x" },
    });
    fireEvent.change(screen.getByLabelText("Lower x-bound"), { target: { value: "3" } });
    fireEvent.change(screen.getByLabelText("Upper x-bound"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Mark crossing on graph" }));
    expect(screen.getByTestId("graph-points")).toHaveTextContent('"x":3.89,"y":2');
  });

  it("marks a quartic crossing only after the learner supplies bounds", () => {
    render(
      <Lesson11PracticeActivity
        activityId="quartic-crossing"
        mode="guided"
        prompt="Find one crossing."
        fields={[{ id: "related", label: "Related polynomial" }]}
        graph={{
          domain: [-4, 4],
          range: [-32, 40],
          functionFields: ["related"],
          findIntersections: true,
          freePlot: true,
        }}
        plot
      />,
    );
    fireEvent.change(screen.getByLabelText("Related polynomial"), {
      target: { value: "x^4+4x^3+3x^2-5" },
    });
    expect(JSON.parse(screen.getByTestId("graph-points").textContent ?? "[]")).toEqual([]);
    expect(screen.getByTestId("exact-point-labels")).toHaveTextContent("true");
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Complete these parts.");

    fireEvent.change(screen.getByLabelText("Lower x-bound"), { target: { value: "-4" } });
    fireEvent.change(screen.getByLabelText("Upper x-bound"), { target: { value: "-3" } });
    fireEvent.click(screen.getByRole("button", { name: "Mark crossing on graph" }));

    expect(screen.getByText("Crossing marked on the graph.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
    expect(JSON.parse(screen.getByTestId("graph-points").textContent ?? "[]")).toContainEqual({
      x: -3.22,
      y: 0,
      label: "(-3.22, 0)",
    });
    fireEvent.change(screen.getByLabelText("Lower x-bound"), { target: { value: "-3" } });
    fireEvent.change(screen.getByLabelText("Upper x-bound"), { target: { value: "-2" } });
    fireEvent.click(screen.getByRole("button", { name: "Mark crossing on graph" }));
    expect(screen.getByText("These bounds do not straddle a graph crossing.")).toBeVisible();
    fireEvent.change(screen.getByLabelText("Lower x-bound"), { target: { value: "-4" } });
    fireEvent.change(screen.getByLabelText("Upper x-bound"), { target: { value: "-3" } });
    fireEvent.click(screen.getByRole("button", { name: "Mark crossing on graph" }));
    expect(screen.getByText("This crossing is already marked.")).toBeVisible();
  });

  it("reports when the graph point limit is reached", () => {
    render(
      <Lesson11PracticeActivity
        activityId="quartic-crossing-cap"
        mode="guided"
        prompt="Find a crossing."
        fields={[{ id: "related", label: "Related polynomial" }]}
        graph={{
          domain: [-4, 4],
          range: [-32, 40],
          functionFields: ["related"],
          findIntersections: true,
        }}
        plot
        pointCount={1}
      />,
    );
    fireEvent.change(screen.getByLabelText("Related polynomial"), {
      target: { value: "x^4+4x^3+3x^2-5" },
    });
    fireEvent.change(screen.getByLabelText("Lower x-bound"), { target: { value: "-4" } });
    fireEvent.change(screen.getByLabelText("Upper x-bound"), { target: { value: "-3" } });
    fireEvent.click(screen.getByRole("button", { name: "Mark crossing on graph" }));
    fireEvent.change(screen.getByLabelText("Lower x-bound"), { target: { value: "0" } });
    fireEvent.change(screen.getByLabelText("Upper x-bound"), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Mark crossing on graph" }));

    expect(screen.getByText("This graph has reached its point limit.")).toBeVisible();
  });

  it("uses the entered horizontal target for a cubic crossing", () => {
    render(
      <Lesson11PracticeActivity
        activityId="cubic-crossing"
        mode="guided"
        prompt="Find a crossing."
        fields={[
          { id: "function", label: "Cubic function" },
          { id: "target", label: "Target value" },
        ]}
        graph={{
          domain: [0, 4],
          range: [0, 64],
          functionFields: ["function"],
          horizontalTargetField: "target",
          findIntersections: true,
        }}
        plot
        pointCount={1}
      />,
    );
    fireEvent.change(screen.getByLabelText("Cubic function"), { target: { value: "x^3" } });
    fireEvent.change(screen.getByLabelText("Target value"), { target: { value: "8" } });
    fireEvent.change(screen.getByLabelText("Lower x-bound"), { target: { value: "1" } });
    fireEvent.change(screen.getByLabelText("Upper x-bound"), { target: { value: "3" } });
    fireEvent.click(screen.getByRole("button", { name: "Mark crossing on graph" }));

    expect(JSON.parse(screen.getByTestId("graph-points").textContent ?? "[]")).toContainEqual({
      x: 2,
      y: 8,
      label: "(2, 8)",
    });
  });

  it("places ordered vertices in two distinct polygons and closes each at its group size", () => {
    render(
      <Lesson11PracticeActivity
        activityId="polygon-practice"
        mode="guided"
        prompt="Plot both polygons."
        graph={{ domain: [-1, 5], range: [-1, 5], polygonSizes: [3, 3] }}
        plot
        pointCount={6}
        onSubmit={vi.fn()}
      />,
    );

    const placeNext = screen.getByRole("button", { name: "Place next polygon vertex" });
    for (let index = 0; index < 3; index++) fireEvent.click(placeNext);
    expect(screen.getByText("Inverse polygon: place vertex 1 of 3.")).toBeVisible();
    let polylines = JSON.parse(screen.getByTestId("graph-polylines").textContent ?? "[]");
    expect(polylines[0]).toMatchObject({ label: "Original polygon", closed: true });
    expect(polylines[1]).toMatchObject({ label: "Inverse polygon", closed: false, points: [] });

    for (let index = 0; index < 3; index++) fireEvent.click(placeNext);
    expect(screen.getByText("Both polygons are complete.")).toBeVisible();
    polylines = JSON.parse(screen.getByTestId("graph-polylines").textContent ?? "[]");
    expect(polylines[1]).toMatchObject({ label: "Inverse polygon", closed: true });
    expect(polylines[0].points).toEqual([
      { x: 0, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 4 },
    ]);
    expect(polylines[1].points).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 4 },
      { x: 4, y: 4 },
    ]);
  });
});
