import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { HintPanel } from "../components/graphing/HintPanel";
it("shows the vertex formula before substitution without exposing the result", () => {
  const used = vi.fn();
  render(<HintPanel functionExpression="f(x) = x^2 + 2x - 3" onHintUsed={used} />);
  expect(screen.queryByText("Show Vertex")).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Vertex hint" }));
  expect(screen.getByText(/x = -b\s*\/\s*\(2a\)/)).toBeTruthy();
  expect(screen.queryByText(/x = -\(2\)/)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Substitute the coefficients" }));
  expect(screen.getByText(/x = -\(2\) \/ \(2 × 1\)/)).toBeTruthy();
  expect(screen.queryByText(/-1, -4/)).toBeNull();
  expect(used).toHaveBeenCalledTimes(2);
});
