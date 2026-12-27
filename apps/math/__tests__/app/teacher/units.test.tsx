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
  fetchInternalQuery: vi.fn(),
  internal: { teacher: { getStandardsCoverage: "mock" } },
}));

const createMockCoverageData = (overrides = {}) => ({
  standards: [
    {
      standardId: "std1",
      standardCode: "F.IF-1",
      standardDescription: "Understand the concept of a function",
      studentFriendlyDescription: "What is a function?",
      category: "Functions",
      lessons: [
        {
          lessonId: "l1",
          lessonTitle: "Intro to Quadratics",
          lessonSlug: "intro-quadratics",
          lessonOrderIndex: 1,
          isPrimary: true,
        },
      ],
    },
    {
      standardId: "std2",
      standardCode: "F.IF-2",
      standardDescription: "Use function notation",
      studentFriendlyDescription: "Using function notation",
      category: "Functions",
      lessons: [],
    },
  ],
  lessons: [
    {
      id: "l1",
      title: "Intro to Quadratics",
      slug: "intro-quadratics",
      unitNumber: 1,
      orderIndex: 1,
      learningObjectives: ["Understand quadratics", "Graph quadratic functions"],
    },
  ],
  ...overrides,
});

describe("UnitsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders modules heading", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockCoverageData());

    const { default: UnitsPage } = await import("@/app/teacher/[course]/units/page");
    const jsx = await UnitsPage({ params: Promise.resolve({ course: "im3" }) });
    render(jsx);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/modules/i);
  });

  it("renders standards coverage map heading", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockCoverageData());

    const { default: UnitsPage } = await import("@/app/teacher/[course]/units/page");
    const jsx = await UnitsPage({ params: Promise.resolve({ course: "im3" }) });
    render(jsx);
    expect(screen.getByText(/standards coverage map/i)).toBeInTheDocument();
  });

  it("renders lesson names", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockCoverageData());

    const { default: UnitsPage } = await import("@/app/teacher/[course]/units/page");
    const jsx = await UnitsPage({ params: Promise.resolve({ course: "im3" }) });
    render(jsx);
    expect(screen.getByRole("heading", { name: /intro to quadratics/i })).toBeInTheDocument();
  });

  it("renders learning objectives when present", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockCoverageData());

    const { default: UnitsPage } = await import("@/app/teacher/[course]/units/page");
    const jsx = await UnitsPage({ params: Promise.resolve({ course: "im3" }) });
    render(jsx);
    expect(screen.getByText(/understand quadratics/i)).toBeInTheDocument();
  });

  it("renders preview lesson link", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockCoverageData());

    const { default: UnitsPage } = await import("@/app/teacher/[course]/units/page");
    const jsx = await UnitsPage({ params: Promise.resolve({ course: "im3" }) });
    render(jsx);
    expect(screen.getByRole("link", { name: /preview lesson/i })).toHaveAttribute(
      "href",
      "/teacher/im3/lesson/intro-quadratics",
    );
  });

  it("links all nine modules and shows named coverage, previews and progress for the selected module", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const data = createMockCoverageData();
    data.lessons[0].unitNumber = 5;
    data.standards.push({
      ...data.standards[0],
      standardId: "std3",
      standardCode: "F.IF-3",
      lessons: [{ ...data.standards[0].lessons[0], isPrimary: false }],
    });
    vi.mocked(fetchInternalQuery).mockResolvedValue(data);
    const { default: UnitsPage } = await import("@/app/teacher/[course]/units/page");
    render(
      await UnitsPage({
        params: Promise.resolve({ course: "im3" }),
        searchParams: Promise.resolve({ unit: "5", classId: "period", q: "Sam" }),
      }),
    );
    expect(fetchInternalQuery).toHaveBeenCalledWith("mock", {
      unitNumber: 5,
      userId: "p1",
      courseKey: "im3",
    });
    const nav = within(screen.getByRole("navigation", { name: "Modules" }));
    expect(nav.getAllByRole("link")).toHaveLength(9);
    for (let i = 1; i <= 9; i++) {
      expect(nav.getByRole("link", { name: "Module " + i })).toHaveAttribute(
        "href",
        "/teacher/im3/units?unit=" + i + "&classId=period&q=Sam",
      );
    }
    expect(nav.getByRole("link", { current: "page" })).toHaveTextContent("Module 5");
    expect(screen.getByRole("link", { name: "Lesson progress" })).toHaveAttribute(
      "href",
      "/teacher/gradebook?unit=5&classId=period&q=Sam",
    );
    expect(screen.getByRole("columnheader", { name: /5\.1.*Intro to Quadratics/ })).toBeVisible();
    for (const label of ["Primary", "Secondary", "Not covered"])
      expect(screen.getByRole("cell", { name: label })).toBeVisible();
    expect(screen.getByRole("link", { name: /preview lesson/i })).toHaveAttribute(
      "href",
      "/teacher/im3/lesson/intro-quadratics",
    );
  });

  it.each([
    ["invalid", 1],
    ["0", 1],
    ["10", 9],
  ])("bounds module %s even when no lessons are published", async (unit, expected) => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue({ lessons: [], standards: [] });
    const { default: UnitsPage } = await import("@/app/teacher/[course]/units/page");
    render(
      await UnitsPage({
        params: Promise.resolve({ course: "im3" }),
        searchParams: Promise.resolve({ unit }),
      }),
    );
    expect(fetchInternalQuery).toHaveBeenCalledWith("mock", {
      unitNumber: expected,
      userId: "p1",
      courseKey: "im3",
    });
    expect(screen.getByText(new RegExp("No published lessons.*Module " + expected))).toBeVisible();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("keeps the preview available when no standards are active", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockCoverageData({ standards: [] }));
    const { default: UnitsPage } = await import("@/app/teacher/[course]/units/page");
    render(await UnitsPage({ params: Promise.resolve({ course: "im3" }) }));
    expect(screen.getByText(/No active standards/)).toBeVisible();
    expect(screen.getByRole("link", { name: /preview lesson/i })).toBeVisible();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("handles unavailable coverage without exposing module data", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(null);
    const { default: UnitsPage } = await import("@/app/teacher/[course]/units/page");
    render(await UnitsPage({ params: Promise.resolve({ course: "im3" }) }));
    expect(screen.getByText(/coverage is unavailable/i)).toBeVisible();
    expect(screen.queryByRole("table")).toBeNull();
  });
});

vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
