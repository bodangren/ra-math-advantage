import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// Mock LessonRenderer so we can verify it gets called with correct props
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

const mockLessonData = {
  lessonTitle: "Introduction to Quadratics",
  unitNumber: 1,
  lessonNumber: 2,
  phases: [
    {
      phaseNumber: 1,
      phaseId: "phase1",
      phaseType: "explore",
      status: "current",
      startedAt: null,
      completedAt: null,
      timeSpentSeconds: null,
      sections: [
        {
          id: "s1",
          sequenceOrder: 1,
          sectionType: "text",
          content: { markdown: "Explore content" },
        },
      ],
    },
    {
      phaseNumber: 2,
      phaseId: "phase2",
      phaseType: "learn",
      status: "locked",
      startedAt: null,
      completedAt: null,
      timeSpentSeconds: null,
      sections: [],
    },
  ],
};

const chatEnrollment = vi.fn();
const nextLessonQuery = vi.fn().mockResolvedValue(null);
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn(async (ref, args) =>
    ref === "chat" ? chatEnrollment(args) : ref === "next" ? nextLessonQuery(args) : mockLessonData,
  ),
  internal: {
    student: {
      getLessonProgress: "mock",
      getNextLesson: "next",
      isStudentEnrolledInClassForLesson: "chat",
    },
  },
}));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(),
}));

describe("StudentLessonPage (with LessonRenderer)", () => {
  it.each([
    [undefined, "sample/model", undefined],
    ["  ", "sample/model", undefined],
    ["test-only", undefined, undefined],
    ["test-only", "  ", undefined],
    ["test-only", "@preset/example", undefined],
    ["test-only", "sample/model", true],
    ["test-only", "sample/model", false],
    ["test-only", "sample/model", "unavailable"],
  ] as const)(
    "keeps the lesson available and shows help only with a configured tutor and active assignment %#",
    async (key, model, enrollment) => {
      chatEnrollment.mockReset();
      if (enrollment === "unavailable") chatEnrollment.mockRejectedValueOnce(new Error("offline"));
      else chatEnrollment.mockResolvedValueOnce(enrollment);
      const request = vi.fn();
      vi.stubGlobal("fetch", request);
      vi.stubEnv("OPENROUTER_API_KEY", key);
      vi.stubEnv("OPENROUTER_MODEL_STUDENT_TUTOR", model);
      try {
        const { default: LessonPage } =
          await import("@/app/student/[course]/lesson/[lessonSlug]/page");
        const jsx = await LessonPage({
          params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
        });
        expect(jsx.props.lessonTitle).toBe(mockLessonData.lessonTitle);
        expect(jsx.props.lessonHelpAvailable).toBe(enrollment === true);
        if (enrollment === undefined) expect(chatEnrollment).not.toHaveBeenCalled();
        else
          expect(chatEnrollment).toHaveBeenCalledExactlyOnceWith({
            studentId: mockClaims.sub,
            lessonId: "intro-quadratics",
          });
        expect(request).not.toHaveBeenCalled();
        expect(JSON.stringify(jsx.props)).not.toMatch(/test-only|sample\/model|@preset/);
      } finally {
        vi.unstubAllEnvs();
        vi.unstubAllGlobals();
      }
    },
  );

  it("renders LessonRenderer", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
    });
    render(jsx);
    expect(screen.getByTestId("lesson-renderer")).toBeInTheDocument();
  });

  it("passes lessonTitle from Convex data", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
    });
    render(jsx);
    expect(screen.getByText("Introduction to Quadratics")).toBeInTheDocument();
  });

  it("passes all phases to LessonRenderer", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
    });
    render(jsx);
    expect(screen.getByTestId("lesson-renderer")).toHaveAttribute("data-phase-count", "2");
  });

  it("passes phase sections to LessonRenderer", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
    });
    render(jsx);
    expect(screen.getByTestId("phase-explore")).toHaveAttribute("data-section-count", "1");
  });

  it("passes student mode (not teaching) for student role", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
    });
    render(jsx);
    expect(screen.getByTestId("lesson-renderer")).toHaveAttribute("data-mode", "practice");
  });

  it.each([
    { nextLesson: { number: "1.3", title: "Rates", slug: "module-1-lesson-3" } },
    { nextLesson: null },
  ])("passes the student's next IM3 lesson to the renderer %#", async ({ nextLesson }) => {
    nextLessonQuery.mockClear().mockResolvedValueOnce(nextLesson);
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-2" }),
    });
    expect(nextLessonQuery).toHaveBeenCalledExactlyOnceWith({
      userId: mockClaims.sub,
      courseKey: "im3",
      unitNumber: 1,
      lessonNumber: 2,
    });
    expect(jsx.props.nextLesson).toEqual(nextLesson);
  });

  it("keeps the same lesson state only while the slug and review question stay the same", async () => {
    const { default: LessonPage } = await import("@/app/student/[course]/lesson/[lessonSlug]/page");
    const show = (lessonSlug: string, review?: string) =>
      LessonPage({
        params: Promise.resolve({ course: "im3", lessonSlug }),
        searchParams: Promise.resolve(review ? { review } : {}),
      });
    const initial = "module-1-lesson-5";
    const { rerender } = render(await show(initial, "12"));
    const first = screen.getByTestId("lesson-renderer");
    rerender(await show(initial, "12"));
    expect(screen.getByTestId("lesson-renderer")).toBe(first);
    rerender(await show(initial, "13"));
    const second = screen.getByTestId("lesson-renderer");
    expect(second).not.toBe(first);
    rerender(await show("module-1-lesson-6", "13"));
    const third = screen.getByTestId("lesson-renderer");
    expect(third).not.toBe(second);
    rerender(await show("module-1-lesson-6"));
    expect(screen.getByTestId("lesson-renderer")).not.toBe(third);
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
