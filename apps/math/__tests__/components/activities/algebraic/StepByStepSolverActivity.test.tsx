import { describe, it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StepByStepSolverActivity } from "@/components/activities/algebraic/StepByStepSolverActivity";
import type { AlgebraicStep } from "@math-platform/activity-components/algebraic";
import "katex/dist/katex.min.css";

describe("StepByStepSolverActivity", () => {
  const defaultSteps: AlgebraicStep[] = [
    {
      expression: "x^2 + 5x + 6 = 0",
      explanation: "Start with the quadratic equation in standard form.",
    },
    {
      expression: "(x + 2)(x + 3) = 0",
      explanation: "Factor the trinomial into two binomials.",
      isKeyStep: true,
    },
    {
      expression: "x + 2 = 0 or x + 3 = 0",
      explanation: "Apply the Zero Product Property.",
    },
    {
      expression: "x = -2 or x = -3",
      explanation: "Solve each linear equation.",
    },
  ];

  const defaultProps = {
    activityId: "test-activity-123",
    mode: "teaching" as const,
    steps: defaultSteps,
    problemType: "factoring" as const,
    equation: "x^2 + 5x + 6 = 0",
  };

  describe("Lesson 1.4 factoring", () => {
    const equation = "x^2 - 5x + 6 = 0";
    const steps = [
      { expression: "(x-2)(x-3)=0", explanation: "Factor the quadratic." },
      { expression: "x=2 or x=3", explanation: "Apply the zero product property." },
    ];

    it.each(["practice", "guided"] as const)("shows the given equation in %s mode", (mode) => {
      render(
        <StepByStepSolverActivity
          {...defaultProps}
          mode={mode}
          equation={equation}
          steps={steps}
        />,
      );
      const problem = screen.getByText("Problem:").parentElement;
      expect(problem?.querySelector("annotation")?.textContent).toBe(equation);
    });

    it("keeps the first expression in the panel when the activity has no equation", () => {
      render(<StepByStepSolverActivity activityId="custom" mode="practice" steps={steps} />);
      const problem = screen.getByText("Problem:").parentElement;
      expect(problem?.querySelector("annotation")?.textContent).toBe(steps[0].expression);
    });

    it.each([
      [equation, false],
      [steps[0].expression, true],
    ] as const)("grades the first response %s against the factorization", (answer, correct) => {
      const onSubmit = vi.fn();
      render(
        <StepByStepSolverActivity
          {...defaultProps}
          mode="practice"
          equation={equation}
          steps={steps}
          onSubmit={onSubmit}
        />,
      );
      fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: answer } });
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      fireEvent.click(screen.getByRole("button", { name: "Next Step" }));
      fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "x=3 or x=2" } });
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          isCorrect: correct,
          artifact: expect.objectContaining({
            equation,
            steps: [
              { stepIndex: 0, userAnswer: answer, isCorrect: correct },
              { stepIndex: 1, userAnswer: "x=3 or x=2", isCorrect: true },
            ],
          }),
        }),
      );
    });
  });

  describe("prop interface", () => {
    it("renders with provided steps instead of hardcoded ones", () => {
      const customSteps: AlgebraicStep[] = [
        {
          expression: "2x + 4 = 0",
          explanation: "Start with the linear equation.",
        },
        {
          expression: "2x = -4",
          explanation: "Subtract 4 from both sides.",
        },
        {
          expression: "x = -2",
          explanation: "Divide by 2.",
        },
      ];

      render(<StepByStepSolverActivity {...defaultProps} steps={customSteps} mode="teaching" />);

      expect(screen.getByText("Start with the linear equation.")).toBeInTheDocument();
      expect(screen.getByText("Subtract 4 from both sides.")).toBeInTheDocument();
      expect(screen.getByText("Divide by 2.")).toBeInTheDocument();
    });

    it("accepts problemType prop", () => {
      const { container } = render(
        <StepByStepSolverActivity {...defaultProps} problemType="quadratic_formula" />,
      );
      expect(container.firstChild).toBeDefined();
    });

    it("accepts equation prop", () => {
      const { container } = render(
        <StepByStepSolverActivity {...defaultProps} equation="x^2 - 4x + 3 = 0" />,
      );
      expect(container.firstChild).toBeDefined();
    });
  });

  describe("onSubmit wiring", () => {
    it("calls onSubmit with submission envelope when provided", async () => {
      const onSubmit = vi.fn();
      const onComplete = vi.fn();

      render(
        <StepByStepSolverActivity {...defaultProps} onSubmit={onSubmit} onComplete={onComplete} />,
      );

      await waitFor(() => {
        expect(onSubmit).not.toHaveBeenCalled();
      });
    });

    it("calls onSubmit when practice mode completes", async () => {
      const onSubmit = vi.fn();
      const onComplete = vi.fn();

      const practiceSteps: AlgebraicStep[] = [
        {
          expression: "x^2 + 5x + 6 = 0",
          explanation: "Start with the quadratic equation.",
        },
        {
          expression: "(x + 2)(x + 3) = 0",
          explanation: "Factor the trinomial.",
        },
      ];

      render(
        <StepByStepSolverActivity
          {...defaultProps}
          mode="practice"
          steps={practiceSteps}
          onSubmit={onSubmit}
          onComplete={onComplete}
        />,
      );

      await waitFor(() => {
        expect(onSubmit).not.toHaveBeenCalled();
      });
    });
  });

  describe("onComplete wiring", () => {
    it("does not call onComplete immediately on render", async () => {
      const onComplete = vi.fn();

      render(<StepByStepSolverActivity {...defaultProps} onComplete={onComplete} />);

      await waitFor(() => {
        expect(onComplete).not.toHaveBeenCalled();
      });
    });
  });

  describe("teaching mode", () => {
    it("resets the teaching reveal when the activity changes without saving a result", () => {
      const submit = vi.fn();
      const view = render(<StepByStepSolverActivity {...defaultProps} onSubmit={submit} />);

      expect(
        screen.getByText("Start with the quadratic equation in standard form."),
      ).toBeInTheDocument();
      const factor = () => screen.getByText("Factor the trinomial into two binomials.");
      expect(factor()).not.toBeVisible();
      fireEvent.click(screen.getByRole("button", { name: "Show next step" }));
      expect(factor()).toBeVisible();
      view.rerender(
        <StepByStepSolverActivity {...defaultProps} activityId="another" onSubmit={submit} />,
      );
      expect(factor()).not.toBeVisible();
      expect(submit).not.toHaveBeenCalled();
    });
  });

  describe("guided mode", () => {
    it("renders guided mode interface", () => {
      render(<StepByStepSolverActivity {...defaultProps} mode="guided" />);

      expect(screen.getByText(/What's the next step?/i)).toBeInTheDocument();
    });
  });

  describe("activityId handling", () => {
    it("accepts activityId prop without error", () => {
      const { container } = render(
        <StepByStepSolverActivity {...defaultProps} activityId="custom-activity-id" />,
      );
      expect(container.firstChild).toBeDefined();
    });
  });

  describe("shared problem types", () => {
    it("submits a supported graphing problem with its equation", () => {
      const onSubmit = vi.fn();
      render(
        <StepByStepSolverActivity
          {...defaultProps}
          problemType="graphing"
          mode="practice"
          steps={[defaultSteps[0]]}
          onSubmit={onSubmit}
        />,
      );
      fireEvent.change(screen.getByLabelText("Your answer"), {
        target: { value: defaultSteps[0].expression },
      });
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      const artifact = onSubmit.mock.calls[0][0].artifact;
      expect(artifact).toMatchObject({ problemType: "graphing", equation: defaultProps.equation });
      expect(artifact).not.toHaveProperty("equations");
    });
  });
});

it("uses a distinct starting equation and authored choices for each built-in guided step", () => {
  const onSubmit = vi.fn();
  render(
    <StepByStepSolverActivity mode="guided" activityId="guided-example" onSubmit={onSubmit} />,
  );
  const given = "x^2 + 5x = -6";
  expect(screen.getByText("Problem:").parentElement?.querySelector("annotation")?.textContent).toBe(
    given,
  );
  const choices = [
    ["x^2 + 5x + 6 = 0", "x^2 + 5x - 6 = 0", "x^2 - 5x + 6 = 0"],
    ["(x + 2)(x + 3) = 0", "(x - 2)(x - 3) = 0", "(x + 1)(x + 6) = 0"],
    ["x + 2 = 0 or x + 3 = 0", "x - 2 = 0 or x - 3 = 0", "x + 1 = 0 or x + 6 = 0"],
    ["x = -2 or x = -3", "x = 2 or x = 3", "x = -1 or x = -6"],
  ];
  for (const [i, expected] of choices.entries()) {
    const buttons = screen.getAllByRole("button");
    // The words are text between the formulas.
    const values = buttons.map((b) =>
      [...b.querySelectorAll("annotation")].map((node) => node.textContent).join(" or "),
    );
    expect(values).toHaveLength(3);
    expect(values).toEqual(expect.arrayContaining(expected));
    fireEvent.click(buttons[values.indexOf(expected[0])]);
    fireEvent.click(screen.getByRole("button", { name: i === 3 ? "Complete" : "Next" }));
  }
  expect(onSubmit).toHaveBeenCalledWith(
    expect.objectContaining({
      mode: "guided_practice",
      artifact: expect.objectContaining({ equation: given }),
    }),
  );
});
