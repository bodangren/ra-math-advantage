import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

import Home from "../../app/page";

const mockQuery = vi.fn();
vi.mock("convex/browser", () => ({
  ConvexHttpClient: class {
    constructor() {}
    query = mockQuery;
  },
}));

vi.mock("@/convex/_generated/api", () => ({
  api: {
    public: {
      getCurriculumStats: "api.public.getCurriculumStats",
      getCurriculum: "api.public.getCurriculum",
    },
  },
}));

vi.mock("@/components/hero", () => ({
  Hero: ({
    stats,
  }: {
    stats: { unitCount: number; lessonCount: number; activityCount: number } | null;
  }) => (
    <div data-testid="hero-stats">
      {stats ? `${stats.unitCount}|${stats.lessonCount}|${stats.activityCount}` : "no-stats"}
    </div>
  ),
}));

vi.mock("@/components/ui/carousel", () => ({
  Carousel: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe("Home page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("uses Convex query stats", async () => {
    mockQuery.mockImplementation((apiRoute) => {
      if (apiRoute === "api.public.getCurriculumStats") {
        return Promise.resolve({
          unitCount: 8,
          lessonCount: 40,
          activityCount: 120,
        });
      }
      if (apiRoute === "api.public.getCurriculum") {
        return Promise.resolve([
          {
            unitNumber: 1,
            title: "Balance by Design",
            lessons: [{ title: "Launch Unit: A = L + E" }],
          },
          { unitNumber: 9, title: "Capstone", lessons: [] },
        ]);
      }
      return Promise.resolve(null);
    });

    const page = await Home();
    render(page);

    expect(screen.getByTestId("hero-stats")).toHaveTextContent("8|40|120");
    const links = screen.getAllByRole("link", { name: "Unit 1 Balance by Design" });
    expect(links).toHaveLength(2);
    for (const link of links) {
      expect(link).toHaveAttribute("href", "/curriculum#unit-1");
    }
    expect(screen.queryByText("Unit 9")).toBeNull();
  });

  it("falls back to empty landing data when Convex is unavailable", async () => {
    mockQuery.mockRejectedValue(new Error("connect ECONNREFUSED 127.0.0.1:3210"));

    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    const page = await Home();
    render(page);

    expect(screen.getByTestId("hero-stats")).toHaveTextContent("no-stats");
    expect(screen.getByRole("heading", { name: /Ready to start building/i })).toBeInTheDocument();
    expect(consoleErrorSpy).toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });
});
