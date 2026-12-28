import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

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

const createMockGradebookData = (overrides = {}) => ({
  rows: [
    {
      studentId: "s1",
      displayName: "Alice Johnson",
      username: "alice",
      cells: [
        {
          lesson: {
            lessonId: "l1",
            lessonTitle: "Intro to Quadratics",
            orderIndex: 1,
            isUnitTest: false,
          },
          completionStatus: "completed" as const,
          masteryLevel: 95,
          color: "green" as const,
        },
        {
          lesson: {
            lessonId: "l2",
            lessonTitle: "Graphing Quadratics",
            orderIndex: 2,
            isUnitTest: false,
          },
          completionStatus: "in_progress" as const,
          masteryLevel: 70,
          color: "yellow" as const,
        },
        {
          lesson: {
            lessonId: "l3",
            lessonTitle: "Factoring Quadratics",
            orderIndex: 3,
            isUnitTest: false,
          },
          completionStatus: "not_started" as const,
          masteryLevel: null,
          color: "gray" as const,
        },
        {
          lesson: {
            lessonId: "l4",
            lessonTitle: "Solving Quadratics",
            orderIndex: 4,
            isUnitTest: false,
          },
          completionStatus: "completed" as const,
          masteryLevel: 45,
          color: "green" as const,
        },
        {
          lesson: {
            lessonId: "l5",
            lessonTitle: "Quadratic Formula",
            orderIndex: 5,
            isUnitTest: false,
          },
          completionStatus: "not_started" as const,
          masteryLevel: 30,
          color: "red" as const,
        },
        {
          lesson: { lessonId: "l6", lessonTitle: "Applications", orderIndex: 6, isUnitTest: false },
          completionStatus: "in_progress" as const,
          masteryLevel: 85,
          color: "green" as const,
        },
        {
          lesson: { lessonId: "l7", lessonTitle: "Review", orderIndex: 7, isUnitTest: false },
          completionStatus: "not_started" as const,
          masteryLevel: null,
          color: "gray" as const,
        },
        {
          lesson: { lessonId: "l8", lessonTitle: "Unit Test", orderIndex: 11, isUnitTest: true },
          completionStatus: "not_started" as const,
          masteryLevel: null,
          color: "gray" as const,
        },
      ],
    },
    {
      studentId: "s2",
      displayName: "Bob Smith",
      username: "bob",
      cells: [
        {
          lesson: {
            lessonId: "l1",
            lessonTitle: "Intro to Quadratics",
            orderIndex: 1,
            isUnitTest: false,
          },
          completionStatus: "completed" as const,
          masteryLevel: 80,
          color: "green" as const,
        },
        {
          lesson: {
            lessonId: "l2",
            lessonTitle: "Graphing Quadratics",
            orderIndex: 2,
            isUnitTest: false,
          },
          completionStatus: "completed" as const,
          masteryLevel: 75,
          color: "green" as const,
        },
        {
          lesson: {
            lessonId: "l3",
            lessonTitle: "Factoring Quadratics",
            orderIndex: 3,
            isUnitTest: false,
          },
          completionStatus: "in_progress" as const,
          masteryLevel: 50,
          color: "yellow" as const,
        },
        {
          lesson: {
            lessonId: "l4",
            lessonTitle: "Solving Quadratics",
            orderIndex: 4,
            isUnitTest: false,
          },
          completionStatus: "not_started" as const,
          masteryLevel: 20,
          color: "red" as const,
        },
        {
          lesson: {
            lessonId: "l5",
            lessonTitle: "Quadratic Formula",
            orderIndex: 5,
            isUnitTest: false,
          },
          completionStatus: "not_started" as const,
          masteryLevel: null,
          color: "gray" as const,
        },
        {
          lesson: { lessonId: "l6", lessonTitle: "Applications", orderIndex: 6, isUnitTest: false },
          completionStatus: "not_started" as const,
          masteryLevel: null,
          color: "gray" as const,
        },
        {
          lesson: { lessonId: "l7", lessonTitle: "Review", orderIndex: 7, isUnitTest: false },
          completionStatus: "not_started" as const,
          masteryLevel: null,
          color: "gray" as const,
        },
        {
          lesson: { lessonId: "l8", lessonTitle: "Unit Test", orderIndex: 11, isUnitTest: true },
          completionStatus: "not_started" as const,
          masteryLevel: null,
          color: "gray" as const,
        },
      ],
    },
  ],
  lessons: [
    { lessonId: "l1", lessonTitle: "Intro to Quadratics", orderIndex: 1, isUnitTest: false },
    { lessonId: "l2", lessonTitle: "Graphing Quadratics", orderIndex: 2, isUnitTest: false },
    { lessonId: "l3", lessonTitle: "Factoring Quadratics", orderIndex: 3, isUnitTest: false },
    { lessonId: "l4", lessonTitle: "Solving Quadratics", orderIndex: 4, isUnitTest: false },
    { lessonId: "l5", lessonTitle: "Quadratic Formula", orderIndex: 5, isUnitTest: false },
    { lessonId: "l6", lessonTitle: "Applications", orderIndex: 6, isUnitTest: false },
    { lessonId: "l7", lessonTitle: "Review", orderIndex: 7, isUnitTest: false },
    { lessonId: "l8", lessonTitle: "Unit Test", orderIndex: 11, isUnitTest: true },
  ],
  ...overrides,
});

vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: vi.fn(),
  internal: { teacher: { getTeacherGradebookData: "mock" } },
}));

vi.mock("next/navigation", () => ({
  useSearchParams: vi.fn().mockReturnValue({ get: vi.fn().mockReturnValue("1") }),
}));

describe("GradebookPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it.each(["first read", "later read", "unavailable report", "changed roster"])(
    "offers a filtered retry without showing partial progress (%s)",
    async (failure) => {
      const { fetchInternalQuery } = await import("@/lib/convex/server");
      const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
      const query = vi.mocked(fetchInternalQuery);
      const data = createMockGradebookData();
      const page = { ...data, reportStudentIds: ["s1", "s2"], reportVersionIds: ["v1"] };
      const later = failure === "later read" || failure === "changed roster";
      if (later) query.mockResolvedValueOnce({ ...page, rows: [data.rows[0]] });
      if (failure === "changed roster") {
        query.mockResolvedValueOnce({ ...page, reportStudentIds: ["s1", "s3"] });
      } else if (failure === "unavailable report") {
        query.mockResolvedValueOnce(null);
      } else {
        query.mockRejectedValueOnce(new Error("Request timed out"));
      }

      const searchParams = Promise.resolve({ unit: "4", classId: "one", q: "A & B" });
      render(await GradebookPage({ searchParams }));
      expect(query).toHaveBeenCalledTimes(later ? 2 : 1);
      expect(screen.getByRole("alert")).toHaveTextContent("Lesson progress is unavailable.");
      expect(screen.getByRole("link", { name: "Try again" })).toHaveAttribute(
        "href",
        "/teacher/gradebook?unit=4&classId=one&q=A+%26+B",
      );
      expect(screen.queryByRole("table")).not.toBeInTheDocument();
      expect(screen.queryByText("Alice Johnson")).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Export CSV" })).not.toBeInTheDocument();
    },
  );

  it("leaves a teacher login redirect to the session check", async () => {
    const { requireTeacherSessionClaims } = await import("@/lib/auth/server");
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
    const redirect = new Error("NEXT_REDIRECT");
    vi.mocked(requireTeacherSessionClaims).mockRejectedValueOnce(redirect);
    await expect(GradebookPage({ searchParams: Promise.resolve({}) })).rejects.toBe(redirect);
    expect(fetchInternalQuery).not.toHaveBeenCalled();
  });

  it("distinguishes matching names across pages in the roster and each lesson link", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
    const data = createMockGradebookData();
    const other = { ...data.rows[0], studentId: "s3", username: "alice2" };
    const page = { ...data, reportStudentIds: ["s1", "s2", "s3"], reportVersionIds: ["v1"] };
    vi.mocked(fetchInternalQuery)
      .mockResolvedValueOnce(page)
      .mockResolvedValueOnce({ ...page, rows: [other] });

    render(await GradebookPage({ searchParams: Promise.resolve({ unit: "1" }) }));
    for (const [name, id] of [
      ["Alice Johnson (alice)", "s1"],
      ["Alice Johnson (alice2)", "s3"],
      ["Bob Smith", "s2"],
    ]) {
      const student = screen.getByRole("link", { name });
      expect(student).toHaveTextContent(name);
      expect(student).toHaveAttribute("href", `/teacher/students?id=${id}`);
      expect(
        screen.getByRole("link", { name: `Review Intro to Quadratics for ${name}, Completed` }),
      ).toHaveAttribute("href", `/teacher/students?id=${id}&reviewLesson=l1#lesson-responses`);
    }
  });

  it("names the lesson progress table", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockGradebookData());

    const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
    const jsx = await GradebookPage({ searchParams: Promise.resolve({ unit: "1" }) });
    render(jsx);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Lesson progress$/i);
  });

  it("renders 5 student rows and 8 lesson columns", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const data = createMockGradebookData();
    vi.mocked(fetchInternalQuery).mockResolvedValue(data);

    const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
    const jsx = await GradebookPage({ searchParams: Promise.resolve({ unit: "1" }) });
    render(jsx);

    expect(screen.getByText("Alice Johnson")).toBeInTheDocument();
    expect(screen.getByText("Bob Smith")).toBeInTheDocument();

    expect(screen.getByText("Intro to Quadratics")).toBeInTheDocument();
    expect(screen.getByText("Graphing Quadratics")).toBeInTheDocument();
    expect(screen.getByText("Factoring Quadratics")).toBeInTheDocument();
    expect(screen.getByText("Solving Quadratics")).toBeInTheDocument();
    expect(screen.getByText("Quadratic Formula")).toBeInTheDocument();
    expect(screen.getByText("Applications")).toBeInTheDocument();
    expect(screen.getByText("Review")).toBeInTheDocument();
    expect(screen.getByText("Unit Test")).toBeInTheDocument();
  });

  it("opens the selected student's lesson responses for each phase status", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const data = createMockGradebookData();
    vi.mocked(fetchInternalQuery).mockResolvedValue(data);

    const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
    render(await GradebookPage({ searchParams: Promise.resolve({ unit: "5" }) }));

    const links = screen.getAllByTestId("teacher-gradebook-cell");
    expect(links[0]).toHaveAccessibleName(
      "Review Intro to Quadratics for Alice Johnson, Completed",
    );
    expect(links[2]).toHaveAccessibleName(
      "Review Factoring Quadratics for Alice Johnson, Not Started",
    );
    expect(links.map((link) => link.getAttribute("href"))).toEqual(
      data.rows.flatMap((row) =>
        row.cells.map(
          ({ lesson }) =>
            `/teacher/students?id=${row.studentId}&reviewLesson=${lesson.lessonId}#lesson-responses`,
        ),
      ),
    );
  });

  it("shows progress and links to separate scores by standard", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockGradebookData());
    const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
    render(await GradebookPage({ searchParams: Promise.resolve({ unit: "1" }) }));
    const links = screen.getAllByTestId("teacher-gradebook-cell");
    expect(links[0]).toHaveTextContent("Completed");
    expect(links[1]).toHaveTextContent("In Progress");
    expect(links[4]).toHaveTextContent("Not Started");
    expect(screen.queryByText(/\d+%/)).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Scores by standard" })).toHaveAttribute(
      "href",
      "/teacher/im3/competency",
    );
  });

  it("exports phase status for each lesson without copying a standard score", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue(createMockGradebookData());
    const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
    render(await GradebookPage({ searchParams: Promise.resolve({ unit: "1" }) }));
    const download = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    const create = vi.fn((_blob: Blob) => "blob:gradebook");
    vi.stubGlobal(
      "URL",
      class extends URL {
        static createObjectURL = create;
        static revokeObjectURL = vi.fn();
      },
    );
    try {
      fireEvent.click(screen.getByRole("button", { name: /export csv/i }));
      const reader = new FileReader();
      const contents = new Promise<string>((resolve, reject) => {
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(reader.error);
      });
      reader.readAsText(create.mock.calls[0]![0]);
      const [head, row] = (await contents).split("\n");
      expect(head).toContain("Intro to Quadratics (Status)");
      expect(row).toContain("Alice Johnson,alice,Completed,In Progress,Not Started");
      expect(row).not.toContain("95");
    } finally {
      download.mockRestore();
      vi.unstubAllGlobals();
    }
  });

  it("renders color-coded cells using cellBgClass", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const data = createMockGradebookData();
    vi.mocked(fetchInternalQuery).mockResolvedValue(data);

    const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
    const jsx = await GradebookPage({ searchParams: Promise.resolve({ unit: "1" }) });
    render(jsx);

    const greenCells = document.querySelectorAll(".bg-green-100");
    expect(greenCells.length).toBeGreaterThan(0);
  });

  it("renders student name as link to student detail", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const data = createMockGradebookData();
    vi.mocked(fetchInternalQuery).mockResolvedValue(data);

    const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
    const jsx = await GradebookPage({ searchParams: Promise.resolve({ unit: "1" }) });
    render(jsx);

    const link = screen.getByRole("link", { name: "Alice Johnson" });
    expect(link).toHaveAttribute("href", "/teacher/students?id=s1");
  });

  it("renders unit selector with correct number of units", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    const data = createMockGradebookData();
    vi.mocked(fetchInternalQuery).mockResolvedValue(data);

    const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
    const jsx = await GradebookPage({ searchParams: Promise.resolve({ unit: "1" }) });
    render(jsx);

    const unitButtons = screen.getAllByRole("link", { name: /^Module \d+$/ });
    expect(unitButtons.length).toBe(9);
  });

  it("does not report missing students for a module without lessons", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValueOnce({ rows: [], lessons: [] });
    const { default: Page } = await import("@/app/teacher/gradebook/page");
    render(await Page({ searchParams: Promise.resolve({ unit: "2", q: "Al" }) }));
    expect(screen.getByText("No published lessons are available for Module 2.")).toBeVisible();
    expect(screen.queryByText(/No students/)).toBeNull();
  });

  it("shows no data message when rows are empty", async () => {
    const { fetchInternalQuery } = await import("@/lib/convex/server");
    vi.mocked(fetchInternalQuery).mockResolvedValue({
      rows: [],
      lessons: createMockGradebookData().lessons,
    });

    const { default: GradebookPage } = await import("@/app/teacher/gradebook/page");
    const jsx = await GradebookPage({ searchParams: Promise.resolve({ unit: "1" }) });
    render(jsx);

    expect(screen.getByText(/No students are enrolled/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Add students" })).toHaveAttribute(
      "href",
      "/teacher/classes",
    );
    expect(screen.getByRole("link", { name: "Module 1" })).toHaveAttribute("aria-current", "page");
  });
});

it("numbers lessons by module and order and keeps the whole title visible without a tooltip", async () => {
  const { fetchInternalQuery } = await import("@/lib/convex/server");
  const { default: Page } = await import("@/app/teacher/gradebook/page");
  vi.mocked(fetchInternalQuery).mockResolvedValueOnce(
    createMockGradebookData({ classes: [{ id: "one", name: "Morning" }] }),
  );
  render(await Page({ searchParams: Promise.resolve({ unit: "5", classId: "one", q: "Al" }) }));
  expect(fetchInternalQuery).toHaveBeenCalledWith("mock", {
    userId: "p1",
    reportStart: 0,
    unitNumber: 5,
    classId: "one",
    q: "Al",
    now: expect.any(Number),
  });
  expect(screen.getByRole("columnheader", { name: /5\.11.*Unit Test/ })).toBeVisible();
  expect(screen.getByText("Intro to Quadratics")).not.toHaveClass("truncate");
  expect(screen.getByRole("region", { name: "Lesson progress" })).toHaveAttribute("tabindex", "0");
  expect(screen.getByRole("link", { name: "Module 2" })).toHaveAttribute(
    "href",
    "/teacher/gradebook?unit=2&classId=one&q=Al",
  );
  expect(screen.getByRole("link", { name: "Scores by standard" })).toHaveAttribute(
    "href",
    "/teacher/im3/competency?classId=one&q=Al",
  );
  expect(screen.getAllByTestId("teacher-gradebook-cell")[0]).toHaveAttribute(
    "href",
    "/teacher/students?id=s1&reviewLesson=l1&classId=one&q=Al#lesson-responses",
  );
});
vi.mock("@/lib/courses/catalog", () => import("@/__tests__/fixtures/course-catalog"));
