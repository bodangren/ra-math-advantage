import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Lesson16Quiz } from "@/components/activities/quiz/Lesson16Quiz";
import { lesson16QuizPublicProps } from "@/convex/lib/lesson_1_6_quiz";
import { shuffleQuizOptions } from "@/lib/activities/quiz-order";

afterEach(() => vi.unstubAllGlobals());

const marks = {
  "discriminant-purpose": { correct: false, explanation: "Check the sign." },
  "zero-discriminant-real-solution-count": { correct: true, explanation: "The roots coincide." },
};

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
    .mockResolvedValueOnce(Response.json(marks))
    .mockResolvedValueOnce(Response.json({ ...receipt, answers }))
    .mockResolvedValueOnce(Response.json(marks));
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
  expect(await screen.findByText("Result · Partly correct")).toBeVisible();
  expect(fetcher.mock.calls[1]).toEqual(fetcher.mock.calls[2]);
  expect(JSON.parse(fetcher.mock.calls[1][1].body).parts).toEqual(
    Object.entries(answers).map(([partId, rawAnswer]) => ({ partId, rawAnswer })),
  );
  expect(onSaved).toHaveBeenCalledWith("quiz");
  expect(await screen.findByText("Check the sign.")).toBeVisible();
  view.unmount();
  render(quiz);
  expect(await screen.findByText("Result · Partly correct")).toBeVisible();
  for (const option of Object.values(answers))
    expect(screen.getByRole("radio", { name: option })).toBeChecked();
});

it("restores marks, retries a failed read and practices without posting another grade", async () => {
  const answers = {
    "discriminant-purpose": "The sum of the roots",
    "zero-discriminant-real-solution-count": "1",
  };
  const saved = { submissionId: "saved", score: 1, maxScore: 2, answers };
  const check = vi
    .fn()
    .mockResolvedValueOnce(Response.json(saved))
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json(marks))
    .mockResolvedValueOnce(
      Response.json({
        ...marks,
        "discriminant-purpose": { correct: true, explanation: "Check the sign." },
      }),
    );
  vi.stubGlobal("fetch", check);
  const onSaved = vi.fn();
  render(
    <Lesson16Quiz
      activityId="quiz"
      questions={lesson16QuizPublicProps().questions}
      onSaved={onSaved}
    />,
  );
  fireEvent.click(await screen.findByRole("button", { name: "Load feedback again" }));
  expect(await screen.findByText("Not correct")).toBeVisible();
  expect(screen.getByText("Correct")).toBeVisible();
  expect(screen.getByText("The roots coincide.")).toBeVisible();
  expect(screen.getByLabelText("1")).toBeChecked();
  fireEvent.click(screen.getByRole("button", { name: "Try again" }));
  expect(screen.getByText(/practice only/i)).toBeVisible();
  expect(screen.queryByText("The roots coincide.")).toBeNull();
  const button = screen.getByRole("button", { name: "Check answers" });
  expect(button).toBeDisabled();
  for (const name of ["The number and type of solutions", "1"])
    fireEvent.click(screen.getByLabelText(name));
  fireEvent.click(button);
  expect(await screen.findAllByText("Correct")).toHaveLength(2);
  expect(screen.getByText("Result · Partly correct")).toBeVisible();
  expect(onSaved).toHaveBeenCalledTimes(1);
  expect(check).toHaveBeenCalledTimes(4);
  for (const [url, options] of check.mock.calls.slice(1)) {
    expect(url).toBe("/api/activities/submissions/lesson-1-6-review");
    expect(options.method).toBe("POST");
  }
  expect(JSON.parse(check.mock.calls[1][1].body)).toEqual({
    activityId: "quiz",
    submissionId: "saved",
  });
  expect(JSON.parse(check.mock.calls[3][1].body)).toEqual({
    activityId: "quiz",
    submissionId: "saved",
    answers: { ...answers, "discriminant-purpose": "The number and type of solutions" },
  });
});

it("does not unlock a quiz from an invalid saved answer", async () => {
  const onSaved = vi.fn();
  const fetcher = vi.fn().mockResolvedValueOnce(
    Response.json({
      submissionId: "saved",
      score: 1,
      maxScore: 2,
      answers: {
        "discriminant-purpose": "unknown",
        "zero-discriminant-real-solution-count": "1",
      },
    }),
  );
  vi.stubGlobal("fetch", fetcher);
  render(
    <Lesson16Quiz
      activityId="quiz"
      questions={lesson16QuizPublicProps().questions}
      onSaved={onSaved}
    />,
  );
  expect(await screen.findByRole("button", { name: "Load saved quiz again" })).toBeVisible();
  expect(onSaved).not.toHaveBeenCalled();
  expect(fetcher).toHaveBeenCalledTimes(1);
});

it("rejects feedback that disagrees with the confirmed score", async () => {
  const answers = {
    "discriminant-purpose": "The sum of the roots",
    "zero-discriminant-real-solution-count": "1",
  };
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({ submissionId: "saved", score: 1, maxScore: 2, answers }),
      )
      .mockResolvedValueOnce(
        Response.json({
          ...marks,
          "discriminant-purpose": { correct: true, explanation: "Incorrect review." },
        }),
      ),
  );
  render(
    <Lesson16Quiz
      activityId="quiz"
      questions={lesson16QuizPublicProps().questions}
      onSaved={vi.fn()}
    />,
  );
  expect(await screen.findByRole("button", { name: "Load feedback again" })).toBeVisible();
  expect(screen.queryByText("Incorrect review.")).toBeNull();
});

it("ignores an acknowledgement that arrives after leaving the quiz", async () => {
  let resolve!: (response: Response) => void;
  const reply = new Promise<Response>((done) => {
    resolve = done;
  });
  const fetcher = vi.fn().mockResolvedValueOnce(Response.json(null)).mockReturnValueOnce(reply);
  vi.stubGlobal("fetch", fetcher);
  const onSaved = vi.fn();
  const view = render(
    <Lesson16Quiz
      activityId="quiz"
      questions={lesson16QuizPublicProps().questions}
      onSaved={onSaved}
    />,
  );
  await waitFor(() => expect(screen.getByLabelText("1")).toBeEnabled());
  fireEvent.click(screen.getByLabelText("1"));
  fireEvent.click(screen.getByLabelText("The sum of the roots"));
  fireEvent.click(screen.getByRole("button", { name: "Submit quiz" }));
  expect(fetcher).toHaveBeenCalledTimes(2);
  view.unmount();
  const response = Response.json({ submissionId: "saved", score: 1, maxScore: 2 });
  resolve(response);
  await waitFor(() => expect(response.bodyUsed).toBe(true));
  expect(onSaved).not.toHaveBeenCalled();
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it("keeps the submitted selection across a phase switch and waits for the same save", async () => {
  const { LessonRenderer } = await import("@/components/lesson/LessonRenderer");
  let resolve!: (response: Response) => void;
  const pending = new Promise<Response>((done) => {
    resolve = done;
  });
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(Response.json(null))
    .mockReturnValueOnce(pending)
    .mockResolvedValueOnce(Response.json(null))
    .mockResolvedValueOnce(Response.json(marks));
  vi.stubGlobal("fetch", fetcher);
  render(
    <LessonRenderer
      lessonId="module-1-lesson-6"
      lessonTitle="Quadratic formula"
      moduleLabel="Module 1"
      lessonNumber={6}
      phases={[
        {
          phaseId: "prior",
          phaseNumber: 1,
          phaseType: "learn",
          title: "Learn",
          completed: true,
          status: "completed",
          sections: [],
        },
        {
          phaseId: "discussion",
          phaseNumber: 2,
          phaseType: "discourse",
          title: "Discussion",
          completed: false,
          status: "current",
          sections: [
            {
              id: "quiz",
              sectionType: "activity",
              sequenceOrder: 2,
              content: {
                activityId: "physical-quiz",
                componentKey: "comprehension-quiz",
                activityProps: lesson16QuizPublicProps(),
              },
            },
          ],
        },
      ]}
    />,
  );
  await waitFor(() => expect(screen.getByLabelText("1")).toBeEnabled());
  fireEvent.click(screen.getByLabelText("1"));
  fireEvent.click(screen.getByLabelText("The sum of the roots"));
  fireEvent.click(screen.getByRole("button", { name: "Submit quiz" }));
  expect(fetcher).toHaveBeenCalledTimes(2);
  fireEvent.click(screen.getByRole("button", { name: /^Phase 1: Learn/ }));
  fireEvent.click(screen.getByRole("button", { name: /^Phase 2: Discussion/ }));
  const retry = await screen.findByRole("button", { name: "Try again" });
  expect(screen.getByLabelText("1")).toBeChecked();
  expect(screen.getByLabelText("1")).toBeDisabled();
  expect(screen.getByLabelText("The sum of the roots")).toBeChecked();
  expect(screen.getByRole("button", { name: "Mark Complete" })).toBeDisabled();
  fireEvent.click(retry);
  expect(fetcher).toHaveBeenCalledTimes(3);
  resolve(Response.json({ submissionId: "saved", score: 1, maxScore: 2 }));
  expect(await screen.findByText("Check the sign.")).toBeVisible();
  expect(screen.getByRole("button", { name: "Mark Complete" })).toBeEnabled();
  expect(fetcher.mock.calls.filter(([url]) => url === "/api/activities/submissions")).toHaveLength(
    1,
  );
});
