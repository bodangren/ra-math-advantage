import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import CompetencyHeatmapClient from "@/app/teacher/[course]/competency/CompetencyHeatmapClient";
import { CompetencyHeatmapGrid } from "@/components/teacher/CompetencyHeatmapGrid";
import type {
  CompetencyHeatmapRow,
  CompetencyStandard,
} from "@math-platform/teacher-reporting-core";

const createMockHeatmapData = (
  overrides = {},
): {
  rows: CompetencyHeatmapRow[];
  standards: CompetencyStandard[];
} => ({
  rows: [
    {
      studentId: "s1",
      displayName: "Alice Johnson",
      username: "alice",
      cells: [
        {
          standardId: "std1",
          standardCode: "A-SSE.2",
          standardDescription: "Desc 1",
          category: "Algebra",
          masteryLevel: 95,
          color: "green",
        },
        {
          standardId: "std2",
          standardCode: "A-APR.1",
          standardDescription: "Desc 2",
          category: "Algebra",
          masteryLevel: 70,
          color: "yellow",
        },
      ],
    },
    {
      studentId: "s2",
      displayName: "Bob Smith",
      username: "bob",
      cells: [
        {
          standardId: "std1",
          standardCode: "A-SSE.2",
          standardDescription: "Desc 1",
          category: "Algebra",
          masteryLevel: 45,
          color: "red",
        },
        {
          standardId: "std2",
          standardCode: "A-APR.1",
          standardDescription: "Desc 2",
          category: "Algebra",
          masteryLevel: null,
          color: "gray",
        },
      ],
    },
  ],
  standards: [
    {
      id: "std1",
      code: "A-SSE.2",
      description: "Desc 1",
      studentFriendlyDescription: null,
      category: "Algebra",
    },
    {
      id: "std2",
      code: "A-APR.1",
      description: "Desc 2",
      studentFriendlyDescription: null,
      category: "Algebra",
    },
  ],
  ...overrides,
});

describe("CompetencyHeatmapGrid", () => {
  it("opens the selected student and standard for both recorded scores and missing data", () => {
    render(<CompetencyHeatmapClient heatmapData={createMockHeatmapData()} />);
    expect(screen.getByRole("link", { name: "Teacher dashboard" })).toHaveAttribute(
      "href",
      "/teacher/dashboard",
    );
    expect(screen.getByRole("link", { name: "Alice Johnson, A-SSE.2, 95%" })).toHaveAttribute(
      "href",
      "/teacher/im3/students/s1/competency#standard-std1",
    );
    expect(screen.getByRole("link", { name: "Bob Smith, A-APR.1, no score" })).toHaveAttribute(
      "href",
      "/teacher/im3/students/s2/competency#standard-std2",
    );
    expect(screen.getByRole("link", { name: /Bob Smith @bob/ })).toHaveAttribute(
      "href",
      "/teacher/im3/students/s2/competency",
    );
  });

  describe("Rendering", () => {
    it("renders student names and usernames in first column", () => {
      const data = createMockHeatmapData();
      render(<CompetencyHeatmapGrid rows={data.rows} standards={data.standards} />);

      expect(screen.getByText("Alice Johnson")).toBeInTheDocument();
      expect(screen.getByText("@alice")).toBeInTheDocument();
      expect(screen.getByText("Bob Smith")).toBeInTheDocument();
      expect(screen.getByText("@bob")).toBeInTheDocument();
    });

    it("renders standard code headers", () => {
      const data = createMockHeatmapData();
      render(<CompetencyHeatmapGrid rows={data.rows} standards={data.standards} />);

      expect(screen.getByText("A-SSE.2")).toBeInTheDocument();
      expect(screen.getByText("A-APR.1")).toBeInTheDocument();
    });

    it("renders mastery percentages in cells", () => {
      const data = createMockHeatmapData();
      render(<CompetencyHeatmapGrid rows={data.rows} standards={data.standards} />);

      expect(screen.getByText("95%")).toBeInTheDocument();
      expect(screen.getByText("70%")).toBeInTheDocument();
      expect(screen.getByText("45%")).toBeInTheDocument();
    });

    it("renders dash for null mastery cells", () => {
      const data = createMockHeatmapData();
      render(<CompetencyHeatmapGrid rows={data.rows} standards={data.standards} />);

      const dashElements = screen.getAllByText("—");
      expect(dashElements.length).toBe(1);
    });
  });

  describe("Color coding", () => {
    it("applies correct background colors", () => {
      const data = createMockHeatmapData();
      render(<CompetencyHeatmapGrid rows={data.rows} standards={data.standards} />);

      expect(document.querySelectorAll(".bg-green-100").length).toBeGreaterThan(0);
      expect(document.querySelectorAll(".bg-yellow-100").length).toBeGreaterThan(0);
      expect(document.querySelectorAll(".bg-red-100").length).toBeGreaterThan(0);
      expect(document.querySelectorAll(".bg-muted\\/30").length).toBeGreaterThan(0);
    });
  });

  describe("Interactions", () => {
    it("links each name to the student report", () => {
      render(<CompetencyHeatmapGrid {...createMockHeatmapData()} />);
      expect(screen.getByRole("link", { name: /Alice Johnson @alice/ })).toHaveAttribute(
        "href",
        "/teacher/im3/students/s1/competency",
      );
    });

    it("keeps the student and standard together after sorting", () => {
      render(<CompetencyHeatmapGrid {...createMockHeatmapData()} />);
      fireEvent.click(screen.getByRole("button", { name: /sort by student name/i }));
      expect(screen.getByText("45%").closest("a")).toHaveAttribute(
        "href",
        "/teacher/im3/students/s2/competency#standard-std1",
      );
      expect(screen.getByText("70%").closest("a")).toHaveAttribute(
        "href",
        "/teacher/im3/students/s1/competency#standard-std2",
      );
    });
  });

  describe("Sorting", () => {
    it("toggles sort direction when header is clicked", () => {
      const data = createMockHeatmapData();
      render(<CompetencyHeatmapGrid rows={data.rows} standards={data.standards} />);

      const sortButton = screen.getByRole("button", { name: /sort by student name/i });
      expect(sortButton).toHaveTextContent("Student▲");

      fireEvent.click(sortButton);
      expect(sortButton).toHaveTextContent("Student▼");
    });

    it("renders students in alphabetical order by default", () => {
      const data = createMockHeatmapData({
        rows: [
          {
            studentId: "s2",
            displayName: "Zoe Williams",
            username: "zoe",
            cells: [
              {
                standardId: "std1",
                standardCode: "A-SSE.2",
                standardDescription: "Desc",
                category: null,
                masteryLevel: 50,
                color: "yellow",
              },
            ],
          },
          {
            studentId: "s1",
            displayName: "Alice Johnson",
            username: "alice",
            cells: [
              {
                standardId: "std1",
                standardCode: "A-SSE.2",
                standardDescription: "Desc",
                category: null,
                masteryLevel: 90,
                color: "green",
              },
            ],
          },
        ],
        standards: [
          {
            id: "std1",
            code: "A-SSE.2",
            description: "Desc",
            studentFriendlyDescription: null,
            category: null,
          },
        ],
      });
      render(<CompetencyHeatmapGrid rows={data.rows} standards={data.standards} />);

      const names = screen.getAllByText(/Williams|Johnson/).map((el) => el.textContent);
      expect(names).toEqual(["Alice Johnson", "Zoe Williams"]);
    });
  });

  describe("Empty state", () => {
    it("keeps student reports available when the entire roster has no recorded score", () => {
      const data = createMockHeatmapData();
      for (const row of data.rows) for (const cell of row.cells) cell.masteryLevel = null;
      render(
        <CompetencyHeatmapClient heatmapData={data} filter={{ classId: "group", q: "A B" }} />,
      );
      fireEvent.click(screen.getByText("Work by standard"));
      expect(screen.getByText("No scores yet.")).toBeVisible();
      expect(screen.queryByRole("table")).toBeNull();
      expect(screen.queryByText(/Recorded scores/)).toBeNull();
      expect(screen.getByRole("link", { name: "Lesson progress" })).toHaveAttribute(
        "href",
        "/teacher/gradebook?classId=group&q=A+B",
      );
      fireEvent.click(screen.getByText("Student reports"));
      expect(screen.getByRole("link", { name: /Alice Johnson @alice/ })).toHaveAttribute(
        "href",
        "/teacher/im3/students/s1/competency?classId=group&q=A+B",
      );
    });

    it("keeps a recorded zero and preserves the filter before a standard anchor", () => {
      const data = createMockHeatmapData();
      for (const row of data.rows) for (const cell of row.cells) cell.masteryLevel = null;
      data.rows[0].cells[1].masteryLevel = 0;
      render(<CompetencyHeatmapGrid {...data} filter={{ classId: "a", q: "Lee" }} />);
      expect(screen.queryByText("No scores yet.")).toBeNull();
      expect(screen.getByRole("link", { name: "Alice Johnson, A-APR.1, 0%" })).toHaveAttribute(
        "href",
        "/teacher/im3/students/s1/competency?classId=a&q=Lee#standard-std2",
      );
      expect(screen.getByRole("link", { name: /Bob Smith @bob/ })).toHaveAttribute(
        "href",
        "/teacher/im3/students/s2/competency?classId=a&q=Lee",
      );
    });
    it("shows no data message when rows are empty", () => {
      const data = createMockHeatmapData({ rows: [] });
      render(<CompetencyHeatmapGrid rows={data.rows} standards={data.standards} />);

      expect(screen.getByText("No scores yet.")).toBeVisible();
      expect(screen.getByRole("link", { name: "Lesson progress" })).toHaveAttribute(
        "href",
        "/teacher/gradebook",
      );
    });

    it("shows no data message when standards are empty", () => {
      const data = createMockHeatmapData({ standards: [] });
      render(<CompetencyHeatmapGrid rows={data.rows} standards={data.standards} />);

      expect(screen.getByText("No scores yet.")).toBeVisible();
    });
  });
});
