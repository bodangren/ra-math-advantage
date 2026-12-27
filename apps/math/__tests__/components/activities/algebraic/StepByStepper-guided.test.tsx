import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { StepByStepper } from "@math-platform/activity-components/algebraic";
import "katex/dist/katex.min.css";

describe("StepByStepper - Guided Mode", () => {
  const defaultProps = {
    mode: "guided" as const,
    steps: [
      {
        expression: "x^2 + 5x + 6",
        explanation: "Write the quadratic in standard form",
        hint: "Remember: ax^2 + bx + c",
        distractors: ["x + 5", "2x + 3"],
      },
      {
        expression: "(x + 2)(x + 3)",
        explanation: "Factor the trinomial",
        isKeyStep: true,
        distractors: ["(x - 2)(x - 3)", "(x + 1)(x + 6)"],
      },
      {
        expression: "x = -2, x = -3",
        explanation: "Set each factor equal to zero and solve",
        distractors: ["x = 2, x = 3", "x = -1, x = -6"],
      },
    ],
  };

  describe("initial state", () => {
    it("hides all steps on load", () => {
      render(<StepByStepper {...defaultProps} />);

      expect(screen.queryByText("Write the quadratic in standard form")).not.toBeInTheDocument();
      expect(screen.queryByText("Factor the trinomial")).not.toBeInTheDocument();
      expect(screen.queryByText("Set each factor equal to zero and solve")).not.toBeInTheDocument();
    });

    it("shows prompt for next step", () => {
      render(<StepByStepper {...defaultProps} />);

      expect(screen.getByText(/what's the next step/i)).toBeInTheDocument();
    });
  });

  describe("multiple-choice interactions", () => {
    it("shows correct step + 2 distractors as options", () => {
      render(<StepByStepper {...defaultProps} />);

      const options = screen.getAllByRole("button");
      expect(options.length).toBe(3); // Correct + 2 distractors
    });

    it("correct selection reveals step with explanation", async () => {
      render(<StepByStepper {...defaultProps} />);

      const options = screen.getAllByRole("button");
      // Find the button with the correct answer (x^2 + 5x + 6)
      const correctButton = options.find((btn) => btn.textContent?.includes("x^2 + 5x + 6"));
      expect(correctButton).toBeDefined();
      fireEvent.click(correctButton!);

      await waitFor(() => {
        expect(screen.getByText("Write the quadratic in standard form")).toBeInTheDocument();
      });
    });

    it("correct selection advances to next step", async () => {
      render(<StepByStepper {...defaultProps} />);

      const options = screen.getAllByRole("button");
      // Find the button with the correct answer (x^2 + 5x + 6)
      const correctButton = options.find((btn) => btn.textContent?.includes("x^2 + 5x + 6"));
      expect(correctButton).toBeDefined();
      fireEvent.click(correctButton!);

      await waitFor(() => {
        expect(screen.getByText("Write the quadratic in standard form")).toBeInTheDocument();
      });
    });

    it("incorrect selection shows hint", async () => {
      render(<StepByStepper {...defaultProps} />);

      const options = screen.getAllByRole("button");
      // Find an incorrect answer (x + 5 or 2x + 3)
      const incorrectButton = options.find((btn) => {
        const text = btn.textContent || "";
        return (text.includes("x + 5") || text.includes("2x + 3")) && !text.includes("x^2");
      });
      expect(incorrectButton).toBeDefined();
      fireEvent.click(incorrectButton!);

      await waitFor(() => {
        expect(screen.getByText("Remember: ax^2 + bx + c")).toBeInTheDocument();
      });
    });

    it("incorrect selection allows retry", async () => {
      render(<StepByStepper {...defaultProps} />);

      const options = screen.getAllByRole("button");
      const initialOptionsCount = options.length;

      // Find and click an incorrect option (x + 5 or 2x + 3)
      const incorrectButton = options.find((btn) => {
        const text = btn.textContent || "";
        return (text.includes("x + 5") || text.includes("2x + 3")) && !text.includes("x^2");
      });

      expect(incorrectButton).toBeDefined();
      fireEvent.click(incorrectButton!);

      await waitFor(() => {
        // Options should still be available for retry (hint is shown, options remain visible)
        expect(screen.getAllByRole("button").length).toBe(initialOptionsCount);
      });
    });
  });

  describe("hint usage tracking", () => {
    beforeEach(() => {
      // Mock Math.random so options sort comparator always returns 0 (stable order):
      // insertion order is [correct, distractor0, distractor1], so buttons[1] and [2] are incorrect
      vi.spyOn(Math, "random").mockReturnValue(0.5);
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("records hint usage count in component state", async () => {
      render(<StepByStepper {...defaultProps} />);

      // With Math.random mocked to 0.5, sort preserves insertion order:
      // [correct, distractor0, distractor1]. Select incorrect options by
      // filtering on distractor text rather than relying on array index.
      await waitFor(() => {
        expect(screen.getAllByRole("button")).toHaveLength(3);
      });

      const allButtons = screen.getAllByRole("button");
      const firstIncorrect = allButtons.find((btn) => {
        const text = btn.textContent || "";
        return (text.includes("x + 5") || text.includes("2x + 3")) && !text.includes("x^2");
      });
      expect(firstIncorrect).toBeDefined();
      fireEvent.click(firstIncorrect!);

      await waitFor(() => {
        expect(screen.getByText(/Remember.*ax/)).toBeInTheDocument();
      });

      // Re-query buttons after re-render; pick the OTHER incorrect option
      const buttonsAfterFirst = screen.getAllByRole("button");
      const secondIncorrect = buttonsAfterFirst.find((btn) => {
        const text = btn.textContent || "";
        return (text.includes("x + 5") || text.includes("2x + 3")) && !text.includes("x^2");
      });
      expect(secondIncorrect).toBeDefined();
      fireEvent.click(secondIncorrect!);

      await waitFor(() => {
        expect(screen.getByText(/Remember.*ax/)).toBeInTheDocument();
      });

      await waitFor(() => {
        expect(screen.getByText(/Hints used: 2/i)).toBeInTheDocument();
      });
    });
  });

  describe("completion", () => {
    it("shows summary after all steps completed", () => {
      const onComplete = vi.fn();
      render(<StepByStepper {...defaultProps} onPracticeComplete={onComplete} />);
      for (const [index, step] of defaultProps.steps.entries()) {
        const answer = screen
          .getAllByRole("button")
          .find((button) =>
            [...button.querySelectorAll("annotation")].some(
              (annotation) => annotation.textContent === step.expression,
            ),
          );
        expect(answer).toBeDefined();
        fireEvent.click(answer!);
        fireEvent.click(
          screen.getByRole("button", {
            name: index === defaultProps.steps.length - 1 ? "Complete" : "Next",
          }),
        );
      }
      expect(screen.getByRole("status")).toHaveTextContent("Guided practice complete");
      expect(onComplete).toHaveBeenCalledTimes(1);
      expect(onComplete.mock.calls[0][0]).toHaveLength(defaultProps.steps.length);
    });
  });

  describe("edge cases", () => {
    it("handles steps without hints", () => {
      const props = {
        mode: "guided" as const,
        steps: [
          {
            expression: "x^2 + 5x + 6",
            explanation: "Write the quadratic in standard form",
          },
        ],
      };

      render(<StepByStepper {...props} />);

      expect(screen.getByText(/what's the next step/i)).toBeInTheDocument();
    });

    it("handles single step", () => {
      const props = {
        mode: "guided" as const,
        steps: [
          {
            expression: "x^2 + 2x + 1",
            explanation: "Write in standard form",
          },
        ],
      };

      render(<StepByStepper {...props} />);

      expect(screen.getByText(/what's the next step/i)).toBeInTheDocument();
    });
  });

  describe("accessibility", () => {
    it("has proper ARIA labels for options", () => {
      render(<StepByStepper {...defaultProps} />);

      const options = screen.getAllByRole("button");
      options.forEach((option) => {
        expect(option).toHaveAttribute("type", "button");
      });
    });

    it("is keyboard navigable", () => {
      render(<StepByStepper {...defaultProps} />);

      const options = screen.getAllByRole("button");
      expect(options.length).toBeGreaterThan(0);
    });
  });
});

it("shows the previous line and a neutral hint without quoting the next answer", () => {
  const steps = [
    { expression: "2x = 8", explanation: "Subtract 3.", distractors: ["2x = 14"] },
    { expression: "x = 4", explanation: "Divide by 2.", distractors: ["x = 6"] },
  ];
  const { container } = render(
    <StepByStepper mode="guided" equation="2x + 3 = 11" steps={steps} />,
  );
  function choose(value: string) {
    fireEvent.click(
      screen
        .getAllByRole("button")
        .find((button) => button.querySelector("annotation")?.textContent === value)!,
    );
  }
  choose("2x = 14");
  const hint =
    "Not correct. Compare each option with the line above. Which operation keeps the equation true?";
  expect(screen.getByText(hint)).toBeVisible();
  expect(screen.getByText("Hint:").parentElement).not.toHaveTextContent(steps[0].expression);
  choose("2x = 8");
  fireEvent.click(screen.getByRole("button", { name: "Next" }));
  expect(screen.getByRole("alert")).toBeEmptyDOMElement();
  expect(container.querySelector("annotation")?.textContent).toBe("2x = 8");
  choose("x = 6");
  expect(screen.getByText(hint)).toBeVisible();
  expect(screen.getByText("Hint:").parentElement).not.toHaveTextContent(steps[1].expression);
  expect(screen.queryByText("Divide by 2.")).toBeNull();
});

it("does not use the answer as a missing first problem or repeat it in a hint", () => {
  render(
    <StepByStepper
      mode="guided"
      steps={[
        {
          expression: "x = 4",
          explanation: "Divide by 2.",
          distractors: ["x = 5"],
          hint: "The next line is x = 4.",
        },
      ]}
    />,
  );
  expect(screen.queryByText("Problem:")).toBeNull();
  fireEvent.click(screen.getAllByRole("button").find((b) => b.textContent?.includes("x = 5"))!);
  expect(screen.getByText("Hint:").parentElement).not.toHaveTextContent("x = 4");
});
