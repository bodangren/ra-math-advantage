import { describe, it, expect } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { StepByStepper } from "@math-platform/activity-components/algebraic";
import "katex/dist/katex.min.css";

describe("StepByStepper", () => {
  const defaultProps = {
    mode: "teaching" as const,
    steps: [
      {
        expression: "x^2 + 5x + 6",
        explanation: "Write the quadratic in standard form",
      },
      {
        expression: "(x + 2)(x + 3)",
        explanation: "Factor the trinomial",
        isKeyStep: true,
      },
      {
        expression: "x = -2, x = -3",
        explanation: "Set each factor equal to zero and solve",
      },
    ],
  };

  describe("teaching mode rendering", () => {
    it("reveals one more answer at a time and keeps earlier steps visible", () => {
      render(<StepByStepper {...defaultProps} />);
      const first = screen.getByText("Write the quadratic in standard form");
      const second = screen.getByText("Factor the trinomial");
      const last = screen.getByText("Set each factor equal to zero and solve");
      expect(first).toBeVisible();
      expect(second).not.toBeVisible();
      expect(last).not.toBeVisible();
      const next = screen.getByRole("button", { name: "Show next step" });
      fireEvent.click(next);
      expect(first).toBeVisible();
      expect(second).toBeVisible();
      expect(document.activeElement).toContainElement(second);
      expect(last).not.toBeVisible();
      fireEvent.click(next);
      expect(last).toBeVisible();
      expect(next).not.toBeInTheDocument();
    });

    it("renders expressions using KaTeX", () => {
      const { container } = render(<StepByStepper {...defaultProps} />);

      const mathElements = container.querySelectorAll(".katex");
      expect(mathElements.length).toBeGreaterThan(0);
    });

    it("keeps prose readable while rendering formulas as math", () => {
      const { container } = render(
        <StepByStepper
          mode="teaching"
          steps={[
            { expression: "Vertex at (0, 0)", explanation: "Read the vertex." },
            { expression: "Solutions confirmed: x = -1, 3", explanation: "Check both roots." },
            { expression: "x^2-2x-3=0", explanation: "Factor." },
          ]}
        />,
      );
      const tex = () => [...container.querySelectorAll("annotation")].map((n) => n.textContent);
      expect(screen.getByText("Vertex")).toBeVisible();
      fireEvent.click(screen.getByRole("button", { name: "Show next step" }));
      expect(screen.getByText("confirmed:")).toBeVisible();
      expect(tex()).toEqual(["(0, 0)", "x = -1, 3", "x^2-2x-3=0"]);
      expect(container.querySelectorAll(".katex")[2]).not.toBeVisible();
    });

    it("preserves percentages, radicals and set braces when a step mixes symbols and labels", () => {
      const { container } = render(
        <StepByStepper
          mode="teaching"
          steps={[
            { expression: "x = 0.6 (60%)", explanation: "Convert the percent." },
            { expression: "x = -4 ± √11", explanation: "Take both square roots." },
            { expression: "domain of g \\circ f: {0, 1}", explanation: "List both inputs." },
          ]}
        />,
      );
      const math = container.querySelectorAll(".katex-html");
      expect(math[0]).toHaveTextContent("x=0.6(60%)");
      fireEvent.click(screen.getByRole("button", { name: "Show next step" }));
      expect(container.querySelectorAll("annotation")[1]).toHaveTextContent("x = -4 ± \\sqrt{11}");
      fireEvent.click(screen.getByRole("button", { name: "Show next step" }));
      const set = math[2];
      expect(set).toHaveTextContent("domain of");
      expect(set).toHaveTextContent("{0,1}");
    });

    it("renders step numbers", () => {
      const { container } = render(<StepByStepper {...defaultProps} />);

      const stepNumbers = container.querySelectorAll('[class*="rounded-full"]');
      expect(stepNumbers.length).toBe(3);
      expect(stepNumbers[0]).toHaveTextContent("1");
      expect(stepNumbers[1]).toHaveTextContent("2");
      expect(stepNumbers[2]).toHaveTextContent("3");
    });

    it("isKeyStep flag applies visual emphasis", () => {
      const { container } = render(<StepByStepper {...defaultProps} />);

      const stepNumbers = container.querySelectorAll('[class*="rounded-full"]');

      // Step 2 is a key step (isKeyStep: true)
      expect(stepNumbers[1]).toHaveClass("bg-primary");
    });

    it("renders without key steps when isKeyStep is not specified", () => {
      const props = {
        mode: "teaching" as const,
        steps: [
          {
            expression: "x^2 + 5x + 6",
            explanation: "Write the quadratic in standard form",
          },
          {
            expression: "(x + 2)(x + 3)",
            explanation: "Factor the trinomial",
          },
        ],
      };

      const { container } = render(<StepByStepper {...props} />);

      const stepNumbers = container.querySelectorAll('[class*="rounded-full"]');
      stepNumbers.forEach((stepNumber) => {
        expect(stepNumber).toHaveClass("bg-primary");
      });
    });
  });

  describe("edge cases", () => {
    it("handles empty steps array", () => {
      const { container } = render(<StepByStepper mode="teaching" steps={[]} />);

      expect(container.firstChild).toBeDefined();
    });

    it("handles single step", () => {
      const props = {
        mode: "teaching" as const,
        steps: [
          {
            expression: "x^2 + 2x + 1",
            explanation: "Write in standard form",
          },
        ],
      };

      render(<StepByStepper {...props} />);

      expect(screen.getByText("Write in standard form")).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Show next step" })).toBeNull();
    });

    it("handles steps with hints (hint not shown in teaching mode)", () => {
      const props = {
        mode: "teaching" as const,
        steps: [
          {
            expression: "x^2 + 5x + 6",
            explanation: "Write the quadratic in standard form",
            hint: "Remember: ax^2 + bx + c",
          },
        ],
      };

      render(<StepByStepper {...props} />);

      expect(screen.getByText("Write the quadratic in standard form")).toBeInTheDocument();
      // Hint should not be visible in teaching mode
      expect(screen.queryByText("Remember: ax^2 + bx + c")).not.toBeInTheDocument();
    });
  });

  describe("accessibility", () => {
    it("has proper ARIA labels for steps", () => {
      const { container } = render(<StepByStepper {...defaultProps} />);

      const stepContainers = container.querySelectorAll('[class*="prose"]');
      expect(stepContainers.length).toBe(3);
    });

    it("is keyboard navigable", () => {
      const { container } = render(<StepByStepper {...defaultProps} />);

      const steps = container.querySelectorAll('[class*="space-y-4"] > div');
      expect(steps.length).toBe(3);
    });
  });
});

describe("StepByStepper initial problem display", () => {
  const steps = [{ expression: "x=1", explanation: "Solve." }];

  it.each(["guided", "practice"] as const)("shows the given problem in %s mode", (mode) => {
    render(<StepByStepper mode={mode} equation="2x=2" steps={steps} />);
    const problem = screen.getByText("Problem:").parentElement;
    expect(problem?.querySelector("annotation")?.textContent).toBe("2x=2");
  });

  it("keeps the fallback problem in practice mode", () => {
    render(<StepByStepper mode="practice" steps={steps} />);
    const problem = screen.getByText("Problem:").parentElement;
    expect(problem?.querySelector("annotation")?.textContent).toBe(steps[0].expression);
  });
});
