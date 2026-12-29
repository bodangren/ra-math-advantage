import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PracticeTestEngine from "@/components/student/PracticeTestEngine";
import type { StudentPracticeTestConfig } from "@/lib/practice-tests/types";

const MOCK_CONFIG: StudentPracticeTestConfig = {
  moduleNumber: 1,
  title: "Module 1",
  description: "Test module",
  lessons: [
    { lessonId: "lesson-1", lessonNumber: 1, title: "Lesson 1" },
    { lessonId: "lesson-2", lessonNumber: 2, title: "Lesson 2" },
  ],
  questions: [
    {
      id: "q1",
      lessonId: "lesson-1",
      prompt: "What is 2+2?",
      choices: ["3", "4", "5", "6"],
    },
    {
      id: "q2",
      lessonId: "lesson-2",
      prompt: "What is 3+3?",
      choices: ["5", "7", "8", "6"],
    },
  ],
  phaseContent: {
    introduction: {
      heading: "Module 1 Practice Test",
      body: "Select lessons and start the test.",
    },
    assessment: {
      questionNumberLabel: "Question {current} of {total}",
      correctFeedback: "Correct!",
      incorrectFeedback: "Incorrect.",
      continueButton: "Continue",
    },
    closing: {
      heading: "Test Complete!",
      perLessonBreakdownLabel: "Breakdown by Lesson",
      retryButton: "Retry Test",
      backToModulesButton: "Back to Modules",
    },
  },
  messaging: {
    selectLessons: "Select lessons:",
    questionCountLabel: "Questions:",
    questionCountPlaceholder: "2",
    startTest: "Start Test",
    noQuestionsAvailable: "No questions available.",
  },
};

vi.mock("@/lib/practice-tests/question-banks", async () => {
  const actual = await vi.importActual<typeof import("@/lib/practice-tests/question-banks")>(
    "@/lib/practice-tests/question-banks",
  );
  return {
    ...actual,
    drawRandomQuestions: (questions: typeof MOCK_CONFIG.questions, count: number) =>
      questions.slice(0, count),
  };
});

describe("PracticeTestEngine", () => {
  const onComplete = vi.fn();

  beforeEach(() => {
    onComplete.mockClear();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (_url, options) => {
        const { questionId, answer } = JSON.parse(options.body);
        const correctAnswer = questionId === "q1" ? "4" : "6";
        return Response.json({
          correct: answer === correctAnswer,
          correctAnswer,
          explanation:
            questionId === "q1" ? "Two plus two equals four." : "Three plus three equals six.",
        });
      }),
    );
  });

  afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders introduction phase with heading and body", () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    expect(screen.getByText("Module 1 Practice Test")).toBeInTheDocument();
    expect(screen.getByText("Select lessons and start the test.")).toBeInTheDocument();
  });

  it("renders lesson checkboxes all selected by default", () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    const checkboxes = screen.getAllByRole("checkbox");
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes[0]).toBeChecked();
    expect(checkboxes[1]).toBeChecked();
  });

  it("allows toggling lesson selection", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    const checkbox1 = screen.getAllByRole("checkbox")[0];
    await userEvent.click(checkbox1);

    expect(checkbox1).not.toBeChecked();
    expect(screen.getByRole("spinbutton")).toHaveValue(1);
    await userEvent.click(screen.getByRole("button", { name: "Clear All" }));
    expect(screen.getByRole("button", { name: "Start Test" })).toBeDisabled();
    expect(screen.getByRole("spinbutton")).toBeDisabled();
  });

  it("clamps question count between 1 and available questions", () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    const input = screen.getByRole("spinbutton");
    expect(input).toHaveValue(2);
  });

  it("allows replacing a question count before starting", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);
    const input = screen.getByRole("spinbutton");
    const start = screen.getByRole("button", { name: "Start Test" });
    await userEvent.clear(input);
    expect(start).toBeDisabled();
    await userEvent.type(input, "1");
    expect(input).toHaveValue(1);
    await userEvent.click(start);
    expect(screen.getByText("Question 1 of 1")).toBeInTheDocument();
  });

  it("advances to assessment phase when Start Test is clicked", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    await userEvent.click(screen.getByRole("button", { name: /Start Test/i }));

    expect(screen.getByText(/Question 1 of 2/i)).toBeInTheDocument();
    expect(screen.getByText("What is 2+2?")).toBeInTheDocument();
  });

  it("renders 4 answer buttons in assessment phase", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    await userEvent.click(screen.getByRole("button", { name: /Start Test/i }));

    expect(screen.getAllByRole("button").length).toBeGreaterThanOrEqual(4);
  });

  it("shows correct feedback when right answer is selected", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    await userEvent.click(screen.getByRole("button", { name: /Start Test/i }));
    await userEvent.click(screen.getByRole("button", { name: "4" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));

    expect(screen.getByText("Correct!")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "4 Your answer Correct answer" })).toBeDisabled();
    expect(screen.getByText("Two plus two equals four.")).toBeInTheDocument();
  });

  it("does not count a failed check and lets the student submit again", async () => {
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 503 }));
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);
    await userEvent.click(screen.getByRole("button", { name: "Start Test" }));
    await userEvent.click(screen.getByRole("button", { name: "4" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/try again/i);
    expect(screen.queryByText("Continue")).toBeNull();
    expect(screen.queryByText("Two plus two equals four.")).toBeNull();
    expect(screen.queryByText("Your answer")).toBeNull();
    expect(screen.queryByText("Correct answer")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "4" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText("Correct!")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("counts each correct answer only once in the lesson breakdown", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);
    await userEvent.click(screen.getByRole("button", { name: "Start Test" }));
    await userEvent.click(screen.getByRole("button", { name: "4" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    await userEvent.click(screen.getByRole("button", { name: "6" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getAllByText("Correct")).toHaveLength(2);
    expect(screen.getAllByText(/^Question \d · Correct$/)).toHaveLength(2);
    expect(onComplete.mock.calls[0][0].perLessonBreakdown).toMatchObject([
      { correct: 1, total: 1 },
      { correct: 1, total: 1 },
    ]);
  });

  it("shows incorrect feedback when wrong answer is selected", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    await userEvent.click(screen.getByRole("button", { name: /Start Test/i }));
    await userEvent.click(screen.getByRole("button", { name: "3" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));

    expect(screen.getByText("Incorrect.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "3 Your answer" })).toHaveClass("border-red-600");
    expect(screen.getByRole("button", { name: "4 Correct answer" })).toHaveClass(
      "border-green-600",
    );
    for (const button of screen
      .getAllByRole("button")
      .filter((button) => button.hasAttribute("disabled"))) {
      expect(button).toHaveClass("disabled:opacity-100");
      expect(button).not.toHaveClass("disabled:opacity-50");
    }
    expect(screen.getByText("Two plus two equals four.")).toBeInTheDocument();
  });

  it("disables answer buttons after selection", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    await userEvent.click(screen.getByRole("button", { name: /Start Test/i }));
    const answerButtons = screen.getAllByRole("button").filter((b) => {
      const text = b.textContent ?? "";
      return ["4", "3", "5", "6"].includes(text);
    });

    await userEvent.click(answerButtons[0]);
    expect(fetch).not.toHaveBeenCalled();
    await userEvent.click(answerButtons[1]);
    expect(answerButtons[1]).toHaveAttribute("aria-pressed", "true");
    expect(answerButtons[0]).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));

    answerButtons.forEach((btn) => {
      expect(btn).toBeDisabled();
    });
  });

  it("advances to next question on Continue", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    await userEvent.click(screen.getByRole("button", { name: /Start Test/i }));
    await userEvent.click(screen.getByRole("button", { name: "4" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await userEvent.click(screen.getByRole("button", { name: /Continue/i }));

    expect(screen.getByText("What is 3+3?")).toBeInTheDocument();
    expect(screen.getByText(/Question 2 of 2/i)).toBeInTheDocument();
  });

  it("shows closing phase after last question and calls onComplete", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    await userEvent.click(screen.getByRole("button", { name: /Start Test/i }));
    await userEvent.click(screen.getByRole("button", { name: "4" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await userEvent.click(screen.getByRole("button", { name: /Continue/i }));
    await userEvent.click(screen.getByRole("button", { name: "6" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await userEvent.click(screen.getByRole("button", { name: /Continue/i }));

    await waitFor(() => {
      expect(screen.getByText("Test Complete!")).toBeInTheDocument();
    });

    expect(screen.getByText("Question 1 · Correct")).toBeVisible();
    expect(screen.getByText("Question 2 · Correct")).toBeVisible();
    expect(screen.queryByText(/%|\d\/\d/)).toBeNull();
    expect(screen.queryByText("Review missed questions")).toBeNull();
    expect(screen.getByRole("link", { name: "Back to Study Hub" })).toHaveAttribute(
      "href",
      "/student/im3/study",
    );

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledTimes(1);
    });

    const result = onComplete.mock.calls[0][0];
    expect(result.moduleNumber).toBe(1);
    expect(result.score).toBe(2);
    expect(result.questionCount).toBe(2);
  });

  it("shows per-lesson breakdown in closing phase", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    await userEvent.click(screen.getByRole("button", { name: /Start Test/i }));
    await userEvent.click(screen.getByRole("button", { name: "4" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await userEvent.click(screen.getByRole("button", { name: /Continue/i }));
    await userEvent.click(screen.getByRole("button", { name: "6" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await userEvent.click(screen.getByRole("button", { name: /Continue/i }));

    await waitFor(() => {
      expect(screen.getByText("Lesson 1")).toBeInTheDocument();
      expect(screen.getByText("Lesson 2")).toBeInTheDocument();
    });
  });

  it("allows retrying the test from closing phase", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    await userEvent.click(screen.getByRole("button", { name: /Start Test/i }));
    await userEvent.click(screen.getByRole("button", { name: "4" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await userEvent.click(screen.getByRole("button", { name: /Continue/i }));
    await userEvent.click(screen.getByRole("button", { name: "6" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await userEvent.click(screen.getByRole("button", { name: /Continue/i }));

    await waitFor(() => {
      expect(screen.getByText("Test Complete!")).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole("button", { name: /Retry Test/i }));

    expect(screen.getByText("Module 1 Practice Test")).toBeInTheDocument();
    expect(onComplete).toHaveBeenCalledTimes(1);
    await userEvent.click(screen.getByRole("button", { name: "Start Test" }));
    expect(screen.queryByText("Continue")).toBeNull();
    expect(screen.getByRole("button", { name: "4" })).toBeEnabled();
    await userEvent.click(screen.getByRole("button", { name: "3" }));
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText("Incorrect.")).toBeInTheDocument();
  });

  it("tracks partial scores correctly", async () => {
    render(<PracticeTestEngine moduleConfig={MOCK_CONFIG} onComplete={onComplete} />);

    await userEvent.click(screen.getByRole("button", { name: /Start Test/i }));
    await userEvent.click(screen.getByRole("button", { name: "3" })); // wrong
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await userEvent.click(screen.getByRole("button", { name: /Continue/i }));
    await userEvent.click(screen.getByRole("button", { name: "6" })); // correct
    await userEvent.click(screen.getByRole("button", { name: "Check answer" }));
    await userEvent.click(screen.getByRole("button", { name: /Continue/i }));

    await waitFor(() => {
      expect(screen.getByText("Question 1 · Not correct yet")).toBeInTheDocument();
      expect(screen.getByText("Question 2 · Correct")).toBeInTheDocument();
      expect(screen.queryByText(/%|\d\/\d/)).toBeNull();
    });

    const result = onComplete.mock.calls[0][0];
    expect(result.score).toBe(1);
    expect(screen.getByRole("link", { name: "Back to Study Hub" })).toHaveAttribute(
      "href",
      "/student/im3/study",
    );
    await userEvent.click(screen.getByText("Review missed questions"));
    expect(screen.getByRole("heading", { name: "1. What is 2+2?" })).toBeVisible();
    expect(screen.getByText("Two plus two equals four.")).toBeVisible();
    expect(screen.queryByText(/What is 3\+3/)).toBeNull();
    expect(screen.getByText("Your answer").parentElement).toHaveTextContent("Your answer 3");
    expect(screen.getByText("Correct answer").parentElement).toHaveTextContent("Correct answer 4");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledTimes(2);
  });
});

describe("A missed practice question", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it.each([true, false])(
    "checks one step, then keeps the first answer and score (step correct %s)",
    async (correct) => {
      const onComplete = vi.fn();
      const api = vi
        .fn()
        .mockResolvedValueOnce(
          Response.json({
            correct: false,
            correctAnswer: "4",
            explanation: "Two pairs give four.",
            review: {
              skill: "Counting",
              prompt: "How many dots in •••?",
              choices: ["Three", "Two"],
            },
          }),
        )
        .mockResolvedValueOnce(new Response(null, { status: 500 }))
        .mockResolvedValueOnce(Response.json({ correct, explanation: "Count one, two, three." }));
      vi.stubGlobal("fetch", api);
      render(
        <PracticeTestEngine
          moduleConfig={{ ...MOCK_CONFIG, questions: [MOCK_CONFIG.questions[0]] }}
          onComplete={onComplete}
        />,
      );
      const click = async (name: string) =>
        userEvent.click(await screen.findByRole("button", { name }));
      await click("Start Test");
      await click("3");
      await click("Check answer");
      expect(await screen.findByText("How many dots in •••?")).toBeInTheDocument();
      expect(screen.queryByText("Count one, two, three.")).toBeNull();
      const choice = correct ? "Three" : "Two";
      await click(choice);
      expect(await screen.findByRole("alert")).toHaveTextContent(/try again/i);
      expect(screen.getByRole("button", { name: choice })).toBeEnabled();
      await click(choice);
      expect(await screen.findByText("Count one, two, three.")).toBeInTheDocument();
      expect(
        screen.getByRole("button", {
          name: correct ? "Three Your answer Correct answer" : "Two Your answer",
        }),
      ).toBeDisabled();
      if (!correct)
        expect(screen.getByRole("button", { name: "Three Correct answer" })).toBeDisabled();
      expect(
        screen.getByText(correct ? "This step is correct." : "Review this step."),
      ).toBeInTheDocument();
      expect(JSON.parse(api.mock.calls[2][1].body)).toEqual({
        questionId: "q1",
        answer: "3",
        moduleNumber: 1,
        reviewAnswer: choice,
      });
      await click("Try the original question again");
      expect(screen.queryByText("Two pairs give four.")).toBeNull();
      expect(screen.queryByText("Your answer")).toBeNull();
      expect(screen.queryByText("Correct answer")).toBeNull();
      expect(screen.getByRole("button", { name: "4" })).toBeEnabled();
      await click(correct ? "4" : "5");
      await click("Check answer");
      expect(
        screen.getByText(correct ? "Correct on retry." : "Check the explanation again."),
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", {
          name: correct ? "4 Your answer Correct answer" : "5 Your answer",
        }),
      ).toBeDisabled();
      await click("Continue");
      await userEvent.click(screen.getByText("Review missed questions"));
      expect(screen.getByText("Your answer").parentElement).toHaveTextContent("Your answer 3");
      expect(onComplete).toHaveBeenCalledTimes(1);
      expect(onComplete.mock.calls[0][0]).toMatchObject({
        answers: [{ questionId: "q1", answer: "3" }],
        score: 0,
        questionCount: 1,
        perLessonBreakdown: [{ lessonId: "lesson-1", correct: 0, total: 1 }],
      });
      expect(api).toHaveBeenCalledTimes(3);
    },
  );
});
