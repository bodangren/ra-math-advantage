import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MathInputField } from "@math-platform/activity-components/algebraic";

describe("MathInputField", () => {
  const defaultProps = {
    value: "",
    onChange: vi.fn(),
    label: "Enter expression",
  };

  describe("rendering", () => {
    it("renders an input field with label", () => {
      render(<MathInputField {...defaultProps} />);

      expect(screen.getByLabelText("Enter expression")).toBeInTheDocument();
    });

    it("requests a text keyboard that leaves variables and fraction signs unchanged", () => {
      const onChange = vi.fn();
      render(<MathInputField {...defaultProps} onChange={onChange} />);
      const field = screen.getByRole("textbox");
      expect(field).toHaveAttribute("inputmode", "text");
      expect(field).toHaveAttribute("autocapitalize", "none");
      expect(field).toHaveAttribute("autocorrect", "off");
      expect(field).toHaveAttribute("spellcheck", "false");
      fireEvent.change(field, { target: { value: "x-1/2" } });
      expect(onChange).toHaveBeenCalledWith("x-1/2");
    });

    it("links the format help to each input, even when the labels match", async () => {
      const user = userEvent.setup();
      render(
        <>
          <MathInputField {...defaultProps} />
          <MathInputField {...defaultProps} />
        </>,
      );
      const [first, second] = screen.getAllByRole("textbox");
      expect(first.id).toBeTruthy();
      expect(first.id).not.toBe(second.id);
      expect(first.getAttribute("aria-describedby")).not.toBe(
        second.getAttribute("aria-describedby"),
      );
      for (const field of [first, second]) {
        expect(field).toHaveAccessibleDescription("Type powers as x^2 and roots as sqrt(2).");
      }
      await user.click(screen.getAllByText("Enter expression")[1]);
      expect(second).toHaveFocus();
    });

    it("keeps the caller's id, instructions and error alongside the format help", () => {
      render(
        <>
          <p id="instructions">Use exact values.</p>
          <MathInputField
            {...defaultProps}
            inputId="root"
            describedBy="instructions"
            error="Check the sign."
          />
        </>,
      );
      const field = screen.getByRole("textbox");
      expect(field).toHaveAttribute("id", "root");
      expect(field).toHaveAccessibleDescription(
        "Use exact values. Type powers as x^2 and roots as sqrt(2). Check the sign.",
      );
      expect(field).toHaveAttribute("aria-invalid", "true");
    });
  });

  describe("live KaTeX preview", () => {
    it.each([
      ["sqrt(2)", String.raw`\sqrt{2}`, "msqrt"],
      ["sqrt(4)/2", String.raw`\frac{\sqrt{4}}{2}`, "mfrac"],
      ["1/2*x", String.raw`\frac{1}{2}\times x`, "mfrac"],
      ["x/-2", String.raw`\frac{x}{-2}`, "mfrac"],
      [".5/1.25", String.raw`\frac{.5}{1.25}`, "mfrac"],
      ["-2 + √21", String.raw`-2+\sqrt{21}`, "msqrt"],
      ["x^2+1", "x^{2}+1", "msup"],
      ["2x^2+1", "2x^{2}+1", "msup"],
      ["(x+1)/2", String.raw`\frac{(x+1)}{2}`, "mfrac"],
      ["2 * x^12", String.raw`2\times x^{12}`, "msup"],
      ["x^-2", "x^{-2}", "msup"],
      ["sqrt(1+x^2)/3", String.raw`\frac{\sqrt{1+x^{2}}}{3}`, "msqrt"],
      ["1+2*x/(x-1)", String.raw`1+\frac{2\times x}{(x-1)}`, "mfrac"],
      ["x^(1/2)", String.raw`x^{(\frac{1}{2})}`, "msup"],
      ["(3 − √(5))/2", String.raw`\frac{(3-\sqrt{5})}{2}`, "mfrac"],
      [String.raw`\frac{x}{2}`, String.raw`\frac{x}{2}`, "mfrac"],
    ])("previews %s without rewriting the answer", async (value, tex, element) => {
      const onChange = vi.fn();
      const { rerender } = render(<MathInputField {...defaultProps} onChange={onChange} />);
      fireEvent.change(screen.getByRole("textbox"), { target: { value } });
      expect(onChange).toHaveBeenCalledWith(value);
      rerender(<MathInputField {...defaultProps} value={value} onChange={onChange} />);
      expect(screen.getByRole("textbox")).toHaveValue(value);
      const preview = screen.getByTestId("katex-preview");
      await waitFor(() => expect(preview.querySelector(element)).not.toBeNull());
      expect(preview.querySelector("annotation")?.textContent).toBe(tex);
      expect(preview.querySelector(".katex-error")).toBeNull();
    });

    it("updates preview when value changes", async () => {
      const { rerender } = render(<MathInputField {...defaultProps} value="x" />);

      const preview = screen.getByTestId("katex-preview");
      expect(preview).toBeInTheDocument();

      rerender(<MathInputField {...defaultProps} value="x^2" />);

      await waitFor(() => {
        const updatedPreview = screen.getByTestId("katex-preview");
        expect(updatedPreview).toBeInTheDocument();
      });
    });

    it.each(["", "   "])("hides the preview when the input is empty (%s)", (value) => {
      render(<MathInputField {...defaultProps} value={value} />);
      expect(screen.queryByTestId("katex-preview")).toBeNull();
      expect(screen.queryByText(/preview will appear/i)).toBeNull();
    });

    it.each([
      "sqrt(",
      "1/",
      "x^",
      "(x+2",
      "3 5/6",
      "1/2x",
      "not an expression",
      "./2",
      "2./3",
      "1.2.3",
    ])("leaves incomplete or ambiguous input visible as typed (%s)", (value) => {
      render(<MathInputField {...defaultProps} value={value} />);
      const preview = screen.getByTestId("katex-preview");
      expect(preview.textContent).toBe(value);
      expect(preview.querySelector(".katex-error")).toBeNull();
    });
  });

  describe("exact match validation", () => {
    it("keeps the typed notation for validation when two previews look alike", () => {
      const { rerender } = render(
        <MathInputField {...defaultProps} value="sqrt(2)" correctAnswer="sqrt(2)" showValidation />,
      );
      expect(screen.getByText("✓ Correct")).toBeVisible();
      rerender(
        <MathInputField
          {...defaultProps}
          value="sqrt(2)"
          correctAnswer={"\\sqrt{2}"}
          showValidation
        />,
      );
      expect(screen.getByText("✗ Incorrect")).toBeVisible();
    });

    it.each([
      ["3x + 2", "3x + 2"],
      ["X − 2", "x-2"],
    ])("accepts %s when its normalized text matches %s", (value, correctAnswer) => {
      render(
        <MathInputField
          {...defaultProps}
          value={value}
          correctAnswer={correctAnswer}
          showValidation
        />,
      );
      expect(screen.getByText(/^✓ Correct$/)).toBeVisible();
    });

    it.each([
      ["3x + 3", "3x + 2"],
      ["x^2 + 5x + 6", "x^2-x-6"],
    ])("rejects %s when the expected text is %s", (value, correctAnswer) => {
      render(
        <MathInputField
          {...defaultProps}
          value={value}
          correctAnswer={correctAnswer}
          showValidation
        />,
      );
      expect(screen.getByText(/^✗ Incorrect$/)).toBeVisible();
    });

    it.each([
      ["(x-3)(x+2)", "x^2-x-6"],
      ["x^2-x-6", "(x-3)(x+2)"],
    ])(
      "treats %s and %s as different text without factoring or expanding",
      (value, correctAnswer) => {
        render(
          <MathInputField
            {...defaultProps}
            value={value}
            correctAnswer={correctAnswer}
            showValidation
          />,
        );
        expect(screen.getByText(/^✗ Incorrect$/)).toBeVisible();
      },
    );
  });

  describe("user interaction", () => {
    it("calls onChange when input value changes", () => {
      const handleChange = vi.fn();
      render(<MathInputField {...defaultProps} onChange={handleChange} />);

      const input = screen.getByLabelText("Enter expression");
      fireEvent.change(input, { target: { value: "x^2" } });

      expect(handleChange).toHaveBeenCalledWith("x^2");
    });

    it("focuses input when label is clicked", async () => {
      render(<MathInputField {...defaultProps} />);

      const label = screen.getByText("Enter expression");
      await userEvent.setup().click(label);
      expect(screen.getByLabelText("Enter expression")).toHaveFocus();
    });
  });

  describe("disabled state", () => {
    it("disables input when disabled prop is true", () => {
      render(<MathInputField {...defaultProps} disabled />);

      const input = screen.getByLabelText("Enter expression");
      expect(input).toBeDisabled();
    });

    it("shows disabled visual state", () => {
      render(<MathInputField {...defaultProps} disabled />);

      const input = screen.getByLabelText("Enter expression");
      expect(input).toHaveClass("disabled:cursor-not-allowed");
    });
  });

  describe("error state", () => {
    it("shows error message when error prop is provided", () => {
      render(<MathInputField {...defaultProps} error="Invalid expression" />);

      expect(screen.getByText("Invalid expression")).toBeInTheDocument();
    });

    it("applies error styling when error is present", () => {
      render(<MathInputField {...defaultProps} error="Invalid expression" />);

      const input = screen.getByLabelText("Enter expression");
      expect(input).toHaveClass("border-destructive");
    });
  });

  describe("placeholder", () => {
    it("shows placeholder when value is empty", () => {
      render(<MathInputField {...defaultProps} placeholder="Enter your answer" />);

      const input = screen.getByLabelText("Enter expression");
      expect(input).toHaveAttribute("placeholder", "Enter your answer");
    });

    it("keeps placeholder attribute when value is present", () => {
      render(<MathInputField {...defaultProps} value="x" placeholder="Enter your answer" />);

      const input = screen.getByLabelText("Enter expression");
      expect(input).toHaveAttribute("placeholder", "Enter your answer");
    });
  });
});
