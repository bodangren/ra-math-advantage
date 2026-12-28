import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

const mockClaims = {
  sub: "p1",
  username: "student1",
  role: "student" as const,
  organizationId: "org1",
  iat: 0,
  exp: 9999999999,
};

const mockSession = {
  sessionId: "s1",
  studentId: "p1",
  startedAt: "2026-01-01T00:00:00.000Z",
  completedAt: null,
  plannedCards: 2,
  completedCards: 0,
  config: { newCardsPerDay: 5, maxReviewsPerDay: 20, prioritizeOverdue: true },
};

const mockQueue = [
  {
    card: {
      cardId: "c1",
      problemFamilyId: "pf1",
      objectiveId: "obj1",
      studentId: "p1",
      stability: 1,
      difficulty: 5,
      state: "new" as const,
      dueDate: "2026-01-01T00:00:00.000Z",
      elapsedDays: 0,
      scheduledDays: 0,
      reps: 0,
      lapses: 0,
      lastReview: null,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    },
    objectivePriority: "essential" as const,
    isOverdue: false,
    daysOverdue: 0,
    componentKey: "graphing-explorer",
    props: { equation: "y=x^2" },
  },
];

vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: vi.fn().mockResolvedValue(mockClaims),
}));

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn().mockResolvedValue({ session: mockSession, queue: mockQueue }),
  fetchInternalMutation: vi.fn().mockResolvedValue({ session: mockSession, queue: mockQueue }),
  internal: {
    student: { getDashboardData: "mock-student-dashboard" },
    queue: {
      sessions: {
        getActiveSession: "mock-getActiveSession",
        startDailySession: "mock-startDailySession",
      },
    },
  },
}));

vi.mock("@/components/student/PracticeSessionProvider", () => ({
  PracticeSessionProvider: ({
    session,
    queue,
    studentId,
    courseKey,
  }: {
    session: typeof mockSession;
    queue: typeof mockQueue;
    studentId: string;
    courseKey?: string;
  }) => (
    <div
      data-testid="practice-session-provider"
      data-course={courseKey}
      data-queue-length={queue.length}
      data-student-id={studentId}
    >
      <span data-testid="session-id">{session.sessionId}</span>
    </div>
  ),
}));

describe("StudentPracticePage", () => {
  beforeEach(async () => {
    vi.resetModules();
    const { fetchInternalQuery, fetchInternalMutation } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery)
      .mockReset()
      .mockResolvedValue({ session: mockSession, queue: mockQueue });
    vi.mocked(fetchInternalMutation)
      .mockReset()
      .mockResolvedValue({ session: mockSession, queue: mockQueue });
  });

  it("redirects unauthenticated users", async () => {
    const { requireStudentSessionClaims } = await import("@/lib/auth/server");
    vi.mocked(requireStudentSessionClaims).mockRejectedValueOnce(new Error("NEXT_REDIRECT"));

    const { default: PracticePage } = await import("@/app/student/[course]/practice/page");
    await expect(PracticePage({ params: Promise.resolve({ course: "im3" }) })).rejects.toThrow(
      "NEXT_REDIRECT",
    );
  });

  it("renders PracticeSessionProvider with session and queue", async () => {
    const { default: PracticePage } = await import("@/app/student/[course]/practice/page");
    const jsx = await PracticePage({ params: Promise.resolve({ course: "im3" }) });
    render(jsx);

    expect(screen.getByRole("link", { name: "Practice by topic" })).toHaveAttribute(
      "href",
      "/student/im3/practice/skills?topics=1",
    );
    expect(screen.getByTestId("practice-session-provider")).toHaveAttribute("data-course", "im3");
    expect(screen.getByTestId("practice-session-provider")).toHaveAttribute(
      "data-queue-length",
      "1",
    );
    expect(screen.getByTestId("practice-session-provider")).toHaveAttribute(
      "data-student-id",
      "p1",
    );
    expect(screen.getByTestId("session-id")).toHaveTextContent("s1");
  });

  it("fetches active session first", async () => {
    const { fetchInternalQuery, fetchInternalMutation } = await import("@/lib/convex/server");
    const { default: PracticePage } = await import("@/app/student/[course]/practice/page");

    await PracticePage({ params: Promise.resolve({ course: "im3" }) });

    expect(fetchInternalQuery).toHaveBeenCalledTimes(1);
    expect(fetchInternalQuery).toHaveBeenCalledWith("mock-getActiveSession", { studentId: "p1" });
    expect(fetchInternalMutation).not.toHaveBeenCalled();
  });

  it("starts a new session when no active session exists", async () => {
    const { fetchInternalQuery, fetchInternalMutation } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce(null);

    const { default: PracticePage } = await import("@/app/student/[course]/practice/page");
    await PracticePage({ params: Promise.resolve({ course: "im3" }) });

    expect(fetchInternalMutation).toHaveBeenCalledWith(expect.anything(), { studentId: "p1" });
  });

  const lesson = {
    id: "lesson",
    unitNumber: 1,
    title: "Graph quadratic functions",
    slug: "module-1-lesson-1",
    completedPhases: 0,
    totalPhases: 12,
    progressPercentage: 0,
    isLocked: false,
  };

  it.each([
    {
      state: "new learner",
      lessons: [lesson],
      label: "Continue lesson",
      href: "/student/im3/lesson/module-1-lesson-1?phase=1",
    },
    {
      state: "saved work later in the course",
      lessons: [
        lesson,
        {
          ...lesson,
          id: "other",
          slug: "module-1-lesson-4",
          hasSavedWork: true,
          nextPhaseNumber: 7,
        },
      ],
      label: "Continue lesson",
      href: "/student/im3/lesson/module-1-lesson-4?phase=7",
    },
    {
      state: "finished course",
      lessons: [{ ...lesson, completedPhases: 12 }],
      label: "Study Hub",
      href: "/student/im3/study",
    },
    {
      state: "only a completed custom assignment",
      lessons: [
        { ...lesson, unitNumber: 0, slug: "custom", isAssigned: true, completedPhases: 12 },
      ],
      label: "Dashboard",
      href: "/student/dashboard?course=im3",
    },
    {
      state: "no published lessons",
      lessons: [],
      label: "Dashboard",
      href: "/student/dashboard?course=im3",
    },
  ])(
    "uses the dashboard's accessible destination for an empty queue with $state",
    async ({ lessons, label, href }) => {
      const { fetchInternalQuery } = await import("@/lib/convex/server");
      vi.mocked(fetchInternalQuery)
        .mockResolvedValueOnce({ session: mockSession, queue: [] })
        .mockResolvedValueOnce([
          { unitNumber: lessons[0]?.unitNumber ?? 1, unitTitle: "Quadratics", lessons },
        ]);
      const { default: PracticePage } = await import("@/app/student/[course]/practice/page");
      render(await PracticePage({ params: Promise.resolve({ course: "im3" }) }));
      expect(fetchInternalQuery).toHaveBeenNthCalledWith(2, "mock-student-dashboard", {
        courseKey: "im3",
        userId: "p1",
      });
      expect(screen.queryByTestId("practice-session-provider")).toBeNull();
      expect(screen.getByText("No practice is due today.")).toBeVisible();
      expect(screen.getByRole("link", { name: label })).toHaveAttribute("href", href);
    },
  );

  it("looks up the next lesson if the newly started session is empty", async () => {
    const { fetchInternalQuery, fetchInternalMutation } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce(null).mockResolvedValueOnce([]);
    vi.mocked(fetchInternalMutation).mockResolvedValueOnce({ session: mockSession, queue: [] });
    const { default: PracticePage } = await import("@/app/student/[course]/practice/page");
    render(await PracticePage({ params: Promise.resolve({ course: "im3" }) }));
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute(
      "href",
      "/student/dashboard?course=im3",
    );
  });

  it("keeps a failed session start distinct from a day with no due practice", async () => {
    const { fetchInternalQuery, fetchInternalMutation } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce(null);
    vi.mocked(fetchInternalMutation).mockResolvedValueOnce(null);
    const { default: PracticePage } = await import("@/app/student/[course]/practice/page");
    render(await PracticePage({ params: Promise.resolve({ course: "im3" }) }));
    expect(screen.getByText(/Unable to start a practice session/)).toBeVisible();
    expect(screen.queryByText("No practice is due today.")).toBeNull();
    expect(fetchInternalQuery).toHaveBeenCalledTimes(1);
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
