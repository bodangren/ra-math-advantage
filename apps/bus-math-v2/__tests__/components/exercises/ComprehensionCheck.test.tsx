import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  COMPREHENSION_CHECK_SUPPORTED_MODES,
  ComprehensionCheck,
  type ComprehensionCheckActivity,
} from "../../../components/activities/quiz/ComprehensionCheck";
import type { ComprehensionQuizActivityProps } from "@/types/activities";

const buildActivity = (
  overrides: Partial<ComprehensionQuizActivityProps> = {},
): ComprehensionCheckActivity => ({
  id: "activity-quiz",
  componentKey: "comprehension-quiz",
  displayName: "Knowledge Check",
  description: "Verify understanding",
  props: {
    title: "Quick Quiz",
    description: "Answer a few questions.",
    allowRetry: true,
    showExplanations: true,
    questions: [
      {
        id: "q1",
        text: "What is revenue minus expenses?",
        type: "multiple-choice",
        options: ["Net Income", "Assets", "Liabilities"],
        correctAnswer: "Net Income",
        explanation: "Net income measures profitability.",
      },
      {
        id: "q2",
        text: "True or false: Assets = Liabilities + Equity.",
        type: "true-false",
        correctAnswer: "True",
        explanation: "This is the fundamental accounting equation.",
      },
    ],
    ...overrides,
  },
  gradingConfig: null,
  standardId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
});

describe("ComprehensionCheck", () => {
  function studentQuiz() {
    const activity = buildActivity({ allowRetry: false, maxAttempts: 2 });
    for (const question of activity.props.questions) {
      Reflect.deleteProperty(question, "correctAnswer");
    }
    return activity;
  }

  const saved = {
    answers: { q1: "Assets", q2: "True" },
    correct: { q1: false, q2: true },
    attempts: 1,
    maxAttempts: 2,
    passed: false,
  };

  it("shows only the saved result when the individual marks no longer agree", async () => {
    const user = userEvent.setup();
    const quizReview = { ...saved, correct: {}, savedTotal: { score: 1, maxScore: 3 } };
    render(<ComprehensionCheck activity={{ ...studentQuiz(), quizReview }} />);
    expect(screen.getByText(/Saved score 1\/3/)).toBeVisible();
    expect(screen.getByText(/Below the passing score/)).toBeVisible();
    expect(screen.queryByText(/correct/i)).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Assets", pressed: true }).querySelector("svg"),
    ).toBeNull();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.queryByText(/Saved score/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Submit answers" })).toBeDisabled();
  });

  it("waits for the server to grade a first attempt", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ComprehensionCheck activity={studentQuiz()} onSubmit={onSubmit} />);
    expect(screen.getByText("Attempt 1 of 2")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Assets" }));
    await user.click(screen.getByRole("button", { name: "True" }));
    await user.click(screen.getByRole("button", { name: "Submit answers" }));
    expect(onSubmit.mock.calls[0][0].parts).toEqual([
      { partId: "q1", rawAnswer: "Assets", normalizedAnswer: "assets" },
      { partId: "q2", rawAnswer: "True", normalizedAnswer: "true" },
    ]);
    expect(onSubmit.mock.calls[0][0].analytics).toBeUndefined();
    expect(screen.queryByText(/correct|profitability/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it("restores saved marks and retries only missed questions within the limit", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <ComprehensionCheck activity={{ ...studentQuiz(), quizReview: saved }} onSubmit={onSubmit} />,
    );
    expect(screen.getByText("Attempt 1 of 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Assets", pressed: true })).toBeDisabled();
    expect(screen.getByText("Incorrect")).toBeVisible();
    expect(screen.getByText("Correct")).toBeVisible();
    expect(screen.getByText(/1\/2 correct/i)).toBeVisible();
    expect(screen.queryByText(/profitability/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("Attempt 2 of 2")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "True", pressed: true })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Assets", pressed: false })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Submit answers" })).toBeDisabled();
    expect(screen.queryByText(/correct/i)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Net Income" }));
    await user.click(screen.getByRole("button", { name: "Submit answers" }));
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      attemptNumber: 2,
      answers: { q1: "Net Income", q2: "True" },
    });
    expect(screen.queryByText(/correct/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it("explains a lower retest score without asking the student to repeat a completed part", () => {
    const quizReview = { ...saved, attempts: 3, maxAttempts: 3, hasPassed: true };
    render(<ComprehensionCheck activity={{ ...studentQuiz(), quizReview }} />);
    expect(screen.getByText(/Below the passing score/)).toBeVisible();
    expect(screen.getByText(/passed this part earlier/)).toBeVisible();
    expect(screen.queryByText(/Ask your teacher/)).not.toBeInTheDocument();
  });

  it("opens a blank teacher retest on a saved result without losing history", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const last = { ...saved, attempts: 2, maxAttempts: 2 };
    const view = render(
      <ComprehensionCheck activity={{ ...studentQuiz(), quizReview: last }} onSubmit={onSubmit} />,
    );
    expect(screen.queryByRole("button", { name: "Start retest" })).toBeNull();
    const quizReview = {
      ...last,
      retestOpen: true,
      maxAttempts: 3,
      history: [
        { attempts: 1, answers: { q1: "Liabilities", q2: "False" }, score: 0, maxScore: 2 },
        { attempts: 2, answers: last.answers, score: 1, maxScore: 2 },
      ],
    };
    view.rerender(
      <ComprehensionCheck activity={{ ...studentQuiz(), quizReview }} onSubmit={onSubmit} />,
    );
    expect(screen.getByText(/teacher opened a retest/i)).toBeVisible();
    expect(screen.getByText(/1\/2 correct/i)).toBeVisible();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    const start = screen.getByRole("button", { name: "Start retest" });
    start.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByText("Attempt 3 of 3")).toBeVisible();
    expect(screen.queryByRole("button", { pressed: true })).toBeNull();
    expect(screen.getByRole("button", { name: "Submit answers" })).toBeDisabled();
    expect(screen.getByRole("group", { name: "Question 1" })).toContainElement(
      document.activeElement as HTMLElement,
    );
    await user.click(screen.getByText("Attempt history"));
    expect(screen.getByText("Attempt 1 · 0/2")).toBeVisible();
    expect(screen.getByText("Attempt 2 · 1/2")).toBeVisible();
    expect(screen.getByText(/Your answer was Liabilities/)).toBeVisible();
    expect(screen.getByText(/Your answer was Assets/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Assets" }));
    await user.click(screen.getByRole("button", { name: "True" }));
    await user.click(screen.getByRole("button", { name: "Submit answers" }));
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ attemptNumber: 3, answers: last.answers });
  });

  it("keeps an ordinary retry intact when a retest opens and confirms a blank start", async () => {
    const user = userEvent.setup();
    const view = render(<ComprehensionCheck activity={{ ...studentQuiz(), quizReview: saved }} />);
    await user.click(screen.getByRole("button", { name: "Try again" }));
    await user.click(screen.getByRole("button", { name: "Assets" }));
    const quizReview = { ...saved, retestOpen: true, maxAttempts: 3 };
    view.rerender(<ComprehensionCheck activity={{ ...studentQuiz(), quizReview }} />);
    expect(screen.getByText(/submission will use the retest/i)).toBeVisible();
    const start = screen.getByRole("button", { name: "Start retest" });
    const confirm = vi
      .spyOn(window, "confirm")
      .mockReturnValueOnce(false)
      .mockReturnValueOnce(true);
    try {
      await user.click(start);
      expect(screen.getByRole("button", { name: "Assets", pressed: true })).toBeEnabled();
      await user.click(start);
      expect(screen.queryByRole("button", { pressed: true })).toBeNull();
      expect(screen.getByText("Attempt 2 of 3")).toBeVisible();
      expect(start).not.toBeInTheDocument();
    } finally {
      confirm.mockRestore();
    }
  });

  it("keeps the last failed attempt locked", () => {
    render(
      <ComprehensionCheck activity={{ ...studentQuiz(), quizReview: { ...saved, attempts: 2 } }} />,
    );
    expect(screen.getByText(/No attempts left. Ask your teacher./)).toBeVisible();
    expect(
      screen.queryByRole("button", { name: /Try again|Submit answers/ }),
    ).not.toBeInTheDocument();
  });

  it("submits answers and reports score", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<ComprehensionCheck activity={buildActivity()} onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: /Net Income/i }));
    await user.click(screen.getByRole("button", { name: /True/i }));
    await user.click(screen.getByRole("button", { name: /Submit answers/i }));

    expect(await screen.findByText(/2\/2 correct/i)).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        contractVersion: "practice.v1",
        activityId: "activity-quiz",
        mode: "assessment",
        status: "submitted",
        answers: {
          q1: "Net Income",
          q2: "True",
        },
        parts: expect.arrayContaining([
          expect.objectContaining({
            partId: "q1",
            rawAnswer: "Net Income",
            isCorrect: true,
            score: 1,
            maxScore: 1,
          }),
          expect.objectContaining({
            partId: "q2",
            rawAnswer: "True",
            isCorrect: true,
            score: 1,
            maxScore: 1,
          }),
        ]),
      }),
    );
  });

  it("accepts short-answer input and scores correctly", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const activity = buildActivity({
      questions: [
        {
          id: "sa1",
          text: "Define the accounting equation.",
          type: "short-answer",
          correctAnswer: "Assets = Liabilities + Equity",
          explanation: "Basic accounting identity.",
        },
        {
          id: "mc1",
          text: "Which statement shows profit?",
          type: "multiple-choice",
          options: ["Income Statement", "Balance Sheet"],
          correctAnswer: "Income Statement",
          explanation: "Income statement reports revenue and expenses.",
        },
      ],
    });

    render(<ComprehensionCheck activity={activity} onSubmit={onSubmit} />);

    await user.type(
      screen.getByPlaceholderText(/type your answer/i),
      "assets = liabilities + equity",
    );
    await user.click(screen.getByRole("button", { name: /income statement/i }));
    await user.click(screen.getByRole("button", { name: /submit answers/i }));

    expect(await screen.findByText(/2\/2 correct/i)).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        contractVersion: "practice.v1",
        mode: "assessment",
        status: "submitted",
        answers: expect.objectContaining({
          sa1: "assets = liabilities + equity",
          mc1: "Income Statement",
        }),
      }),
    );
  });

  it("explains numeric input before a student spends an attempt", async () => {
    const user = userEvent.setup();
    const activity = buildActivity({
      questions: [
        { id: "n", text: "What is gross pay?", type: "numeric-entry", correctAnswer: 520 },
      ],
    });
    Reflect.deleteProperty(activity.props.questions[0], "correctAnswer");
    const { rerender } = render(<ComprehensionCheck activity={activity} />);
    const field = screen.getByRole("textbox");
    await user.type(field, "520 dollars");
    expect(field).toHaveAccessibleDescription(/Enter only a number/);
    expect(screen.getByRole("button", { name: /submit answers/i })).toBeDisabled();
    await user.clear(field);
    await user.type(field, "$520");
    expect(screen.queryByText(/Enter only a number/)).toBeNull();
    expect(screen.getByRole("button", { name: /submit answers/i })).toBeEnabled();
    const quizReview = { ...saved, answers: { n: "520 dollars" }, correct: { n: false } };
    rerender(<ComprehensionCheck key="saved" activity={{ ...activity, quizReview }} />);
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(/Enter only a number/);
    expect(screen.queryByText(/Check the term/)).toBeNull();
  });

  it("explains how to enter a percentage and scores the original text", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const activity = buildActivity({
      questions: [
        {
          id: "n",
          text: "What is margin as a percentage?",
          type: "short-answer",
          correctAnswer: 25,
        },
      ],
    });
    render(<ComprehensionCheck activity={activity} onSubmit={onSubmit} />);
    const field = screen.getByRole("textbox");
    expect(field).toHaveAttribute("inputmode", "decimal");
    expect(field.getAttribute("placeholder")).toContain("%");
    await user.type(field, "25 %");
    await user.click(screen.getByRole("button", { name: /submit answers/i }));
    expect(await screen.findByText(/1\/1 correct/i)).toBeVisible();
    expect(onSubmit.mock.calls[0][0].answers.n).toBe("25 %");
  });

  it("does not crash when correctAnswer is a number (numeric-entry question)", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const activity = buildActivity({
      questions: [
        {
          id: "ne1",
          text: "How many units are in the order?",
          type: "numeric-entry",
          correctAnswer: 42,
          explanation: "There are 42 units.",
        },
      ],
    });

    render(<ComprehensionCheck activity={activity} onSubmit={onSubmit} />);

    const input = screen.getByRole("textbox", { name: /how many units/i });
    expect(input).toHaveAttribute("inputmode", "decimal");
    await user.type(input, "42");
    await user.click(screen.getByRole("button", { name: /submit answers/i }));

    expect(await screen.findByText(/1\/1 correct/i)).toBeInTheDocument();
  });

  it.each(["$1,750", "＄１，７５０"])(
    "accepts %s in a numeric short answer and keeps the original response",
    async (value) => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      const activity = buildActivity({
        questions: [
          { id: "q1", type: "short-answer", text: "What is gross pay?", correctAnswer: 1750 },
        ],
      });
      render(<ComprehensionCheck activity={activity} onSubmit={onSubmit} />);
      await user.type(screen.getByRole("textbox", { name: /gross pay/i }), value);
      await user.click(screen.getByRole("button", { name: /submit answers/i }));
      expect(await screen.findByText(/1\/1 correct/i)).toBeInTheDocument();
      expect(onSubmit.mock.calls[0][0].answers.q1).toBe(value);
    },
  );

  it("does not crash when correctAnswer is a boolean true", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const activity = buildActivity({
      questions: [
        {
          id: "tf1",
          text: "Assets equal liabilities plus equity.",
          type: "true-false",
          correctAnswer: true,
          explanation: "Fundamental accounting equation.",
        },
      ],
    });

    render(<ComprehensionCheck activity={activity} onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: /^true$/i }));
    await user.click(screen.getByRole("button", { name: /submit answers/i }));

    // Should render score without throwing "trim is not a function"
    expect(await screen.findByText(/1\/1 correct/i)).toBeInTheDocument();
  });

  it("keeps multiple-choice option order stable across rerenders", () => {
    const activity = buildActivity({
      questions: [
        {
          id: "stable-order",
          text: "Pick the matching definition",
          type: "multiple-choice",
          options: [
            "100% tests",
            "50% homework, 50% participation",
            "60% formative, 40% summative",
          ],
          correctAnswer: "60% formative, 40% summative",
          explanation: "Course grading split.",
        },
      ],
    });

    const { rerender } = render(<ComprehensionCheck activity={activity} />);

    const questionContainer = screen.getByText(/Pick the matching definition/i).closest("div");
    expect(questionContainer).not.toBeNull();
    const initialOptionLabels = within(questionContainer as HTMLElement)
      .getAllByRole("button")
      .map((button) => button.textContent?.trim());

    rerender(<ComprehensionCheck activity={activity} />);

    const rerenderedContainer = screen.getByText(/Pick the matching definition/i).closest("div");
    expect(rerenderedContainer).not.toBeNull();
    const rerenderedOptionLabels = within(rerenderedContainer as HTMLElement)
      .getAllByRole("button")
      .map((button) => button.textContent?.trim());

    expect(rerenderedOptionLabels).toEqual(initialOptionLabels);
  });

  it("declares the supported practice modes for the family", () => {
    expect(COMPREHENSION_CHECK_SUPPORTED_MODES).toEqual([
      "guided_practice",
      "independent_practice",
      "assessment",
    ]);
  });

  it("resets submitted state when onSubmit throws", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn(() => {
      throw new Error("Submission failed");
    });
    render(<ComprehensionCheck activity={buildActivity()} onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: /Net Income/i }));
    await user.click(screen.getByRole("button", { name: /True/i }));
    await user.click(screen.getByRole("button", { name: /Submit answers/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    // Submit button should be re-enabled because submitted was reset
    expect(screen.getByRole("button", { name: /Submit answers/i })).toBeInTheDocument();
  });
});
