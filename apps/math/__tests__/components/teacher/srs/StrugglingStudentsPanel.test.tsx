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
  },
  {
    studentId: "s2",
    displayName: "Bob Martinez",
    overdueCount: 12,
  },
];

describe("StrugglingStudentsPanel", () => {
  describe("layout", () => {
    it("renders section title", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(screen.getByText("Student practice")).toBeInTheDocument();
    });

    it("counts students who have cards with a planned time before now", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(
        screen.getByText("Showing 2 students who have cards with a planned time before now."),
      ).toBeInTheDocument();
    });
  });

  describe("student cards", () => {
    it("renders all student names", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(screen.getByText("Alice Chen")).toBeInTheDocument();
      expect(screen.getByText("Bob Martinez")).toBeInTheDocument();
    });

    it("displays the card counts", () => {
      render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(screen.getAllByText("15")).toHaveLength(1);
      expect(screen.getAllByText("12")).toHaveLength(1);
    });

    it("states the plan without memory, urgency or alarm style", () => {
      const { container } = render(<StrugglingStudentsPanel students={defaultStudents} />);

      expect(screen.getAllByText("cards with a planned time before now")).toHaveLength(2);
      expect(screen.queryByText(/overdue|urgency|memory|struggling|weak/i)).toBeNull();
      expect(container.querySelector('[class*="red-"]')).toBeNull();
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
    it("states when no card has a planned time before now", () => {
      render(<StrugglingStudentsPanel students={[]} />);

      expect(
        screen.getByText("No student has a card with a planned time before now."),
      ).toBeInTheDocument();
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

  describe("edge cases", () => {
    it("handles a zero count", () => {
      const noOverdue: StrugglingStudentView[] = [
        {
          ...defaultStudents[0],
          overdueCount: 0,
        },
      ];

      render(<StrugglingStudentsPanel students={noOverdue} />);

      expect(screen.getByText("0")).toBeInTheDocument();
    });
  });
});
