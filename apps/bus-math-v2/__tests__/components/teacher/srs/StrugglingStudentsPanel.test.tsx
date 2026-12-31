import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  StrugglingStudentsPanel,
  type StudentStruggleMetrics,
} from "@/components/teacher/srs/StrugglingStudentsPanel";

describe("StrugglingStudentsPanel", () => {
  const student: StudentStruggleMetrics = {
    studentId: "one",
    username: "alex",
    displayName: "Alex Lee",
    overdueCards: 0,
    totalCards: 2,
    totalReviews: 20,
    againRate: 0.15,
    lastActive: new Date(2026, 11, 24, 0, 1).getTime(),
  };
  it("distinguishes loading, unavailable data and a successful empty result", () => {
    const { rerender } = render(<StrugglingStudentsPanel students={null} isLoading />);
    expect(screen.getByRole("status")).toHaveTextContent(/loading/i);
    rerender(<StrugglingStudentsPanel students={null} />);
    expect(screen.getByText(/unavailable/i)).toBeInTheDocument();
    rerender(<StrugglingStudentsPanel students={[]} />);
    expect(screen.getByText(/No students meet these conditions/i)).toBeInTheDocument();
    expect(screen.queryByText(/great news|no student has overdue/i)).not.toBeInTheDocument();
  });

  it("shows only students who meet the support thresholds and explains them", () => {
    const below = {
      ...student,
      studentId: "two",
      username: "pat",
      displayName: "Pat",
      overdueCards: 1,
      againRate: 0.1,
    };
    render(<StrugglingStudentsPanel students={[student, below]} />);
    expect(screen.getByRole("heading", { name: "Students who need support" })).toBeInTheDocument();
    expect(screen.getByText(/2 overdue reviews/)).toHaveTextContent(/15%/);
    expect(screen.getByText("Alex Lee")).toBeInTheDocument();
    expect(screen.getByText("@alex")).toBeInTheDocument();
    expect(screen.queryByText("Pat")).not.toBeInTheDocument();
    expect(screen.getByText("Overdue reviews").parentElement).toHaveTextContent("0");
    expect(screen.getByText("Assigned problems").parentElement).toHaveTextContent("2");
    expect(screen.getByText("Missed").parentElement).toHaveTextContent("15%");
    expect(screen.getByText("Last review").parentElement).toHaveTextContent("2026-12-24");
    expect(screen.queryByText(/On Track|Again Rate|card|SRS/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("keeps an overdue student without reviews and omits the undefined missed rate", () => {
    render(
      <StrugglingStudentsPanel
        students={[
          {
            ...student,
            displayName: null,
            overdueCards: 2,
            totalReviews: 0,
            againRate: 0,
            lastActive: null,
          },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "alex" })).toHaveAttribute(
      "href",
      "/teacher/students/one",
    );
    expect(screen.getByText("Overdue reviews").parentElement).toHaveTextContent("2");
    expect(screen.getByText(/No reviews yet/)).toBeInTheDocument();
    expect(screen.queryByText("0%")).not.toBeInTheDocument();
  });

  it("lets a teacher restart practice for the selected student by keyboard", async () => {
    const user = userEvent.setup();
    const reset = vi.fn();
    render(<StrugglingStudentsPanel students={[student]} onResetCard={reset} />);
    const button = screen.getByRole("button", { name: "Restart this topic for Alex Lee" });
    await user.tab();
    const record = screen.getByRole("link", { name: "Alex Lee" });
    expect(record).toHaveAttribute("href", "/teacher/students/one");
    expect(record).toHaveFocus();
    await user.tab();
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(reset).toHaveBeenCalledWith("one", "Alex Lee");
  });
});
