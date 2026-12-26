import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { buildPublishedCurriculumManifest } from "@/lib/curriculum/published-manifest";
import CurriculumPage from "@/app/curriculum/page";

const mockQuery = vi.fn();
vi.mock("convex/browser", () => ({
  ConvexHttpClient: class {
    query = mockQuery;
  },
}));

vi.mock("@/convex/_generated/api", () => ({
  api: { public: { getCurriculum: "api.public.getCurriculum" } },
}));

describe("CurriculumPage", () => {
  it("links all 88 published lessons and 13 capstone weeks once in course order", async () => {
    const { lessons } = buildPublishedCurriculumManifest();
    const units = lessons
      .filter((lesson) => lesson.orderIndex === 1)
      .map((first) => ({
        unitNumber: first.unitNumber,
        title: first.unitTitle,
        lessons: lessons
          .filter((lesson) => lesson.unitNumber === first.unitNumber)
          .map((lesson) => ({ ...lesson, id: lesson.slug })),
      }));
    mockQuery.mockResolvedValueOnce(units);
    const { container } = render(await CurriculumPage());
    const links = Array.from(container.querySelectorAll('a[href^="/student/lesson/"]'));
    expect(links).toHaveLength(101);
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      lessons.map((lesson) => "/student/lesson/" + lesson.slug),
    );
    for (const [index, link] of links.entries()) {
      expect(link).toHaveTextContent(lessons[index].title);
      expect(link.closest('button, [role="button"]')).toBeNull();
    }
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getAllByText("11 lessons")).toHaveLength(8);
    expect(screen.getByText(/40–45 minutes/)).toBeVisible();
    expect(screen.getByText("13 weeks")).toBeVisible();
    expect(screen.queryByText(/^Unit 9$/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Capstone overview" })).toHaveAttribute(
      "href",
      "/capstone",
    );
  });

  it("lets readers jump to a unit and open the published lesson even when it is not the first", async () => {
    mockQuery.mockResolvedValueOnce([
      {
        unitNumber: 7,
        title: "Finance",
        lessons: [{ id: "published", title: "Loan terms", slug: "loan-terms", orderIndex: 6 }],
      },
    ]);
    render(await CurriculumPage());
    const jump = within(screen.getByRole("navigation", { name: "Units" })).getByRole("link", {
      name: "Unit 7",
    });
    expect(jump).toHaveAttribute("href", "#unit-7");
    const heading = screen.getByRole("heading", { name: /Finance/ });
    expect(heading.closest("#unit-7")).not.toBeNull();
    expect(screen.getByRole("link", { name: /Loan terms/ })).toHaveAttribute(
      "href",
      "/student/lesson/loan-terms",
    );
    expect(screen.queryByRole("link", { name: "Capstone overview" })).not.toBeInTheDocument();
  });

  it("shows an empty state with sign-in and home links when no lessons are published", async () => {
    mockQuery.mockResolvedValueOnce([]);
    render(await CurriculumPage());
    expect(screen.getByText("No lessons are available yet.")).toBeVisible();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/auth/login");
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute("href", "/");
  });

  it("offers a retry when the curriculum request fails", async () => {
    mockQuery.mockRejectedValueOnce(new Error("Request failed"));
    render(await CurriculumPage());
    expect(screen.getByRole("alert")).toHaveTextContent("Could not load the lessons.");
    expect(screen.getByRole("button", { name: "Try again" }).closest("form")).toHaveAttribute(
      "action",
      "/curriculum",
    );
  });
});
