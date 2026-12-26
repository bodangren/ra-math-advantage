import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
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
