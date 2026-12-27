import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// Mock LessonRenderer so tests are isolated from its implementation
vi.mock("@/components/lesson/LessonRenderer", () => ({
  LessonRenderer: ({
    lessonTitle,
    phases,
    mode,
  }: {
    lessonTitle: string;
    phases: { phaseType: string; sections: unknown[] }[];
    mode: string;
  }) => (
    <div data-testid="lesson-renderer" data-mode={mode} data-phase-count={phases.length}>
      <h1>{lessonTitle}</h1>
      {phases.map((p, i) => (
        <div key={i} data-testid={`phase-${p.phaseType}`} data-section-count={p.sections.length} />
      ))}
    </div>
  ),
}));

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
  fetchInternalQuery: vi.fn().mockResolvedValue({
    lessonTitle: "Quadratic Functions",
    unitNumber: 2,
    lessonNumber: 3,
    phases: [
      {
        phaseNumber: 1,
        phaseId: "phase1",
        phaseType: "explore",
        status: "current",
        startedAt: null,
        completedAt: null,
        timeSpentSeconds: null,
        sections: [],
      },
      {
        phaseNumber: 2,
        phaseId: "phase2",
        phaseType: "learn",
        title: "Learn: Graphing Power Functions",
        status: "locked",
        startedAt: null,
        completedAt: null,
        timeSpentSeconds: null,
        sections: [],
      },
      {
        phaseNumber: 3,
        phaseId: "phase3",
        phaseType: "worked_example",
        title: "Worked Example 3",
        exampleNumber: 3,
        status: "locked",
        startedAt: null,
        completedAt: null,
        timeSpentSeconds: null,
        sections: [],
      },
      {
        phaseNumber: 4,
        phaseId: "phase4",
        phaseType: "independent_practice",
        title: "   ",
        status: "locked",
        startedAt: null,
        completedAt: null,
        timeSpentSeconds: null,
        sections: [],
      },
    ],
  }),
  internal: { student: { getLessonProgress: "mock" } },
}));

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));

vi.mock("next/navigation", () => ({
  redirect: (location: string) => {
    throw new Error(location);
  },
  notFound: vi.fn(),
}));

describe("StudentLessonPage", () => {
  it.each([
    ["module-3-lesson-4", "/student/im3/lesson/module-3-lesson-4"],
    ["quadratic-functions", "/student/im3/lesson/quadratic-functions"],
    ["../auth/login", "/student/dashboard"],
    ["lesson?phase=3&redirect=/teacher/im3/lessons", "/student/dashboard"],
    ["lesson%3Fphase%3D3", "/student/dashboard"],
    ["lesson#practice", "/student/dashboard"],
    ["lesson\r\n", "/student/dashboard"],
  ])(
    "preserves a safe return path for a signed-out visit to %j",
    async (lessonSlug, destination) => {
      const { requireStudentSessionClaims } = await import("@/lib/auth/server");
      const guard = await vi.importActual<typeof import("@/lib/auth/server")>("@/lib/auth/server");
      vi.mocked(requireStudentSessionClaims).mockImplementationOnce(
        guard.requireStudentSessionClaims,
      );
      const { fetchInternalQuery } = await import("@/lib/convex/server");
      vi.mocked(fetchInternalQuery).mockClear();
      const { default: LessonPage } =
        await import("@/app/student/[course]/lesson/[lessonSlug]/page");
      await expect(
        LessonPage({ params: Promise.resolve({ course: "im3", lessonSlug }) }),
      ).rejects.toThrow(new Error(`/auth/login?redirect=${destination}`));
      expect(fetchInternalQuery).not.toHaveBeenCalled();
    },
  );

  it("keeps published phase names and example numbers and falls back for missing names", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const page = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "quadratic-functions" }),
    });
    expect(page.props.phases).toMatchObject([
      { title: "Explore" },
      { title: "Learn: Graphing Power Functions" },
      { title: "Worked Example 3", exampleNumber: 3, status: "locked" },
      { title: "Practice" },
    ]);
  });

  it("sets quiz order for the signed-in student and activity without exposing the account", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const { requireStudentSessionClaims } = await import("@/lib/auth/server");
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const claims = requireStudentSessionClaims as unknown as ReturnType<typeof vi.fn>;
    const fetch = fetchInternalQuery as unknown as ReturnType<typeof vi.fn>;
    async function read(sub: string, activityId: string) {
      claims.mockResolvedValueOnce({ ...mockClaims, sub });
      fetch
        .mockResolvedValueOnce({
          unitNumber: 1,
          lessonNumber: 1,
          lessonTitle: "Functions",
          phases: [
            {
              phaseId: "discuss",
              phaseType: "discourse",
              phaseNumber: 23,
              status: "current",
              sections: [
                {
                  sectionType: "activity",
                  content: {
                    componentKey: "comprehension-quiz",
                    activityId,
                    activityProps: { questions: [], quizSeed: -1 },
                  },
                },
              ],
            },
          ],
        })
        .mockResolvedValueOnce(null);
      const page = await LessonPage({
        params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-1" }),
      });
      const props = page.props.phases[0].sections[0].content.activityProps;
      expect(props).toEqual({ questions: [], quizSeed: expect.any(Number) });
      expect(JSON.stringify(page.props)).not.toContain(sub);
      return props.quizSeed;
    }
    const seed = await read("student-alpha", "quiz1");
    expect(await read("student-alpha", "quiz1")).toBe(seed);
    expect(await read("student-beta", "quiz1")).not.toBe(seed);
    expect(await read("student-alpha", "quiz2")).not.toBe(seed);
  });

  it("renders LessonRenderer", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "quadratic-functions" }),
    });
    render(jsx);
    expect(screen.getByTestId("lesson-renderer")).toBeInTheDocument();
  });

  it("renders lesson heading from Convex data", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "quadratic-functions" }),
    });
    render(jsx);
    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByText("Quadratic Functions")).toBeInTheDocument();
  });

  it("passes all phases to LessonRenderer", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "quadratic-functions" }),
    });
    render(jsx);
    expect(screen.getByTestId("lesson-renderer")).toHaveAttribute("data-phase-count", "4");
  });

  it("passes practice mode to LessonRenderer", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "quadratic-functions" }),
    });
    render(jsx);
    expect(screen.getByTestId("lesson-renderer")).toHaveAttribute("data-mode", "practice");
  });
});

it.each([
  ["4", "completed", "1.5", "miss"],
  ["4", "current", "1.5", "miss"],
  ["4", "locked", "1.5", null],
  ["4", "completed", "2.5", null],
  ["4", "completed", "duplicate", null],
  ["04", "completed", "1.5", undefined],
  [["4", "5"], "completed", "1.5", undefined],
] as const)(
  "resolves review %s only for the accessible Independent activity (%s, %s)",
  async (review, status, source, expected) => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const { requireStudentSessionClaims } = await import("@/lib/auth/server");
    const stable =
      "math.im3.lesson." + (source === "duplicate" ? "1.5" : source) + ".example-4.independent";
    const phase = {
      phaseId: "miss",
      phaseNumber: 16,
      phaseType: "independent_practice",
      status,
      sections: [
        {
          sectionType: "activity",
          content: {
            componentKey: "lesson-1-1-practice",
            stableActivityId: stable,
            activityProps: {},
          },
        },
      ],
    };
    vi.mocked(fetchInternalQuery)
      .mockResolvedValueOnce({
        lessonTitle: "Squares",
        unitNumber: 1,
        lessonNumber: 5,
        phases:
          source === "duplicate"
            ? [phase, { ...phase, phaseId: "copy", phaseNumber: 18 }]
            : [phase],
      })
      .mockResolvedValueOnce(null);
    const lessonSlug = "module-1-lesson-5";
    const page = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug }),
      searchParams: Promise.resolve({ review: typeof review === "string" ? review : [...review] }),
    });
    expect(page.props.reviewPhaseId).toBe(expected);
    expect(requireStudentSessionClaims).toHaveBeenLastCalledWith(
      "/student/im3/lesson/" + lessonSlug + (expected === undefined ? "" : "?review=4"),
    );
  },
);

it.each(["12", "13", "4", undefined])(
  "opens only the requested optional question in a completed phase (%s)",
  async (review) => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const sections = [4, 12, 13].map((n, index) => ({
      sectionType: "activity",
      id: "s" + n,
      sequenceOrder: index + 1,
      content: {
        componentKey: "lesson-1-1-practice",
        activityId: "a" + n,
        stableActivityId: "math.im3.lesson.1.5.example-" + n + ".independent",
        activityProps: {},
      },
    }));
    vi.mocked(fetchInternalQuery)
      .mockResolvedValueOnce({
        lessonTitle: "Squares",
        unitNumber: 1,
        lessonNumber: 5,
        phases: [
          {
            phaseId: "p4",
            phaseNumber: 16,
            phaseType: "independent_practice",
            exampleNumber: 4,
            status: "completed",
            sections,
          },
        ],
      })
      .mockResolvedValueOnce(null);
    const page = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-5" }),
      searchParams: Promise.resolve({ review }),
    });
    expect(page.props.reviewPhaseId).toBe(review ? "p4" : undefined);
    const [base, first, second] = page.props.phases[0].sections;
    expect(base.optionalExample).toBeUndefined();
    expect(first.optionalExample).toBe(12);
    expect(second.optionalExample).toBe(13);
    expect(Boolean(first.openExample)).toBe(review === "12");
    expect(Boolean(second.openExample)).toBe(review === "13");
  },
);

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));

it("repeats a timed-out IM3 lesson read once with the original course and student", async () => {
  const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const fetch = vi.mocked(fetchInternalQuery).mockClear();
  const args = { params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-1" }) };
  const late = new Error("[Request ID: abc123] Server Error\nFunction execution timed out");
  const data = { unitNumber: 1, lessonNumber: 1, lessonTitle: "Test lesson", phases: [] };
  fetch.mockRejectedValueOnce(late).mockResolvedValueOnce(data).mockResolvedValueOnce(null);
  expect((await LessonPage(args)).props.lessonTitle).toBe(data.lessonTitle);
  expect(fetch.mock.calls[1]).toEqual(fetch.mock.calls[0]);
  fetch.mockClear().mockRejectedValueOnce(late).mockRejectedValueOnce(late);
  await expect(LessonPage(args)).rejects.toThrow(late);
  expect(fetch).toHaveBeenCalledTimes(2);
  for (const reason of ["Forbidden", "Invalid lesson", "Rate limit exceeded"]) {
    fetch.mockClear().mockRejectedValueOnce(new Error(reason));
    await expect(LessonPage(args)).rejects.toThrow(reason);
    expect(fetch).toHaveBeenCalledTimes(1);
  }
});
