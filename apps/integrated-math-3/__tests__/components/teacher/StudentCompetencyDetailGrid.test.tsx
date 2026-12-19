import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { StudentCompetencyDetailGrid } from "@/components/teacher/StudentCompetencyDetailGrid";
import type { StudentCompetencyDetail } from "@math-platform/teacher-reporting-core";

const createMockDetail = (overrides = {}): StudentCompetencyDetail => ({
  studentId: "s1",
  displayName: "Alice Johnson",
  username: "alice",
  competencies: [
    {
      standardId: "std1",
      standardCode: "A-SSE.2",
      standardDescription: "Use structure of expressions",
      category: "Algebra",
      masteryLevel: 95,
      evidenceActivityId: "act1",
      lastUpdated: 1234567890000,
      updatedBy: "teacher1",
      unitNumber: 1,
      lessonTitle: "Lesson 1: Polynomials",
    },
    {
      standardId: "std2",
      standardCode: "A-APR.1",
      standardDescription: "Understand polynomial operations",
      category: "Algebra",
      masteryLevel: 70,
      evidenceActivityId: null,
      lastUpdated: null,
      updatedBy: null,
      unitNumber: 2,
      lessonTitle: "Lesson 2: Factoring",
    },
    {
      standardId: "std3",
      standardCode: "F-IF.7",
      standardDescription: "Graph functions",
      category: null,
      masteryLevel: null,
      evidenceActivityId: null,
      lastUpdated: null,
      updatedBy: null,
      unitNumber: null,
      lessonTitle: null,
    },
  ],
  ...overrides,
});

describe("StudentCompetencyDetailGrid", () => {
  describe("Rendering", () => {
    it("renders student header with name and username", () => {
      const detail = createMockDetail();
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(screen.getByText("Alice Johnson (@alice)")).toBeInTheDocument();
      expect(screen.getByText("3 standards")).toBeInTheDocument();
    });

    it("renders standard codes and descriptions", () => {
      const detail = createMockDetail();
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(screen.getByText("A-SSE.2")).toBeInTheDocument();
      expect(screen.getByText("Use structure of expressions")).toBeInTheDocument();
      expect(screen.getByText("A-APR.1")).toBeInTheDocument();
      expect(screen.getByText("F-IF.7")).toBeInTheDocument();
    });

    it("distinguishes recorded scores from evidence of full mastery", () => {
      render(<StudentCompetencyDetailGrid detail={createMockDetail()} />);
      expect(screen.getByRole("columnheader", { name: "Recorded score" })).toBeVisible();
      expect(screen.getByText(/Check independent work for the full standard/)).toBeVisible();
    });

    it("renders mastery percentages", () => {
      const detail = createMockDetail();
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(screen.getByText("95%")).toBeInTheDocument();
      expect(screen.getByText("70%")).toBeInTheDocument();
    });

    it("renders dash for null mastery", () => {
      const detail = createMockDetail();
      render(<StudentCompetencyDetailGrid detail={detail} />);

      const dashElements = screen.getAllByText("—");
      expect(dashElements.length).toBeGreaterThanOrEqual(3);
    });

    it("renders unit numbers and lesson titles", () => {
      const detail = createMockDetail();
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(screen.getByText("Module 1")).toBeInTheDocument();
      expect(screen.getByText("Lesson 1: Polynomials")).toBeInTheDocument();
      expect(screen.getByText("Module 2")).toBeInTheDocument();
      expect(screen.getByText("Lesson 2: Factoring")).toBeInTheDocument();
    });
  });

  describe("Color coding", () => {
    it("applies correct background colors for mastery levels", () => {
      const detail = createMockDetail();
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(document.querySelectorAll(".bg-green-100").length).toBeGreaterThan(0);
      expect(document.querySelectorAll(".bg-yellow-100").length).toBeGreaterThan(0);
      expect(document.querySelectorAll(".bg-muted\\/30").length).toBeGreaterThan(0);
    });
  });

  describe("Empty state", () => {
    it("shows no data message when competencies are empty", () => {
      const detail = createMockDetail({ competencies: [] });
      render(<StudentCompetencyDetailGrid detail={detail} />);

      expect(screen.getByText(/no competency data found/i)).toBeInTheDocument();
    });
  });
});

it.each([
  [4, "binomial", "IM2 Lesson 11.4"],
  [5, "move", "IM1 Lesson 2.2"],
  [7, "substitute", "IM1 Lesson 1.2"],
  [7, "realBranches", "IM3 Lesson 1.5 Example 1"],
  [10, "vertexForm", "IM2 Lesson 12.5"],
  [10, "extremum", "IM2 Lesson 12.1"],
] as const)(
  "points the teacher to the earlier operation for 1.5 Example %i, %s",
  (example, review, source) => {
    const detail = {
      ...createMockDetail({ competencies: [] }),
      history: [
        {
          lesson: "1.5",
          example,
          attempt: 1,
          score: 0,
          maxScore: example === 4 ? 3 : example === 7 ? 7 : 6,
          at: Date.UTC(2026, 11, 19),
          review,
          skill: "Complete the square",
          standards: [{ code: "A-REI.B.4b", scope: "component" }],
        },
      ],
    };
    render(<StudentCompetencyDetailGrid detail={detail} />);
    expect(screen.getByText(/Check for this attempt/).parentElement).toHaveTextContent(source);
  },
);

it("shows dated evidence even without a whole-standard score and filters by strand", () => {
  const detail = {
    ...createMockDetail({ competencies: [] }),
    nextCursor: "older",
    history: [
      {
        lesson: "1.5",
        example: 8,
        attempt: 1,
        score: 6,
        maxScore: 7,
        at: Date.UTC(2026, 11, 19),
        review: "constant" as const,
        skill: "Solve a nonreal quadratic",
        standards: [
          { code: "N-CN.C.7", scope: "direct" },
          { code: "A-REI.B.4b", scope: "component" },
        ],
      },
      {
        lesson: "4.5",
        example: 2,
        attempt: 1,
        score: 2,
        maxScore: 2,
        at: Date.UTC(2026, 11, 18),
        skill: "Interpret the graph",
        standards: [{ code: "F-TF.B.6", scope: "direct", plus: true }],
      },
    ],
  };
  render(<StudentCompetencyDetailGrid detail={detail} />);
  expect(screen.getByText(/2026-12-19/)).toBeVisible();
  expect(screen.getByText("6/7")).toBeVisible();
  expect(screen.getByText(/IM2 Lesson 12.5/)).toBeVisible();
  expect(screen.getByText(/A-REI.B.4b · Component/)).toBeVisible();
  expect(screen.getByText(/F-TF.B.6 \(\+\)/)).toBeVisible();
  expect(screen.getByText(/N-CN.C.7 · Direct/)).toBeVisible();
  expect(screen.getByRole("link", { name: "Older work" })).toHaveAttribute(
    "href",
    expect.stringContaining("cursor=older"),
  );
  fireEvent.change(screen.getByLabelText("Strand on this page"), { target: { value: "Algebra" } });
  expect(screen.queryByText("Interpret the graph")).toBeNull();
  expect(screen.getByText("Solve a nonreal quadratic")).toBeVisible();
});
