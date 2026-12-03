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
});
