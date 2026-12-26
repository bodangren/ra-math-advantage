import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LessonCompleteScreen } from "@/components/lesson/LessonCompleteScreen";

describe("LessonCompleteScreen", () => {
  it("renders completion screen", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Introduction to Linear Functions"
        lessonNumber={1}
        phasesCompleted={6}
        totalPhases={6}
      />,
    );
    expect(screen.getByTestId("lesson-complete-screen")).toBeInTheDocument();
  });

  it("focuses the completion screen once and keeps the student's focus on an exit", () => {
    const lesson = { lessonTitle: "Rates", lessonNumber: 1, totalPhases: 3 };
    const { rerender } = render(<LessonCompleteScreen {...lesson} phasesCompleted={3} />);
    expect(screen.getByTestId("lesson-complete-screen")).toHaveFocus();

    const exit = screen.getByRole("link", { name: "Back to dashboard" });
    exit.focus();
    rerender(<LessonCompleteScreen {...lesson} phasesCompleted={3} className="mt-4" />);
    expect(exit).toHaveFocus();
  });

  it("displays lesson title", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Introduction to Linear Functions"
        lessonNumber={1}
        phasesCompleted={6}
        totalPhases={6}
      />,
    );
    expect(screen.getByText("Introduction to Linear Functions")).toBeInTheDocument();
  });

  it("displays lesson number", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Test Lesson"
        lessonNumber={3}
        phasesCompleted={6}
        totalPhases={6}
      />,
    );
    expect(screen.getByText((content) => content.includes("Lesson 3"))).toBeInTheDocument();
  });

  it("displays phase completion progress", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Test Lesson"
        lessonNumber={1}
        phasesCompleted={4}
        totalPhases={6}
      />,
    );
    expect(screen.getByText("4 / 6 phases completed")).toBeInTheDocument();
  });

  it("provides a working exit after the last published lesson", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Last Lesson"
        lessonNumber={6}
        phasesCompleted={6}
        totalPhases={6}
      />,
    );
    expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute(
      "href",
      "/student/dashboard",
    );
    expect(screen.queryByRole("link", { name: /next lesson/i })).toBeNull();
  });

  it("shows all phases complete message when 100%", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Test Lesson"
        lessonNumber={1}
        phasesCompleted={6}
        totalPhases={6}
      />,
    );
    expect(screen.getByText("All phases complete!")).toBeInTheDocument();
  });
});
