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

it("shows prices as text and keeps the math between them", () => {
  const { container } = render(
    <LessonMarkdownRenderer
      content={
        "Day 1 sales were $550. Let $x$ be the price. On day 2, 180 tickets sold for $420. The rate is $5x+3$ and the fee is \\$7."
      }
    />,
  );
  expect([...container.querySelectorAll("annotation")].map((source) => source.textContent)).toEqual(
    ["x", "5x+3"],
  );
  for (const node of container.querySelectorAll(".katex")) node.replaceWith("MATH");
  expect(container.textContent?.trim()).toBe(
    "Day 1 sales were $550. Let MATH be the price. On day 2, 180 tickets sold for $420. The rate is MATH and the fee is $7.",
  );
});

it("keeps a price in a code span unchanged", () => {
  const { container } = render(
    <LessonMarkdownRenderer content={"- `$5`: `0.3125`\n- `$10`: `0.25`\n- $x$ and `$B$2`"} />,
  );
  expect([...container.querySelectorAll("code")].map((code) => code.textContent)).toEqual([
    "$5",
    "0.3125",
    "$10",
    "0.25",
    "$B$2",
  ]);
  expect(container.querySelectorAll(".katex")).toHaveLength(1);
});

it.each([
  ["The fee is $5 ($x$ items).", "The fee is $5 (MATH items)."],
  ["Pay $.50 or $.75 for $x$.", "Pay $.50 or $.75 for MATH."],
  ["Pay $5 or $10. Solve $2x + 3 $.", "Pay $5 or $10. Solve MATH."],
  ["Calculate $2 + 3 $ and $5x $.", "Calculate MATH and MATH."],
  ["Charge $\\$8.50$ for each of the $x$ tickets.", "Charge MATH for each of the MATH tickets."],
])("reads the prices and the math in %s", (content, expected) => {
  const { container } = render(<LessonMarkdownRenderer content={content} />);
  expect(container.querySelector(".katex-error")).toBeNull();
  for (const node of container.querySelectorAll(".katex")) node.replaceWith("MATH");
  expect(container.textContent?.trim()).toBe(expected);
});

it("lets the keyboard reach the end of a wide display equation", () => {
  let resize!: () => void;
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe() {}
      disconnect() {}
    },
  );
  const { container } = render(<LessonMarkdownRenderer content={"$$a+b=c$$ and $x$"} />);
  const equation = container.querySelector<HTMLElement>(".katex-display")!;
  expect(equation.hasAttribute("tabindex")).toBe(false);
  Object.defineProperties(equation, {
    clientWidth: { value: 300 },
    scrollWidth: { value: 480 },
  });
  act(() => resize());
  expect(
    screen.getByRole("region", { name: "Scroll left or right to see the full equation." }),
  ).toBe(equation);
  expect(equation.tabIndex).toBe(0);
});

it("lets a list of points wrap on a phone", () => {
  const { container } = render(
    <LessonMarkdownRenderer content={"$F(0, 12), G(5, 9), J(10, 6)$ and $f(x), y$"} />,
  );
  expect(container.querySelector(".katex-error")).toBeNull();
  const [points, pair] = container.querySelectorAll(".katex-html");
  expect(points.querySelectorAll(".base")).toHaveLength(3);
  expect(pair.querySelectorAll(".base")).toHaveLength(1);
});
