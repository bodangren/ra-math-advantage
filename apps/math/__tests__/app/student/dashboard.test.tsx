import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";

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
        unitTitle: "Unit 1",
        lessons: [
          {
            id: "l1",
            unitNumber: 1,
            title: "Intro",
            slug: "module-1-lesson-1",
            description: null,
            completedPhases: 0,
            totalPhases: 6,
            progressPercentage: 0,
          },
          {
            id: "l2",
            unitNumber: 1,
            title: "Graph quadratic functions",
            slug: "module-1-lesson-2",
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
    precalc: {
      student: { getDashboardData: "ap-dashboard" },
      activities: { getSavedTopic11Practice: "ap-saved" },
    },
    srs: { dashboard: { getPracticeStats: "mock-practice-stats" } },
  },
}));

describe("StudentDashboardPage", () => {
  it("renders dashboard heading", async () => {
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    const jsx = await DashboardPage();
    const { container } = render(jsx);
    expect(container.firstElementChild).toHaveClass("px-4", "sm:px-6");
    expect(screen.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Practice earlier skills" })).toHaveAttribute(
      "href",
      "/student/im3/prerequisites",
    );
    expect(screen.queryByText(/Welcome back/)).toBeNull();
    const card = screen.getByRole("region", { name: "Integrated Math 3" });
    expect(within(card).getByRole("link", { name: /Continue/i })).toHaveAttribute(
      "href",
      "/student/im3/lesson/module-1-lesson-1?phase=1",
    );
  });

  it("puts the next numbered lesson before practice and keeps the other links compact", async () => {
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    render(await DashboardPage());
    const [first, second] = screen.getAllByRole("link");
    expect(first).toHaveAccessibleName(/Continue/i);
    expect(first).toHaveAttribute("href", "/student/im3/lesson/module-1-lesson-1?phase=1");
    expect(screen.getByRole("heading", { name: /1\.1.*Intro/ })).toBeVisible();
    expect(second).toHaveAttribute("href", "/student/im3/practice");
    expect(screen.getByText("0 of 3 lessons complete")).toBeVisible();
    expect(screen.queryByText(/^(Modules|Lessons|Completed|Progress)$/)).toBeNull();
    expect(screen.getByRole("link", { name: "Study Hub" })).toHaveAttribute(
      "href",
      "/student/im3/study",
    );
    expect(screen.queryByRole("heading", { name: "Recommended next skills" })).toBeNull();
  });

  it("offers the Study Hub once when all published lessons are complete", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const query = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    query.mockResolvedValueOnce([
      {
        unitNumber: 2,
        unitTitle: "Last module",
        lessons: [
          {
            id: "final",
            unitNumber: 2,
            title: "Last lesson",
            slug: "module-2-lesson-7",
            completedPhases: 6,
            totalPhases: 6,
            progressPercentage: 100,
          },
        ],
      },
    ]);
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    render(await DashboardPage());
    expect(screen.getByRole("heading", { name: "All lessons complete" })).toBeVisible();
    const hub = screen.getByRole("link", { name: "Study Hub" });
    expect(hub).toHaveAttribute("href", "/student/im3/study");
    expect(screen.getAllByRole("link")[0]).toBe(hub);
    expect(screen.queryByRole("link", { name: /^(start$|continue)/i })).toBeNull();
    expect(screen.getByRole("link", { name: /Start Practice/ })).toHaveAttribute(
      "href",
      "/student/im3/practice",
    );
  });

  it("does not report completion if there are no published lessons", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const query = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    query.mockResolvedValueOnce([]);
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    render(await DashboardPage());
    expect(screen.queryByText("All lessons complete")).toBeNull();
    expect(screen.getByRole("link", { name: "Study Hub" })).toBeVisible();
  });

  it("uses the practice test module name and labels lesson progress", async () => {
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    const jsx = await DashboardPage();
    render(jsx);
    expect(
      screen.getByRole("heading", {
        name: "Module 1 · Quadratic Functions and Complex Numbers 0 of 3 lessons",
      }),
    ).toBeVisible();
    expect(screen.queryByText(/Unit 1/)).toBeNull();
  });

  it("shows locked lessons as unavailable without creating a navigation target", async () => {
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    render(await DashboardPage());

    const list = within(screen.getByTestId("student-dashboard-lesson-list"));
    const available = list.getByRole("link", { name: /intro/i });
    const locked = list.getByRole("link", { name: /graph quadratic functions/i });

    expect(available).toHaveAttribute("href", "/student/im3/lesson/module-1-lesson-1");
    expect(available).toHaveAccessibleName("Lesson 1.1 Intro 0 of 6 phases");
    expect(available).toHaveAttribute("data-testid", "student-dashboard-lesson-link");
    expect(locked).toHaveAttribute("data-testid", "student-dashboard-lesson-link");
    expect(locked).toHaveAttribute("aria-disabled", "true");
    expect(locked).not.toHaveAttribute("href");
    expect(locked.tabIndex).toBe(-1);
    expect(locked).not.toHaveTextContent(/min/);
    expect(locked).toHaveTextContent("0 of 4 phases");
    expect(locked).toHaveAccessibleName(
      "Lesson 1.2 Graph quadratic functions Finish lesson 1.1 first. 0 of 4 phases",
    );
    expect(locked).toHaveTextContent("Finish lesson 1.1 first.");
  });

  it("identifies an assigned later lesson and links to it without credit", async () => {
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    render(await DashboardPage());
    const list = within(screen.getByTestId("student-dashboard-lesson-list"));
    const assigned = list.getByRole("link", { name: /solve quadratic equations/i });
    expect(assigned).toHaveTextContent("Assigned");
    expect(assigned).toHaveTextContent("0 of 5 phases");
    expect(assigned).toHaveAttribute("href", "/student/im3/lesson/solve-quadratics");
    expect(assigned).not.toHaveTextContent("Finish");
    expect(list.getByRole("link", { name: /graph quadratic functions/i })).not.toHaveAttribute(
      "href",
    );
  });

  it("omits assignment badges when every published lesson is assigned", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const query = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    const lesson = {
      id: "intro",
      title: "Intro",
      unitNumber: 1,
      slug: "module-1-lesson-1",
      completedPhases: 0,
      totalPhases: 1,
      progressPercentage: 0,
    };
    query.mockResolvedValueOnce([
      {
        unitNumber: 1,
        unitTitle: "Unit 1",
        lessons: [
          { ...lesson, isAssigned: true },
          { ...lesson, id: "draft", slug: "draft", totalPhases: 0 },
        ],
      },
    ]);
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    render(await DashboardPage());
    const list = within(screen.getByTestId("student-dashboard-lesson-list"));
    expect(list.queryByText("Assigned")).toBeNull();
    expect(list.getByText("0 of 1 lesson")).toBeVisible();
    expect(list.getByRole("link")).toHaveTextContent("0 of 1 phase");
    expect(list.getByRole("link")).toHaveAttribute("href", "/student/im3/lesson/module-1-lesson-1");
  });

  it("uses published lesson numbers across modules and keeps assigned and saved lessons open", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const lesson = (unitNumber: number, n: number, title: string) => ({
      id: title,
      unitNumber,
      title,
      slug: `module-${unitNumber}-lesson-${n}`,
      totalPhases: 3,
      completedPhases: 0,
      progressPercentage: 0,
    });
    const query = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    query.mockResolvedValueOnce([
      {
        unitNumber: 0,
        unitTitle: "Class lessons",
        lessons: [{ ...lesson(0, 1, "Extension"), isAssigned: true }],
      },
      {
        unitNumber: 1,
        unitTitle: "First",
        lessons: [{ ...lesson(1, 7, "Complete"), completedPhases: 3 }],
      },
      {
        unitNumber: 2,
        unitTitle: "Current",
        lessons: [
          { ...lesson(2, 2, "Saved"), hasSavedWork: true, nextPhaseNumber: 2 },
          { ...lesson(2, 3, "Draft"), totalPhases: 0 },
        ],
      },
      { unitNumber: 3, unitTitle: "Future", lessons: [lesson(3, 1, "Later")] },
      {
        unitNumber: 4,
        unitTitle: "Assigned module",
        lessons: [{ ...lesson(4, 2, "Challenge"), isAssigned: true }],
      },
      {
        unitNumber: 5,
        unitTitle: "Direct entry",
        lessons: [{ ...lesson(5, 1, "Started"), hasSavedWork: true }],
      },
    ]);
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    render(await DashboardPage());
    expect(screen.getByText("1 of 5 lessons complete")).toBeVisible();
    expect(screen.getByRole("link", { name: /Continue/ })).toHaveAttribute(
      "href",
      "/student/im3/lesson/module-2-lesson-2?phase=2",
    );
    const list = within(screen.getByTestId("student-dashboard-lesson-list"));
    expect(list.getByRole("link", { name: /Challenge/ })).toHaveTextContent("Assigned");
    expect(list.getByRole("link", { name: /Extension/ })).not.toHaveTextContent("Assigned");
    for (const title of ["Extension", "Saved", "Challenge", "Started"]) {
      const row = list.getByRole("link", { name: new RegExp(title) });
      expect(row).toBeVisible();
      expect(row).toHaveAttribute("href");
      expect(row).not.toHaveTextContent("Finish");
    }
    const done = list.getByText("Done");
    expect(done.closest("details")).not.toHaveAttribute("open");
    const later = list.getByText("Finish lesson 2.2 first.");
    const future = later.closest("details")!;
    expect(future).not.toHaveAttribute("open");
    fireEvent.click(future.querySelector("summary")!);
    expect(later).toBeVisible();
    expect(list.getByRole("link", { name: /3\.1.*Later/ })).not.toHaveAttribute("href");
  });

  it("renders daily practice card", async () => {
    const { default: DashboardPage } = await import("@/app/student/dashboard/page");
    const jsx = await DashboardPage();
    render(jsx);
    expect(screen.getByText("Daily Practice")).toBeInTheDocument();
    expect(screen.getByTestId("practice-link")).toHaveAttribute("href", "/student/im3/practice");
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
    expect(screen.queryByText(/streak/i)).toBeNull();
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));

it("does not load lessons without enrollment", async () => {
  const { enrolledCourses } = await import("@/lib/courses/catalog");
  vi.mocked(enrolledCourses).mockResolvedValueOnce([]);
  const { default: DashboardPage } = await import("@/app/student/dashboard/page");
  render(await DashboardPage());
  expect(screen.getByText(/check your enrollment/)).toBeVisible();
  expect(screen.queryByRole("link")).toBeNull();
});

it("switches courses and shows only assigned IM2 work without IM3 links", async () => {
  const { enrolledCourses } = await import("@/lib/courses/catalog");
  const { COURSES } = await import("@/lib/courses/registry");
  vi.mocked(enrolledCourses).mockResolvedValueOnce([...COURSES]);
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const lesson = { unitNumber: 1, totalPhases: 6, completedPhases: 0, progressPercentage: 0 };
  vi.mocked(fetchInternalQuery).mockResolvedValueOnce([
    {
      unitNumber: 1,
      unitTitle: "Unit 1",
      lessons: [
        { ...lesson, id: "l1", title: "Intro", slug: "module-1-lesson-1" },
        {
          ...lesson,
          id: "l3",
          title: "Solve quadratic equations",
          slug: "solve-quadratics",
          isAssigned: true,
        },
      ],
    },
  ]);
  const { default: DashboardPage } = await import("@/app/student/dashboard/page");
  const { container } = render(
    await DashboardPage({ searchParams: Promise.resolve({ course: "im2" }) }),
  );
  const current = screen.getByRole("link", { name: "Integrated Math 2" });
  expect(current).toHaveAttribute("aria-current", "page");
  expect(current).toHaveClass("aria-[current=page]:bg-primary");
  expect(screen.getByRole("link", { name: "AP Precalculus" })).toHaveAttribute(
    "href",
    "/student/dashboard?course=precalc",
  );
  expect(screen.getByRole("link", { name: /^Continue/ })).toHaveAttribute(
    "href",
    "/student/im2/lesson/solve-quadratics",
  );
  expect(container.querySelector('a[href^="/student/im3/"]')).toBeNull();
  expect(screen.getByRole("link", { name: "Practice checkpoints" })).toHaveAttribute(
    "href",
    "/student/im2/practice",
  );
  expect(container.querySelector('a[href*="module-1-lesson-1"]')).toBeNull();
});

it("opens IM1 checkpoint practice and later lessons without requiring the first lesson", async () => {
  const { enrolledCourses } = await import("@/lib/courses/catalog");
  const { getCourse } = await import("@/lib/courses/registry");
  vi.mocked(enrolledCourses).mockResolvedValueOnce([getCourse("im1")]);
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  vi.mocked(fetchInternalQuery).mockResolvedValueOnce([
    {
      unitNumber: 1,
      unitTitle: "Unit 1",
      lessons: ["Numerical Expressions", "Algebraic Expressions"].map((title, index) => ({
        id: String(index),
        title,
        unitNumber: 1,
        slug: `module-1-lesson-${index + 1}`,
        totalPhases: 5,
        completedPhases: 0,
        progressPercentage: 0,
      })),
    },
  ]);
  const { default: DashboardPage } = await import("@/app/student/dashboard/page");
  render(await DashboardPage());
  expect(screen.getByRole("link", { name: /Lesson 1.2 Algebraic Expressions/ })).toHaveAttribute(
    "href",
    "/student/im1/lesson/module-1-lesson-2",
  );
  expect(screen.queryByText(/Finish lesson 1.1 first/)).toBeNull();
  expect(screen.getByText("0 of 2 lessons complete")).toBeVisible();
  expect(
    screen.getByRole("heading", { name: "Module 1 · Expressions 0 of 2 lessons" }),
  ).toBeVisible();
  expect(screen.getByRole("link", { name: "Practice checkpoints" })).toHaveAttribute(
    "href",
    "/student/im1/practice",
  );
});

it("shows the next AP lesson and the due reviews on the main dashboard", async () => {
  const { enrolledCourses } = await import("@/lib/courses/catalog");
  const { getCourse } = await import("@/lib/courses/registry");
  vi.mocked(enrolledCourses).mockResolvedValueOnce([getCourse("im3"), getCourse("precalc")]);
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const query = vi.mocked(fetchInternalQuery);
  query
    .mockResolvedValueOnce({
      assignments: [
        { id: "a", className: "Period 1", topic: "3.1", title: "Periodic", hasReflection: false },
      ],
      dueReviews: [],
      firstUnfinished: null,
    })
    .mockResolvedValueOnce({ guidedPractice: null, independentPractice: null });
  const { default: DashboardPage } = await import("@/app/student/dashboard/page");
  render(await DashboardPage({ searchParams: Promise.resolve({ course: "precalc" }) }));
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
  const next = within(screen.getByRole("region", { name: "Next" }));
  expect(next.getByRole("link", { name: "Open lesson" })).toHaveAttribute(
    "href",
    "/student/precalc/lesson/3.1",
  );
  expect(screen.getByRole("heading", { name: "Due reviews" })).toBeVisible();
  expect(screen.getByRole("link", { name: "Integrated Math 3" })).toBeVisible();
  expect(screen.getByRole("link", { name: "My skills" })).toHaveAttribute(
    "href",
    "/student/precalc/knowledge-state",
  );
});
