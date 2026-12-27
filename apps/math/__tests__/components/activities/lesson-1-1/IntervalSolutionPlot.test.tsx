import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { IntervalSolutionPlot } from "@/components/activities/lesson-1-1/IntervalSolutionPlot";

describe("IntervalSolutionPlot", () => {
  it("shows a responsive labeled number line and its empty state", () => {
    render(<IntervalSolutionPlot domain={[-5, 5]} endpoints={[]} />);

    const plot = screen.getByRole("img");
    expect(plot).toHaveAttribute("viewBox");
    expect(plot).toHaveAttribute("aria-label", expect.stringContaining("No interval is selected"));
    expect(plot).toHaveStyle({ width: "100%" });
    expect(screen.getByText("-5")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("shows a single entered endpoint without drawing an interval", () => {
    render(<IntervalSolutionPlot domain={[-4, 4]} endpoints={[2]} />);

    expect(screen.getByRole("img")).toHaveAttribute(
      "aria-label",
      expect.stringContaining("Only endpoint 2 is set"),
    );
    expect(document.querySelectorAll(".interval-endpoint")).toHaveLength(1);
    expect(document.querySelector(".selected-segment, .selected-ray")).toBeNull();
    expect(document.querySelector(".interval-endpoint")).toHaveAttribute("fill", "#ffffff");
  });

  it("draws a closed between interval with filled endpoints", () => {
    render(<IntervalSolutionPlot domain={[-5, 5]} endpoints={[4, -2]} region="between" closed />);

    expect(screen.getByRole("img")).toHaveAttribute(
      "aria-label",
      expect.stringContaining("Selected interval: [-2, 4]"),
    );
    expect(document.querySelector(".selected-segment")).toBeInTheDocument();
    expect(document.querySelectorAll(".interval-endpoint[fill='currentColor']")).toHaveLength(2);
  });

  it("draws both outside rays with arrows and describes the selected intervals", () => {
    render(<IntervalSolutionPlot domain={[-5, 5]} endpoints={[-2, 3]} region="outside" />);

    expect(screen.getByRole("img")).toHaveAttribute(
      "aria-label",
      expect.stringContaining("Selected intervals: (-∞, -2) and (3, ∞)"),
    );
    expect(document.querySelectorAll(".selected-ray")).toHaveLength(2);
    expect(document.querySelectorAll(".ray-arrow")).toHaveLength(2);
  });
});
