import { vi } from "vitest";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

describe("LandingPage", () => {
  it("renders hero section with course title", async () => {
    const { default: LandingPage } = await import("@/app/page");
    render(await LandingPage());
    expect(screen.getByRole("link", { name: "View Integrated Math 3 curriculum" })).toHaveAttribute(
      "href",
      "/curriculum/im3",
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("High school math");
    expect(screen.getByText(/Choose a course/i)).toBeInTheDocument();
  });

  it("links the live catalog without claiming fixed IM3 totals", async () => {
    const { default: LandingPage } = await import("@/app/page");
    render(await LandingPage());
    expect(screen.getByRole("link", { name: "View Integrated Math 3 curriculum" })).toHaveAttribute(
      "href",
      "/curriculum/im3",
    );
    expect(screen.getByRole("link", { name: "Browse all courses" })).toHaveAttribute(
      "href",
      "/curriculum",
    );
    expect(screen.queryByText("52")).toBeNull();
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
