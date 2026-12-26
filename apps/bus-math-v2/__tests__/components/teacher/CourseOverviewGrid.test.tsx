import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CourseOverviewGrid } from "@/components/teacher/CourseOverviewGrid";
import type { CourseOverviewRow, UnitColumn } from "@/lib/teacher/course-overview";

const units: UnitColumn[] = [{ unitNumber: 1 }, { unitNumber: 2 }, { unitNumber: 3 }];

const rows: CourseOverviewRow[] = [
  {
    studentId: "s1",
    displayName: "Alice Brown",
    username: "abrown",
    cells: [
      { unitNumber: 1, avgMastery: 90, color: "green" },
      { unitNumber: 2, avgMastery: 60, color: "yellow" },
      { unitNumber: 3, avgMastery: null, color: "gray" },
    ],
  },
  {
    studentId: "s2",
    displayName: "Zara Ahmed",
    username: "zahmed",
    cells: [
      { unitNumber: 1, avgMastery: 40, color: "red" },
      { unitNumber: 2, avgMastery: null, color: "gray" },
      { unitNumber: 3, avgMastery: null, color: "gray" },
    ],
  },
];

describe("CourseOverviewGrid rendering", () => {
  it("fits the complete course table on paper and hides the review filter and skill links", () => {
    const course = Array.from({ length: 9 }, (_, index) => ({ unitNumber: index + 1 }));
    render(<CourseOverviewGrid rows={[rows[0]]} units={course} />);
    const table = screen.getByRole("table");
    expect(table).toHaveClass("print:table-fixed", "print:w-full");
    expect(table.parentElement).toHaveClass("print:overflow-visible");
    expect(screen.getAllByRole("columnheader")).toHaveLength(10);
    expect(screen.getByRole("checkbox").closest("label")).toHaveClass("print:hidden");
    expect(screen.getAllByRole("link", { name: /Skill progress/ })[0]).toHaveClass("print:hidden");
    expect(screen.getByText("90%").closest(".print\\:hidden")).toBeNull();
  });

  it("links each student to the correct record and keeps account actions separate", async () => {
    const user = userEvent.setup();
    render(<CourseOverviewGrid rows={rows} units={units} />);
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

  it("shows new and renamed students when the roster refreshes", () => {
    const view = render(<CourseOverviewGrid rows={[rows[0]]} units={units} />);
    view.rerender(
      <CourseOverviewGrid
        rows={[
          { ...rows[0], displayName: "Alice Lee" },
          { ...rows[1], displayName: " " },
        ]}
        units={units}
      />,
    );
    expect(screen.getByRole("link", { name: "Alice Lee" })).toHaveAttribute(
      "href",
      "/teacher/students/s1",
    );
    expect(screen.getByRole("link", { name: "zahmed" })).toHaveAttribute(
      "href",
      "/teacher/students/s2",
    );
    expect(screen.queryByText("Alice Brown")).not.toBeInTheDocument();
  });

  it("renders a column header for each unit", () => {
    render(<CourseOverviewGrid rows={rows} units={units} />);
    expect(screen.getByText("Unit 1")).toBeInTheDocument();
    expect(screen.getByText("Unit 2")).toBeInTheDocument();
    expect(screen.getByText("Unit 3")).toBeInTheDocument();
  });

  it("unit column headers are links to the unit gradebook", () => {
    render(<CourseOverviewGrid rows={rows} units={units} />);
    // Use exact name to target only the column header link (cell links have
    // aria-labels like "Alice Brown Unit 1 — completed" which also match /unit 1/i)
    const link = screen.getByRole("link", { name: "Unit 1" });
    expect(link).toHaveAttribute("href", "/teacher/units/1");
  });

  it("shows mastery % in cells that have data", () => {
    render(<CourseOverviewGrid rows={rows} units={units} />);
    expect(screen.getByText("90%")).toBeInTheDocument();
    expect(screen.getByText("60%")).toBeInTheDocument();
    expect(screen.getByText("40%")).toBeInTheDocument();
  });

  it("shows completed lessons and pending attempts without implying a grade or skill credit", () => {
    const cell = {
      ...rows[0].cells[2],
      completedLessons: 2,
      totalLessons: 11,
      pendingWorkbooks: 1,
      scores: [],
    };
    render(<CourseOverviewGrid rows={[{ ...rows[0], cells: [cell] }]} units={[units[2]]} />);
    expect(screen.getByText("2 of 11 lessons complete")).toBeVisible();
    expect(screen.getByText("1 workbook pending")).toBeVisible();
    expect(screen.getByText("No scores yet")).toBeVisible();
    expect(
      screen.getByRole("link", { name: /Skill progress for Alice Brown.*Unit 3/i }),
    ).toHaveAttribute("href", "/teacher/skills?unit=3&studentId=s1");
    expect(screen.queryByText("—")).toBeNull();
  });

  it("labels standard averages separately from individual final scores and supports new server data", () => {
    const view = render(<CourseOverviewGrid rows={rows} units={[units[0]]} />);
    const cell = {
      ...rows[0].cells[0],
      completedLessons: 1,
      totalLessons: 11,
      pendingWorkbooks: 0,
      scores: [{ title: "Net income", score: 0, maxScore: 7 }],
    };
    view.rerender(<CourseOverviewGrid rows={[{ ...rows[0], cells: [cell] }]} units={[units[0]]} />);
    expect(screen.getByText("Net income: 0/7")).toBeInTheDocument();
    expect(screen.getByText("1 final score", { selector: "span" })).toHaveClass(
      "hidden",
      "print:block",
    );
    expect(screen.getByText("Net income: 0/7").closest("details")).not.toHaveAttribute("open");
    expect(screen.getByText(/Open a score list/)).toHaveClass("print:hidden");
    expect(screen.getByText(/Standard average/)).toHaveTextContent("90%");
    expect(screen.queryByText(/Zara/)).toBeNull();
  });

  it("finds a pending workbook, a missing defense and an explanation without counting low scores", async () => {
    const user = userEvent.setup();
    const cells = [
      { pendingWorkbooks: 1 },
      { defenseStatus: "unrecorded" as const },
      { pendingExplanation: true },
      { scores: [{ title: "Unit test", score: 0, maxScore: 7, passingScore: 80 }] },
    ];
    const students = cells.map((cell, index) => ({
      ...rows[0],
      studentId: String(index),
      displayName: "Student " + index,
      cells: [{ ...rows[0].cells[0], ...cell }],
    }));
    const view = render(<CourseOverviewGrid rows={students} units={[units[0]]} />);
    expect(screen.getByText("Unit test: 0/7")).toHaveClass("text-red-800");
    expect(screen.getByText(/Defense not recorded/)).toBeVisible();
    expect(screen.getByText(/Explanation pending/)).toBeVisible();
    const filter = screen.getByRole("checkbox", { name: "Needs review" });
    await user.click(filter);
    expect(screen.getAllByRole("rowheader")).toHaveLength(3);
    expect(screen.queryByText("Student 3")).toBeNull();
    view.rerender(<CourseOverviewGrid rows={[students[3]]} units={[units[0]]} />);
    expect(screen.getByRole("status")).toHaveTextContent("No work needs review");
  });
  it("shows empty state when no rows", () => {
    render(<CourseOverviewGrid rows={[]} units={units} />);
    expect(screen.getByText(/no students/i)).toBeInTheDocument();
  });

  it("shows empty state when no units", () => {
    render(<CourseOverviewGrid rows={rows} units={[]} />);
    expect(screen.getByText(/no units/i)).toBeInTheDocument();
  });

  it("labels the capstone column distinctly instead of Unit 9", () => {
    render(
      <CourseOverviewGrid
        rows={[
          {
            studentId: "s1",
            displayName: "Alice Brown",
            username: "abrown",
            cells: [{ unitNumber: 9, avgMastery: 88, color: "green" }],
          },
        ]}
        units={[{ unitNumber: 9 }]}
      />,
    );

    expect(screen.getByRole("link", { name: "Capstone" })).toHaveAttribute(
      "href",
      "/teacher/units/9",
    );
    expect(screen.queryByRole("link", { name: "Unit 9" })).not.toBeInTheDocument();
  });
});

describe("CourseOverviewGrid color contract", () => {
  it("applies green class for green cell", () => {
    render(<CourseOverviewGrid rows={[rows[0]]} units={[units[0]]} />);
    const cell = screen.getByText("90%").parentElement;
    expect(cell).toHaveClass("bg-green-100");
  });

  it("applies yellow class for yellow cell", () => {
    render(<CourseOverviewGrid rows={[rows[0]]} units={[units[1]]} />);
    const cell = screen.getByText("60%").parentElement;
    expect(cell).toHaveClass("bg-yellow-100");
  });

  it("applies red class for red cell", () => {
    render(<CourseOverviewGrid rows={[rows[1]]} units={[units[0]]} />);
    const cell = screen.getByText("40%").parentElement;
    expect(cell).toHaveClass("bg-red-100");
  });
});

describe("CourseOverviewGrid sorting", () => {
  const unsorted: CourseOverviewRow[] = [
    {
      studentId: "s3",
      displayName: "Zara",
      username: "z",
      cells: [{ unitNumber: 1, avgMastery: null, color: "gray" }],
    },
    {
      studentId: "s1",
      displayName: "Alice",
      username: "a",
      cells: [{ unitNumber: 1, avgMastery: null, color: "gray" }],
    },
    {
      studentId: "s2",
      displayName: "Mike",
      username: "m",
      cells: [{ unitNumber: 1, avgMastery: null, color: "gray" }],
    },
  ];

  it("sorts students A→Z by default", () => {
    render(<CourseOverviewGrid rows={unsorted} units={[{ unitNumber: 1 }]} />);
    const headers = screen.getAllByRole("rowheader").map((th) => th.textContent?.trim());
    expect(headers[0]).toContain("Alice");
    expect(headers[2]).toContain("Zara");
  });

  it("toggles to Z→A when sort button clicked", async () => {
    const user = userEvent.setup();
    render(<CourseOverviewGrid rows={unsorted} units={[{ unitNumber: 1 }]} />);
    await user.click(screen.getByRole("button", { name: /sort by student name/i }));
    const headers = screen.getAllByRole("rowheader").map((th) => th.textContent?.trim());
    expect(headers[0]).toContain("Zara");
  });
});

describe("CourseOverviewGrid accessibility", () => {
  it("has an accessible table label", () => {
    render(<CourseOverviewGrid rows={rows} units={units} />);
    expect(screen.getByRole("table", { name: /course overview/i })).toBeInTheDocument();
  });

  it("data cells have aria-labels describing student and unit", () => {
    render(<CourseOverviewGrid rows={[rows[0]]} units={[units[0]]} />);
    expect(screen.getByRole("cell", { name: /alice brown.*unit 1/i })).toBeInTheDocument();
  });
});
