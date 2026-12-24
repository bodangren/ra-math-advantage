import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LessonCompleteScreen } from "@/components/lesson/LessonCompleteScreen";

describe("LessonCompleteScreen focus", () => {
  // The student completes the last phase at the bottom of a long page.
  // Focus brings the screen into view.
  it("takes the focus when it opens", () => {
    render(
      <LessonCompleteScreen
        lessonTitle="Test Lesson"
        lessonNumber={1}
        phasesCompleted={3}
        totalPhases={3}
        nextLesson={null}
      />,
    );
    expect(screen.getByTestId("lesson-complete-screen")).toHaveFocus();
  });
});
