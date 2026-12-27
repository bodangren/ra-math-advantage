import { act, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LessonMarkdownRenderer } from "../components/MarkdownRenderer";

it("preserves variable case and spacing in lesson table headings", () => {
  render(
    <LessonMarkdownRenderer
      content={"| t (seconds) | T | f(t) | F(t) |\n|---|---|---|---|\n| 1 | 2 | 3 | 4 |"}
    />,
  );
  const headings = screen.getAllByRole("columnheader");
  expect(headings.map((cell) => cell.textContent)).toEqual(["t (seconds)", "T", "f(t)", "F(t)"]);
  for (const cell of headings) {
    expect(cell.classList.contains("uppercase")).toBe(false);
    expect(cell.classList.contains("tracking-wider")).toBe(false);
  }
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("shows how to reach the last column only while the lesson table overflows", () => {
  const observe = vi.fn();
  const disconnect = vi.fn();
  let resize!: () => void;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe = observe;
      disconnect = disconnect;
    },
  );

  const { unmount } = render(
    <LessonMarkdownRenderer
      content={
        "| t (seconds) | 0 | 0.5 | 1.0 | 1.5 | 2.0 | 2.5 | 3.0 |\n|---|---|---|---|---|---|---|---|\n| h(t) (feet) | 6 | 30 | 42 | 42 | 30 | 6 | -30 |"
      }
    />,
  );
  const table = screen.getByRole("table");
  const viewport = table.parentElement!;
  const cue = "Scroll left or right to see all columns.";
  expect(screen.queryByText(cue)).toBeNull();
  expect(viewport.hasAttribute("tabindex")).toBe(false);
  expect(observe).toHaveBeenCalledWith(viewport);
  expect(observe).toHaveBeenCalledWith(table);

  let width = 320;
  Object.defineProperties(viewport, {
    clientWidth: { get: () => width },
    scrollWidth: { get: () => 480 },
  });
  act(() => resize());
  expect(screen.getByRole("region", { name: cue })).toBe(viewport);
  expect(screen.getByText(cue).classList.contains("print:hidden")).toBe(true);
  expect(viewport.tabIndex).toBe(0);
  viewport.focus();
  expect(document.activeElement).toBe(viewport);
  expect(table.contains(screen.getByRole("cell", { name: "-30" }))).toBe(true);

  width = 480;
  act(() => resize());
  expect(screen.queryByText(cue)).toBeNull();
  expect(screen.queryByRole("region")).toBeNull();
  expect(viewport.hasAttribute("tabindex")).toBe(false);
  unmount();
  expect(disconnect).toHaveBeenCalledOnce();
});
