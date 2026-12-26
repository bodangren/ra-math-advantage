import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import HomePage from "@/app/page";

it("shows the course totals and the number of lessons in each module", () => {
  render(HomePage());
  const counts = screen
    .getAllByText(/^\d+ lessons$/)
    .map((label) => parseInt(label.textContent ?? "", 10));
  expect(counts).toEqual([6, 7, 6, 7, 6, 5, 5, 6, 7, 7, 8, 10, 6, 7]);
  expect(screen.getByText("93")).toBeVisible();
  expect(screen.getByRole("heading", { name: "14 Modules Across 6 Subject Areas" })).toBeVisible();
  expect(screen.getByRole("heading", { name: "Subject Areas" })).toBeVisible();
  expect(screen.queryByText("100+")).toBeNull();
  expect(screen.getByRole("link", { name: "View Curriculum" })).toHaveAttribute(
    "href",
    "/curriculum",
  );
});

it("wraps each module title on a narrow screen", () => {
  render(HomePage());
  for (const title of screen.getAllByRole("heading", { level: 4 })) {
    expect(title).not.toHaveClass("truncate");
    expect(title.closest(".card-surface")?.parentElement).toHaveClass("min-w-0");
  }
});
