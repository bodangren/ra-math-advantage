import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GradebookGrid } from "@/components/teacher/GradebookGrid";
import type { GradebookRow } from "@/lib/teacher/gradebook";

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const makeLesson = (orderIndex: number) => ({
  lessonId: `lesson-${orderIndex}`,
  lessonTitle: orderIndex === 11 ? "Unit Test" : `Lesson ${orderIndex}`,
  orderIndex,
  isUnitTest: orderIndex === 11,
});

const makeCell = (
  orderIndex: number,
  color: "green" | "yellow" | "red" | "gray" = "gray",
  masteryLevel: number | null = null,
  completionStatus: "not_started" | "in_progress" | "completed" = "not_started",
) => ({
  lesson: makeLesson(orderIndex),
  completionStatus,
  masteryLevel,
  color,
  independentPractice: null,
  assessment: null,
});

const makeRow = (
  studentId: string,
  displayName: string,
  username: string,
  cells: ReturnType<typeof makeCell>[] = [],
): GradebookRow => ({ studentId, displayName, username, cells });

const lessons = Array.from({ length: 11 }, (_, i) => makeLesson(i + 1));

const twoStudents: GradebookRow[] = [
  makeRow("s1", "Alice Brown", "abrown", [
    makeCell(1, "green", 90, "completed"),
    makeCell(2, "yellow", 60, "in_progress"),
    ...Array.from({ length: 9 }, (_, i) => makeCell(i + 3)),
  ]),
  makeRow("s2", "Zara Ahmed", "zahmed", [
    makeCell(1, "red", 30, "not_started"),
    ...Array.from({ length: 10 }, (_, i) => makeCell(i + 2)),
  ]),
];

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

describe("GradebookGrid rendering", () => {
  it("shows completion without a fraction for work with no points and keeps a real zero", () => {
    const row = makeRow("s1", "Ada", "ada", [makeCell(8), makeCell(9)]);
    const peer = { completed: true, score: 0, maxScore: 0 };
    row.cells[0].independentPractice = peer;
    row.cells[0].assessments = [
      { ...peer, title: "Peer review", activityId: "peer", status: "graded", isWorkbook: false },
      {
        ...peer,
        title: "Quiz",
        activityId: "quiz",
        status: "graded",
        isWorkbook: false,
        maxScore: 5,
      },
    ];
    row.cells[1].assessment = peer;
    render(<GradebookGrid rows={[row]} lessons={[makeLesson(8), makeLesson(9)]} unitNumber={1} />);
    expect(screen.queryAllByText("0/0")).toHaveLength(0);
    expect(screen.getByText("IP")).toBeVisible();
    expect(screen.getByText("0/5")).toBeVisible();
  });

  it("prints all 11 lessons with the student name and marks outside the control layout", () => {
    render(<GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={1} />);
    const table = screen.getByRole("table");
    expect(table).toHaveClass("print:table-fixed", "print:w-full");
    expect(table.parentElement).toHaveClass("relative", "print:overflow-visible");
    expect(screen.getAllByRole("columnheader")).toHaveLength(12);
    expect(screen.getByText("90%").closest("button")).toHaveClass("print:contents");
    expect(screen.getByRole("checkbox").closest("label")).toHaveClass("print:hidden");
    expect(screen.getByText("Alice Brown").closest(".print\\:hidden")).toBeNull();
  });

  it("links the exact submission button from a pending lesson review", () => {
    render(<GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={1} />);
    const link = document.getElementById("review-s2-1");
    expect(link?.tagName).toBe("BUTTON");
    expect(link?.closest("td")).toHaveAttribute(
      "aria-label",
      expect.stringContaining("Zara Ahmed Lesson 1"),
    );
  });
  it.each([
    ["unrecorded", "Not recorded"],
    ["revise", "Try again"],
    ["met", "Meets expectations"],
  ] as const)("shows the %s defense separately from the workbook grade", (defenseStatus, label) => {
    const row = makeRow("s1", "Alice Brown", "abrown", [makeCell(1)]);
    row.cells[0].assessments = [
      {
        activityId: "capstone",
        title: "Investor plan",
        isWorkbook: true,
        status: "graded",
        score: 8,
        maxScore: 10,
        defenseStatus,
      },
    ];
    render(<GradebookGrid rows={[row]} lessons={[makeLesson(1)]} unitNumber={9} />);
    expect(screen.getByText("8/10")).toBeVisible();
    expect(screen.queryByText("Investor plan · 8/10")).toBeNull();
    expect(screen.getByText("Live defense · " + label)).toBeVisible();
    expect(screen.getByText("Live defense · " + label)).toHaveClass("print:not-sr-only");
    expect(screen.getByText("Investor plan ·")).toHaveClass("print:not-sr-only");
    expect(screen.getByRole("button", { name: /Live defense/ })).toHaveAccessibleName(
      expect.stringContaining(label),
    );
    expect(screen.queryByText(/80%/)).toBeNull();
  });
  it("displays the server grade when refreshed rows arrive", () => {
    const { rerender } = render(
      <GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={1} />,
    );
    const refreshed = twoStudents.map((row) => ({
      ...row,
      cells: row.cells.map((cell) => ({
        ...cell,
        assessment:
          row.studentId === "s1" && cell.lesson.orderIndex === 4
            ? { completed: true, score: 3, maxScore: 4 }
            : null,
      })),
    }));
    rerender(<GradebookGrid rows={refreshed} lessons={lessons} unitNumber={1} />);
    expect(screen.getByText("3/4")).toBeVisible();
  });

  it.each([1, 11])("shows each assessment's grade or review status in lesson %i", (order) => {
    const row = {
      ...twoStudents[0],
      cells: [
        {
          ...makeCell(order),
          assessments: [
            {
              activityId: "wb",
              title: "Ledger",
              status: "submitted" as const,
              isWorkbook: true,
              score: null,
              maxScore: null,
            },
            {
              activityId: "quiz",
              title: "Journal quiz",
              status: "graded" as const,
              isWorkbook: false,
              passingScore: 70,
              score: 0,
              maxScore: 7,
            },
          ],
        },
      ],
    };
    render(<GradebookGrid rows={[row]} lessons={[makeLesson(order)]} unitNumber={1} />);
    expect(screen.getByText("0/7")).toBeVisible();
    expect(screen.queryByText("—")).toBeNull();
    expect(screen.getByRole("cell")).toHaveClass("bg-red-100");
    expect(screen.getByRole("button", { name: /Pending teacher review/ })).toHaveAccessibleName(
      expect.stringContaining("0/7"),
    );
    expect(screen.getByText(/Red = below the passing score/i)).toBeVisible();
    expect(screen.getByText(/independent practice/i)).toBeVisible();
  });

  it.each([
    [70, false],
    [80, true],
    [undefined, false],
  ] as const)(
    "uses the published %s percent threshold on the graded attempt",
    (passingScore, failed) => {
      const row = makeRow("s1", "Ada", "ada", [makeCell(11, "green", 90, "completed")]);
      row.cells[0].assessments = [
        {
          activityId: "quiz",
          title: "Income",
          status: "graded",
          isWorkbook: false,
          score: 7,
          maxScore: 10,
          passingScore,
        },
      ];
      render(<GradebookGrid rows={[row]} lessons={[makeLesson(11)]} unitNumber={1} />);
      const cell = screen.getByRole("cell");
      expect(cell.classList.contains("bg-red-100")).toBe(failed);
      expect(cell.textContent).not.toContain("90%");
      expect(screen.getByRole("button", { name: /Ada.*7\/10/ })).toBeVisible();
    },
  );

  it("filters for teacher decisions, including an explanation and a missing defense", async () => {
    const user = userEvent.setup();
    const rows = ["Ada", "Lee", "Max", "Jo"].map((name) =>
      makeRow(name, name, name, [makeCell(1)]),
    );
    rows[0].cells[0].independentPractice = {
      completed: true,
      score: null,
      maxScore: null,
      pendingReview: true,
    };
    const item = {
      activityId: "book",
      title: "Plan",
      isWorkbook: true,
      status: "graded" as const,
      score: 7,
      maxScore: 10,
    };
    rows[1].cells[0].assessments = [{ ...item, defenseStatus: "unrecorded" }];
    rows[2].cells[0].assessments = [{ ...item, status: "submitted", score: 8 }];
    rows[3].cells[0].assessments = [{ ...item, defenseStatus: "met" }];
    const view = render(<GradebookGrid rows={rows} lessons={[makeLesson(1)]} unitNumber={1} />);
    const filter = screen.getByRole("checkbox", { name: "Needs review" });
    await user.click(filter);
    expect(screen.getAllByRole("rowheader")).toHaveLength(3);
    expect(screen.queryByText("Jo")).toBeNull();
    expect(screen.queryByText("8/10")).toBeNull();
    await user.click(screen.getByRole("button", { name: /Max.*Pending teacher review/ }));
    const dialog = screen.getByRole("dialog");
    rows[2].cells[0].assessments = [{ ...item, hasPendingWorkbook: true }];
    view.rerender(<GradebookGrid rows={rows.slice(2)} lessons={[makeLesson(1)]} unitNumber={1} />);
    expect(screen.getByRole("button", { name: /Max.*Pending teacher review/ })).toHaveTextContent(
      "7/10",
    );
    rows[2].cells[0].assessments = [item];
    view.rerender(<GradebookGrid rows={rows.slice(2)} lessons={[makeLesson(1)]} unitNumber={1} />);
    expect(dialog).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("No work needs review");
    await user.click(screen.getByRole("button", { name: "Close submission detail" }));
    expect(dialog).not.toBeInTheDocument();
    expect(filter).toHaveFocus();
    await user.click(filter);
    expect(screen.getByText("Jo")).toBeVisible();
  });

  it("moves focus to the filter if the grade arrives after the teacher closes the dialog", async () => {
    const user = userEvent.setup();
    const row = makeRow("s1", "Ada", "ada", [makeCell(1)]);
    row.cells[0].assessments = [
      {
        activityId: "book",
        title: "Plan",
        isWorkbook: true,
        status: "submitted",
        score: null,
        maxScore: 10,
      },
    ];
    const grid = () => <GradebookGrid rows={[row]} lessons={[makeLesson(1)]} unitNumber={1} />;
    const view = render(grid());
    const filter = screen.getByRole("checkbox", { name: "Needs review" });
    await user.click(filter);
    const opener = screen.getByRole("button", { name: /Ada.*Pending teacher review/ });
    await user.click(opener);
    await user.click(screen.getByRole("button", { name: "Close submission detail" }));
    expect(opener).toHaveFocus();
    row.cells[0].assessments = [];
    view.rerender(grid());
    expect(filter).toHaveFocus();
  });

  it("links each student to the correct record and keeps account actions separate", async () => {
    const user = userEvent.setup();
    render(<GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={1} />);
    const first = screen.getByRole("link", { name: "Alice Brown" });
    expect(first).toHaveAttribute("href", "/teacher/students/s1");
    expect(screen.getByRole("link", { name: "Zara Ahmed" })).toHaveAttribute(
      "href",
      "/teacher/students/s2",
    );
    first.focus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Actions for Alice Brown" })).toHaveFocus();
  });

  it("renders a column header for each lesson", () => {
    render(<GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={1} />);
    // L1–L10
    for (let i = 1; i <= 10; i++) {
      expect(screen.getByText(`L${i}`)).toBeInTheDocument();
    }
  });

  it("renders the unit test column header distinctly", () => {
    render(<GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={1} />);
    expect(screen.getByText("Unit Test")).toBeInTheDocument();
  });

  it("links lesson headers to the teacher lesson drill-down route", () => {
    render(<GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={3} />);

    expect(screen.getByRole("link", { name: "L1" })).toHaveAttribute(
      "href",
      "/teacher/units/3/lessons/lesson-1",
    );
    expect(screen.getByRole("link", { name: "Unit Test" })).toHaveAttribute(
      "href",
      "/teacher/units/3/lessons/lesson-11",
    );
  });

  it("shows mastery percentage in a cell when available", () => {
    render(<GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={1} />);
    expect(screen.getByText("90%")).toBeInTheDocument();
    expect(screen.getByText("60%")).toBeInTheDocument();
  });

  it("shows an em-dash when no mastery data", () => {
    render(<GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={1} />);
    // Several cells have null mastery; there should be multiple em-dashes
    const dashes = screen.getAllByText("—");
    expect(dashes.length).toBeGreaterThan(0);
  });

  it("shows empty state when no rows are provided", () => {
    render(<GradebookGrid rows={[]} lessons={lessons} unitNumber={1} />);
    expect(screen.getByText(/no students/i)).toBeInTheDocument();
  });

  it("shows empty state when lessons array is empty", () => {
    render(<GradebookGrid rows={twoStudents} lessons={[]} unitNumber={1} />);
    expect(screen.getByText(/no lessons/i)).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Color contract
// ---------------------------------------------------------------------------

describe("GradebookGrid color contract", () => {
  it("applies green class for a completed cell", () => {
    const rows = [makeRow("s1", "Alice", "alice", [makeCell(1, "green", 90, "completed")])];
    render(<GradebookGrid rows={rows} lessons={[makeLesson(1)]} unitNumber={1} />);
    const cell = screen.getByRole("cell", { name: /lesson 1.*completed/i });
    expect(cell).toHaveClass("bg-green-100");
  });

  it("applies yellow class for an in-progress cell", () => {
    const rows = [makeRow("s1", "Alice", "alice", [makeCell(1, "yellow", 60, "in_progress")])];
    render(<GradebookGrid rows={rows} lessons={[makeLesson(1)]} unitNumber={1} />);
    const cell = screen.getByRole("cell", { name: /lesson 1.*in progress/i });
    expect(cell).toHaveClass("bg-yellow-100");
  });

  it("applies red class for a cell that needs attention", () => {
    const rows = [makeRow("s1", "Alice", "alice", [makeCell(1, "red", 30, "not_started")])];
    render(<GradebookGrid rows={rows} lessons={[makeLesson(1)]} unitNumber={1} />);
    const cell = screen.getByRole("cell", { name: /lesson 1.*needs attention/i });
    expect(cell).toHaveClass("bg-red-100");
  });

  it("applies muted class for a gray (no data) cell", () => {
    const rows = [makeRow("s1", "Alice", "alice", [makeCell(1, "gray", null, "not_started")])];
    render(<GradebookGrid rows={rows} lessons={[makeLesson(1)]} unitNumber={1} />);
    const cell = screen.getByRole("cell", { name: /lesson 1.*not started/i });
    expect(cell).toHaveClass("bg-muted/30");
  });
});

// ---------------------------------------------------------------------------
// Sorting
// ---------------------------------------------------------------------------

describe("GradebookGrid sorting", () => {
  // Need at least one lesson so the table (not the empty-state) renders
  const oneLesson = [makeLesson(1)];

  const unsortedRows: GradebookRow[] = [
    makeRow("s3", "Zara Ahmed", "zahmed"),
    makeRow("s1", "Alice Brown", "abrown"),
    makeRow("s2", "Mike Chen", "mchen"),
  ];

  it("renders students sorted by display name by default", () => {
    render(<GradebookGrid rows={unsortedRows} lessons={oneLesson} unitNumber={1} />);
    const names = screen.getAllByRole("rowheader").map((th) => th.textContent?.trim());
    expect(names[0]).toContain("Alice Brown");
    expect(names[1]).toContain("Mike Chen");
    expect(names[2]).toContain("Zara Ahmed");
  });

  it("toggles sort direction when name header is clicked", async () => {
    const user = userEvent.setup();
    render(<GradebookGrid rows={unsortedRows} lessons={oneLesson} unitNumber={1} />);

    const sortBtn = screen.getByRole("button", { name: /sort by student name/i });
    await user.click(sortBtn);

    const names = screen.getAllByRole("rowheader").map((th) => th.textContent?.trim());
    expect(names[0]).toContain("Zara Ahmed");
    expect(names[2]).toContain("Alice Brown");
  });
});

// ---------------------------------------------------------------------------
// Accessibility
// ---------------------------------------------------------------------------

describe("GradebookGrid accessibility", () => {
  it("has an accessible table label", () => {
    render(<GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={1} />);
    expect(screen.getByRole("table", { name: /gradebook/i })).toBeInTheDocument();
  });

  it('uses th scope="row" for student name cells', () => {
    render(<GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={1} />);
    const rowHeaders = screen.getAllByRole("rowheader");
    expect(rowHeaders.length).toBe(twoStudents.length);
  });

  it('uses th scope="col" for lesson column headers', () => {
    render(<GradebookGrid rows={twoStudents} lessons={lessons} unitNumber={1} />);
    const colHeaders = screen.getAllByRole("columnheader");
    // Student name header + 11 lesson headers
    expect(colHeaders.length).toBe(12);
  });

  it("each data cell has an aria-label describing student and lesson", () => {
    render(<GradebookGrid rows={[twoStudents[0]]} lessons={[makeLesson(1)]} unitNumber={1} />);
    const cell = screen.getByRole("cell", { name: /alice brown.*lesson 1/i });
    expect(cell).toBeInTheDocument();
  });
});

it("shows weekly headings, approved points and a pending reflection in the capstone only", async () => {
  const weeks = Array.from({ length: 13 }, (_, i) => ({
    ...makeLesson(i + 1),
    isUnitTest: false,
    lessonTitle: "Week " + (i + 1),
  }));
  const row = makeRow("s1", "Alice Brown", "abrown");
  row.cells = weeks.map((week) => ({ ...makeCell(week.orderIndex), lesson: week }));
  row.capstone = {
    formative: 134.5,
    plan: (17 * 25) / 24,
    presentation: 9,
    final: (134.5 * 60) / 142 + (17 * 25) / 24 + 9,
    missingReflection: false,
  };
  const { rerender } = render(<GradebookGrid rows={[row]} lessons={weeks} unitNumber={9} />);
  expect(screen.getByRole("link", { name: "Week 11" })).toBeVisible();
  expect(screen.queryByText("Unit Test")).toBeNull();
  expect(screen.getByText("134.5/142")).toBeVisible();
  expect(screen.getByText("17.71/25")).toBeVisible();
  expect(screen.getByText("9/15")).toBeVisible();
  expect(screen.getByText(row.capstone.final!.toFixed(2) + "%")).toBeVisible();
  expect(screen.getByText(/In Week 12, count only the reflection/)).toBeVisible();
  row.capstone = { ...row.capstone, formative: null, final: null, missingReflection: true };
  rerender(<GradebookGrid rows={[row]} lessons={weeks} unitNumber={9} />);
  expect(screen.getByText("Score the Week 12 reflection.")).toBeVisible();
  expect(screen.getByText("Pending")).toBeVisible();
  await userEvent.setup().click(screen.getByRole("checkbox", { name: "Needs review" }));
  expect(screen.getByRole("button", { name: /Alice Brown Week 12 — needs review/ })).toBeVisible();
});
