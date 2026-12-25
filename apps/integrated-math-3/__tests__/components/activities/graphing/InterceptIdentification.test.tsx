import { it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { InterceptIdentification } from "@math-platform/activity-components/graphing";
const problem = { functionExpression: "x^2+2x-3", onChange: vi.fn() };
it("maps a touch in a scaled SVG to the selected x-value, without snapping to a root", () => {
  const onChange = vi.fn();
  render(<InterceptIdentification {...problem} onChange={onChange} />);
  const plane = screen.getByRole("img", { name: /coordinate plane/i });
  const inverse = vi.fn(() => ({ a: 2, b: 0, c: 0, d: 2, e: -20, f: -140 }));
  Object.defineProperty(plane, "getScreenCTM", { value: () => ({ inverse }) });
  fireEvent.click(plane, { clientX: 175, clientY: 220 });
  expect(inverse).toHaveBeenCalled();
  expect(onChange).toHaveBeenLastCalledWith([
    { type: "intercept", data: { x: 1, y: 0 }, timestamp: expect.any(Number) },
  ]);
  expect(plane.querySelectorAll(".tick-label").length).toBeGreaterThan(1);
  expect(plane.querySelector(".function-curve")).toBeNull();
  expect(screen.queryByText(/correct|try again/i)).toBeNull();
});
it("replaces a no-solution choice, allows decimal roots and can clear a guess", () => {
  const onChange = vi.fn();
  render(<InterceptIdentification {...problem} onChange={onChange} />);
  const none = screen.getByRole("button", { name: "No Real Solutions" });
  fireEvent.click(none);
  expect(onChange).toHaveBeenLastCalledWith([
    { type: "no_intercepts", data: null, timestamp: expect.any(Number) },
  ]);
  const inputs = screen.getAllByRole("spinbutton");
  fireEvent.change(inputs[1], { target: { value: "-0.125" } });
  fireEvent.click(screen.getByRole("button", { name: "Add" }));
  expect(onChange.mock.calls.at(-1)?.[0]).toMatchObject([{ data: { x: -0.125, y: 0 } }]);
  expect(none).toHaveAttribute("aria-pressed", "false");
  fireEvent.click(screen.getByRole("button", { name: "Clear answer" }));
  expect(onChange).toHaveBeenLastCalledWith([]);
});
it("lets students enter a single intercept with Enter and does not count repeated guesses", () => {
  const onChange = vi.fn();
  render(<InterceptIdentification {...problem} onChange={onChange} />);
  const input = screen.getAllByRole("spinbutton")[0];
  for (let i = 0; i < 2; i++) {
    fireEvent.change(input, { target: { value: "-3" } });
    fireEvent.keyDown(input, { key: "Enter" });
  }
  expect(onChange.mock.calls.at(-1)?.[0]).toMatchObject([{ data: { x: -3, y: 0 } }]);
});
it("keeps controls read-only for review", () => {
  render(<InterceptIdentification {...problem} readonly showSolution />);
  for (const input of screen.getAllByRole("spinbutton")) expect(input).toBeDisabled();
  for (const button of screen.getAllByRole("button")) expect(button).toBeDisabled();
  expect(document.querySelector(".function-curve")).not.toBeNull();
});
