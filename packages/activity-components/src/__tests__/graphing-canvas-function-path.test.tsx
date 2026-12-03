import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GraphingCanvas } from "../components/graphing/GraphingCanvas";

describe("GraphingCanvas function path", () => {
  it("uses custom horizontal tick spacing and labels for a radian graph", () => {
    const { container } = render(
      <GraphingCanvas
        domain={[-Math.PI / 2, Math.PI * 2 + 0.3]}
        range={[-2, 2]}
        width={330}
        height={300}
        xTickStep={Math.PI / 2}
        formatXTick={(value) => `${Math.round((2 * value) / Math.PI)} half-turns`}
        readonly
      />,
    );
    const horizontalLabels = Array.from(container.querySelectorAll(".tick-label"))
      .map((label) => label.textContent)
      .filter((label) => label?.endsWith("half-turns"));
    expect(horizontalLabels).toEqual([
      "-1 half-turns",
      "1 half-turns",
      "2 half-turns",
      "3 half-turns",
      "4 half-turns",
    ]);
  });

  it("keeps tick labels inside the chart for a time-series domain away from zero", () => {
    const { container } = render(
      <GraphingCanvas domain={[2013, 2023]} range={[60, 100]} width={330} height={400} readonly />,
    );
    expect(container.querySelectorAll(".tick-label")).not.toHaveLength(0);
    for (const label of container.querySelectorAll(".tick-label")) {
      expect(Number(label.getAttribute("x"))).toBeGreaterThan(0);
      expect(Number(label.getAttribute("x"))).toBeLessThan(330);
      expect(Number(label.getAttribute("y"))).toBeGreaterThan(0);
      expect(Number(label.getAttribute("y"))).toBeLessThan(400);
    }
  });

  it("places the literal quadratic curve vertex at the plotted vertex pixel", () => {
    const { container } = render(
      <GraphingCanvas
        domain={[-10, 10]}
        range={[-10, 10]}
        width={600}
        height={600}
        functions={[{ expression: "x^2 + 2x - 3", color: "#3b82f6" }]}
        points={[{ x: -1, y: -4, label: "vertex" }]}
        readonly
      />,
    );

    const path = container.querySelector(".function-curve");
    const vertex = container.querySelector(".point-marker");
    expect(path?.getAttribute("d")).toMatch(/(?:^| )L 270,420(?: |$)/);
    expect(vertex?.getAttribute("cx")).toBe("270");
    expect(vertex?.getAttribute("cy")).toBe("420");
    expect(path?.hasAttribute("transform")).toBe(false);
  });

  it("renders a dashed, shaded boundary and clips a quadratic that crosses the viewport", () => {
    const { container } = render(
      <GraphingCanvas
        domain={[-3, 3]}
        range={[-2, 2]}
        width={600}
        height={400}
        functions={[{ expression: "x^2", color: "#2563eb", dashed: true, shade: "above" }]}
        readonly
      />,
    );

    const curve = container.querySelector(".function-curve");
    const shade = container.querySelector(".function-shade");
    expect(curve?.getAttribute("stroke-dasharray")).toBeTruthy();
    expect(curve?.getAttribute("d")).toMatch(/^M [^ ]+,0(?: L|$)/);
    expect(shade?.getAttribute("fill-opacity")).toBeTruthy();
    expect(shade?.getAttribute("d")).toContain("Z");
  });

  it("keeps function graphics unchanged when display options are omitted", () => {
    const { container } = render(
      <GraphingCanvas
        domain={[-2, 2]}
        range={[-2, 2]}
        width={100}
        height={100}
        functions={[{ expression: "x^2", color: "#2563eb" }]}
        readonly
      />,
    );

    expect(container.querySelector(".function-shade")).toBeNull();
    expect(container.querySelector(".function-curve")?.hasAttribute("stroke-dasharray")).toBe(
      false,
    );
  });

  it("clips a below-region fill to the bottom edge of the chart", () => {
    const { container } = render(
      <GraphingCanvas
        domain={[-3, 3]}
        range={[-2, 2]}
        width={600}
        height={400}
        functions={[{ expression: "x^2", shade: "below" }]}
        readonly
      />,
    );

    const shade = container.querySelector(".function-shade");
    expect(shade?.getAttribute("d")).toMatch(/^M 0,400 /);
    expect(shade?.getAttribute("d")).toMatch(/ L 600,400 Z$/);
  });
});
