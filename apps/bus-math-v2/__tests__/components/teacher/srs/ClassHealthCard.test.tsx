import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ClassHealthCard, type ClassHealthSummary } from "@/components/teacher/srs/ClassHealthCard";

describe("ClassHealthCard", () => {
  const health: ClassHealthSummary = {
    totalStudents: 25,
    studentsWithCards: 20,
    averageRetentionRate: 72.5,
    overdueCardCount: 8,
    cardsDueToday: 15,
    totalCards: 200,
    classId: "class-1",
  };

  it("keeps loading distinct from empty practice", () => {
    render(<ClassHealthCard health={null} />);
    expect(screen.getByRole("status")).toHaveTextContent(/loading/i);
    expect(screen.queryByText(/no practice yet/i)).not.toBeInTheDocument();
  });

  it("reports coverage of assigned problems, overdue reviews and today's reviews", () => {
    render(<ClassHealthCard health={health} />);
    expect(screen.getByRole("heading", { name: "Class practice" })).toBeInTheDocument();
    expect(screen.getByText("Students with assigned practice").parentElement).toHaveTextContent(
      "20 of 25",
    );
    expect(screen.getByText("Assigned problems").parentElement).toHaveTextContent("200");
    expect(screen.getByText("Problems practiced at least once").parentElement).toHaveTextContent(
      "72.5%",
    );
    expect(screen.getByText("Overdue reviews").parentElement).toHaveTextContent("8");
    expect(screen.getByText("Due today").parentElement).toHaveTextContent("15");
    expect(screen.getByText(/UTC/)).toBeInTheDocument();
    expect(screen.queryByText(/retention|SRS|card|have started/i)).not.toBeInTheDocument();
  });

  it("keeps the class size but omits the undefined percentage without assigned practice", () => {
    render(
      <ClassHealthCard
        health={{
          ...health,
          studentsWithCards: 0,
          averageRetentionRate: 0,
          overdueCardCount: 0,
          cardsDueToday: 0,
          totalCards: 0,
        }}
      />,
    );
    expect(screen.getByText(/no practice yet/i)).toBeInTheDocument();
    expect(screen.getByText(/25/)).toBeInTheDocument();
    expect(screen.queryByText(/%/)).not.toBeInTheDocument();
  });

  it("shows zero coverage for assigned problems that nobody has practiced", () => {
    render(<ClassHealthCard health={{ ...health, averageRetentionRate: 0 }} />);
    expect(screen.getByText("0.0%")).toBeInTheDocument();
    expect(screen.queryByText(/no practice yet/i)).not.toBeInTheDocument();
  });
});
