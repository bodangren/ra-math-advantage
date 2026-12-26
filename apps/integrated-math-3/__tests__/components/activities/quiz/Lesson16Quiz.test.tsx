import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Lesson16Quiz } from "@/components/activities/quiz/Lesson16Quiz";
import { lesson16QuizPublicProps } from "@/convex/lib/lesson_1_6_quiz";
import { shuffleQuizOptions } from "@/lib/activities/quiz-order";

afterEach(() => vi.unstubAllGlobals());

it("retries the original ungraded submission and restores both saved selections", async () => {
  const answers = {
    "discriminant-purpose": "The sum of the roots",
    "zero-discriminant-real-solution-count": "1",
  };
  const receipt = { submissionId: "saved", score: 1, maxScore: 2 };
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json(null))
    .mockResolvedValueOnce(Response.json({ error: "Unavailable" }, { status: 503 }))
    .mockResolvedValueOnce(Response.json(receipt))
    .mockResolvedValueOnce(Response.json({ ...receipt, answers }));
  vi.stubGlobal("fetch", fetcher);
  const onSaved = vi.fn();
  const quiz = (
    <Lesson16Quiz
      activityId="quiz"
      quizSeed={42}
      questions={lesson16QuizPublicProps().questions}
      onSaved={onSaved}
    />
  );
  const view = render(quiz);
  await waitFor(() => expect(screen.getByLabelText("The sum of the roots")).toBeEnabled());
  expect(screen.getAllByRole("radio").map((option) => option.getAttribute("value"))).toEqual(
    shuffleQuizOptions(lesson16QuizPublicProps().questions, 42).flatMap((q) => q.options),
  );
  for (const option of Object.values(answers))
    fireEvent.click(screen.getByRole("radio", { name: option }));
  fireEvent.click(screen.getByRole("button", { name: "Submit quiz" }));
  fireEvent.click(await screen.findByRole("button", { name: "Try again" }));
  expect(await screen.findByText("Score 1 of 2")).toBeVisible();
  expect(fetcher.mock.calls[1]).toEqual(fetcher.mock.calls[2]);
  expect(JSON.parse(fetcher.mock.calls[1][1].body).parts).toEqual(
    Object.entries(answers).map(([partId, rawAnswer]) => ({ partId, rawAnswer })),
  );
  expect(onSaved).toHaveBeenCalledWith("quiz");
  view.unmount();
  render(quiz);
  expect(await screen.findByText("Score 1 of 2")).toBeVisible();
  for (const option of Object.values(answers))
    expect(screen.getByRole("radio", { name: option })).toBeChecked();
});
