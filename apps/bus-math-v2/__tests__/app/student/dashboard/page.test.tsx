import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { redirect } from "next/navigation";

const { mockRequireStudentSessionClaims, mockFetchInternalQuery } = vi.hoisted(() => ({
  mockRequireStudentSessionClaims: vi.fn(),
  mockFetchInternalQuery: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => {
    throw new Error("NEXT_REDIRECT");
  }),
}));

vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: mockRequireStudentSessionClaims,
}));

vi.mock("@/lib/convex/server", async () => {
  const actual = await vi.importActual<typeof import("@/lib/convex/server")>("@/lib/convex/server");
  return {
    ...actual,
    fetchInternalQuery: mockFetchInternalQuery,
    internal: {
      student: {
        getDashboardData: "internal.student.getDashboardData",
      },
    },
  };
});

const { default: StudentDashboard } = await import("../../../../app/student/dashboard/page");

describe("StudentDashboard", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/student/dashboard");
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {})),
    );
    mockRequireStudentSessionClaims.mockResolvedValue({
      sub: "profile_1",
      username: "student_one",
      role: "student",
      iat: 1,
      exp: 2,
    });
  });

  it("redirects unauthenticated users to login", async () => {
    mockRequireStudentSessionClaims.mockImplementation(async () => redirect("/auth/login"));

    await expect(StudentDashboard()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/auth/login");
  });

  it("redirects teacher sessions to the teacher dashboard", async () => {
    mockRequireStudentSessionClaims.mockImplementation(async () => redirect("/teacher"));

    await expect(StudentDashboard()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/teacher");
    expect(mockFetchInternalQuery).not.toHaveBeenCalled();
  });

  it("redirects legacy admin sessions to the teacher dashboard", async () => {
    mockRequireStudentSessionClaims.mockImplementation(async () => redirect("/teacher"));

    await expect(StudentDashboard()).rejects.toThrow("NEXT_REDIRECT");
    expect(redirect).toHaveBeenCalledWith("/teacher");
    expect(mockFetchInternalQuery).not.toHaveBeenCalled();
  });

  it("queries dashboard data with profile id from session claims", async () => {
    mockFetchInternalQuery.mockResolvedValue([]);

    const jsx = await StudentDashboard();

    expect(jsx).toBeDefined();
    expect(mockFetchInternalQuery).toHaveBeenCalledWith("internal.student.getDashboardData", {
      userId: "profile_1",
    });
  });

  it("links to Daily Practice before and after the due count loads", async () => {
    mockFetchInternalQuery.mockResolvedValue([]);
    vi.mocked(fetch).mockResolvedValueOnce(Response.json({ dueCount: 1 }));
    render(await StudentDashboard());
    const link = screen.getByRole("link", { name: /Daily Practice/ });
    expect(link).toHaveAttribute("href", "/student/practice");
    expect(link).toHaveTextContent(/loading/i);
    link.focus();
    expect(await screen.findByText("1 problem due")).toBeInTheDocument();
    expect(link).toHaveFocus();
    expect(fetch).toHaveBeenCalledWith(
      "/api/srs?summary=1",
      expect.objectContaining({ cache: "no-store" }),
    );
  });

  it("puts the next action first and shows one lesson count and one progress bar", async () => {
    mockFetchInternalQuery.mockResolvedValue([
      {
        unitNumber: 1,
        unitTitle: "Unit 1: Balance by Design",
        lessons: [
          {
            id: "lesson-1",
            unitNumber: 1,
            title: "Audit Trail Basics",
            slug: "unit-1-lesson-1",
            description: "Completed lesson",
            completedPhases: 6,
            totalPhases: 6,
            progressPercentage: 100,
          },
          {
            id: "lesson-2",
            unitNumber: 1,
            title: "Cash Controls",
            slug: "unit-1-lesson-2",
            description: "Resume me",
            completedPhases: 2,
            totalPhases: 6,
            progressPercentage: 33,
          },
        ],
      },
    ]);

    const page = await StudentDashboard();
    render(page);

    expect(screen.getByRole("heading", { level: 1, name: "Cash Controls" })).toBeInTheDocument();
    expect(screen.getByText("Unit 1 • Lesson 02")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Skill progress" })).toHaveAttribute(
      "href",
      "/student/skills?unit=1",
    );
    expect(screen.getByRole("link", { name: "Study Hub" })).toHaveAttribute(
      "href",
      "/student/study",
    );
    expect(screen.getAllByRole("link")[0]).toHaveAccessibleName("Resume Lesson");
    expect(screen.getByRole("link", { name: /resume lesson/i })).toHaveAttribute(
      "href",
      "/student/lesson/unit-1-lesson-2",
    );
    expect(screen.getByText(/1 of 2 lessons complete/i)).toBeInTheDocument();
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "50");
    expect(screen.getByText(/unit 1: balance by design/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /1.*Audit Trail Basics.*Completed/ })).toHaveAttribute(
      "href",
      "/student/lesson/unit-1-lesson-1",
    );
    expect(screen.getByRole("link", { name: /2.*Cash Controls.*In Progress/ })).toHaveAttribute(
      "href",
      "/student/lesson/unit-1-lesson-2",
    );
    expect(screen.queryByText("Resume me")).not.toBeInTheDocument();
  });

  const units = [1, 2, 9].map((unitNumber) => ({
    unitNumber,
    unitTitle: unitNumber === 9 ? "Capstone: Investor-Ready Plan" : "Project " + unitNumber,
    lessons: [
      {
        id: "lesson-" + unitNumber,
        unitNumber,
        title: "Topic " + unitNumber,
        slug: "topic-" + unitNumber,
        totalPhases: 6,
        completedPhases: unitNumber === 2 ? 3 : 0,
        progressPercentage: unitNumber === 2 ? 50 : 0,
      },
    ],
  }));

  it("opens only the current unit and keeps every lesson in a native disclosure", async () => {
    mockFetchInternalQuery.mockResolvedValue(units);
    const { container } = render(await StudentDashboard());
    expect(container.querySelectorAll("details")).toHaveLength(3);
    expect(container.querySelectorAll("details[open]")).toHaveLength(1);
    expect(container.querySelector("details[open]")).toHaveAttribute("id", "unit-2");
    expect(container.querySelector("#unit-1 summary")).toHaveTextContent("Unit 1");
    expect(container.querySelector("#unit-9 summary")).toHaveTextContent("Capstone");
    expect(
      within(screen.getByRole("region", { name: "Unit progress" })).getAllByRole("link", {
        hidden: true,
      }),
    ).toHaveLength(3);
    fireEvent.click(container.querySelector("#unit-1 summary")!);
    expect(container.querySelector("#unit-1")).toHaveAttribute("open");
  });

  it("opens and focuses the unit from a lesson link, including a later hash change", async () => {
    mockFetchInternalQuery.mockResolvedValue(units);
    window.history.replaceState(null, "", "/student/dashboard#unit-1");
    const { container } = render(await StudentDashboard());
    expect(container.querySelector("#unit-1")).toHaveAttribute("open");
    expect(container.querySelector("#unit-1 summary")).toHaveFocus();
    expect(container.querySelector("#unit-2")).not.toHaveAttribute("open");
    window.history.replaceState(null, "", "/student/dashboard#unit-9");
    fireEvent(window, new Event("hashchange"));
    expect(container.querySelector("#unit-9 summary")).toHaveFocus();
    expect(container.querySelector("#unit-9")).toHaveAttribute("open");
    expect(container.querySelector("#unit-1")).not.toHaveAttribute("open");
  });

  it("labels the capstone even when the unit has only a fallback title", async () => {
    mockFetchInternalQuery.mockResolvedValue([{ ...units[2], unitTitle: "Unit 9" }]);
    const { container } = render(await StudentDashboard());
    expect(container.querySelector("#unit-9 summary")).toHaveTextContent("Capstone");
    expect(screen.queryByText("Unit 9")).not.toBeInTheDocument();
  });

  it("distinguishes missing course data from a finished course", async () => {
    mockFetchInternalQuery.mockResolvedValue([]);
    render(await StudentDashboard());
    expect(screen.getByText(/no lessons are available/i)).toBeInTheDocument();
    expect(screen.queryByText(/finished every available lesson/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("shows a completion-state message when every lesson is complete", async () => {
    mockFetchInternalQuery.mockResolvedValue([
      {
        unitNumber: 1,
        unitTitle: "Unit 1: Balance by Design",
        lessons: [
          {
            id: "lesson-1",
            unitNumber: 1,
            title: "Audit Trail Basics",
            slug: "unit-1-lesson-1",
            description: "Completed lesson",
            completedPhases: 6,
            totalPhases: 6,
            progressPercentage: 100,
          },
        ],
      },
    ]);

    const page = await StudentDashboard();
    render(page);

    expect(screen.getByText(/you have finished every available lesson/i)).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /resume lesson/i })).not.toBeInTheDocument();
  });

  it("labels the capstone distinctly in dashboard cards and the next-lesson panel", async () => {
    mockFetchInternalQuery.mockResolvedValue([
      {
        unitNumber: 9,
        unitTitle: "Capstone: Investor-Ready Plan",
        lessons: [
          {
            id: "capstone-lesson",
            unitNumber: 9,
            title: "Capstone: Investor-Ready Plan",
            slug: "capstone-investor-ready-plan",
            description: "Finalize the investor-ready workbook and pitch.",
            completedPhases: 1,
            totalPhases: 4,
            progressPercentage: 25,
          },
        ],
      },
    ]);

    const page = await StudentDashboard();
    render(page);

    expect(screen.getAllByText(/^Capstone$/).length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: "Skill progress" })).toHaveAttribute(
      "href",
      "/student/skills?unit=3",
    );
    expect(screen.queryByText(/^Unit 9$/)).not.toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /resume lesson/i })[0]).toHaveAttribute(
      "href",
      "/student/lesson/capstone-investor-ready-plan",
    );
  });
});
