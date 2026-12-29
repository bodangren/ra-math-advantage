import { describe, it, expect, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ComprehensionQuiz } from "@math-platform/activity-components/quiz";
import { ComprehensionQuizActivity } from "@/components/activities/quiz/ComprehensionQuizActivity";
import { IM3_PHASE_ELEVEN_QUIZ_PROPS } from "@/convex/seed/seed_lesson_1_1";

type QuestionType = "multiple_choice" | "true_false" | "short_answer" | "select_all";

interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
}

describe("ComprehensionQuiz", () => {
  const createQuizProps = (questions: Question[]) => ({
    activityId: "quiz-1",
    mode: "teaching" as const,
    questions,
    onSubmit: vi.fn(),
  });

  describe("IM3 quiz math", () => {
    const powers: Question = {
      id: "powers",
      type: "multiple_choice",
      prompt: "Multiply $x^2 \\cdot x^3$.",
      options: ["$x^5$", "$x^6$"],
      correctAnswer: "$x^5$",
      explanation: "Add the exponents $2+3=5$.",
    };

    it("shows IM3 square and cube roots and saves the original options", async () => {
      const user = userEvent.setup();
      const questions: Question[] = [
        {
          id: "root",
          type: "multiple_choice",
          prompt: "Which pair consists of like radicals after simplification?",
          options: ["sqrt(12) and sqrt(18)", "sqrt(8) and 2*sqrt(2)"],
          correctAnswer: "sqrt(8) and 2*sqrt(2)",
        },
        {
          id: "cube",
          type: "multiple_choice",
          prompt: "Which form of $x^{2/3}$ shows the square inside the cube root?",
          options: ["sqrt(x^3)", "cuberoot(x^2)", "sqrt[3](x)^2"],
          correctAnswer: "cuberoot(x^2)",
        },
      ];
      const props = createQuizProps(questions);
      const { container } = render(<ComprehensionQuizActivity {...props} mode="practice" />);
      const formulas = [...container.querySelectorAll("annotation")].map(
        (node) => node.textContent,
      );
      expect(formulas).toContain("\\sqrt{12}");
      expect(formulas).toContain("\\sqrt[3]{x^2}");
      expect(formulas).toContain("(\\sqrt[3]{x})^2");
      expect(container.textContent).not.toMatch(/sqrt\(|cuberoot\(|sqrt\[3\]\(/);
      for (const { correctAnswer } of questions)
        await user.click(screen.getByRole("radio", { name: String(correctAnswer) }));
      await user.click(screen.getByRole("button", { name: "Submit All Answers" }));
      expect(
        props.onSubmit.mock.calls[0][0].parts.map((part: { rawAnswer: unknown }) => part.rawAnswer),
      ).toEqual(["sqrt(8) and 2*sqrt(2)", "cuberoot(x^2)"]);
    });

    it("renders both seeded Think About It prompts without exposing the answer", () => {
      const { container } = render(
        <ComprehensionQuizActivity
          activityId="quiz-1"
          mode="practice"
          {...IM3_PHASE_ELEVEN_QUIZ_PROPS}
        />,
      );
      expect(container.querySelectorAll(".katex")).toHaveLength(3);
      expect(container.textContent).not.toContain("$");
      expect(screen.queryByText(/makes the parabola narrower/)).toBeNull();
      expect(screen.getByRole("radio", { name: "Narrower" })).not.toBeChecked();
    });

    it("renders all question types, preserves input labels, and submits the original values", async () => {
      const user = userEvent.setup();
      const props = createQuizProps([
        powers,
        {
          id: "tf",
          type: "true_false",
          prompt: "Is $3>1$?",
          options: ["True", "False"],
          correctAnswer: "True",
        },
        { id: "short", type: "short_answer", prompt: "Find $2+3$.", correctAnswer: "5" },
        {
          id: "all",
          type: "select_all",
          prompt: "Choose $x^2$.",
          options: ["$x^2$", "$x$"],
          correctAnswer: ["$x^2$"],
        },
      ]);
      const { container } = render(<ComprehensionQuizActivity {...props} mode="practice" />);
      expect(container.querySelectorAll(".katex")).toHaveLength(8);
      expect(container.textContent).not.toContain("$");
      await user.click(screen.getByRole("radio", { name: "$x^5$" }));
      await user.click(screen.getByRole("radio", { name: "True" }));
      await user.type(screen.getByRole("textbox", { name: "Your answer" }), "5");
      await user.click(screen.getByRole("button", { name: "☐ $x^2$" }));
      expect(screen.queryByText(/Add the exponents/)).toBeNull();
      await user.click(screen.getByRole("button", { name: "Submit All Answers" }));
      expect(
        props.onSubmit.mock.calls[0][0].parts.map((part: { rawAnswer: unknown }) => part.rawAnswer),
      ).toEqual(["$x^5$", "True", "5", ["$x^2$"]]);
      expect((await screen.findByText(/Add the exponents/)).querySelector(".katex")).toBeTruthy();
      expect(container.textContent).not.toContain("$");
    });

    it("keeps answers and explanations hidden during a save and a queue retry", async () => {
      const user = userEvent.setup();
      let resolve!: (value: string) => void;
      const pending = new Promise<string>((done) => {
        resolve = done;
      });
      const onComplete = vi.fn();
      render(
        <ComprehensionQuizActivity
          {...createQuizProps([powers])}
          mode="practice"
          onSubmit={() => pending}
          onComplete={onComplete}
        />,
      );
      const correct = screen.getByRole("radio", { name: "$x^5$" });
      await user.click(screen.getByRole("radio", { name: "$x^6$" }));
      await user.click(screen.getByRole("button", { name: "Submit All Answers" }));
      expect(screen.getByRole("status")).toHaveTextContent("Saving answers");
      expect(correct.closest("label")).not.toHaveTextContent("✓");
      expect(screen.queryByText(/Add the exponents/)).toBeNull();
      await act(async () => resolve("retry"));
      expect(screen.getByRole("status")).toBeEmptyDOMElement();
      expect(screen.queryByText(/Add the exponents/)).toBeNull();
      expect(onComplete).not.toHaveBeenCalled();
    });

    it("does not show practice explanations after a rejected lesson save", async () => {
      const user = userEvent.setup();
      const props = createQuizProps([powers]);
      props.onSubmit.mockRejectedValueOnce(new Error("Connection lost"));
      render(<ComprehensionQuizActivity {...props} mode="practice" />);
      await user.click(screen.getByRole("radio", { name: "$x^5$" }));
      await user.click(screen.getByRole("button", { name: "Submit All Answers" }));
      expect(await screen.findByRole("alert")).toHaveTextContent("could not confirm");
      expect(screen.queryByText(/Add the exponents/)).toBeNull();
      expect(screen.queryByText("Correct")).toBeNull();
      expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
      await user.click(screen.getByRole("button", { name: "Submit All Answers" }));
      expect(await screen.findByText("Correct")).toBeVisible();
      expect(screen.getByText(/Add the exponents/)).toBeVisible();
    });

    it("marks each answer after saving and checks further practice without a second save", async () => {
      const user = userEvent.setup();
      const props = createQuizProps([
        powers,
        { id: "root", type: "short_answer", prompt: "Find $\\sqrt{4}$.", correctAnswer: "2" },
      ]);
      const onComplete = vi.fn();
      const { container } = render(
        <ComprehensionQuizActivity {...props} mode="practice" onComplete={onComplete} />,
      );
      await user.click(screen.getByRole("radio", { name: "$x^6$" }));
      await user.type(screen.getByRole("textbox"), "2");
      await user.click(screen.getByRole("button", { name: "Submit All Answers" }));
      expect(await screen.findByText("Not correct")).toBeVisible();
      expect(screen.getByText("Correct")).toBeVisible();
      expect(screen.getByText(/Add the exponents/).querySelector(".katex")).toBeTruthy();
      expect(container.textContent).not.toContain("$");
      await user.click(screen.getByRole("button", { name: "Try again" }));
      expect(screen.queryByText(/Add the exponents/)).toBeNull();
      expect(screen.getByText(/saved answers will not change/)).toBeVisible();
      const check = screen.getByRole("button", { name: "Check answers" });
      expect(check).toBeDisabled();
      await user.click(screen.getByRole("radio", { name: "$x^5$" }));
      await user.type(screen.getByRole("textbox"), "2");
      await user.click(check);
      expect(screen.getAllByText("Correct")).toHaveLength(2);
      expect(props.onSubmit).toHaveBeenCalledOnce();
      expect(onComplete).toHaveBeenCalledOnce();
    });

    it("shows worked examples as text, without the quiz form or distractors", () => {
      render(
        <ComprehensionQuizActivity
          {...createQuizProps([
            powers,
            {
              id: "all",
              type: "select_all",
              prompt: "Choose the factors.",
              options: ["3", "7", "8"],
              correctAnswer: ["3", "7"],
            },
          ])}
        />,
      );
      expect(screen.getByRole("heading", { name: "Worked example" })).toBeVisible();
      expect(screen.queryByRole("radio")).toBeNull();
      expect(screen.queryByRole("button")).toBeNull();
      expect(screen.getByText(/3, 7/)).toBeVisible();
      expect(screen.queryByText("8")).toBeNull();
    });

    it("renders the correct answer and explanation only after the guided retry", async () => {
      const user = userEvent.setup();
      const { container } = render(
        <ComprehensionQuizActivity {...createQuizProps([powers])} mode="guided" />,
      );
      const wrong = screen.getByRole("radio", { name: "$x^6$" });
      await user.click(wrong);
      expect(screen.queryByText(/Add the exponents/)).toBeNull();
      await user.click(screen.getByRole("button", { name: "Try Again" }));
      await user.click(wrong);
      expect(screen.getByText(/Correct answer/).querySelector(".katex")).toBeTruthy();
      expect(screen.getByText(/Add the exponents/).querySelector(".katex")).toBeTruthy();
      expect(container.textContent).not.toContain("$");
    });

    it("renders teaching feedback and keeps the plain shared quiz unchanged", () => {
      const props = createQuizProps([{ ...powers, type: "short_answer" }]);
      const { container, rerender } = render(<ComprehensionQuizActivity {...props} />);
      expect(screen.queryByRole("textbox")).toBeNull();
      expect(screen.getByText(/Correct answer/).querySelector(".katex")).toBeTruthy();
      expect(screen.getByText(/Add the exponents/).querySelector(".katex")).toBeTruthy();
      rerender(<ComprehensionQuiz {...props} />);
      expect(container.textContent).toContain("$x^5$");
      expect(screen.queryByText(/Add the exponents/)).toBeNull();
    });
  });

  describe("question type rendering", () => {
    it("renders multiple_choice question with 4 options", () => {
      const props = createQuizProps([
        {
          id: "q1",
          type: "multiple_choice",
          prompt: "What is the vertex of y = x^2?",
          options: ["(0, 0)", "(1, 1)", "(2, 4)", "(0, 1)"],
          correctAnswer: "(0, 0)",
        },
      ]);

      render(<ComprehensionQuiz {...props} />);

      expect(screen.getByText("What is the vertex of y = x^2?")).toBeInTheDocument();
      expect(screen.getByText("(0, 0)")).toBeInTheDocument();
      expect(screen.getByText("(1, 1)")).toBeInTheDocument();
      expect(screen.getByText("(2, 4)")).toBeInTheDocument();
      expect(screen.getByText("(0, 1)")).toBeInTheDocument();
    });

    it("renders true_false question with 2 options", () => {
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "The discriminant determines the number of real roots.",
          options: ["True", "False"],
          correctAnswer: "True",
        },
      ]);

      render(<ComprehensionQuiz {...props} />);

      expect(
        screen.getByText("The discriminant determines the number of real roots."),
      ).toBeInTheDocument();
      expect(screen.getByText("True")).toBeInTheDocument();
      expect(screen.getByText("False")).toBeInTheDocument();
    });

    it("renders short_answer question with math input", () => {
      const props = createQuizProps([
        {
          id: "q1",
          type: "short_answer",
          prompt: "Solve for x: x^2 = 49",
          correctAnswer: "7",
        },
      ]);

      render(<ComprehensionQuiz {...props} />);

      expect(screen.getByText("Solve for x: x^2 = 49")).toBeInTheDocument();
    });

    it("renders select_all question with multiple correct options", () => {
      const props = createQuizProps([
        {
          id: "q1",
          type: "select_all",
          prompt: "Select all expressions that are equivalent to x^2 - 4:",
          options: ["(x-2)(x+2)", "(x-2)^2", "x^2 - 2x - 2x + 4", "(x+2)(x-2)"],
          correctAnswer: ["(x-2)(x+2)", "(x+2)(x-2)"],
        },
      ]);

      render(<ComprehensionQuiz {...props} />);

      expect(
        screen.getByText("Select all expressions that are equivalent to x^2 - 4:"),
      ).toBeInTheDocument();
      expect(screen.getByText("(x-2)(x+2)")).toBeInTheDocument();
      expect(screen.getByText("(x-2)^2")).toBeInTheDocument();
    });
  });

  describe("teaching mode", () => {
    it("shows correct answers highlighted", () => {
      const props = createQuizProps([
        {
          id: "q1",
          type: "multiple_choice",
          prompt: "What is the vertex of y = x^2?",
          options: ["(0, 0)", "(1, 1)", "(2, 4)", "(0, 1)"],
          correctAnswer: "(0, 0)",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="teaching" />);

      const correctOption = screen.getByRole("radio", { name: "(0, 0) (Correct)" });
      expect(correctOption.closest("label")).toHaveTextContent("(Correct)");
    });

    it("is read-only - no interaction allowed", () => {
      const props = createQuizProps([
        {
          id: "q1",
          type: "multiple_choice",
          prompt: "What is the vertex of y = x^2?",
          options: ["(0, 0)", "(1, 1)", "(2, 4)", "(0, 1)"],
          correctAnswer: "(0, 0)",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="teaching" />);

      const options = screen.getAllByRole("radio");
      options.forEach((option) => {
        expect(option).toBeDisabled();
      });
    });

    it("renders all questions at once", () => {
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
        },
        {
          id: "q2",
          type: "true_false",
          prompt: "Statement 2",
          options: ["True", "False"],
          correctAnswer: "False",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="teaching" />);

      expect(screen.getByText("Statement 1")).toBeInTheDocument();
      expect(screen.getByText("Statement 2")).toBeInTheDocument();
    });
  });

  describe("guided mode", () => {
    it("shows questions one at a time", () => {
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
        },
        {
          id: "q2",
          type: "true_false",
          prompt: "Statement 2",
          options: ["True", "False"],
          correctAnswer: "False",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="guided" />);

      expect(screen.getByText("Statement 1")).toBeInTheDocument();
      expect(screen.queryByText("Statement 2")).not.toBeInTheDocument();
    });

    it("shows next button after answering", async () => {
      const user = userEvent.setup();
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
        },
        {
          id: "q2",
          type: "true_false",
          prompt: "Statement 2",
          options: ["True", "False"],
          correctAnswer: "False",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="guided" />);

      await user.click(screen.getByText("True"));

      expect(screen.getByText(/next/i)).toBeInTheDocument();
    });

    it("gives immediate feedback after answer selection", async () => {
      const user = userEvent.setup();
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
          explanation: "The discriminant formula is b^2 - 4ac",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="guided" />);

      await user.click(screen.getByText("True"));

      expect(screen.getByText(/correct/i)).toBeInTheDocument();
    });

    it("allows one retry on wrong answer before revealing", async () => {
      const user = userEvent.setup();
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
          explanation: "The correct answer is True",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="guided" />);

      await user.click(screen.getByText("False"));
      expect(screen.getByText(/incorrect/i)).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "Try Again" }));
      expect(screen.getByText("False")).toBeInTheDocument();

      await user.click(screen.getByText("True"));
      expect(screen.getByText(/correct/i)).toBeInTheDocument();
    });

    it("shows correct answer after retries exhausted", async () => {
      const user = userEvent.setup();
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
          explanation: "The correct answer is True",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="guided" />);

      await user.click(screen.getByText("False"));
      expect(screen.getByText(/incorrect/i)).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Try Again" }));
      await user.click(screen.getByText("False"));

      expect(screen.getByText(/correct answer: true/i)).toBeInTheDocument();
    });

    it("advances to next question after correct answer", async () => {
      const user = userEvent.setup();
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
        },
        {
          id: "q2",
          type: "true_false",
          prompt: "Statement 2",
          options: ["True", "False"],
          correctAnswer: "False",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="guided" />);

      await user.click(screen.getByText("True"));
      await user.click(screen.getByText(/next/i));

      expect(screen.getByText("Statement 2")).toBeInTheDocument();
    });
  });

  describe("practice mode", () => {
    it("shows all questions at once", () => {
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
        },
        {
          id: "q2",
          type: "true_false",
          prompt: "Statement 2",
          options: ["True", "False"],
          correctAnswer: "False",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="practice" />);

      expect(screen.getByText("Statement 1")).toBeInTheDocument();
      expect(screen.getByText("Statement 2")).toBeInTheDocument();
    });

    it("has submit button that is disabled until all answered", () => {
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
        },
        {
          id: "q2",
          type: "true_false",
          prompt: "Statement 2",
          options: ["True", "False"],
          correctAnswer: "False",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="practice" />);

      const submitButton = screen.getByText(/submit/i);
      expect(submitButton).toBeDisabled();
    });

    it("enables submit after all questions answered", async () => {
      const user = userEvent.setup();
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
        },
        {
          id: "q2",
          type: "true_false",
          prompt: "Statement 2",
          options: ["True", "False"],
          correctAnswer: "False",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="practice" />);

      await user.click(screen.getAllByText("True")[0]);
      await user.click(screen.getAllByText("False")[1]);

      await waitFor(() => {
        expect(screen.getByText(/submit/i)).toBeEnabled();
      });
    });

    it("shows feedback only after batch submit", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="practice" onSubmit={onSubmit} />);

      await user.click(screen.getByText("True"));
      await user.click(screen.getByText(/submit/i));

      await waitFor(() => {
        expect(onSubmit).toHaveBeenCalled();
      });
    });
  });

  describe("score computation", () => {
    it("computes correct score for multiple_choice", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      const props = createQuizProps([
        {
          id: "q1",
          type: "multiple_choice",
          prompt: "Q1",
          options: ["A", "B", "C", "D"],
          correctAnswer: "A",
        },
        {
          id: "q2",
          type: "multiple_choice",
          prompt: "Q2",
          options: ["A", "B", "C", "D"],
          correctAnswer: "B",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="practice" onSubmit={onSubmit} />);

      await user.click(screen.getAllByText("A")[0]);
      await user.click(screen.getAllByText("B")[1]);
      await user.click(screen.getByText(/submit/i));

      await waitFor(() => {
        const call = onSubmit.mock.calls[0][0];
        expect(call.answers.q1.isCorrect).toBe(true);
        expect(call.answers.q2.isCorrect).toBe(true);
      });
    });

    it("computes partial credit for select_all (all-or-nothing)", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      const props = createQuizProps([
        {
          id: "q1",
          type: "select_all",
          prompt: "Select all prime numbers:",
          options: ["2", "4", "5", "9"],
          correctAnswer: ["2", "5"],
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="practice" onSubmit={onSubmit} />);

      await user.click(screen.getByText("2"));
      await user.click(screen.getByText(/submit/i));

      await waitFor(() => {
        const call = onSubmit.mock.calls[0][0];
        expect(call.parts[0].isCorrect).toBe(false);
      });
    });

    it("awards full credit for select_all when all correct selected", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      const props = createQuizProps([
        {
          id: "q1",
          type: "select_all",
          prompt: "Select all prime numbers:",
          options: ["2", "4", "5", "9"],
          correctAnswer: ["2", "5"],
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="practice" onSubmit={onSubmit} />);

      await user.click(screen.getByText("2"));
      await user.click(screen.getByText("5"));
      await user.click(screen.getByText(/submit/i));

      await waitFor(() => {
        const call = onSubmit.mock.calls[0][0];
        expect(call.parts[0].isCorrect).toBe(true);
      });
    });
  });

  describe("submission envelope", () => {
    it("includes per-question answer, correctness, retry count, total score", async () => {
      const user = userEvent.setup();
      const onSubmit = vi.fn();
      const props = createQuizProps([
        {
          id: "q1",
          type: "true_false",
          prompt: "Statement 1",
          options: ["True", "False"],
          correctAnswer: "True",
        },
      ]);

      render(<ComprehensionQuiz {...props} mode="practice" onSubmit={onSubmit} />);

      await user.click(screen.getByText("True"));
      await user.click(screen.getByText(/submit/i));

      await waitFor(() => {
        const envelope = onSubmit.mock.calls[0][0];
        expect(envelope.contractVersion).toBe("practice.v1");
        expect(envelope.activityId).toBe("quiz-1");
        expect(envelope.mode).toBe("independent_practice");
        expect(envelope.answers.q1).toBeDefined();
      });
    });
  });
});

it("waits for Check before grading a guided short answer on both attempts", async () => {
  const user = userEvent.setup();
  const finish = vi.fn(),
    submit = vi.fn();
  render(
    <ComprehensionQuizActivity
      activityId="guided-short"
      mode="guided"
      questions={[
        {
          id: "q",
          type: "short_answer",
          prompt: "Find $9+3$.",
          correctAnswer: "12",
          explanation: "Add the two numbers.",
        },
      ]}
      onComplete={finish}
      onSubmit={submit}
    />,
  );
  const input = screen.getByRole("textbox", { name: "Your answer" });
  const check = () => screen.getByRole("button", { name: "Check" });
  await user.type(input, " ");
  expect(screen.queryByText(/incorrect|correct!|correct answer/i)).toBeNull();
  expect(check()).toBeDisabled();
  await user.type(input, "1");
  expect(screen.queryByText(/incorrect|correct!|correct answer|Add the two numbers/i)).toBeNull();
  await user.click(check());
  expect(screen.getByRole("status")).toHaveTextContent(/^Incorrect\. Try again!$/);
  expect(screen.queryByText("Add the two numbers.")).toBeNull();
  await user.click(screen.getByRole("button", { name: "Try Again" }));
  await user.type(input, "1");
  expect(screen.queryByText(/incorrect|correct!|correct answer|Add the two numbers/i)).toBeNull();
  await user.type(input, "2");
  expect(screen.queryByRole("button", { name: "Finish" })).toBeNull();
  await user.click(check());
  expect(screen.getByRole("status")).toHaveTextContent(/^Correct!$/);
  expect(screen.getByText("Add the two numbers.")).toBeVisible();
  await user.click(screen.getByRole("button", { name: "Finish" }));
  expect(finish).toHaveBeenCalledOnce();
  expect(submit).not.toHaveBeenCalled();
});

it("checks a guided selection as a set and reveals no correct choices until the retry is checked", async () => {
  const user = userEvent.setup();
  render(
    <ComprehensionQuiz
      activityId="guided-set"
      mode="guided"
      questions={[
        {
          id: "set",
          type: "select_all",
          prompt: "Select the even numbers.",
          options: ["2", "3", "4"],
          correctAnswer: ["2", "4"],
        },
      ]}
    />,
  );
  const toggle = (n: string) => screen.getByRole("button", { name: new RegExp(n + "$") });
  const check = () => screen.getByRole("button", { name: "Check" });
  await user.click(toggle("2"));
  expect(screen.queryByText(/incorrect|correct!|correct answer/i)).toBeNull();
  expect(toggle("2")).toHaveAttribute("aria-pressed", "true");
  await user.click(toggle("2"));
  expect(check()).toBeDisabled();
  await user.click(toggle("3"));
  await user.click(check());
  expect(toggle("4")).not.toHaveClass("bg-green-100");
  expect(screen.getByRole("status")).toHaveTextContent(/^Incorrect\. Try again!$/);
  await user.click(screen.getByRole("button", { name: "Try Again" }));
  await user.click(toggle("2"));
  await user.click(toggle("4"));
  expect(screen.queryByText(/incorrect|correct!|correct answer/i)).toBeNull();
  await user.click(toggle("3"));
  await user.click(check());
  expect(screen.getByRole("status")).toHaveTextContent(/^Correct answer: 2, 4$/);
  expect(screen.getByRole("button", { name: "Finish" })).toBeVisible();
});
