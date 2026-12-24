import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { LessonCompleteScreen } from "@/components/lesson/LessonCompleteScreen";

type NextLesson = { unitNumber: number; lessonNumber: number; title: string; slug: string };

const nextLesson: NextLesson = {
  unitNumber: 1,
  lessonNumber: 2,
  title: "Quadratic Functions",
  slug: "module-1-lesson-2",
};

describe("LessonCompleteScreen", () => {
  it("renders completion screen", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Introduction to Linear Functions"
        lessonNumber={1}
        phasesCompleted={6}
        totalPhases={6}
        nextLesson={nextLesson}
      />,
    );
    expect(screen.getByTestId("lesson-complete-screen")).toBeInTheDocument();
  });

  it("displays lesson title", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Introduction to Linear Functions"
        lessonNumber={1}
        phasesCompleted={6}
        totalPhases={6}
        nextLesson={nextLesson}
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
        nextLesson={nextLesson}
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
        nextLesson={nextLesson}
      />,
    );
    expect(screen.getByText("4 / 6 phases completed")).toBeInTheDocument();
  });

  it("links to the next lesson and to the dashboard", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Test Lesson"
        lessonNumber={1}
        phasesCompleted={3}
        totalPhases={3}
        nextLesson={nextLesson}
      />,
    );
    const next = screen.getByRole("link", { name: "Next lesson: 1.2 Quadratic Functions" });
    expect(next).toHaveAttribute("href", "/student/lesson/module-1-lesson-2");
    expect(next).toHaveAttribute("data-testid", "lesson-complete-continue-btn");
    expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute(
      "href",
      "/student/dashboard",
    );
  });

  it("shows only the dashboard link without a next lesson", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Test Lesson"
        lessonNumber={1}
        phasesCompleted={3}
        totalPhases={3}
        nextLesson={null}
      />,
    );
    expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute(
      "href",
      "/student/dashboard",
    );
    expect(screen.queryByRole("link", { name: /^Next lesson/ })).not.toBeInTheDocument();
  });

  it("shows all phases complete message when 100%", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Test Lesson"
        lessonNumber={1}
        phasesCompleted={6}
        totalPhases={6}
        nextLesson={nextLesson}
      />,
    );
    expect(screen.getByText("All phases complete!")).toBeInTheDocument();
  });
});
