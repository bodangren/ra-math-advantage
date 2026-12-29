import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import StudyHubPage from "@/app/student/[course]/study/page";
import PracticeTestsHubPage from "@/app/student/[course]/study/practice-tests/page";

const requireStudent = vi.hoisted(() => vi.fn(async () => ({ username: "student" })));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: requireStudent }));

describe("Practice test selection", () => {
  it("links to ungraded practice from the student Study Hub", async () => {
    const { container } = render(
      await StudyHubPage({ params: Promise.resolve({ course: "im3" }) }),
    );
    expect(requireStudent).toHaveBeenCalledWith("/student/im3/study");
    expect(container.firstElementChild).toHaveClass("px-4");
    const modes = screen.getAllByRole("link");
    expect(modes.map((link) => link.getAttribute("href"))).toEqual(
      ["practice-tests", "flashcards", "matching", "review", "speed-round"].map(
        (item) => "/student/im3/study/" + item,
      ),
    );
    expect(new Set(modes.map((item) => item.className)).size).toBe(1);
    for (const mode of modes) {
      expect(mode.querySelectorAll("p")).toHaveLength(1);
      expect(mode.querySelector("p")!.textContent!.length).toBeLessThanOrEqual(60);
      expect(mode.textContent).not.toMatch(/\p{Extended_Pictographic}/u);
    }
    expect(screen.getByRole("link", { name: /Practice Tests/i })).toHaveAttribute(
      "href",
      "/student/im3/study/practice-tests",
    );
  });

  it("loads the registered modules without a prior test visit", async () => {
    requireStudent.mockClear();
    render(await PracticeTestsHubPage({ params: Promise.resolve({ course: "im3" }) }));
    expect(requireStudent).toHaveBeenCalledWith("/student/im3/study/practice-tests");
    expect(screen.getByRole("heading", { name: "Practice Tests" })).toBeInTheDocument();
    expect(screen.getByText(/Select a module for a practice test/)).toBeInTheDocument();
    const links = screen.getAllByRole("link", { name: /Start Test/i });
    expect(links).toHaveLength(9);
    expect(links[0]).toHaveTextContent("Quadratic Functions and Complex Numbers");
    expect(links[8]).toHaveTextContent("Trigonometric Functions");
    links.forEach((link, index) => {
      expect(link).toHaveTextContent(`Module ${index + 1}`);
      expect(link).toHaveAttribute("href", `/student/im3/study/practice-tests/${index + 1}`);
      expect(link.querySelector("button")).toBeNull();
    });
    expect(screen.getByRole("link", { name: /Back to Study Hub/i })).toHaveAttribute(
      "href",
      "/student/im3/study",
    );
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
