import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";

vi.mock("@math-platform/activity-components/graphing", () => ({
  GraphingCanvas: ({ functions, points }: { functions: unknown; points: unknown }) => (
    <>
      <output data-testid="graph-functions">{JSON.stringify(functions)}</output>
      <output data-testid="graph-points">{JSON.stringify(points)}</output>
    </>
  ),
}));

describe("rational graph construction", () => {
  it("breaks the curve at the rule's pole and draws the separately entered asymptotes", () => {
    render(
      <Lesson11PracticeActivity
        activityId="student-reciprocal"
        mode="guided"
        fields={[
          { id: "rule", label: "Function rule" },
          { id: "va", label: "Vertical asymptote" },
          { id: "ha", label: "Horizontal asymptote" },
        ]}
        graph={{
          domain: [-4, 4],
          range: [-6, 6],
          rationalFunctions: [{ fieldId: "rule" }],
          rationalAsymptotes: [
            { fieldId: "va", orientation: "vertical" },
            { fieldId: "ha", orientation: "horizontal" },
          ],
        }}
      />,
    );

    fireEvent.change(screen.getByLabelText("Function rule"), {
      target: { value: "x=1/(x-1/2)+2" },
    });
    expect(screen.getByTestId("graph-functions").textContent).toBe("[]");
    fireEvent.change(screen.getByLabelText("Function rule"), { target: { value: "1/(x-1/2)+2" } });
    fireEvent.change(screen.getByLabelText("Vertical asymptote"), { target: { value: "x=1" } });
    fireEvent.change(screen.getByLabelText("Horizontal asymptote"), { target: { value: "y=2" } });

    const plots = JSON.parse(screen.getByTestId("graph-functions").textContent ?? "[]");
    const curves = plots.filter((plot: { dashed?: boolean }) => !plot.dashed);
    expect(
      curves.map((curve: { samplingBounds: [number, number] }) => curve.samplingBounds),
    ).toEqual([
      [-4, 0.5],
      [0.5, 4],
    ]);
    expect(plots).toContainEqual(
      expect.objectContaining({ expression: "1", orientation: "horizontal", dashed: true }),
    );
    expect(plots).toContainEqual(expect.objectContaining({ expression: "2", dashed: true }));
  });

  it("keeps a discrete contextual graph free of a fitted curve", () => {
    render(
      <Lesson11PracticeActivity
        activityId="computer-cost"
        mode="guided"
        fields={[{ id: "rule", label: "Cost rule" }]}
        graph={{
          domain: [0, 20],
          range: [0, 6000],
          rationalFunctions: [{ fieldId: "rule", variable: "n", plot: false }],
          discretePoints: true,
        }}
        plot
        pointCount={2}
      />,
    );

    fireEvent.change(screen.getByLabelText("Cost rule"), { target: { value: "435+5000/n" } });
    expect(JSON.parse(screen.getByTestId("graph-functions").textContent ?? "[]")).toEqual([]);
  });
  it("draws an entered slant asymptote as a dashed line", () => {
    render(
      <Lesson11PracticeActivity
        activityId="slant-line"
        mode="guided"
        fields={[{ id: "slant", label: "Slant asymptote" }]}
        graph={{
          domain: [-5, 8],
          range: [-10, 20],
          rationalAsymptotes: [{ fieldId: "slant", orientation: "slant" }],
        }}
      />,
    );

    for (const value of ["2x+11=0", "x=2x+11", "g(t)=2x+11", "g(x)=2x+11=0"]) {
      fireEvent.change(screen.getByLabelText("Slant asymptote"), { target: { value } });
      expect.soft(screen.getByTestId("graph-functions").textContent, value).toBe("[]");
    }
    fireEvent.change(screen.getByLabelText("Slant asymptote"), { target: { value: "y=2x+11" } });
    const curves = JSON.parse(screen.getByTestId("graph-functions").textContent ?? "[]");
    expect(curves).toEqual([expect.objectContaining({ expression: "(11)+(2)*x", dashed: true })]);
  });

  it("marks both entered holes as fixed open points", () => {
    render(
      <Lesson11PracticeActivity
        activityId="two-holes"
        mode="practice"
        fields={[
          { id: "reduced", label: "Reduced rule" },
          { id: "x1", label: "Hole 1 x" },
          { id: "y1", label: "Hole 1 y" },
          { id: "x2", label: "Hole 2 x" },
          { id: "y2", label: "Hole 2 y" },
        ]}
        graph={{
          domain: [-8, 5],
          range: [-10, 5],
          functionFields: ["reduced"],
          rationalHoles: [
            { xFieldId: "x1", yFieldId: "y1" },
            { xFieldId: "x2", yFieldId: "y2" },
          ],
        }}
      />,
    );

    fireEvent.change(screen.getByLabelText("Reduced rule"), { target: { value: "x-1=0" } });
    expect(screen.getByTestId("graph-functions").textContent).toBe("[]");
    for (const [label, value] of [
      ["Reduced rule", "x-1"],
      ["Hole 1 x", "-5"],
      ["Hole 1 y", "-6"],
      ["Hole 2 x", "-3"],
      ["Hole 2 y", "-4"],
    ]) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    expect(JSON.parse(screen.getByTestId("graph-functions").textContent ?? "[]")).toEqual([
      expect.objectContaining({ expression: "(-1)+(1)*x" }),
    ]);
    const points = JSON.parse(screen.getByTestId("graph-points").textContent ?? "[]");
    expect(points).toEqual([
      expect.objectContaining({ x: -5, y: -6, type: "openEndpoint" }),
      expect.objectContaining({ x: -3, y: -4, type: "openEndpoint" }),
    ]);
  });
});
