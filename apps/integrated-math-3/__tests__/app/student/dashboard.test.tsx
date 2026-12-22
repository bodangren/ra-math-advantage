import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

const mockClaims = {
  sub: "p1",
  username: "student1",
  role: "student" as const,
  organizationId: "org1",
  iat: 0,
  exp: 9999999999,
};

vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: vi.fn().mockResolvedValue(mockClaims),
}));

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn().mockImplementation((ref) => {
    if (ref === "mock-practice-stats") {
      return Promise.resolve({
        dueCount: 3,
        streak: 5,
        lastPracticedAt: "2026-04-15T10:00:00.000Z",
      });
    }
    if (ref === "student/knowledge_state:getStudentKnowledgeState") {
      return Promise.resolve({
        schemaVersion: "v1",
        mastered: [],
        ready: [],
        blocked: [],
        reviewDue: [],
        recommendedNext: [],
        edges: [],
        activeMisconceptionCount: 0,
      });
    }
    return Promise.resolve([
      {
        unitNumber: 1,
        unitTitle: "Quadratic Functions",
        lessons: [
          {
            id: "l1",
            unitNumber: 1,
            title: "Intro",
            slug: "intro",
            description: null,
            completedPhases: 0,
            totalPhases: 6,
            progressPercentage: 0,
          },
          {
            id: "l2",
            unitNumber: 1,
            title: "Graph quadratic functions",
            slug: "graph-quadratic-functions",
            description: null,
            completedPhases: 0,
            totalPhases: 4,
            progressPercentage: 0,
            estimatedMinutes: 25,
          },
          {
            id: "l3",
            unitNumber: 1,
            title: "Solve quadratic equations",
            slug: "solve-quadratics",
            isAssigned: true,
            completedPhases: 0,
            totalPhases: 5,
            progressPercentage: 0,
          },
        ],
      },
    ]);
  }),
  internal: {
    student: { getDashboardData: "mock" },
    srs: { dashboard: { getPracticeStats: "mock-practice-stats" } },
  },
}));

describe("StudentDashboardPage", () => {
  it("renders dashboard heading", async () => {
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    const jsx = await DashboardPage();
    render(jsx);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/dashboard/i);
  });

  it("renders unit section", async () => {
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    const jsx = await DashboardPage();
    render(jsx);
    expect(screen.getByRole("heading", { name: /quadratic functions/i })).toBeInTheDocument();
  });

  it("shows locked lessons as unavailable without creating a navigation target", async () => {
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    render(await DashboardPage());

    const list = within(screen.getByTestId("student-dashboard-lesson-list"));
    const available = list.getByRole("link", { name: /intro/i });
    const locked = list.getByRole("link", { name: /graph quadratic functions/i });

    expect(available).toHaveAttribute("href", "/student/lesson/intro");
    expect(available).toHaveAttribute("data-testid", "student-dashboard-lesson-link");
    expect(locked).toHaveAttribute("data-testid", "student-dashboard-lesson-link");
    expect(locked).toHaveAttribute("aria-disabled", "true");
    expect(locked).not.toHaveAttribute("href");
    expect(locked.tabIndex).toBe(-1);
    expect(locked).toHaveTextContent("25 min");
    expect(locked).toHaveTextContent("0/4");
  });

  it("identifies an assigned later lesson and links to it without credit", async () => {
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    render(await DashboardPage());
    const list = within(screen.getByTestId("student-dashboard-lesson-list"));
    const assigned = list.getByRole("link", { name: /solve quadratic equations/i });
    expect(assigned).toHaveTextContent("Assigned");
    expect(assigned).toHaveTextContent("0/5");
    expect(assigned).toHaveAttribute("href", "/student/lesson/solve-quadratics");
    expect(list.getByRole("link", { name: /graph quadratic functions/i })).not.toHaveAttribute(
      "href",
    );
  });

  it("renders daily practice card", async () => {
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    const jsx = await DashboardPage();
    render(jsx);
    expect(screen.getByText("Daily Practice")).toBeInTheDocument();
    expect(screen.getByTestId("practice-link")).toHaveAttribute("href", "/student/practice");
  });

  it("loads the canonical v3.2 KST projection for recommendations", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const mockedFetchInternalQuery = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");

    await DashboardPage();

    expect(mockedFetchInternalQuery).toHaveBeenCalledWith(
      "student/knowledge_state:getStudentKnowledgeState",
      { studentId: mockClaims.sub },
    );
  });

  it("renders daily practice card with zero items due", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const mockedFetchInternalQuery = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    mockedFetchInternalQuery.mockImplementation((ref) => {
      if (ref === "mock-practice-stats") {
        return Promise.resolve({ dueCount: 0, streak: 0, lastPracticedAt: null });
      }
      if (ref === "student/knowledge_state:getStudentKnowledgeState") {
        return Promise.resolve({
          schemaVersion: "v1",
          mastered: [],
          ready: [],
          blocked: [],
          reviewDue: [],
          recommendedNext: [],
          edges: [],
          activeMisconceptionCount: 0,
        });
      }
      return Promise.resolve([
        {
          unitNumber: 1,
          unitTitle: "Quadratic Functions",
          lessons: [
            {
              id: "l1",
              unitNumber: 1,
              title: "Intro",
              slug: "intro",
              description: null,
              completedPhases: 0,
              totalPhases: 6,
              progressPercentage: 0,
            },
          ],
        },
      ]);
    });

    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    const jsx = await DashboardPage();
    render(jsx);
    expect(screen.getByText("No practice due today. Come back tomorrow!")).toBeInTheDocument();
    expect(screen.getByText("Start your streak today")).toBeInTheDocument();
  });
});
