import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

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
  fetchInternalQuery: vi.fn(),
  internal: { teacher: { getTeacherLessonPreview: "mock" } },
}));

const createMockLessonData = (overrides = {}) => ({
  lessonTitle: "Intro to Quadratics",
  unitNumber: 1,
  lessonNumber: 1,
  phases: [
    {
      phaseId: "phase1",
      phaseNumber: 1,
      phaseType: "explore" as const,
      title: "Explore",
      status: "available" as const,
      completed: false,
      sections: [],
    },
    {
      phaseId: "phase2",
      phaseNumber: 2,
      phaseType: "learn" as const,
      title: "Learn",
      status: "available" as const,
      completed: false,
      sections: [],
    },
  ],
  ...overrides,
});

describe("TeacherLessonPreviewPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders teacher preview badge", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockLessonData());

    const { default: TeacherLessonPreviewPage } =
      await import("@/app/teacher/[course]/lesson/[lessonSlug]/page");
    const jsx = await TeacherLessonPreviewPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
    });
    render(jsx);

    expect(screen.getByText("Teacher Preview")).toBeInTheDocument();
  });

  it("shows math, grouped examples and no submission controls even for an old activity section", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(
      createMockLessonData({
        phases: [
          {
            ...createMockLessonData().phases[0],
            phaseType: "worked_example",
            exampleNumber: 1,
            title: "Graph a parabola",
            sections: [
              {
                id: "notes",
                sequenceOrder: 1,
                sectionType: "text",
                content: { markdown: "Graph $y=x^2$." },
              },
              {
                id: "activity",
                sequenceOrder: 2,
                sectionType: "activity",
                content: {
                  activityId: "old",
                  componentKey: "graphing-explorer",
                  activityProps: { equation: "y = x^2", variant: "plot_from_equation" },
                },
              },
            ],
          },
          {
            ...createMockLessonData().phases[1],
            phaseType: "guided_practice",
            exampleNumber: 1,
            title: "Find the vertex",
            sections: [
              {
                id: "prompt",
                sequenceOrder: 1,
                sectionType: "text",
                content: { markdown: "Which point is the vertex?" },
              },
            ],
          },
        ],
      }),
    );
    const { default: Page } = await import("@/app/teacher/[course]/lesson/[lessonSlug]/page");
    const { container } = render(
      await Page({ params: Promise.resolve({ course: "im3", lessonSlug: "module-1-lesson-1" }) }),
    );
    expect(fetchInternalQuery).toHaveBeenCalledWith("mock", {
      lessonIdentifier: "module-1-lesson-1",
      userId: "p1",
      courseKey: "im3",
    });
    expect(screen.getByText(/Read-only preview/)).toBeInTheDocument();
    await waitFor(() => expect(container.querySelector("#lesson-work .katex")).toBeInTheDocument());
    expect(container.querySelector("#lesson-work")).toHaveTextContent("student lesson");
    expect(
      container.querySelector("#lesson-work input, #lesson-work form, #lesson-work button"),
    ).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Phase 2: Example 1, Try together/i }));
    expect(await screen.findByText("Which point is the vertex?")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /submit|complete|check answer/i }),
    ).not.toBeInTheDocument();
  });

  it("shows the AP keys below the questions before class", async () => {
    const source = readFileSync(
      "curriculum/precalc/modules/unit-03-trigonometric-polar/lesson-3-10/lesson.md",
      "utf8",
    );
    const text = (title: string) =>
      source.split(`## ${title}\n\n### Section: text\n\n`)[1].split("\n## ")[0].trim();
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue({
      lessonTitle: "Trigonometric Equations",
      unitNumber: 3,
      lessonNumber: 10,
      phases: (
        [
          ["Explore", "explore"],
          ["Learn", "learn"],
          ["Independent Practice", "independent_practice"],
        ] as const
      ).map(([title, phaseType], i) => ({
        phaseId: "p" + i,
        phaseNumber: i + 1,
        phaseType,
        title,
        sections: [
          {
            id: "s" + i,
            sequenceOrder: 1,
            sectionType: "text",
            content: { markdown: text(title) },
          },
        ],
      })),
    });
    const { availableCourses } = await import("@/__tests__/fixtures/course-catalog");
    const { getCourse } = await import("@/lib/courses/registry");
    availableCourses.push(getCourse("precalc"));
    const { default: Page } = await import("@/app/teacher/[course]/lesson/[lessonSlug]/page");
    const { container } = render(
      await Page({
        params: Promise.resolve({
          course: "precalc",
          lessonSlug: "3-10-trig-equations-inequalities",
        }),
      }),
    );
    expect(await screen.findByRole("heading", { name: "Teacher key" })).toBeInTheDocument();
    expect(container.querySelector("#lesson-work")).toHaveTextContent("Inverse cosine gives only");
    fireEvent.click(screen.getAllByRole("button", { name: /phase 2: learn/i })[0]);
    await waitFor(() =>
      expect(container.querySelector("#lesson-work")).toHaveTextContent("Multiple angles"),
    );
    expect(screen.queryByRole("heading", { name: "Teacher key" })).not.toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /phase 3:/i })[0]);
    expect(await screen.findByRole("heading", { name: "Teacher key" })).toBeInTheDocument();
    expect(container.querySelector("#lesson-work")).toHaveTextContent("Objectives for this work");
    availableCourses.pop();
  });

  it("renders lesson title", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockLessonData());

    const { default: TeacherLessonPreviewPage } =
      await import("@/app/teacher/[course]/lesson/[lessonSlug]/page");
    const jsx = await TeacherLessonPreviewPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
    });
    render(jsx);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Intro to Quadratics");
  });

  it("renders all phases as available", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockLessonData());

    const { default: TeacherLessonPreviewPage } =
      await import("@/app/teacher/[course]/lesson/[lessonSlug]/page");
    const jsx = await TeacherLessonPreviewPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
    });
    render(jsx);

    const exploreButtons = screen.getAllByRole("button", { name: /phase 1: explore/i });
    expect(exploreButtons.length).toBeGreaterThan(0);
    const learnButtons = screen.getAllByRole("button", { name: /phase 2: learn/i });
    expect(learnButtons.length).toBeGreaterThan(0);
  });

  it("shows teaching mode label in module label", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockLessonData());

    const { default: TeacherLessonPreviewPage } =
      await import("@/app/teacher/[course]/lesson/[lessonSlug]/page");
    const jsx = await TeacherLessonPreviewPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
    });
    render(jsx);

    expect(screen.getByText(/Module 1/)).toBeInTheDocument();
  });

  it("returns notFound when lesson does not exist", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(null);

    const { default: TeacherLessonPreviewPage } =
      await import("@/app/teacher/[course]/lesson/[lessonSlug]/page");

    await expect(async () => {
      const jsx = await TeacherLessonPreviewPage({
        params: Promise.resolve({ course: "im3", lessonSlug: "nonexistent" }),
      });
      render(jsx);
    }).rejects.toThrow();
  });

  it("renders in teaching mode without PhaseCompleteButton", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockLessonData());

    const { default: TeacherLessonPreviewPage } =
      await import("@/app/teacher/[course]/lesson/[lessonSlug]/page");
    const jsx = await TeacherLessonPreviewPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
    });
    render(jsx);

    expect(screen.queryByRole("button", { name: /mark complete/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /completed/i })).not.toBeInTheDocument();
  });

  it("allows free phase navigation for teacher regardless of phase status", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(
      createMockLessonData({
        phases: [
          {
            phaseId: "phase1",
            phaseNumber: 1,
            phaseType: "explore" as const,
            title: "Explore",
            status: "completed" as const,
            completed: true,
            sections: [
              {
                id: "s1",
                sectionType: "text" as const,
                sequenceOrder: 1,
                content: { markdown: "Explore content" },
              },
            ],
          },
          {
            phaseId: "phase2",
            phaseNumber: 2,
            phaseType: "learn" as const,
            title: "Learn",
            status: "available" as const,
            completed: false,
            sections: [
              {
                id: "s2",
                sectionType: "text" as const,
                sequenceOrder: 1,
                content: { markdown: "Learn content" },
              },
            ],
          },
          {
            phaseId: "phase3",
            phaseNumber: 3,
            phaseType: "worked_example" as const,
            title: "Example",
            status: "available" as const,
            completed: false,
            sections: [],
          },
        ],
      }),
    );

    const { default: TeacherLessonPreviewPage } =
      await import("@/app/teacher/[course]/lesson/[lessonSlug]/page");
    const jsx = await TeacherLessonPreviewPage({
      params: Promise.resolve({ course: "im3", lessonSlug: "intro-quadratics" }),
    });
    render(jsx);

    const phase3Btns = screen.getAllByRole("button", { name: /phase 3: example/i });
    const phase3Btn = phase3Btns[0];

    expect(phase3Btn).not.toBeDisabled();

    fireEvent.click(phase3Btn);

    expect(phase3Btn).toHaveAttribute("aria-current", "step");
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
