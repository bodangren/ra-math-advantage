import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import CurriculumPage from "../../app/curriculum/page";
import lessons from "../../curriculum/lessons.json";

const { claims, query } = vi.hoisted(() => ({ claims: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ getServerSessionClaims: claims }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { student: { getDashboardData: "dashboard" } },
}));

beforeEach(() => {
  claims.mockReset().mockResolvedValue(null);
  query.mockReset().mockResolvedValue([]);
});
describe("public curriculum", () => {
  it("shows all 96 source lessons in 13 units and one sign-in link for guests", async () => {
    render(await CurriculumPage());
    expect(screen.getAllByRole("heading", { level: 2 })).toHaveLength(13);
    expect(screen.getByText(/96 lessons/)).toBeInTheDocument();
    for (const lesson of lessons) {
      const title = screen.getByText(
        lesson.unitNumber + "." + lesson.orderIndex + " " + lesson.title,
        { exact: true },
      );
      expect(title).toBeVisible();
      expect(title.className).not.toMatch(/hover:/);
      expect(title.closest("a")).toBeNull();
    }
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Sign in to see assigned lessons" })).toHaveAttribute(
      "href",
      "/auth/login?redirect=/curriculum",
    );
    expect(query).not.toHaveBeenCalled();
  });

  it("links each assignment to its own class and keeps the other lesson titles visible", async () => {
    claims.mockResolvedValue({ sub: "student", role: "student" });
    query.mockResolvedValue([
      { slug: "module-1-lesson-1", assignmentId: "a", className: "Morning" },
      { slug: "module-1-lesson-1", assignmentId: "b", className: "Afternoon" },
      { slug: "module-1-lesson-2", assignmentId: "c", className: "Morning" },
    ]);
    render(await CurriculumPage());
    expect(query).toHaveBeenCalledWith("dashboard", { userId: "student", now: expect.any(Number) });
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(3);
    expect(links[0]).toHaveAccessibleName(/1.1 Perpendicular Bisectors.*Morning/);
    expect(links[1]).toHaveAccessibleName(/1.1 Perpendicular Bisectors.*Afternoon/);
    expect(links[0]).toHaveAttribute("href", "/student/lessons/module-1-lesson-1?assignmentId=a");
    expect(links[1]).toHaveAttribute("href", "/student/lessons/module-1-lesson-1?assignmentId=b");
    expect(links[2]).toHaveAttribute("href", "/student/lessons/module-1-lesson-2?assignmentId=c");
    for (const link of links) expect(link).toHaveClass("underline");
    expect(screen.getByText(/^1\.3 /).closest("a")).toBeNull();
    expect(screen.getByText(/Only assigned lessons/)).toBeVisible();
  });

  it.each(["student", "teacher"])(
    "keeps the whole outline without links when %s has no assigned work",
    async (role) => {
      claims.mockResolvedValue({ sub: "user", role });
      render(await CurriculumPage());
      expect(screen.queryByRole("link")).toBeNull();
      expect(screen.getAllByText(/^\d+\.\d+ /)).toHaveLength(96);
      expect(query).toHaveBeenCalledTimes(role === "student" ? 1 : 0);
      if (role === "student")
        expect(screen.getByText("You have no assigned lessons to open.")).toBeVisible();
    },
  );
  it("retains the outline when the assignment query fails", async () => {
    claims.mockResolvedValue({ sub: "student", role: "student" });
    query.mockRejectedValue(new Error("failed"));
    render(await CurriculumPage());
    expect(screen.getByRole("alert")).toHaveTextContent("Could not load your assigned lessons.");
    expect(screen.getAllByText(/^\d+\.\d+ /)).toHaveLength(96);
    expect(screen.queryByRole("link")).toBeNull();
  });
});
