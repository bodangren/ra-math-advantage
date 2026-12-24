import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

type NextLesson = { unitNumber: number; lessonNumber: number; title: string; slug: string };

// Mock LessonRenderer so we can verify it gets called with correct props.
// The mock keeps its first lessonId in state, so a new lessonSlug shows
// whether the page starts a new renderer.
vi.mock("@/components/lesson/LessonRenderer", async () => {
  const { useState } = await import("react");
  return {
    LessonRenderer: ({
      lessonId,
      lessonTitle,
      phases,
      mode,
      nextLesson,
    }: {
      lessonId?: string;
      lessonTitle: string;
      phases: { phaseType: string; sections: unknown[] }[];
      mode: string;
      nextLesson?: NextLesson | null;
    }) => {
      const [initialLessonId] = useState(lessonId);
      return (
        <div
          data-testid="lesson-renderer"
          data-mode={mode}
          data-phase-count={phases.length}
          data-lesson-id={lessonId}
          data-initial-lesson-id={initialLessonId}
          data-next-lesson={nextLesson ? JSON.stringify(nextLesson) : "null"}
        >
          <h1>{lessonTitle}</h1>
          {phases.map((p, i) => (
            <div
              key={i}
              data-testid={`phase-${p.phaseType}`}
              data-section-count={p.sections.length}
            />
          ))}
        </div>
      );
    },
  };
});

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

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn().mockResolvedValue(mockLessonData),
  internal: {
    student: { getLessonProgress: "getLessonProgress", getNextLesson: "getNextLesson" },
  },
}));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(),
}));

describe("StudentLessonPage (with LessonRenderer)", () => {
  it("renders LessonRenderer", async () => {
    const { default: LessonPage } = await import("@/app/student/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({ params: Promise.resolve({ lessonSlug: "intro-quadratics" }) });
    render(jsx);
    expect(screen.getByTestId("lesson-renderer")).toBeInTheDocument();
  });

  it("passes lessonTitle from Convex data", async () => {
    const { default: LessonPage } = await import("@/app/student/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({ params: Promise.resolve({ lessonSlug: "intro-quadratics" }) });
    render(jsx);
    expect(screen.getByText("Introduction to Quadratics")).toBeInTheDocument();
  });

  it("passes all phases to LessonRenderer", async () => {
    const { default: LessonPage } = await import("@/app/student/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({ params: Promise.resolve({ lessonSlug: "intro-quadratics" }) });
    render(jsx);
    expect(screen.getByTestId("lesson-renderer")).toHaveAttribute("data-phase-count", "2");
  });

  it("passes phase sections to LessonRenderer", async () => {
    const { default: LessonPage } = await import("@/app/student/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({ params: Promise.resolve({ lessonSlug: "intro-quadratics" }) });
    render(jsx);
    expect(screen.getByTestId("phase-explore")).toHaveAttribute("data-section-count", "1");
  });

  it("passes student mode (not teaching) for student role", async () => {
    const { default: LessonPage } = await import("@/app/student/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({ params: Promise.resolve({ lessonSlug: "intro-quadratics" }) });
    render(jsx);
    expect(screen.getByTestId("lesson-renderer")).toHaveAttribute("data-mode", "practice");
  });
});

describe("StudentLessonPage next lesson", () => {
  const nextLesson: NextLesson = {
    unitNumber: 3,
    lessonNumber: 8,
    title: "The Quadratic Formula",
    slug: "module-3-lesson-8",
  };

  it("calls getNextLesson with the unit and lesson number and passes the result", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockImplementation(async (query) => {
      if (query === "getNextLesson") return nextLesson;
      return { ...mockLessonData, unitNumber: 3, lessonNumber: 8 };
    });
    const { default: LessonPage } = await import("@/app/student/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({ params: Promise.resolve({ lessonSlug: "module-3-lesson-8" }) });
    render(jsx);

    expect(fetchInternalQuery).toHaveBeenCalledWith("getNextLesson", {
      unitNumber: 3,
      orderIndex: 8,
    });
    expect(screen.getByTestId("lesson-renderer")).toHaveAttribute(
      "data-next-lesson",
      JSON.stringify(nextLesson),
    );
  });

  it("passes a null next lesson from getNextLesson to LessonRenderer", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockImplementation(async (query) => {
      if (query === "getNextLesson") return null;
      return { ...mockLessonData, unitNumber: 1, lessonNumber: 2 };
    });
    const { default: LessonPage } = await import("@/app/student/lesson/[lessonSlug]/page");
    const jsx = await LessonPage({ params: Promise.resolve({ lessonSlug: "module-1-lesson-2" }) });
    render(jsx);

    expect(fetchInternalQuery).toHaveBeenCalledWith("getNextLesson", {
      unitNumber: 1,
      orderIndex: 2,
    });
    expect(screen.getByTestId("lesson-renderer")).toHaveAttribute("data-next-lesson", "null");
  });

  it("starts a new LessonRenderer when the lessonSlug changes", async () => {
    const { default: LessonPage } = await import("@/app/student/lesson/[lessonSlug]/page");
    const first = await LessonPage({ params: Promise.resolve({ lessonSlug: "intro-quadratics" }) });
    const { rerender } = render(first);
    const second = await LessonPage({
      params: Promise.resolve({ lessonSlug: "linear-functions" }),
    });
    rerender(second);

    const renderer = screen.getByTestId("lesson-renderer");
    expect(renderer).toHaveAttribute("data-lesson-id", "linear-functions");
    expect(renderer).toHaveAttribute("data-initial-lesson-id", "linear-functions");
  });
});
