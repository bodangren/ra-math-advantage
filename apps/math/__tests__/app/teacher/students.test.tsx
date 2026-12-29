import { describe, it, expect, vi, beforeEach } from "vitest";
import { enrolledCourses } from "@/__tests__/fixtures/course-catalog";
import { getCourse } from "@/lib/courses/registry";
import { fireEvent, render, screen, within } from "@testing-library/react";

const mockClaims = {
  sub: "teacher-1",
  username: "msmith",
  role: "teacher" as const,
  organizationId: "org1",
  iat: 0,
  exp: 9999999999,
};

vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: vi.fn().mockResolvedValue(mockClaims),
}));

const example = vi.hoisted(() => vi.fn());
vi.mock("@/lib/practice/skill-questions", () => ({ publicQuestion: example }));

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn() as unknown as import("vitest").Mock<any>,
  internal: {
    teacher: {
      getTeacherDashboardData: "teacher.getTeacherDashboardData",
      getTeacherStudentDetail: "teacher.getTeacherStudentDetail",
      getSubmissionDetail: "teacher.getSubmissionDetail",
    },
    learningEvidence: {
      getIm3GraphTeacherExposureCandidates: "learningEvidence.getIm3GraphTeacherExposureCandidates",
    },
  },
}));

const mockDashboardData = {
  teacher: { username: "msmith", organizationName: "Lincoln High", organizationId: "org1" },
  students: [
    {
      id: "student-1",
      username: "jdoe",
      displayName: "John Doe",
      completedPhases: 12,
      totalPhases: 48,
      progressPercentage: 25,
      lastActive: "2026-04-13T10:00:00Z",
      currentLesson: "Graphing Quadratics",
      assignedLessons: 2,
      completedAssignments: 1,
    },
    {
      id: "student-2",
      username: "asmith",
      displayName: "Alice Smith",
      completedPhases: 36,
      totalPhases: 48,
      progressPercentage: 75,
      lastActive: "2026-04-14T09:00:00Z",
      currentLesson: "Factoring Quadratics",
      assignedLessons: 1,
      completedAssignments: 1,
    },
  ],
};

const mockStudentDetail = {
  status: "success" as const,
  organizationName: "Lincoln High",
  student: { id: "student-1", username: "jdoe", displayName: "John Doe" },
  snapshot: {
    completedPhases: 12,
    totalPhases: 48,
    progressPercentage: 25,
    lastActive: "2026-04-13T10:00:00Z",
    currentLesson: "Graphing Quadratics",
  },
  currentLessonId: "lesson-2",
  units: [
    {
      unitNumber: 1,
      unitTitle: "Module 1: Quadratic Functions",
      lessons: [
        {
          id: "lesson-1",
          hasSavedWork: true,
          hasResponses: true,
          unitNumber: 1,
          title: "Graphing Quadratics",
          slug: "1-1-graphing-quadratics",
          description: "Learn to graph quadratic functions",
          totalPhases: 6,
          completedPhases: 6,
          progressPercentage: 100,
        },
        {
          id: "lesson-2",
          hasSavedWork: true,
          hasResponses: true,
          unitNumber: 1,
          title: "Factoring Quadratics",
          slug: "1-2-factoring-quadratics",
          description: "Learn factoring methods",
          totalPhases: 6,
          completedPhases: 4,
          progressPercentage: 67,
        },
        {
          id: "lesson-3",
          hasSavedWork: true,
          hasResponses: false,
          unitNumber: 1,
          title: "Solving Quadratics",
          slug: "1-3-solving-quadratics",
          description: "Solve quadratic equations",
          totalPhases: 6,
          completedPhases: 2,
          progressPercentage: 33,
        },
        {
          id: "lesson-4",
          unitNumber: 1,
          title: "Discriminant",
          slug: "1-4-discriminant",
          description: "Use the discriminant",
          totalPhases: 6,
          completedPhases: 0,
          progressPercentage: 0,
        },
      ],
    },
  ],
};

describe("StudentsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("loads only the requested paper example, including form zero and its graph", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    example.mockReturnValue({
      prompt: "Find the slope.",
      fields: [{ label: "Slope of the line" }],
      chart: {
        kind: "curve",
        description: "A line",
        points: [
          [0, 0],
          [2, 4],
        ],
      },
    });
    vi.mocked(fetchInternalQuery)
      .mockResolvedValueOnce(mockDashboardData)
      .mockResolvedValueOnce({
        ...mockStudentDetail,
        usedUp: [
          { skillId: "a", title: "Slope", recorded: 0, paperTask: "first", exampleForm: 0 },
          { skillId: "b", title: "Intercept", recorded: 1 },
        ],
      })
      .mockResolvedValueOnce([]);
    const { default: Page } = await import("@/app/teacher/students/page");
    render(await Page({ searchParams: Promise.resolve({ id: "student-1" }) }));
    expect(example).toHaveBeenCalledExactlyOnceWith("a", 0);
    expect(screen.getByText("Find the slope.")).toBeVisible();
    expect(screen.getByRole("img", { name: "A line" })).toBeVisible();
  });

  it("shows saved written responses only for the selected lesson", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const query = vi.mocked(fetchInternalQuery);
    query
      .mockResolvedValueOnce(mockDashboardData)
      .mockResolvedValueOnce(mockStudentDetail)
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce({
        phases: [
          {
            phaseId: "published-phase",
            title: "Independent Example 3",
            evidence: [
              {
                kind: "practice",
                activityId: "practice-activity",
                componentKey: "lesson-1-1-practice",
                activityTitle: "Independent Example 3",
                submittedAt: "2026-04-13T10:00:00.000Z",
                score: 1,
                maxScore: 1,
                submissionData: {
                  answers: {
                    classification: "Leading",
                    "independent-10-rewrite": "What is your opinion on bringing lunch from home?",
                  },
                  parts: [{ partId: "classification", rawAnswer: "Leading", isCorrect: true }],
                },
              },
            ],
          },
        ],
      });

    const { default: Page } = await import("@/app/teacher/students/page");
    render(
      await Page({
        searchParams: Promise.resolve({ id: "student-1", reviewLesson: "lesson-2" }),
      }),
    );

    expect(query).toHaveBeenCalledTimes(4);
    expect(query).toHaveBeenLastCalledWith("teacher.getSubmissionDetail", {
      now: expect.any(Number),
      userId: "teacher-1",
      studentId: "student-1",
      lessonId: "lesson-2",
      studentName: "John Doe",
    });
    expect(screen.getByText("What is your opinion on bringing lunch from home?")).toBeVisible();
    // A long lesson title must not expand the implicit grid beyond the phone screen.
    const responses = screen.getByRole("region", { name: "Lesson responses" });
    const lesson = responses.closest('[data-testid="teacher-student-detail-lesson-card"]');
    expect(lesson?.parentElement).toHaveClass("grid-cols-1");
    expect(
      screen.getByRole("link", { name: "Review responses for Graphing Quadratics", hidden: true }),
    ).toHaveAttribute(
      "href",
      "/teacher/students?id=student-1&reviewLesson=lesson-1#lesson-responses",
    );
  });

  it("omits graph confirmation when the current lesson has no approved graph source", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery)
      .mockResolvedValueOnce(mockDashboardData)
      .mockResolvedValueOnce(mockStudentDetail)
      .mockResolvedValueOnce(null);
    const { default: Page } = await import("@/app/teacher/students/page");
    render(await Page({ searchParams: Promise.resolve({ id: "student-1" }) }));
    expect(screen.queryByText(/graph confirmation/i)).toBeNull();
    expect(screen.queryByTestId("im3-graph-exposure")).not.toBeInTheDocument();
  });

  it("reports a failed graph confirmation check", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery)
      .mockResolvedValueOnce(mockDashboardData)
      .mockResolvedValueOnce(mockStudentDetail)
      .mockRejectedValueOnce(new Error("offline"));
    const { default: Page } = await import("@/app/teacher/students/page");
    render(await Page({ searchParams: Promise.resolve({ id: "student-1" }) }));
    expect(screen.getByText(/Could not check graph confirmations/)).toBeVisible();
  });

  it("does not query submissions for a lesson outside the selected student's detail", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const query = vi.mocked(fetchInternalQuery);
    query
      .mockResolvedValueOnce(mockDashboardData)
      .mockResolvedValueOnce(mockStudentDetail)
      .mockResolvedValueOnce([]);

    const { default: Page } = await import("@/app/teacher/students/page");
    render(
      await Page({
        searchParams: Promise.resolve({ id: "student-1", reviewLesson: "another-lesson" }),
      }),
    );

    expect(query).toHaveBeenCalledTimes(3);
  });

  describe("Student list view", () => {
    it("renders student list when no student selected", async () => {
      const { fetchInternalQuery } = await import("@/lib/convex/server");
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockDashboardData,
      );

      const searchParams = Promise.resolve({});
      const { default: Page } = await import("@/app/teacher/students/page");
      const jsx = await Page({ searchParams });
      render(jsx);

      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/students/i);
      expect(screen.getByText("2 enrolled")).toBeInTheDocument();
    });

    it("renders all student rows with progress info", async () => {
      const { fetchInternalQuery } = await import("@/lib/convex/server");
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockDashboardData,
      );

      const searchParams = Promise.resolve({});
      const { default: Page } = await import("@/app/teacher/students/page");
      const jsx = await Page({ searchParams });
      render(jsx);

      expect(screen.getByText("John Doe")).toBeInTheDocument();
      expect(screen.getByText("Alice Smith")).toBeInTheDocument();
    });

    it("shows progress percentage and phase count for each student", async () => {
      const { fetchInternalQuery } = await import("@/lib/convex/server");
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockDashboardData,
      );

      const searchParams = Promise.resolve({});
      const { default: Page } = await import("@/app/teacher/students/page");
      const jsx = await Page({ searchParams });
      render(jsx);

      expect(screen.getByText("25%")).toBeInTheDocument();
      expect(screen.getByText("12/48 phases")).toBeInTheDocument();
      expect(screen.getByText("1 of 2 assigned lessons unfinished")).toBeInTheDocument();
      expect(screen.getByText("Assigned work complete")).toBeInTheDocument();
      expect(screen.getAllByText("Course progress").length).toBeGreaterThan(0);
    });
  });

  describe("Student detail view", () => {
    it("renders detail view when student id is selected", async () => {
      const { fetchInternalQuery } = await import("@/lib/convex/server");
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockDashboardData,
      );
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockStudentDetail,
      );
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce([]);

      const searchParams = Promise.resolve({ id: "student-1" });
      const { default: Page } = await import("@/app/teacher/students/page");
      const jsx = await Page({ searchParams });
      render(jsx);

      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("John Doe");
    });

    it("shows all 8 Module 1 lessons with phase breakdown", async () => {
      const fullMockDetail = {
        ...mockStudentDetail,
        units: [
          {
            unitNumber: 1,
            unitTitle: "Module 1: Quadratic Functions",
            lessons: [
              {
                id: "lesson-1",
                unitNumber: 1,
                title: "1-1 Graphing Quadratics",
                slug: "1-1-graphing-quadratics",
                description: "Desc",
                totalPhases: 6,
                completedPhases: 6,
                progressPercentage: 100,
              },
              {
                id: "lesson-2",
                unitNumber: 1,
                title: "1-2 Factoring Quadratics",
                slug: "1-2-factoring-quadratics",
                description: "Desc",
                totalPhases: 6,
                completedPhases: 4,
                progressPercentage: 67,
              },
              {
                id: "lesson-3",
                unitNumber: 1,
                title: "1-3 Solving by Factoring",
                slug: "1-3-solving-by-factoring",
                description: "Desc",
                totalPhases: 6,
                completedPhases: 2,
                progressPercentage: 33,
              },
              {
                id: "lesson-4",
                unitNumber: 1,
                title: "1-4 Quadratic Formula",
                slug: "1-4-quadratic-formula",
                description: "Desc",
                totalPhases: 6,
                completedPhases: 0,
                progressPercentage: 0,
              },
              {
                id: "lesson-5",
                unitNumber: 1,
                title: "1-5 Completing the Square",
                slug: "1-5-completing-the-square",
                description: "Desc",
                totalPhases: 6,
                completedPhases: 0,
                progressPercentage: 0,
              },
              {
                id: "lesson-6",
                unitNumber: 1,
                title: "1-6 Discriminant",
                slug: "1-6-discriminant",
                description: "Desc",
                totalPhases: 6,
                completedPhases: 0,
                progressPercentage: 0,
              },
              {
                id: "lesson-7",
                unitNumber: 1,
                title: "1-7 Applications",
                slug: "1-7-applications",
                description: "Desc",
                totalPhases: 6,
                completedPhases: 0,
                progressPercentage: 0,
              },
              {
                id: "lesson-8",
                unitNumber: 1,
                title: "1-8 Unit Test",
                slug: "1-8-unit-test",
                description: "Desc",
                totalPhases: 6,
                completedPhases: 0,
                progressPercentage: 0,
              },
            ],
          },
        ],
      };

      const { fetchInternalQuery } = await import("@/lib/convex/server");
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockDashboardData,
      );
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        fullMockDetail,
      );
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce([]);

      const searchParams = Promise.resolve({ id: "student-1" });
      const { default: Page } = await import("@/app/teacher/students/page");
      const jsx = await Page({ searchParams });
      render(jsx);

      expect(screen.getByText("1-1 Graphing Quadratics")).toBeInTheDocument();
      expect(screen.getByText("1-2 Factoring Quadratics")).toBeInTheDocument();
      expect(screen.getByText("1-3 Solving by Factoring")).toBeInTheDocument();
      expect(screen.getByText("1-4 Quadratic Formula")).toBeInTheDocument();
      expect(screen.getByText("1-5 Completing the Square")).toBeInTheDocument();
      expect(screen.getByText("1-6 Discriminant")).toBeInTheDocument();
      expect(screen.getByText("1-7 Applications")).toBeInTheDocument();
      expect(screen.getByText("1-8 Unit Test")).toBeInTheDocument();
    });

    it("shows correct phase completion status per lesson", async () => {
      const { fetchInternalQuery } = await import("@/lib/convex/server");
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockDashboardData,
      );
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockStudentDetail,
      );
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce([]);

      const searchParams = Promise.resolve({ id: "student-1" });
      const { default: Page } = await import("@/app/teacher/students/page");
      const jsx = await Page({ searchParams });
      render(jsx);

      expect(screen.getByText("6/6")).toBeInTheDocument();
      expect(screen.getByText("4/6")).toBeInTheDocument();
      expect(screen.getByText("2/6")).toBeInTheDocument();
      expect(screen.getByText("0/6")).toBeInTheDocument();
    });

    it("uses assigned work in the detail badge", async () => {
      const { fetchInternalQuery } = await import("@/lib/convex/server");
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockDashboardData,
      );
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockStudentDetail,
      );
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce([]);

      const searchParams = Promise.resolve({ id: "student-1" });
      const { default: Page } = await import("@/app/teacher/students/page");
      const jsx = await Page({ searchParams });
      render(jsx);

      expect(screen.getByText("1 of 2 assigned lessons unfinished")).toBeInTheDocument();
      expect(screen.getByText("Course progress")).toBeInTheDocument();
      expect(screen.queryByText("Behind")).not.toBeInTheDocument();
      expect(document.getElementById("graph-confirmation")).not.toBeInTheDocument();
    });

    it("pre-scrolls to specific lesson when lesson query param is provided", async () => {
      const { fetchInternalQuery } = await import("@/lib/convex/server");
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockDashboardData,
      );
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce(
        mockStudentDetail,
      );
      (fetchInternalQuery as unknown as import("vitest").Mock<any>).mockResolvedValueOnce([]);

      const searchParams = Promise.resolve({ id: "student-1", lesson: "2" });
      const { default: Page } = await import("@/app/teacher/students/page");
      const jsx = await Page({ searchParams });
      const { container } = render(jsx);

      const lessonElement = container.querySelector('[data-lesson-index="1"]');
      expect(lessonElement).not.toBeNull();
    });
  });
});

it.each([false, true])(
  "shows reset only for a currently assigned student (%s)",
  async (canResetPassword) => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery)
      .mockResolvedValueOnce(mockDashboardData)
      .mockResolvedValueOnce({ ...mockStudentDetail, canResetPassword })
      .mockResolvedValueOnce([]);
    const { default: Page } = await import("@/app/teacher/students/page");
    render(await Page({ searchParams: Promise.resolve({ id: "student-1" }) }));
    expect(!!screen.queryByRole("button", { name: /Reset password for/ })).toBe(canResetPassword);
  },
);

it("keeps the class on response reads, links and graph confirmations", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const candidates = ["one", "two"].map((classId) => ({
    classId,
    className: "Period " + classId,
    studentName: "John",
    studentId: "student-1",
    lessonTitle: "Graph",
    submissionId: "answer",
    submittedAt: 1710123456000,
    score: null,
    maxScore: null,
    response: "Graph",
  }));
  const query = vi.mocked(fetchInternalQuery);
  query
    .mockResolvedValueOnce({ ...mockDashboardData, classes: [{ id: "one", name: "Morning" }] })
    .mockResolvedValueOnce(mockStudentDetail)
    .mockResolvedValueOnce(candidates)
    .mockResolvedValueOnce(null);
  const { default: Page } = await import("@/app/teacher/students/page");
  render(
    await Page({
      searchParams: Promise.resolve({
        classId: "one",
        q: "Doe",
        id: "student-1",
        reviewLesson: "lesson-1",
      }),
    }),
  );
  expect(query).toHaveBeenCalledWith("teacher.getTeacherStudentDetail", {
    userId: "teacher-1",
    studentId: "student-1",
    classId: "one",
    now: expect.any(Number),
  });
  expect(query).toHaveBeenLastCalledWith(
    "teacher.getSubmissionDetail",
    expect.objectContaining({ classId: "one", lessonId: "lesson-1" }),
  );
  expect(screen.queryByText(/Period two/)).toBeNull();
  expect(screen.getByText(/Period one/)).toBeInTheDocument();
  expect(screen.getByTestId("teacher-student-detail-back-link")).toHaveAttribute(
    "href",
    "/teacher/students?classId=one&q=Doe",
  );
  expect(
    screen.getByRole("link", { name: "Review responses for Graphing Quadratics" }),
  ).toHaveAttribute(
    "href",
    "/teacher/students?id=student-1&reviewLesson=lesson-1&classId=one&q=Doe#lesson-responses",
  );
});
it("does not open a student excluded by the current filters", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const query = vi.mocked(fetchInternalQuery);
  query.mockClear().mockResolvedValueOnce({
    ...mockDashboardData,
    classes: [{ id: "one", name: "Morning" }],
    students: [],
  });
  const { default: Page } = await import("@/app/teacher/students/page");
  render(
    await Page({ searchParams: Promise.resolve({ classId: "one", q: "None", id: "student-1" }) }),
  );
  expect(query).toHaveBeenCalledTimes(1);
  expect(screen.getByText("No students match these filters.")).toBeVisible();
});

async function renderStudent(detail: unknown, params: Record<string, string> = {}) {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const query = vi.mocked(fetchInternalQuery);
  query.mockClear().mockResolvedValueOnce(mockDashboardData).mockResolvedValueOnce(detail);
  if (!params.course || params.course === "im3") query.mockResolvedValueOnce([]);
  const { default: Page } = await import("@/app/teacher/students/page");
  render(await Page({ searchParams: Promise.resolve({ id: "student-1", ...params }) }));
  return query;
}

it("connects the objective to lesson standards and keeps standard decisions separate", async () => {
  await renderStudent({
    ...mockStudentDetail,
    objectives: [
      {
        name: "Use logarithms",
        lessons: ["6.3"],
        state: "mastered",
        results: 12,
        needed: 12,
        skills: [{ title: "Change of base", results: 12, lastCorrect: true }],
      },
    ],
    lessonStandards: { "6.3": ["HSF-LE.A.4", "HSF-BF.B.5"], "2.1": ["HSA-APR.A.1"] },
  });
  const section = within(screen.getByRole("region", { name: "Objectives" }));
  fireEvent.click(section.getByText("Skills"));
  expect(section.getByText(/Functions · HSF-LE.A.4/)).toBeVisible();
  expect(section.getByText(/Functions · HSF-BF.B.5/)).toBeVisible();
  const skills = within(section.getByRole("list", { name: "Skills for Use logarithms" }));
  expect(skills.queryByText(/HSA-APR.A.1/)).toBeNull();
  const practice = within(section.getByRole("region", { name: "Assigned lesson practice only" }));
  expect(practice.getByText("Lesson 2.1")).toBeVisible();
  expect(practice.getByText("Algebra · HSA-APR.A.1")).toBeVisible();
  expect(practice.queryByText(/HSF-LE.A.4|Mastered/)).toBeNull();
  expect(section.getByText(/Review each standard separately/)).toBeVisible();
  expect(section.getByRole("link", { name: /Review standards/ }).getAttribute("href")).toContain(
    "/teacher/im3/students/student-1/competency",
  );
});

it("links standards to lessons and shows the objective results separately", async () => {
  enrolledCourses.mockResolvedValueOnce([getCourse("im3"), getCourse("im1")]);
  const query = await renderStudent(
    {
      ...mockStudentDetail,
      objectives: [
        {
          name: "Graph a line",
          lessons: ["4.5", "4.6"],
          state: "mastered",
          results: 12,
          needed: 12,
        },
        {
          name: "Write an equation",
          lessons: ["4.6"],
          state: "review due",
          results: 14,
          needed: 12,
        },
        { name: "Find a length", lessons: ["4.7"], state: "not measured", results: 0, needed: 12 },
      ],
      lessonStandards: {
        "4.5": ["HSF-IF.C.7"],
        "4.6": ["HSF-IF.C.7", "HSA-CED.A.2"],
        "2.1": ["HSA-APR.A.1"],
      },
    },
    { course: "im1", classId: "one", q: "Doe" },
  );
  expect(query).toHaveBeenCalledTimes(2);
  const section = screen.getByRole("region", { name: "Objectives" });
  expect(section).toHaveAttribute("id", "objectives");
  expect(within(section).getByRole("link", { name: /Review standards/ })).toHaveAttribute(
    "href",
    "/teacher/im1/students/student-1/competency?classId=one&q=Doe",
  );
  fireEvent.click(within(section).getByText("Lessons by strand and standard"));
  for (const [name, code, lessons] of [
    ["Functions", "HSF-IF.C.7", ["4.5", "4.6"]],
    ["Algebra", "HSA-CED.A.2", ["4.6"]],
  ] as const) {
    const group = within(screen.getByRole("region", { name }));
    expect(group.getByRole("heading", { name: code })).toBeVisible();
    expect(group.queryByText("Mastered")).toBeNull();
    expect(group.queryByText("Write an equation")).toBeNull();
    expect(group.getAllByRole("link")).toHaveLength(lessons.length);
    for (const lesson of lessons) {
      const link = group.getByRole<HTMLAnchorElement>("link", { name: "Lesson " + lesson });
      const target = document.getElementById(link.hash.slice(1))!;
      expect(target).toHaveTextContent("Lesson " + lesson);
      expect(target).toHaveTextContent("Graph a line");
      if (lesson === "4.6") expect(target).toHaveTextContent("Write an equation");
      else expect(target).not.toHaveTextContent("Write an equation");
    }
  }
  const lesson = screen.getByRole("region", { name: "Lesson 4.6" });
  for (const [name, state] of [
    ["Graph a line", "Mastered"],
    ["Write an equation", "Proficient. A review is due."],
  ]) {
    const target = within(lesson).getByRole<HTMLAnchorElement>("link", { name });
    expect(document.getElementById(target.hash.slice(1))).toHaveTextContent(state);
  }
  expect(within(section).getByText("Find a length")).toBeVisible();
  expect(within(section).queryByRole("heading", { name: "HSA-APR.A.1" })).toBeNull();
});

it("shows each IM1 Mathematical Practice even when the lesson has no content standard", async () => {
  enrolledCourses.mockResolvedValueOnce([getCourse("im1")]);
  const lessons = ["10.1", "10.2", "12.1", "12.2", "12.3", "12.4", "12.5", "13.5"];
  await renderStudent(
    {
      ...mockStudentDetail,
      objectives: lessons.map((lesson) => ({
        name: "Objective " + lesson,
        lessons: [lesson],
        state: "not measured",
        results: 0,
        needed: 12,
        skills: [{ title: "Skill " + lesson, results: 0 }],
      })),
      lessonStandards: {},
    },
    { course: "im1" },
  );
  const section = within(screen.getByRole("region", { name: "Objectives" }));
  for (const summary of section.getAllByText("Skills")) fireEvent.click(summary);
  expect(section.queryByText("No standard linked to this lesson.")).toBeNull();
  expect(section.getAllByText(/Mathematical practice MP3\./)).toHaveLength(6);
  expect(section.getByText(/MP3\. Use a counterexample to test a conjecture/)).toBeVisible();
  expect(section.getByText(/MP6\. Name each point, line and plane/)).toBeVisible();
  expect(section.getByText(/MP7\. Use the angles/)).toBeVisible();
  expect(section.queryByText("Lessons by strand and standard")).toBeNull();
});

it("shows assigned lesson practice and standards without an approved objective", async () => {
  enrolledCourses.mockResolvedValueOnce([getCourse("im2")]);
  await renderStudent(
    {
      ...mockStudentDetail,
      objectives: [],
      lessonStandards: { "1.5": ["HSN-RN.B.3"], "5.8": ["HSG-GPE.A.2"] },
    },
    { course: "im2" },
  );
  const section = within(screen.getByRole("region", { name: "Objectives" }));
  const practice = within(section.getByRole("region", { name: "Assigned lesson practice only" }));
  const rows = practice.getAllByRole("listitem");
  expect(rows).toHaveLength(2);
  expect(rows[0]).toHaveTextContent(/Lesson 1\.5.*Number and Quantity · HSN-RN.B.3/);
  expect(rows[1]).toHaveTextContent(/Lesson 5\.8.*Geometry · HSG-GPE.A.2/);
  expect(
    section.queryByText(/No objectives are assigned yet|Open Skills|independent answers/),
  ).toBeNull();
  expect(section.queryByText("Lessons by strand and standard")).toBeNull();
  expect(section.getByRole("link", { name: /Review standards/ })).toHaveAttribute(
    "href",
    "/teacher/im2/students/student-1/competency",
  );
});

it("keeps the ordinary empty state without assigned lessons or objectives", async () => {
  await renderStudent({ ...mockStudentDetail, objectives: [], lessonStandards: {} });
  expect(screen.getByText("No objectives are assigned yet.")).toBeVisible();
  expect(screen.queryByText("Assigned lesson practice only")).toBeNull();
});

it("keeps the objective evidence visible if the lesson has no linked standard", async () => {
  await renderStudent({
    ...mockStudentDetail,
    objectives: [
      { name: "Find a length", lessons: ["4.7"], state: "not measured", results: 0, needed: 12 },
    ],
    lessonStandards: {},
  });
  expect(screen.getByText("Find a length")).toBeVisible();
  expect(screen.queryByText("Lessons by strand and standard")).toBeNull();
});

it("puts current and started work ahead of nine closed modules with one card per lesson", async () => {
  const unit = mockStudentDetail.units[0];
  const units = [
    unit,
    ...Array.from({ length: 8 }, (_, i) => ({
      unitNumber: i + 2,
      unitTitle: "Unit " + (i + 2),
      lessons: [{ ...unit.lessons[3], id: "later" + i, unitNumber: i + 2, title: "Later " + i }],
    })),
  ];
  await renderStudent({ ...mockStudentDetail, units });
  const detail = screen.getByTestId("teacher-student-detail");
  const cards = screen.getAllByTestId("teacher-student-detail-lesson-card");
  expect(cards).toHaveLength(12);
  expect(cards[0]).toHaveTextContent("Factoring Quadratics");
  expect(cards[1]).toHaveTextContent("Solving Quadratics");
  expect(screen.getByRole("region", { name: "Current" })).toContainElement(cards[0]);
  expect(screen.getByRole("region", { name: "Started" })).toContainElement(cards[1]);
  expect(detail.querySelectorAll("details:not([open]) > summary")).toHaveLength(9);
  expect(detail.querySelector("summary")).toHaveTextContent("Module 1");
  expect(detail.querySelector("summary")).toHaveTextContent("Quadratic Functions");
  expect(detail).not.toHaveTextContent(/Unit [1-9]/);
  expect(detail.querySelectorAll('a[href*="reviewLesson"]')).toHaveLength(2);
  expect(screen.getAllByText("Graphing Quadratics")).toHaveLength(1);
  expect(new Set(cards.map((card) => card.id)).size).toBe(12);
});

it.each([
  ["im1", "Unit 1", "Module 1"],
  ["im2", "Relationships in Triangles", "Module 1 · Relationships in Triangles"],
  ["precalc", "Polynomial and Rational Functions", "Unit 1 · Polynomial and Rational Functions"],
  ["precalc", "Unit 1", "Unit 1"],
] as const)(
  "uses the %s course heading for %s in student progress",
  async (course, unitTitle, expected) => {
    enrolledCourses.mockResolvedValueOnce([getCourse("im3"), getCourse(course)]);
    const unit = mockStudentDetail.units[0];
    await renderStudent(
      { ...mockStudentDetail, units: [{ ...unit, unitTitle, lessons: [unit.lessons[3]] }] },
      { course },
    );
    const summary = screen.getByTestId("teacher-student-detail").querySelector("summary");
    expect(summary?.textContent).toBe(expected);
  },
);

it("opens only the empty lesson's module on a gradebook link without fetching nonexistent work", async () => {
  const query = await renderStudent(mockStudentDetail, { reviewLesson: "lesson-4" });
  const empty = screen.getByRole("region", { name: "Lesson responses" });
  expect(empty).toHaveAttribute("id", "lesson-responses");
  expect(empty).toHaveTextContent("No submitted responses");
  expect(empty.closest("details")).toHaveAttribute("open");
  expect(
    empty.closest('[data-testid="teacher-student-detail-lesson-card"]')?.querySelector("a"),
  ).toBeNull();
  expect(query).toHaveBeenCalledTimes(3);
});

it("keeps a response with no completed phase visible and does not infer work from an empty lesson", async () => {
  const lesson = { ...mockStudentDetail.units[0].lessons[3], hasResponses: true };
  const unit = {
    ...mockStudentDetail.units[0],
    lessons: [lesson, { ...lesson, id: "fresh", title: "Not started", hasResponses: false }],
  };
  await renderStudent({ ...mockStudentDetail, currentLessonId: lesson.id, units: [unit] });
  expect(screen.getByRole("region", { name: "Current" })).toHaveTextContent(lesson.title);
  expect(screen.getByRole("link", { name: "Review responses for Discriminant" })).toBeVisible();
  expect(screen.queryByRole("region", { name: "Started" })).toBeNull();
  expect(screen.getByText("Not started").closest("details")).not.toHaveAttribute("open");
});

it("keeps unstarted modules closed with no empty review links", async () => {
  const lesson = mockStudentDetail.units[0].lessons[3];
  await renderStudent({
    ...mockStudentDetail,
    currentLessonId: null,
    units: [{ ...mockStudentDetail.units[0], lessons: [lesson] }],
  });
  expect(screen.queryByRole("region", { name: "Current" })).toBeNull();
  expect(screen.queryByRole("region", { name: "Started" })).toBeNull();
  expect(document.querySelector('a[href*="reviewLesson"]')).toBeNull();
  expect(document.querySelector("details")).not.toHaveAttribute("open");
});

it("uses a teacher lessons heading instead of Module 0 for authored work", async () => {
  const unit = mockStudentDetail.units[0];
  await renderStudent({
    ...mockStudentDetail,
    units: [
      { unitNumber: 0, unitTitle: "Unit 0", lessons: [{ ...unit.lessons[3], unitNumber: 0 }] },
    ],
  });
  expect(document.querySelector("summary")).toHaveTextContent("Teacher lessons");
  expect(document.querySelector("summary")).not.toHaveTextContent(/Module 0|Unit 0/);
});
vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));

it("shows earlier checks separately from the original miss and correction without giving credit", async () => {
  const id = "step-by-step-solver:graphing-quadratics-from-equation";
  const original = {
    id,
    form: 0,
    answers: ["4", "1", "0", "1", "4", "1"],
    correct: [true, true, true, true, true, true],
    attemptId: "third",
    submittedAt: 5000,
  };
  await renderStudent({
    ...mockStudentDetail,
    practice: [
      original,
      {
        id: "earlier:" + id,
        form: 0,
        answers: ["4"],
        correct: [true],
        attemptId: "second",
        submittedAt: 4000,
      },
      {
        ...original,
        attemptId: "first",
        answers: ["4", "1", "0", "1", "4", "7"],
        correct: [true, true, true, true, true, false],
        submittedAt: 3000,
      },
    ],
  });
  const panel = screen.getByRole("region", { name: "Recent practice" });
  expect(panel).toHaveTextContent("Graph Quadratics from Equation");
  expect(panel).toHaveTextContent("Earlier step");
  expect(panel).toHaveTextContent("Axis of symmetry, x =");
  expect(panel).toHaveTextContent("Partly correct");
  expect(panel).toHaveTextContent("Correct");
  expect(panel).toHaveTextContent("The first answer to a skill question can count toward mastery.");
  expect(panel).toHaveTextContent("Corrections and topic practice do not count.");
});

it("shows the earlier skill and target together when a student misses a prerequisite check", async () => {
  enrolledCourses.mockResolvedValueOnce([getCourse("im2")]);
  await renderStudent(
    {
      ...mockStudentDetail,
      prerequisites: [
        {
          pair: "1012>630",
          stage: "check",
          answers: ["1", "7", "6"],
          correct: [false, true, true],
          attemptId: "one",
          submittedAt: 200,
        },
      ],
    },
    { course: "im2" },
  );
  const panel = screen.getByRole("region", { name: "Prerequisite checks" });
  expect(panel).toHaveTextContent("Count an overlap once");
  expect(panel).toHaveTextContent("IM2.7.2");
  expect(panel).toHaveTextContent("IM2.7.6");
  expect(panel).toHaveTextContent("Check this step");
  expect(panel).toHaveTextContent("Incorrect");
  expect(within(panel).getByRole("link")).toHaveAttribute(
    "href",
    "/teacher/im2/assessments?prerequisites=module-7-lesson-6#prerequisite-1012-630-check",
  );
});

async function showRadicalRetries(...results: boolean[][]) {
  enrolledCourses.mockResolvedValueOnce([getCourse("im2")]);
  await renderStudent(
    {
      ...mockStudentDetail,
      prerequisites: results.map((correct, i) => ({
        pair: "678>677",
        stage: "retry",
        answers: ["4", "3", "4", "5"].map((value, j) => (correct[j] ? value : "0")),
        correct,
        attemptId: "retry-" + i,
        submittedAt: 300 - i,
      })),
    },
    { course: "im2" },
  );
}

const radicalKey = "/teacher/im2/assessments?prerequisites=module-10-lesson-6#prerequisite-";
const quotientHint = "Divide the radicands before you simplify.";

it("keeps the retry key and links only the first missed radical step", async () => {
  await showRadicalRetries([true, false, true, false]);
  const missed = screen.getByRole("list", { name: "Steps to review" });
  expect(missed).toHaveTextContent("Product coefficient of √2 · Quotient");
  expect(within(missed).getByRole("link", { name: /Subtract the full group/ })).toHaveAttribute(
    "href",
    radicalKey + "678-677-retry",
  );
  expect(
    within(missed).getByRole("link", { name: /Multiply both terms by the radical/ }),
  ).toHaveAttribute("href", radicalKey + "680-677-check");
  expect(missed).not.toHaveTextContent(quotientHint);
});

it("shows the quotient hint after the student corrects the product", async () => {
  await showRadicalRetries([true, true, true, false], [true, false, true, false]);
  const missed = screen.getByRole("list", { name: "Steps to review" });
  expect(missed).toHaveTextContent(quotientHint);
  expect(missed).not.toHaveTextContent("Product coefficient");
  expect(within(missed).getByRole("link")).toHaveAttribute("href", radicalKey + "678-677-retry");
});

it("removes radical review help after a correct retry and keeps the earlier attempts", async () => {
  await showRadicalRetries(
    [true, true, true, true],
    [true, true, true, false],
    [true, false, true, false],
  );
  const panel = screen.getByRole("region", { name: "Prerequisite checks" });
  expect(within(panel).queryByRole("list", { name: "Steps to review" })).toBeNull();
  expect(panel).not.toHaveTextContent(quotientHint);
  expect(panel).not.toHaveTextContent("Multiply both terms by the radical");
  expect(panel.querySelectorAll("details")).toHaveLength(3);
});

const rateCheck = {
  pair: "745>735",
  stage: "check",
  answers: ["Increase", "3", "Degrees Celsius per minute"],
  correct: [false, true, false],
  attemptId: "miss",
  submittedAt: 100,
};

it.each([
  ["im1", "IM1.1.5", "4>10", "3p"],
  ["im2", "IM2.7.6", "1012>630", "Larger outcome in both sets"],
  ["im3", "IM3.1.1", "745>735", "Interval length in hours"],
  ["precalc", "APPC.1.2", "745>860", "Interval length (hours)"],
] as const)(
  "exports only the latest %s check without student details or responses",
  async (course, lesson, pair, missed) => {
    enrolledCourses.mockResolvedValueOnce([getCourse(course)]);
    const at = Date.parse("2026-12-21T08:45:00Z");
    const current = { ...rateCheck, pair, submittedAt: at, correct: [true, false, true] };
    await renderStudent(
      {
        ...mockStudentDetail,
        prerequisites: [
          current,
          { ...current, attemptId: "old", submittedAt: at - 1, correct: [false, false, false] },
        ],
      },
      { course },
    );
    fireEvent.click(screen.getByText("Export prerequisite results"));
    expect(screen.getByRole("link", { name: /Download the standards/ })).toHaveAttribute(
      "href",
      "/api/teacher/curriculum-review",
    );
    const text = screen.getByLabelText("Prerequisite results");
    const line = ["2026-12-21T08:45:00.000Z", lesson, pair, "check", "2/3", missed].join("\t");
    expect(text).toHaveValue(line);
    fireEvent.change(screen.getByLabelText(/Temporary review key/), {
      target: { value: "case_4" },
    });
    expect(text).toHaveValue("@case_4\t" + line);
  },
);

it("lists only fields still missed on the latest attempt for each pair and stage", async () => {
  await renderStudent({
    ...mockStudentDetail,
    prerequisites: [
      {
        ...rateCheck,
        attemptId: "correction",
        submittedAt: 300,
        answers: ["Decrease", "3", "Degrees Celsius per hour"],
        correct: [true, true, true],
      },
      {
        ...rateCheck,
        stage: "practice",
        attemptId: "practice",
        submittedAt: 200,
        answers: ["35", "7", "5"],
        correct: [false, true, false],
      },
      rateCheck,
    ],
  });
  const panel = screen.getByRole("region", { name: "Prerequisite checks" });
  const missed = within(panel).getByRole("list", { name: "Steps to review" });
  expect(missed).toHaveTextContent("Try it");
  expect(missed).toHaveTextContent("Change in volume (L)");
  expect(missed).toHaveTextContent("Average rate (L/min)");
  expect(missed).not.toHaveTextContent(/Elapsed time|Rate units|Net change|Increase|35/);
  expect(within(missed).getByRole("link")).toHaveAttribute(
    "href",
    "/teacher/im3/assessments?prerequisites=module-1-lesson-1#prerequisite-745-735-practice",
  );
  expect(panel).toHaveTextContent(/24.*course/);
  expect(panel).toHaveTextContent("Correct");
  expect(panel).toHaveTextContent("Increase · Incorrect");
  expect(panel).not.toHaveTextContent(/The volume decreased by|mastered/i);
  expect(panel.querySelectorAll("details")).toHaveLength(3);
  expect(within(panel).queryByText(/Older results/)).toBeNull();
});

it("keeps older misses actionable and shows the latest answer for each older step separately", async () => {
  const at = Date.parse("2026-12-01T10:00:00Z");
  await renderStudent({
    ...mockStudentDetail,
    prerequisites: [
      ...Array.from({ length: 24 }, (_, i) => ({
        ...rateCheck,
        stage: "retry",
        attemptId: "recent-" + i,
        submittedAt: at + (24 - i) * 60_000,
        answers: ["63", "9", "7"],
        correct: [true, true, true],
      })),
      { ...rateCheck, submittedAt: at },
      {
        ...rateCheck,
        stage: "practice",
        attemptId: "fixed",
        submittedAt: at - 60_000,
        answers: ["-35", "7", "-5"],
        correct: [true, true, true],
      },
    ],
  });
  const panel = within(screen.getByRole("region", { name: "Prerequisite checks" }));
  const missed = panel.getByRole("list", { name: "Steps to review" });
  expect(missed).toHaveTextContent("Rate units");
  expect(within(missed).getByRole("link")).toHaveAttribute(
    "href",
    "/teacher/im3/assessments?prerequisites=module-1-lesson-1#prerequisite-745-735-check",
  );
  expect(panel.getAllByText(/Return to the lesson skill · Correct/)).toHaveLength(24);
  const summary = panel.getByText(/Older results/);
  const older = within(summary.closest("details")!);
  const miss = panel.getByText(/Check this step · Partly correct/);
  expect(miss).not.toBeVisible();
  fireEvent.click(summary);
  expect(miss).toBeVisible();
  fireEvent.click(miss);
  const local = (at: number) =>
    new Date(at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
  expect(older.getByText(local(at))).toHaveAttribute("datetime", new Date(at).toISOString());
  expect(older.getByText(/Rate units · Degrees Celsius per minute · Incorrect/)).toBeVisible();
  fireEvent.click(panel.getByText(/Try it · Correct/));
  expect(older.getByText(local(at - 60_000))).toBeVisible();
  expect(older.getByText(/Average rate \(L\/min\) · -5 · Correct/)).toBeVisible();
  fireEvent.click(screen.getByText("Export prerequisite results"));
  const rows = (screen.getByLabelText("Prerequisite results") as HTMLTextAreaElement).value.split(
    "\n",
  );
  expect(rows).toHaveLength(3);
  expect(rows[0]).toMatch(/10:24:00.000Z\tIM3\.1\.1\t745>735\tretry\t3\/3$/);
  expect(rows[1]).toContain("check\t1/3\t");
  expect(rows[1]).toContain("\tRate units");
  expect(rows[2]).toMatch(/practice\t3\/3$/);
});

it("omits checks from other courses and keeps corrected history without an open step", async () => {
  await renderStudent({
    ...mockStudentDetail,
    prerequisites: [
      { ...rateCheck, pair: "1012>630", attemptId: "other", submittedAt: 300 },
      {
        ...rateCheck,
        attemptId: "fixed",
        submittedAt: 200,
        answers: ["Decrease", "3", "Degrees Celsius per hour"],
        correct: [true, true, true],
      },
      rateCheck,
    ],
  });
  const panel = screen.getByRole("region", { name: "Prerequisite checks" });
  expect(panel).not.toHaveTextContent("Count an overlap once");
  expect(within(panel).queryByRole("list", { name: "Steps to review" })).toBeNull();
  expect(within(panel).queryByRole("link")).toBeNull();
  expect(panel.querySelectorAll("details")).toHaveLength(2);
  expect(screen.getByLabelText("Prerequisite results")).toHaveValue(
    "1970-01-01T00:00:00.200Z\tIM3.1.1\t745>735\tcheck\t3/3",
  );
});

it("keeps separate checks for different pairs when the earlier skill is in another course", async () => {
  await renderStudent({
    ...mockStudentDetail,
    prerequisites: [
      {
        pair: "298>987",
        stage: "check",
        answers: ["0", "7", "5", "224"],
        correct: [true, true, true, false],
        attemptId: "series",
        submittedAt: 200,
      },
      rateCheck,
    ],
  });
  const missed = screen.getByRole("list", { name: "Steps to review" });
  expect(missed).toHaveTextContent("Sixth term");
  expect(missed).toHaveTextContent("Rate units");
  expect(within(missed).getByRole("link", { name: /first included term/ })).toHaveAttribute(
    "href",
    "/teacher/im3/assessments?prerequisites=module-5-lesson-4#prerequisite-298-987-check",
  );
});
