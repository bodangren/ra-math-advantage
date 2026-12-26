import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { GraphingCanvas } from "../components/graphing/GraphingCanvas";

function horizontalLabels(container: HTMLElement) {
  return Array.from(container.querySelectorAll('.tick-label[text-anchor="middle"]'));
}

function grid(container: HTMLElement, axis: "x" | "y") {
  return Array.from(container.querySelectorAll(".grid-line"))
    .filter((line) => line.getAttribute(axis + "1") === line.getAttribute(axis + "2"))
    .map((line) => Number(line.getAttribute(axis + "1")));
}

describe("GraphingCanvas function path", () => {
  it("aligns the lesson 1.1 grid to integer points and thins only the labels on a phone", () => {
    const graph = (width: number) => (
      <GraphingCanvas domain={[-1, 7]} range={[-7, 6]} width={width} height={400} snapToGrid />
    );
    const wide = horizontalLabels(render(graph(720)).container).length;
    const { container } = render(graph(288));
    const labels = Array.from(container.querySelectorAll(".tick-label"), (el) => el.textContent);
    expect(labels.every((text) => /^-?\d+$/.test(text ?? ""))).toBe(true);
    expect(labels.filter((text) => text === "0")).toHaveLength(1);
    expect(horizontalLabels(container).length).toBeLessThan(wide);
    expect(grid(container, "x")).toEqual(Array.from({ length: 9 }, (_, i) => i * 36));
    const rows = grid(container, "y");
    expect(rows).toHaveLength(14);
    rows.forEach((pixel, index) => expect(pixel).toBeCloseTo(400 - (400 * index) / 13));
  });

  it("anchors the grid at zero without changing fractional chart boundaries", () => {
    const { container } = render(
      <GraphingCanvas domain={[-0.5, 4.5]} range={[1.4, 2.1]} width={300} height={350} unitGrid />,
    );
    expect(grid(container, "x")).toEqual([30, 90, 150, 210, 270]);
    const rows = grid(container, "y");
    expect(rows.length).toBeGreaterThan(2);
    expect(rows[0]).toBeCloseTo(350);
    expect(rows.at(-1)).toBeCloseTo(0);
    expect(container.textContent).toContain("1.5");
  });

  it("preserves exact fractional time steps and labels", () => {
    const { container } = render(
      <GraphingCanvas domain={[0, 0.5]} range={[0, 120]} width={320} xTickStep={0.125} />,
    );
    expect(horizontalLabels(container).map((el) => el.textContent)).toEqual([
      "0",
      "0.125",
      "0.25",
      "0.375",
      "0.5",
    ]);
    expect(grid(container, "x")).toEqual([0, 80, 160, 240, 320]);
  });

  it("keeps narrow degree labels apart while preserving each custom grid line", () => {
    const { container } = render(
      <GraphingCanvas domain={[-180, 180]} range={[-1, 1]} width={288} xTickStep={22.5} />,
    );
    const labels = horizontalLabels(container);
    expect(labels.length).toBeGreaterThan(2);
    expect(grid(container, "x")).toHaveLength(17);
    let right = -1;
    for (const label of labels) {
      const x = Number(label.getAttribute("x"));
      const halfWidth = (label.textContent?.length ?? 0) * 4;
      expect(x - halfWidth).toBeGreaterThan(right);
      right = x + halfWidth;
      expect(Number(label.textContent) / 22.5).toBeCloseTo(
        Math.round(Number(label.textContent) / 22.5),
      );
    }
  });

  it("uses custom horizontal tick spacing and labels for a radian graph", () => {
    const { container } = render(
      <GraphingCanvas
        domain={[-Math.PI / 2, Math.PI * 2 + 0.3]}
        range={[-2, 2]}
        width={800}
        height={300}
        xTickStep={Math.PI / 2}
        formatXTick={(value) => `${Math.round((2 * value) / Math.PI)} half-turns`}
        readonly
      />,
    );
    const labels = horizontalLabels(container)
      .map((label) => label.textContent)
      .filter((label) => label?.endsWith("half-turns"));
    expect(labels).toEqual([
      "-1 half-turns",
      "1 half-turns",
      "2 half-turns",
      "3 half-turns",
      "4 half-turns",
    ]);
  });

  it("keeps the custom radian scale when long labels must be skipped", () => {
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
    expect(grid(container, "x")).toHaveLength(6);
    const ticks = horizontalLabels(container);
    expect(ticks.length).toBeLessThan(6);
    expect(ticks.length).toBeGreaterThan(1);
    expect(ticks.some((tick) => tick.textContent === "0")).toBe(true);
    for (const tick of ticks) {
      expect(tick.textContent).toMatch(/^(0|-?\d+ half-turns)$/);
    }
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
