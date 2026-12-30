import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  TIERED_ASSESSMENT_SUPPORTED_MODES,
  TieredAssessment,
  type TieredAssessmentActivity,
} from "../../../components/activities/quiz/TieredAssessment";
import { generateProblemInstance } from "@/lib/curriculum/problem-generator";
import type { TieredAssessmentActivityProps } from "@/types/activities";

const applicationTemplate = {
  parameters: {
    units: {
      min: 2,
      max: 2,
      step: 1,
    },
  },
  answerFormula: "units + 2",
  questionTemplate: "How many units are there when {{units}} are increased by 2?",
  tolerance: 0,
};

const buildActivity = (
  overrides: Partial<TieredAssessmentActivityProps> = {},
): TieredAssessmentActivity => ({
  id: "activity-tiered",
  componentKey: "tiered-assessment",
  displayName: "Tiered Check",
  description: "Demonstrate mastery",
  props: {
    title: "Mastery Check",
    description: "Answer the question and solve the application problem.",
    tier: "application",
    allowRetry: true,
    showExplanations: true,
    questions: [
      {
        id: "q1",
        text: "Is revenue an asset?",
        type: "multiple-choice",
        options: ["Yes", "No"],
        correctAnswer: "No",
        explanation: "Revenue is an income statement item.",
      },
    ],
    applicationProblems: [
      {
        id: "ap1",
        prompt: "Solve the application problem.",
        standardCode: "ACC-1.0",
        problemTemplate: applicationTemplate,
      },
    ],
    ...overrides,
  },
  gradingConfig: null,
  standardId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
});

describe("TieredAssessment", () => {
  function studentQuiz() {
    const activity = buildActivity({
      applicationProblems: [],
      questions: [
        { id: "amount", text: "What is equity?", type: "numeric-entry", correctAnswer: 5300 },
        { id: "net", text: "What is the net change?", type: "equation-solver", correctAnswer: 0 },
      ],
    });
    for (const question of activity.props.questions) {
      Reflect.deleteProperty(question, "correctAnswer");
    }
    return activity;
  }

  const saved = {
    answers: { amount: "$5,300", net: "12" },
    correct: { amount: true, net: false },
    attempts: 1,
    passed: false,
  };

  it("shows only the saved result when the individual marks no longer agree", async () => {
    const user = userEvent.setup();
    const quizReview = { ...saved, correct: {}, savedTotal: { score: 1, maxScore: 3 } };
    render(<TieredAssessment activity={{ ...studentQuiz(), quizReview }} />);
    expect(screen.getByText(/Saved score 1\/3/)).toBeVisible();
    expect(screen.getByText(/Below the passing score/)).toBeVisible();
    expect(screen.queryByText(/correct/i)).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /equity/i })).toHaveValue("$5,300");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.queryByText(/Saved score/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Submit answers" })).toBeDisabled();
  });

  it("shows the published limit before the first attempt", () => {
    const activity = studentQuiz();
    activity.props.maxAttempts = 2;
    render(<TieredAssessment activity={activity} />);
    expect(screen.getByText("Attempt 1 of 2")).toBeVisible();
  });

  it("keeps correct amounts on an unlimited retry and sends ungraded parts once", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(
      <TieredAssessment activity={{ ...studentQuiz(), quizReview: saved }} onSubmit={onSubmit} />,
    );
    const amount = screen.getByRole("textbox", { name: /equity/i });
    const net = screen.getByRole("textbox", { name: /net change/i });
    expect(amount).toHaveValue("$5,300");
    expect(net).toHaveValue("12");
    expect(net).toBeDisabled();
    expect(screen.getByText("Correct")).toBeVisible();
    expect(screen.getByText("Incorrect")).toBeVisible();
    expect(screen.getByText(/check the signs/i)).toBeVisible();
    expect(screen.getByText(/1\/2 correct/i)).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("Attempt 2")).toBeInTheDocument();
    expect(amount).toHaveValue("$5,300");
    expect(net).toHaveValue("");
    expect(net).toHaveFocus();
    expect(screen.queryByText(/correct|check the signs/i)).not.toBeInTheDocument();
    await user.type(net, "0");
    await user.click(screen.getByRole("button", { name: "Submit answers" }));
    const payload = onSubmit.mock.calls[0][0];
    expect(payload.attemptNumber).toBe(2);
    expect(payload.answers).toEqual({ amount: "$5,300", net: "0" });
    expect(payload.parts).toHaveLength(2);
    for (const part of payload.parts) {
      expect(part).not.toHaveProperty("isCorrect");
      expect(part).not.toHaveProperty("score");
    }
    expect(payload.analytics).toBeUndefined();
    expect(
      screen.queryByRole("button", { name: /Try again|Submit answers/ }),
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/correct|check the signs/i)).not.toBeInTheDocument();
  });

  it("starts a retest from a passed tier with all fields blank", async () => {
    const user = userEvent.setup();
    const quizReview = {
      ...saved,
      passed: true,
      correct: { amount: true, net: true },
      answers: { amount: "5300", net: "0" },
      attempts: 2,
      maxAttempts: 3,
      retestOpen: true,
    };
    render(<TieredAssessment activity={{ ...studentQuiz(), quizReview }} />);
    expect(screen.getByText("Passed.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Start retest" }));
    expect(screen.getByRole("textbox", { name: /equity/i })).toHaveFocus();
    expect(screen.getByRole("textbox", { name: /equity/i })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: /net change/i })).toHaveValue("");
    expect(screen.queryByText("Correct")).toBeNull();
    expect(screen.getByRole("button", { name: "Submit answers" })).toBeDisabled();
  });

  it.each([true, false])("locks the last attempt when passed is %s", (passed) => {
    const quizReview = { ...saved, attempts: 2, maxAttempts: 2, passed };
    render(<TieredAssessment activity={{ ...studentQuiz(), quizReview }} />);
    expect(screen.getByText("Attempt 2 of 2")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Try again|Submit answers/ }),
    ).not.toBeInTheDocument();
    expect(Boolean(screen.queryByText(/Ask your teacher/))).toBe(!passed);
  });

  it("accepts formatted amounts for numeric and equation questions", async () => {
    const user = userEvent.setup();
    const activity = buildActivity({
      questions: [
        { id: "amount", text: "What is equity?", type: "numeric-entry", correctAnswer: 5300 },
        { id: "net", text: "What is the net change?", type: "equation-solver", correctAnswer: 0 },
      ],
      applicationProblems: [],
    });
    render(<TieredAssessment activity={activity} />);
    const amount = screen.getByRole("textbox", { name: /equity/i });
    const change = screen.getByRole("textbox", { name: /net change/i });
    expect(amount).toHaveAttribute("inputmode", "decimal");
    expect(change).toHaveAttribute("inputmode", "decimal");
    await user.type(amount, "$5,300");
    await user.type(change, "$0.00");
    await user.click(screen.getByRole("button", { name: /submit answers/i }));
    expect(await screen.findByText(/2\/2 correct/i)).toBeInTheDocument();
  });

  it("emits a canonical practice envelope with question and application evidence", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    const generated = generateProblemInstance(applicationTemplate, 123);

    render(<TieredAssessment activity={buildActivity()} onSubmit={onSubmit} />);

    await user.click(screen.getByRole("button", { name: /no/i }));
    await user.type(
      screen.getByPlaceholderText(/enter your numeric answer/i),
      String(generated.correctAnswer),
    );
    await user.click(screen.getByRole("button", { name: /submit answers/i }));

    expect(await screen.findByText(/2\/2 correct/i)).toBeInTheDocument();
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        contractVersion: "practice.v1",
        activityId: "activity-tiered",
        mode: "assessment",
        status: "submitted",
        answers: expect.objectContaining({
          q1: "No",
          ap1: String(generated.correctAnswer),
        }),
        parts: expect.arrayContaining([
          expect.objectContaining({
            partId: "q1",
            rawAnswer: "No",
            isCorrect: true,
          }),
          expect.objectContaining({
            partId: "ap1",
            rawAnswer: String(generated.correctAnswer),
            isCorrect: true,
          }),
        ]),
      }),
    );
  });

  it("declares the supported practice modes for the family", () => {
    expect(TIERED_ASSESSMENT_SUPPORTED_MODES).toEqual(["assessment"]);
  });
});
