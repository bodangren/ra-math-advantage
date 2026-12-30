import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { notFound, redirect } from "next/navigation";

import LessonPage from "../../../../../app/student/lesson/[lessonSlug]/page";

const { mockGetServerSessionClaims } = vi.hoisted(() => ({
  mockGetServerSessionClaims: vi.fn(),
}));
const { mockFetchQuery } = vi.hoisted(() => ({
  mockFetchQuery: vi.fn(),
}));
const { mockFetchInternalQuery } = vi.hoisted(() => ({
  mockFetchInternalQuery: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(),
  redirect: vi.fn(),
}));

vi.mock("@/lib/auth/server", () => ({
  getServerSessionClaims: mockGetServerSessionClaims,
}));

vi.mock("@/lib/convex/server", async () => {
  const actual = await vi.importActual<typeof import("@/lib/convex/server")>("@/lib/convex/server");
  return {
    ...actual,
    fetchQuery: mockFetchQuery,
    fetchInternalQuery: mockFetchInternalQuery,
    api: {
      public: { getCurriculum: "api.public.getCurriculum" },
      api: {
        getLessonWithContent: "api.api.getLessonWithContent",
        getFirstLessonSlug: "api.api.getFirstLessonSlug",
        getLessonBySlugOrId: "api.api.getLessonBySlugOrId",
      },
    },
    internal: {
      api: {
        canAccessPhase: "internal.api.canAccessPhase",
      },
      activities: {
        getProfileById: "internal.activities.getProfileById",
      },
      student: {
        getLessonProgress: "internal.student.getLessonProgress",
        getDashboardData: "internal.student.getDashboardData",
      },
    },
  };
});

vi.mock("@/components/student/LessonRenderer", () => ({
  LessonRenderer: ({
    lesson,
    phases,
    currentPhaseNumber,
    lessonSlug,
    isLessonComplete,
    recommendedLesson,
    preview,
    serverStudentId,
    capstoneReview,
  }: {
    serverStudentId?: string;
    capstoneReview?: React.ReactNode;
    preview?: boolean;
    lesson: { title: string };
    phases: unknown[];
    currentPhaseNumber: number;
    lessonSlug: string;
    isLessonComplete?: boolean;
    recommendedLesson?: { slug: string } | null;
  }) => {
    const firstPhase = phases[0] as { contentBlocks?: unknown[] } | undefined;
    const firstBlock = firstPhase?.contentBlocks?.[0] ?? null;

    return (
      <div data-testid="lesson-renderer" data-preview={preview} data-student={serverStudentId}>
        <h1>{lesson.title}</h1>
        {capstoneReview}
        <div data-testid="phase-count">{phases.length}</div>
        <div data-testid="current-phase">{currentPhaseNumber}</div>
        <div data-testid="lesson-slug">{lessonSlug}</div>
        <div data-testid="lesson-complete">{String(Boolean(isLessonComplete))}</div>
        <div data-testid="recommended-lesson">{recommendedLesson?.slug ?? "none"}</div>
        <pre data-testid="first-block">{JSON.stringify(firstBlock)}</pre>
      </div>
    );
  },
}));

// ── Fixtures ──────────────────────────────────────────────────────────────────

function makeConvexLesson(slug = "test-lesson") {
  return {
    _id: "cvx-lesson-1",
    unitNumber: 1,
    title: "Test Lesson",
    slug,
    description: "A test lesson",
    learningObjectives: ["Objective 1"],
    orderIndex: 1,
    metadata: null,
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

function makeConvexPhases(phaseCount = 3) {
  return Array.from({ length: phaseCount }, (_, i) => ({
    _id: `pv-${i + 1}`,
    lessonVersionId: "lv-1",
    phaseNumber: i + 1,
    title: `Phase ${i + 1}`,
    estimatedMinutes: 10,
    createdAt: Date.now(),
    sections: [
      {
        _id: `ps-${i + 1}`,
        phaseVersionId: `pv-${i + 1}`,
        sequenceOrder: 1,
        sectionType: "text",
        content: { markdown: `# Phase ${i + 1}` },
        createdAt: Date.now(),
      },
    ],
  }));
}

function makeConvexContent(slug = "test-lesson", phaseCount = 3) {
  return {
    lesson: makeConvexLesson(slug),
    phases: makeConvexPhases(phaseCount),
  };
}

// ── Shared mock setup ─────────────────────────────────────────────────────────

function setupDefaultMocks() {
  mockGetServerSessionClaims.mockResolvedValue({
    sub: "user-123",
    username: "student",
    role: "student",
    iat: 1,
    exp: 2,
  });

  mockFetchQuery.mockImplementation(async (name: unknown) => {
    if (name === "api.api.getLessonWithContent") {
      return makeConvexContent();
    }
    if (name === "api.api.getLessonBySlugOrId") {
      return { _id: "cvx-lesson-1" };
    }
    return null;
  });

  mockFetchInternalQuery.mockImplementation(async (name: unknown) => {
    if (name === "internal.activities.getProfileById") {
      return { _id: "user-123", role: "student" };
    }
    if (name === "internal.api.canAccessPhase") {
      return true;
    }
    if (name === "internal.student.getLessonProgress") {
      return { phases: [] };
    }
    if (name === "internal.student.getDashboardData") {
      return [];
    }
    return null;
  });
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe("LessonPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    setupDefaultMocks();
  });

  it("renders lesson phases from Convex content", async () => {
    const page = await LessonPage({
      params: Promise.resolve({ lessonSlug: "test-lesson" }),
      searchParams: Promise.resolve({ phase: "1" }),
    });
    render(page);
    expect(screen.getByTestId("lesson-renderer")).toHaveAttribute("data-student", "user-123");
    expect(screen.getByText("Test Lesson")).toBeInTheDocument();
    expect(screen.getByTestId("phase-count")).toHaveTextContent("3");
    expect(screen.queryByRole("navigation", { name: "Capstone review" })).toBeNull();
  });

  it.each([
    [1, "capstone-week-1", "Define model inputs, calculations, and outputs", "8", "8.1"],
    [
      13,
      "capstone-investor-ready-plan",
      "Support a financial explanation with statement evidence",
      "3",
      "3.7",
    ],
  ] as const)(
    "links week %i to individual practice and any prior workbook",
    async (orderIndex, lessonSlug, title, unit, id) => {
      const content = makeConvexContent(lessonSlug, 4);
      Object.assign(content.lesson, { unitNumber: 9, orderIndex });
      mockFetchQuery.mockResolvedValueOnce(content);
      render(
        await LessonPage({
          params: Promise.resolve({ lessonSlug }),
          searchParams: Promise.resolve({}),
        }),
      );
      expect(screen.getByRole("navigation", { name: "Capstone review" })).toBeVisible();
      expect(screen.getByText(/group work earns no mastery credit/i)).toBeInTheDocument();
      expect(screen.getByText(/up to 5 extra minutes/i)).toBeInTheDocument();
      expect(screen.getByText(title).closest("a")).toHaveAttribute(
        "href",
        "/student/skills?unit=" + unit + "#math.bm2.skill." + id,
      );
      const previous = screen.queryByRole("link", { name: /Week \d+ workbook/ });
      if (orderIndex === 1) expect(previous).toBeNull();
      else expect(previous).toHaveAttribute("href", "/student/lesson/capstone-week-12?phase=3");
    },
  );

  it("redirects unauthenticated users to login", async () => {
    mockGetServerSessionClaims.mockResolvedValue(null);
    try {
      await LessonPage({
        params: Promise.resolve({ lessonSlug: "test-lesson" }),
        searchParams: Promise.resolve({}),
      });
    } catch {}
    expect(redirect).toHaveBeenCalledWith("/auth/login?redirect=%2Fstudent%2Flesson%2Ftest-lesson");
    expect(mockFetchQuery).not.toHaveBeenCalled();
  });

  it("keeps a signed-out lesson and phase together", async () => {
    mockGetServerSessionClaims.mockResolvedValue(null);
    await LessonPage({
      params: Promise.resolve({ lessonSlug: "unit-2-lesson-1" }),
      searchParams: Promise.resolve({ phase: "3" }),
    });
    expect(redirect).toHaveBeenCalledWith(
      "/auth/login?redirect=%2Fstudent%2Flesson%2Funit-2-lesson-1%3Fphase%3D3",
    );
    expect(mockFetchInternalQuery).not.toHaveBeenCalled();
  });

  it("calls notFound when lesson is missing from Convex", async () => {
    mockFetchQuery.mockImplementation(async (name: unknown) => {
      if (name === "api.api.getLessonWithContent") return null;
      return null;
    });
    try {
      await LessonPage({
        params: Promise.resolve({ lessonSlug: "missing-lesson" }),
        searchParams: Promise.resolve({}),
      });
    } catch {}
    expect(notFound).toHaveBeenCalled();
  });

  it("redirects legacy slug to first lesson when available", async () => {
    mockFetchQuery.mockImplementation(async (name: unknown) => {
      if (name === "api.api.getLessonWithContent") return null;
      if (name === "api.api.getFirstLessonSlug") return "unit-1-lesson-1";
      return null;
    });
    try {
      await LessonPage({
        params: Promise.resolve({ lessonSlug: "unit01-lesson01" }),
        searchParams: Promise.resolve({}),
      });
    } catch {}
    expect(redirect).toHaveBeenCalledWith("/student/lesson/unit-1-lesson-1?phase=1");
  });

  it("shows no-phase error when lesson has zero phases in Convex", async () => {
    mockFetchQuery.mockImplementation(async (name: unknown) => {
      if (name === "api.api.getLessonWithContent") {
        return { lesson: makeConvexLesson(), phases: [] };
      }
      return null;
    });
    const page = await LessonPage({
      params: Promise.resolve({ lessonSlug: "test-lesson" }),
      searchParams: Promise.resolve({}),
    });
    render(page);
    expect(screen.getByText("Lesson Not Available")).toBeInTheDocument();
  });

  it("maps activity sections into activity content blocks", async () => {
    mockFetchQuery.mockImplementation(async (name: unknown) => {
      if (name === "api.api.getLessonWithContent") {
        return {
          lesson: makeConvexLesson(),
          phases: [
            {
              _id: "pv-1",
              phaseNumber: 1,
              title: "Phase 1",
              estimatedMinutes: 10,
              createdAt: Date.now(),
              sections: [
                {
                  _id: "ps-activity",
                  phaseVersionId: "pv-1",
                  sequenceOrder: 1,
                  sectionType: "activity",
                  content: { activityId: "cvx-activity-abc", required: true },
                  createdAt: Date.now(),
                },
              ],
            },
          ],
        };
      }
      if (name === "api.api.getLessonBySlugOrId") return { _id: "cvx-lesson-1" };
      return null;
    });
    mockFetchInternalQuery.mockImplementation(async (name: unknown) => {
      if (name === "internal.activities.getProfileById")
        return { _id: "user-123", role: "student" };
      if (name === "internal.api.canAccessPhase") return true;
      if (name === "internal.student.getLessonProgress") return { phases: [] };
      return null;
    });

    const page = await LessonPage({
      params: Promise.resolve({ lessonSlug: "test-lesson" }),
      searchParams: Promise.resolve({ phase: "1" }),
    });
    render(page);

    const firstBlockText = screen.getByTestId("first-block").textContent ?? "null";
    const firstBlock = JSON.parse(firstBlockText) as {
      type: string;
      activityId?: string;
      required?: boolean;
    };

    expect(firstBlock.type).toBe("activity");
    expect(firstBlock.activityId).toBe("cvx-activity-abc");
    expect(firstBlock.required).toBe(true);
  });

  it("falls back to markdown content for unsupported section types", async () => {
    mockFetchQuery.mockImplementation(async (name: unknown) => {
      if (name === "api.api.getLessonWithContent") {
        return {
          lesson: makeConvexLesson(),
          phases: [
            {
              _id: "pv-1",
              phaseNumber: 1,
              title: "Phase 1",
              estimatedMinutes: 10,
              createdAt: Date.now(),
              sections: [
                {
                  _id: "ps-unsupported",
                  phaseVersionId: "pv-1",
                  sequenceOrder: 1,
                  sectionType: "unsupported",
                  content: { text: "Fallback content" },
                  createdAt: Date.now(),
                },
              ],
            },
          ],
        };
      }
      if (name === "api.api.getLessonBySlugOrId") return { _id: "cvx-lesson-1" };
      return null;
    });
    mockFetchInternalQuery.mockImplementation(async (name: unknown) => {
      if (name === "internal.activities.getProfileById")
        return { _id: "user-123", role: "student" };
      if (name === "internal.api.canAccessPhase") return true;
      if (name === "internal.student.getLessonProgress") return { phases: [] };
      return null;
    });

    const page = await LessonPage({
      params: Promise.resolve({ lessonSlug: "test-lesson" }),
      searchParams: Promise.resolve({ phase: "1" }),
    });
    render(page);

    const firstBlockText = screen.getByTestId("first-block").textContent ?? "null";
    const firstBlock = JSON.parse(firstBlockText) as { type: string; content?: string };

    expect(firstBlock.type).toBe("markdown");
    expect(firstBlock.content).toBe("Fallback content");
  });

  it("shows access error page when Convex access check throws", async () => {
    mockFetchQuery.mockImplementation(async (name: unknown) => {
      if (name === "api.api.getLessonWithContent") return makeConvexContent();
      if (name === "api.api.getLessonBySlugOrId") return { _id: "cvx-lesson-1" };
      return null;
    });
    mockFetchInternalQuery.mockImplementation(async (name: unknown) => {
      if (name === "internal.activities.getProfileById")
        return { _id: "user-123", role: "student" };
      if (name === "internal.api.canAccessPhase") throw new Error("Database error");
      return null;
    });

    const page = await LessonPage({
      params: Promise.resolve({ lessonSlug: "test-lesson" }),
      searchParams: Promise.resolve({ phase: "1" }),
    });
    render(page);
    expect(screen.getByText("Unable to Verify Access")).toBeInTheDocument();
  });

  it.each(["teacher", "admin"])("opens a read-only preview for %s", async (role) => {
    const content = makeConvexContent("capstone-week-2", 4);
    Object.assign(content.lesson, { unitNumber: 9, orderIndex: 2 });
    mockFetchQuery.mockImplementation(async (name: unknown) => {
      if (name === "api.api.getLessonWithContent") return content;
      return null;
    });
    mockFetchInternalQuery.mockImplementation(async (name: unknown) => {
      if (name === "internal.activities.getProfileById") return { _id: "user-123", role };
      return null;
    });

    const page = await LessonPage({
      params: Promise.resolve({ lessonSlug: content.lesson.slug }),
      searchParams: Promise.resolve({ phase: "3" }),
    });
    render(page);
    expect(screen.getByTestId("current-phase")).toHaveTextContent("3");
    expect(screen.getByTestId("lesson-renderer")).toHaveAttribute("data-preview", "true");
    expect(screen.getByTestId("lesson-renderer")).not.toHaveAttribute("data-student");
    expect(screen.queryByRole("navigation", { name: "Capstone review" })).toBeNull();
    // Only getLessonWithContent + getProfileById called (no access checks for teachers)
    expect(mockFetchQuery).toHaveBeenCalledTimes(1);
    expect(mockFetchInternalQuery).toHaveBeenCalledTimes(1);
  });

  it("renders first incomplete phase using Convex lesson progress when no phase param", async () => {
    mockFetchQuery.mockImplementation(async (name: unknown) => {
      if (name === "api.api.getLessonWithContent") return makeConvexContent();
      if (name === "api.api.getLessonBySlugOrId") return { _id: "cvx-lesson-1" };
      return null;
    });
    mockFetchInternalQuery.mockImplementation(async (name: unknown) => {
      if (name === "internal.activities.getProfileById")
        return { _id: "user-123", role: "student" };
      if (name === "internal.student.getLessonProgress") {
        return {
          phases: [
            { phaseNumber: 1, status: "completed" },
            { phaseNumber: 2, status: "completed" },
            { phaseNumber: 3, status: "available" },
          ],
        };
      }
      if (name === "internal.api.canAccessPhase") return true;
      return null;
    });

    const page = await LessonPage({
      params: Promise.resolve({ lessonSlug: "test-lesson" }),
      searchParams: Promise.resolve({}),
    });
    render(page);

    expect(screen.getByTestId("current-phase")).toHaveTextContent("3");
  });

  it("opens a completed lesson at phase 1 for review", async () => {
    mockFetchQuery.mockImplementation(async (name: unknown) => {
      if (name === "api.api.getLessonWithContent") return makeConvexContent();
      if (name === "api.api.getLessonBySlugOrId") return { _id: "cvx-lesson-1" };
      return null;
    });
    mockFetchInternalQuery.mockImplementation(async (name: unknown) => {
      if (name === "internal.activities.getProfileById")
        return { _id: "user-123", role: "student" };
      if (name === "internal.student.getLessonProgress") {
        return {
          phases: [
            { phaseNumber: 1, status: "completed" },
            { phaseNumber: 2, status: "completed" },
            { phaseNumber: 3, status: "completed" },
          ],
        };
      }
      if (name === "internal.student.getDashboardData") return [];
      if (name === "internal.api.canAccessPhase") return true;
      return null;
    });

    const page = await LessonPage({
      params: Promise.resolve({ lessonSlug: "test-lesson" }),
      searchParams: Promise.resolve({}),
    });
    render(page);

    expect(screen.getByTestId("current-phase")).toHaveTextContent("1");
    expect(screen.getByTestId("lesson-complete")).toHaveTextContent("true");
  });

  it("passes completion state and next recommendation into the lesson renderer", async () => {
    mockFetchQuery.mockImplementation(async (name: unknown) => {
      if (name === "api.api.getLessonWithContent") return makeConvexContent("test-lesson", 3);
      if (name === "api.api.getLessonBySlugOrId") return { _id: "cvx-lesson-1" };
      return null;
    });
    mockFetchInternalQuery.mockImplementation(async (name: unknown) => {
      if (name === "internal.activities.getProfileById")
        return { _id: "user-123", role: "student" };
      if (name === "internal.student.getLessonProgress") {
        return {
          phases: [
            { phaseNumber: 1, status: "completed" },
            { phaseNumber: 2, status: "completed" },
            { phaseNumber: 3, status: "completed" },
          ],
        };
      }
      if (name === "internal.student.getDashboardData") {
        return [
          {
            unitNumber: 1,
            unitTitle: "Unit 1",
            lessons: [
              {
                id: "lesson-1",
                unitNumber: 1,
                title: "Test Lesson",
                slug: "test-lesson",
                description: "Completed current lesson",
                completedPhases: 3,
                totalPhases: 3,
                progressPercentage: 100,
              },
              {
                id: "lesson-2",
                unitNumber: 1,
                title: "Next Lesson",
                slug: "next-lesson",
                description: "Continue here next",
                completedPhases: 0,
                totalPhases: 3,
                progressPercentage: 0,
              },
            ],
          },
        ];
      }
      if (name === "internal.api.canAccessPhase") return true;
      return null;
    });

    const page = await LessonPage({
      params: Promise.resolve({ lessonSlug: "test-lesson" }),
      searchParams: Promise.resolve({ phase: "3" }),
    });
    render(page);

    expect(screen.getByTestId("lesson-complete")).toHaveTextContent("true");
    expect(screen.getByTestId("recommended-lesson")).toHaveTextContent("next-lesson");
  });
});
