import { describe, it, expect, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

const mockClaims = {
  sub: "p1",
  username: "teacher1",
  role: "teacher" as const,
  organizationId: "org1",
  iat: 0,
  exp: 9999999999,
};

vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: vi.fn().mockResolvedValue(mockClaims),
}));

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn().mockImplementation(async (ref: string) =>
    ref === "graph"
      ? [{ studentId: "s3" }, { studentId: "s3" }, { studentId: "foreign" }]
      : {
          teacher: {
            username: "teacher1",
            organizationName: "Test School",
            organizationId: "org1",
          },
          students: [
            {
              id: "s1",
              username: "student1",
              displayName: "Alice",
              completedPhases: 12,
              totalPhases: 36,
              progressPercentage: 33,
              lastActive: "2026-04-10T10:00:00Z",
              currentLesson: "Lesson 3: Solving Quadratics",
              assignedLessons: 2,
              completedAssignments: 1,
              inactive: false,
              reviewLessons: [{ id: "lesson1", title: "Quadratics" }],
            },
            {
              id: "s2",
              username: "student2",
              displayName: null,
              completedPhases: 0,
              totalPhases: 36,
              progressPercentage: 0,
              lastActive: null,
              currentLesson: null,
              assignedLessons: 0,
              completedAssignments: 0,
              inactive: true,
              reviewLessons: [],
            },
            {
              id: "s3",
              username: "student3",
              displayName: "Carol",
              completedPhases: 30,
              totalPhases: 36,
              progressPercentage: 83,
              lastActive: "2026-04-14T08:30:00Z",
              currentLesson: "Lesson 7: The Quadratic Formula",
              assignedLessons: 1,
              completedAssignments: 1,
              inactive: false,
              reviewLessons: [],
            },
          ],
        },
  ),
  internal: {
    learningEvidence: { getIm3GraphTeacherExposureCandidates: "graph" },
    teacher: { getTeacherDashboardData: "mock" },
  },
}));

describe("TeacherDashboardPage", () => {
  it("renders teacher dashboard heading", async () => {
    const { default: TeacherDashboard } = await import("@/app/teacher/dashboard/page");
    const jsx = await TeacherDashboard();
    const { default: TeacherLayout } = await import("@/app/teacher/layout");
    render(await TeacherLayout({ children: jsx }));
    expect(screen.getByRole("link", { name: "Lesson assignments" })).toHaveAttribute(
      "href",
      "/teacher/im3/lessons",
    );
    expect(screen.getByRole("link", { name: "Practice review" })).toHaveAttribute(
      "href",
      "/teacher/dashboard/srs",
    );
    expect(screen.getByRole("link", { name: "Common Core checks" })).toHaveAttribute(
      "href",
      "/teacher/assessments#standards",
    );
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Teacher dashboard");
    expect(screen.getByRole("link", { name: "Scores by standard" })).toHaveAttribute(
      "href",
      "/teacher/im3/competency",
    );
  });

  it("renders student list with names", async () => {
    const { default: TeacherDashboard } = await import("@/app/teacher/dashboard/page");
    const jsx = await TeacherDashboard();
    render(jsx);
    expect(
      within(screen.getByRole("table")).getByRole("link", { name: /alice/i }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("table")).getByRole("link", { name: /student2/i }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole("table")).getByRole("link", { name: /carol/i }),
    ).toBeInTheDocument();
  });

  it("renders correct completion percentage", async () => {
    const { default: TeacherDashboard } = await import("@/app/teacher/dashboard/page");
    const jsx = await TeacherDashboard();
    render(jsx);
    expect(screen.getByText("33%")).toBeInTheDocument();
    expect(screen.getByText("83%")).toBeInTheDocument();
  });

  it("explains course progress without a second phase count", async () => {
    const { default: TeacherDashboard } = await import("@/app/teacher/dashboard/page");
    render(await TeacherDashboard());
    expect(screen.queryByText("12/36")).toBeNull();
    expect(screen.queryByText("Course phases")).toBeNull();
    expect(screen.getByText(/counts every lesson from the class start/)).toBeVisible();
    expect(screen.queryByRole("region", { name: "First steps" })).toBeNull();
  });

  it("renders last active date", async () => {
    const { default: TeacherDashboard } = await import("@/app/teacher/dashboard/page");
    const jsx = await TeacherDashboard();
    render(jsx);
    expect(screen.getByText("10 Apr 2026")).toBeInTheDocument();
    expect(screen.getByText("14 Apr 2026")).toBeInTheDocument();
  });

  it("renders current lesson for students with progress", async () => {
    const { default: TeacherDashboard } = await import("@/app/teacher/dashboard/page");
    const jsx = await TeacherDashboard();
    render(jsx);
    expect(screen.getByText(/solving quadratics/i)).toBeInTheDocument();
    expect(screen.getByText(/quadratic formula/i)).toBeInTheDocument();
  });

  it("shows no current lesson for not-started students", async () => {
    const { default: TeacherDashboard } = await import("@/app/teacher/dashboard/page");
    const jsx = await TeacherDashboard();
    render(jsx);
    const rows = document.querySelectorAll("tbody tr");
    const student2Row = Array.from(rows).find(
      (row) =>
        row.textContent?.includes("student2") &&
        !row.textContent?.includes("student1") &&
        !row.textContent?.includes("student3"),
    );
    expect(student2Row).toBeDefined();
    expect(student2Row).not.toHaveTextContent(/lesson/i);
  });

  it("distinguishes course progress from assigned lessons", async () => {
    const { default: TeacherDashboard } = await import("@/app/teacher/dashboard/page");
    const jsx = await TeacherDashboard();
    render(jsx);
    const table = within(screen.getByRole("table"));
    expect(table.getByText("1 of 2 assigned lessons unfinished")).toBeInTheDocument();
    expect(table.getByText("Assigned work complete")).toBeInTheDocument();
    expect(table.getByText("No assigned work")).toBeInTheDocument();
    expect(table.getByText("Course progress")).toBeInTheDocument();
    expect(screen.getByText("Average course progress")).toBeInTheDocument();
    expect(screen.getByText("38.7%")).toBeInTheDocument();
    expect(screen.queryByText(/behind|on-track|not-started/i)).not.toBeInTheDocument();
  });

  it("student row links to student detail", async () => {
    const { default: TeacherDashboard } = await import("@/app/teacher/dashboard/page");
    const jsx = await TeacherDashboard();
    render(jsx);
    const aliceLink = within(screen.getByRole("table")).getByText(/alice/i);
    expect(aliceLink.closest("a")).toHaveAttribute("href", "/teacher/students?id=s1");
  });

  it("removes the single-option module filter", async () => {
    const { default: TeacherDashboard } = await import("@/app/teacher/dashboard/page");
    const jsx = await TeacherDashboard();
    render(jsx);
    expect(screen.queryByRole("combobox", { name: /module/i })).not.toBeInTheDocument();
  });

  it("links to the actual unscored answer, graph confirmation and check-in reasons", async () => {
    const { default: Page } = await import("@/app/teacher/dashboard/page");
    render(await Page());
    const review = within(screen.getByRole("region", { name: "To review" }));
    const checkIn = within(screen.getByRole("region", { name: "Check in" }));
    expect(review.getAllByRole("link")).toHaveLength(2);
    expect(review.getByRole("link", { name: /Alice/ })).toHaveAttribute(
      "href",
      "/teacher/students?id=s1&reviewLesson=lesson1#lesson-responses",
    );
    expect(review.getByText(/Quadratics/)).toHaveTextContent(/without a score/i);
    expect(review.getByRole("link", { name: /Carol/ })).toHaveAttribute(
      "href",
      "/teacher/students?id=s3#graph-confirmation",
    );
    expect(review.getByText(/Confirm graph instruction/)).toBeInTheDocument();
    expect(checkIn.getByRole("link", { name: /Alice/ })).toHaveAttribute(
      "href",
      "/teacher/students?id=s1",
    );
    expect(checkIn.getByText(/1 of 2 assigned lessons unfinished/)).toBeInTheDocument();
    expect(checkIn.getByRole("link", { name: /student2/ })).toHaveAttribute(
      "href",
      "/teacher/students?id=s2",
    );
    expect(checkIn.getAllByRole("link")[0]).toHaveTextContent("student2");
    expect(checkIn.getByText(/7 days/)).toBeInTheDocument();
    expect(checkIn.queryByText(/Carol/)).not.toBeInTheDocument();
  });

  it("distinguishes no students from no pending work", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery)
      .mockResolvedValueOnce({ teacher: { organizationName: "Test" }, students: [] })
      .mockResolvedValueOnce([]);
    const { default: Page } = await import("@/app/teacher/dashboard/page");
    render(await Page());
    expect(screen.getByRole("region", { name: "To review" })).toHaveTextContent(
      /No students enrolled/,
    );
    expect(screen.getByRole("region", { name: "Check in" })).toHaveTextContent(
      /No students enrolled/,
    );
    expect(screen.queryByText("0%")).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "First steps" })).toBeVisible();
  });

  it("keeps a small course average visible when all assigned work is done", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery)
      .mockResolvedValueOnce({
        teacher: { organizationName: "Test" },
        students: [
          {
            id: "s",
            username: "s",
            assignedLessons: 1,
            completedAssignments: 1,
            inactive: false,
            reviewLessons: [],
            progressPercentage: 0.3,
          },
        ],
      })
      .mockResolvedValueOnce([]);
    const { default: Page } = await import("@/app/teacher/dashboard/page");
    render(await Page());
    expect(screen.getByRole("region", { name: "To review" })).toHaveTextContent(
      /No answers or confirmations/,
    );
    expect(screen.getByRole("region", { name: "Check in" })).toHaveTextContent(
      /No students need a check-in/,
    );
    expect(screen.getAllByText("0.3%")).toHaveLength(2);
  });

  it("omits graph confirmations if the current lesson does not use them", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const { default: Page } = await import("@/app/teacher/dashboard/page");
    const dashboard = await fetchInternalQuery("mock", {});
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce(dashboard).mockResolvedValueOnce(null);
    render(await Page());
    const review = screen.getByRole("region", { name: "To review" });
    expect(review).toHaveTextContent(/Quadratics/);
    expect(review).not.toHaveTextContent(/confirmation/i);
  });

  it("keeps unscored work visible if graph confirmations fail to load", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const { default: Page } = await import("@/app/teacher/dashboard/page");
    const dashboard = await fetchInternalQuery("mock", {});
    vi.mocked(fetchInternalQuery)
      .mockResolvedValueOnce(dashboard)
      .mockRejectedValueOnce(new Error("offline"));
    render(await Page());
    const review = screen.getByRole("region", { name: "To review" });
    expect(review).toHaveTextContent(/Could not check graph confirmations. Reload the page/);
    expect(review).toHaveTextContent(/Quadratics/);
  });
});

it("keeps the roster on review links and hides a confirmation from a different class", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const mock = vi.mocked(fetchInternalQuery);
  const data = await fetchInternalQuery("mock", {});
  mock
    .mockResolvedValueOnce({
      ...data,
      classes: [
        { id: "one", name: "Morning" },
        { id: "two", name: "Evening" },
      ],
    })
    .mockResolvedValueOnce([
      { studentId: "s3", classId: "two" },
      { studentId: "s1", classId: "one" },
    ]);
  const { default: Page } = await import("@/app/teacher/dashboard/page");
  render(
    await Page({
      searchParams: Promise.resolve({ classId: "one", q: "  A " }),
    }),
  );
  expect(mock).toHaveBeenCalledWith("mock", {
    userId: "p1",
    reportStart: 0,
    classId: "one",
    q: "A",
    now: expect.any(Number),
  });
  expect(screen.getByRole("combobox", { name: "Class" })).toHaveValue("one");
  const reviews = within(screen.getByRole("region", { name: "To review" }));
  expect(reviews.queryByRole("link", { name: /Carol/ })).toBeNull();
  expect(reviews.getByRole("link", { name: /Confirm graph/ })).toHaveAttribute(
    "href",
    "/teacher/students?id=s1&classId=one&q=A#graph-confirmation",
  );
  expect(reviews.getByRole("link", { name: /Quadratics/ })).toHaveAttribute(
    "href",
    "/teacher/students?id=s1&reviewLesson=lesson1&classId=one&q=A#lesson-responses",
  );
  expect(within(screen.getByRole("table")).getByRole("link", { name: "Alice" })).toHaveAttribute(
    "href",
    "/teacher/students?id=s1&classId=one&q=A",
  );
});

it("shows the first steps to a teacher without a class before any report read", async () => {
  const { enrolledCourses } = await import("@/lib/courses/catalog");
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  vi.mocked(enrolledCourses).mockResolvedValueOnce([]);
  vi.mocked(fetchInternalQuery).mockClear();
  const { default: Page } = await import("@/app/teacher/dashboard/page");
  render(await Page());
  expect(fetchInternalQuery).not.toHaveBeenCalled();
  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Teacher dashboard");
  const steps = within(screen.getByRole("region", { name: "First steps" }));
  expect(steps.getAllByRole("listitem").map((item) => item.firstChild?.textContent)).toEqual([
    "Create a class",
    "Add students",
    "Set the class start",
    "Assign a module",
    "View results",
  ]);
  expect(steps.getAllByRole("link")).toHaveLength(1);
  expect(steps.getByRole("link", { name: "Create a class" })).toHaveAttribute(
    "href",
    "/teacher/classes",
  );
});

it("links the next steps for a class whose students have no assigned lesson", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const data = await fetchInternalQuery("mock", {});
  vi.mocked(fetchInternalQuery)
    .mockResolvedValueOnce({
      ...data,
      classes: [{ id: "one", name: "Morning" }],
      students: [{ ...data.students[1] }],
    })
    .mockResolvedValueOnce([]);
  const { default: Page } = await import("@/app/teacher/dashboard/page");
  render(await Page({ searchParams: Promise.resolve({ classId: "one" }) }));
  const steps = within(screen.getByRole("region", { name: "First steps" }));
  expect(steps.getAllByText(/Done/)).toHaveLength(2);
  expect(steps.getByRole("link", { name: "Set the class start" })).toHaveAttribute(
    "href",
    "/teacher/im3/class-start?classId=one",
  );
  expect(steps.getByRole("link", { name: "Assign a module" })).toHaveAttribute(
    "href",
    "/teacher/im3/lessons?classId=one",
  );
  expect(steps.getByRole("link", { name: "View results" })).toHaveAttribute(
    "href",
    "/teacher/gradebook?classId=one",
  );
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
