import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  StrugglingStudentsPanel,
  type StrugglingStudentView,
} from "@/components/teacher/srs/StrugglingStudentsPanel";

const defaultStudents: StrugglingStudentView[] = [
  {
    studentId: "s1",
    displayName: "Alice Chen",
    overdueCount: 15,
    avgStabilityDays: 0.65,
    weakestObjective: "F.IF.1",
  },
  {
    studentId: "s2",
    displayName: "Bob Martinez",
    overdueCount: 12,
    avgStabilityDays: 0.58,
    weakestObjective: "F.IF.2",
  },
];

describe("StrugglingStudentsPanel", () => {
  describe("layout", () => {
    it("renders section title", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(screen.getByText("Student practice")).toBeInTheDocument();
    });

    it("counts only students with overdue cards", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(screen.getByText("Showing 2 with overdue cards.")).toBeInTheDocument();
    });
  });

  describe("student cards", () => {
    it("renders all student names", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(screen.getByText("Alice Chen")).toBeInTheDocument();
      expect(screen.getByText("Bob Martinez")).toBeInTheDocument();
    });

    it("displays overdue counts", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(screen.getAllByText("15")).toHaveLength(1);
      expect(screen.getAllByText("12")).toHaveLength(1);
    });

    it("displays weakest objective", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(screen.getByText("Lowest memory strength for F.IF.1")).toBeInTheDocument();
      expect(screen.getByText("Lowest memory strength for F.IF.2")).toBeInTheDocument();
    });

    it("displays memory strength in days", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(screen.getByText("0.65 days")).toBeInTheDocument();
      expect(screen.getByText("0.58 days")).toBeInTheDocument();
    });
  });

  describe("ranking", () => {
    it("displays rank for each student", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(screen.getByText("Rank #1 by urgency")).toBeInTheDocument();
      expect(screen.getByText("Rank #2 by urgency")).toBeInTheDocument();
    });
  });

  describe("click handling", () => {
    it("calls onStudentClick when card is clicked", () => {
      const handleClick = vi.fn();
      render(<StrugglingStudentsPanel students={defaultStudents} onStudentClick={handleClick} />);

      screen.getByText("Alice Chen").closest("div")?.click();
      expect(handleClick).toHaveBeenCalledWith("s1");
    });
  });

  describe("click hint", () => {
    it("shows click hint when onStudentClick provided", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} onStudentClick={vi.fn()} />);

      expect(screen.getByText("Select a student to review their practice.")).toBeInTheDocument();
    });

    it("hides click hint when onStudentClick not provided", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(
        screen.queryByText("Select a student to review their practice."),
      ).not.toBeInTheDocument();
    });
  });

  describe("empty state", () => {
    it("states when no students are flagged", () => {
      render(<StrugglingStudentsPanel students={[]} />);

      expect(screen.getByText("No students flagged.")).toBeInTheDocument();
      expect(screen.queryByText(/on track/i)).toBeNull();
    });
  });

  describe("loading state", () => {
    it("shows skeleton when loading", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} isLoading={true} />);

      const skeletons = document.querySelectorAll(".animate-pulse");
      expect(skeletons.length).toBeGreaterThan(0);
    });
  });

  it.each([
    [3.5, "3.5 days"],
    [1, "1 day"],
    [0.35, "0.35 days"],
    [0, "0 days"],
  ] as const)("uses neutral units for %s", (days, label) => {
    render(
      <StrugglingStudentsPanel students={[{ ...defaultStudents[0], avgStabilityDays: days }]} />,
    );
    expect(screen.getByText("Memory strength")).toBeInTheDocument();
    expect(screen.getByText(label)).toHaveClass("text-foreground");
  });

  describe("edge cases", () => {
    it("handles zero overdue count", () => {
      const noOverdue: StrugglingStudentView[] = [
        {
          ...defaultStudents[0],
          overdueCount: 0,
        },
      ];

      render(<StrugglingStudentsPanel students={noOverdue} />);

      expect(screen.getByText("0")).toBeInTheDocument();
    });

    it("handles empty weakest objective", () => {
      const noWeakest: StrugglingStudentView[] = [
        {
          ...defaultStudents[0],
          weakestObjective: "",
        },
      ];

      render(<StrugglingStudentsPanel students={noWeakest} />);

      expect(screen.queryByText(/Lowest memory strength/)).not.toBeInTheDocument();
    });
  });
});
