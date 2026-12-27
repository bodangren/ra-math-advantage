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
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("IM3");
    expect(screen.getByText(/Integrated Mathematics 3/i)).toBeInTheDocument();
  });

  it("renders curriculum stats", async () => {
    const { default: LandingPage } = await import("@/app/page");
    render(await LandingPage());
    expect(screen.getByRole("link", { name: "View Integrated Math 3 curriculum" })).toHaveAttribute(
      "href",
      "/curriculum/im3",
    );
    expect(screen.getByText("9")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Modules", level: 2 })).toBeInTheDocument();
    expect(screen.getByText("52")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Lessons", level: 2 })).toBeInTheDocument();
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
