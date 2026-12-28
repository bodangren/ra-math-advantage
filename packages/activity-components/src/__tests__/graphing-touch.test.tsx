import { act, fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { graphAnswerCorrect } from "@math-platform/graphing-core";
import { GraphingCanvas } from "../components/graphing/GraphingCanvas";
import { GraphingExplorer } from "../components/graphing/GraphingExplorer";

it("allows a swipe over the graph and uses native touch behavior in read-only mode", () => {
  const props = { domain: [-5, 5] as [number, number], range: [-10, 10] as [number, number] };
  const view = render(<GraphingCanvas {...props} />);
  const graph = screen.getByLabelText(/coordinate plane/i);
  expect(graph.style.touchAction).toBe("manipulation");
  view.rerender(<GraphingCanvas {...props} readonly />);
  expect(graph.style.touchAction || "").toBe("");
});

it("sizes the graph from the viewport-limited container after rotation", () => {
  let resize!: () => void;
  const observe = vi.fn();
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe = observe;
      disconnect() {}
    },
  );
  try {
    render(<GraphingCanvas domain={[-5, 5]} range={[-10, 10]} />);
    const graph = screen.getByLabelText(/coordinate plane/i);
    const frame = graph.parentElement!;
    expect(frame.style.height).toBe("400px");
    expect(frame.style.maxHeight).toBe("70vh");
    expect(graph.style.minHeight).toBe("");
    expect(observe).toHaveBeenCalledWith(frame);
    const bounds = vi.spyOn(frame, "getBoundingClientRect");
    for (const [width, height] of [
      [358, 400],
      [736, 273],
    ]) {
      bounds.mockReturnValue(new DOMRect(0, 0, width, height));
      act(resize);
      expect(graph.getAttribute("viewBox")).toBe(`0 0 ${width} ${height}`);
    }
  } finally {
    vi.unstubAllGlobals();
  }
});

const points: [number, number][] = [-2, -1, 0, 1, 2].map((x) => [x, -x * x - 1]);

it.each([true, false])("snaps independent quadratic taps with prescribed points: %s", (fixed) => {
  const onSubmit = vi.fn();
  const problem = { equation: "y = -x^2 - 1", points: fixed ? points : undefined };
  render(<GraphingExplorer activityId="graph" mode="practice" {...problem} onSubmit={onSubmit} />);
  const graph = screen.getByLabelText(/coordinate plane/i);
  for (const [x, y] of points) {
    fireEvent.click(graph, { clientX: 303 + 30 * x, clientY: 303 - 30 * y });
  }
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  const { placedPoints } = onSubmit.mock.calls[0][0].answers;
  expect(placedPoints).toEqual(points.map(([x, y]) => ({ x, y })));
  expect(graphAnswerCorrect(problem, placedPoints)).toBe(true);
  expect(graphAnswerCorrect(problem, [{ x: -2, y: -5.12 }, ...placedPoints.slice(1)])).toBe(false);
});

it.each([
  { height: 1, x: 1, offset: 4 },
  { height: 0.25, x: 0.5, offset: 0 },
])("keeps both independent intersections with y = $height reachable", ({ height, x, offset }) => {
  const onSubmit = vi.fn();
  render(
    <GraphingExplorer
      activityId="system"
      mode="practice"
      variant="graph_system"
      equation="y = x^2"
      linearEquation={"y = " + height}
      onSubmit={onSubmit}
    />,
  );
  const graph = screen.getByLabelText(/coordinate plane/i);
  for (const value of [-x, x]) {
    fireEvent.click(graph, {
      clientX: 300 + 30 * value + offset,
      clientY: 300 - 30 * height + offset,
    });
  }
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  const result = onSubmit.mock.calls[0][0];
  expect(result.answers.intersections).toEqual([
    { x: -x, y: height },
    { x, y: height },
  ]);
  expect(result.parts[0].isCorrect).toBe(true);
});

it("preserves a fractional point requested by an independent plot", () => {
  const onSubmit = vi.fn();
  render(
    <GraphingExplorer
      activityId="fraction"
      mode="practice"
      equation="y = x^2"
      points={[[0.5, 0.25]]}
      onSubmit={onSubmit}
    />,
  );
  fireEvent.click(screen.getByLabelText(/coordinate plane/i), {
    clientX: 315,
    clientY: 292.5,
  });
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  expect(onSubmit.mock.calls[0][0].answers.placedPoints).toEqual([{ x: 0.5, y: 0.25 }]);
});
