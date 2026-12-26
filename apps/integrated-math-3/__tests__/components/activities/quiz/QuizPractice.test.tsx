import { expect, it, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { PracticeSessionProvider } from "@/components/student/PracticeSessionProvider";
import { submitActivity } from "@/lib/activities/submission";
import { quizOrderSeed, shuffleQuizOptions } from "@/lib/activities/quiz-order";
import { IM3_PHASE_ELEVEN_QUIZ_PROPS } from "@/convex/seed/seed_lesson_1_1";

vi.mock("@/lib/activities/submission", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/activities/submission")>()),
  submitActivity: vi.fn(),
}));

it("varies answer positions by student and activity without changing authored questions", () => {
  const questions = IM3_PHASE_ELEVEN_QUIZ_PROPS.questions;
  const original = structuredClone(questions);
  function order(student: string, activity: string) {
    return shuffleQuizOptions(questions, quizOrderSeed(student, activity));
  }
  expect(order("learner", "quiz")).toEqual(order("learner", "quiz"));
  for (const vary of [(id: string) => order(id, "quiz"), (id: string) => order("learner", id)]) {
    const positions = [0, 0, 0, 0];
    for (let i = 0; i < 200; i++) {
      for (const question of vary(String(i))) {
        positions[question.options.indexOf(question.correctAnswer)]++;
      }
    }
    for (const count of positions) expect(count).toBeGreaterThan(65);
  }
  expect(questions).toEqual(original);
});

it.each([true, false])(
  "reviews the original daily quiz after a confirmed save, lost response %s",
  async (lost) => {
    const save = vi.mocked(submitActivity).mockReset();
    if (lost) save.mockResolvedValueOnce({ success: false, error: "Connection lost" });
    save.mockResolvedValueOnce({ success: true, submissionId: "saved", score: 1, maxScore: 2 });
    const studentId = "learner";
    const activityId = "quiz";
    const now = "2026-01-01T00:00:00Z";
    const session = {
      sessionId: "s",
      studentId,
      startedAt: now,
      completedAt: null,
      plannedCards: 1,
      completedCards: 0,
      config: { newCardsPerDay: 5, maxReviewsPerDay: 20, prioritizeOverdue: true },
    };
    const quiz = {
      card: {
        cardId: "card",
        variantKey: "quiz",
        objectiveId: "objective",
        studentId,
        stability: 1,
        difficulty: 5,
        state: "new" as const,
        dueDate: now,
        elapsedDays: 0,
        scheduledDays: 0,
        reps: 0,
        lapses: 0,
        lastReview: null,
        createdAt: now,
        updatedAt: now,
      },
      objectivePriority: "essential" as const,
      isOverdue: false,
      daysOverdue: 0,
      componentKey: "comprehension-quiz",
      props: { activityId, ...IM3_PHASE_ELEVEN_QUIZ_PROPS },
    };
    render(<PracticeSessionProvider studentId={studentId} session={session} queue={[quiz]} />);
    const expected = shuffleQuizOptions(
      quiz.props.questions,
      quizOrderSeed(studentId, activityId),
    ).flatMap((q) => q.options);
    const radios = await screen.findAllByRole("radio", {}, { timeout: 5000 });
    expect(radios.map((r) => r.getAttribute("aria-label"))).toEqual(expected);
    fireEvent.click(screen.getByRole("radio", { name: "Wider" }));
    fireEvent.click(screen.getByRole("radio", { name: "(3, 5)" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit All Answers" }));
    if (lost) {
      const retry = await screen.findByRole("button", { name: "Retry" });
      expect(screen.queryByText(/makes the parabola narrower/)).toBeNull();
      expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
      const otherOption = screen.getByRole("radio", { name: "Narrower" });
      expect(otherOption).toHaveAttribute("aria-disabled", "true");
      fireEvent.click(otherOption);
      expect(otherOption).toHaveAttribute("aria-checked", "false");
      fireEvent.click(retry);
    }
    expect(await screen.findByText("Score 1 of 2")).toBeVisible();
    expect(screen.getByText("Not correct")).toBeVisible();
    expect(screen.getByText("Correct")).toBeVisible();
    expect(screen.getByText(/makes the parabola narrower/)).toBeVisible();
    const again = screen.getByRole("button", { name: "Try again" });
    expect(again).toBeEnabled();
    fireEvent.click(again);
    expect(screen.queryByText(/makes the parabola narrower/)).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: "Narrower" }));
    fireEvent.click(screen.getByRole("radio", { name: "(3, 5)" }));
    fireEvent.click(screen.getByRole("button", { name: "Check answers" }));
    expect(screen.getAllByText("Correct")).toHaveLength(2);
    expect(screen.getByText("Score 1 of 2")).toBeVisible();
    expect(screen.getByRole("button", { name: "Finish practice" })).toBeEnabled();
    expect(save).toHaveBeenCalledTimes(lost ? 2 : 1);
    expect(save.mock.calls[0][0].parts).toMatchObject([
      { rawAnswer: "Wider" },
      { rawAnswer: "(3, 5)" },
    ]);
  },
);
