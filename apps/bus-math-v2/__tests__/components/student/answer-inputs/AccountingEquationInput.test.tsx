import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AccountingEquationInput } from "@/components/student/answer-inputs/AccountingEquationInput";
import { accountingEquationFamily } from "@/lib/practice/engine/families/accounting-equation";

describe("AccountingEquationInput", () => {
  const mockOnSubmit = vi.fn();
  const definition = accountingEquationFamily.generate(1, { hiddenTermId: "equity", tolerance: 0 });
  const expectedEquity = definition.equation.equity;

  beforeEach(() => {
    vi.clearAllMocks();
    mockOnSubmit.mockResolvedValue(undefined);
  });

  it("renders the problem prompt and visible facts", () => {
    render(
      <AccountingEquationInput
        family={accountingEquationFamily}
        definition={definition}
        onSubmit={mockOnSubmit}
      />,
    );

    expect(screen.getByText(/problem/i)).toBeInTheDocument();
    expect(screen.getByText(/assets:/i)).toBeInTheDocument();
    expect(screen.getByText(/liabilities:/i)).toBeInTheDocument();
    expect(screen.getByRole("spinbutton")).toBeInTheDocument();
  });

  it("submits a correct answer and calls onSubmit with a practice envelope", async () => {
    render(
      <AccountingEquationInput
        family={accountingEquationFamily}
        definition={definition}
        onSubmit={mockOnSubmit}
      />,
    );

    const input = screen.getByRole("spinbutton");
    await userEvent.clear(input);
    await userEvent.type(input, String(expectedEquity));

    const submitButton = screen.getByRole("button", { name: /submit answer/i });
    await userEvent.click(submitButton);
    expect(await screen.findByRole("status")).toHaveFocus();

    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    const envelope = mockOnSubmit.mock.calls[0][0];
    expect(envelope.contractVersion).toBe("practice.v1");
    expect(envelope.activityId).toBe(definition.activityId);
    expect(envelope.mode).toBe("assessment");
    expect(envelope.answers).toEqual({ equity: expectedEquity });
    expect(envelope.parts[0].isCorrect).toBe(true);
  });

  it("submits an incorrect answer and shows the expected value", async () => {
    render(
      <AccountingEquationInput
        family={accountingEquationFamily}
        definition={definition}
        onSubmit={mockOnSubmit}
      />,
    );

    const input = screen.getByRole("spinbutton");
    await userEvent.clear(input);
    await userEvent.type(input, String(expectedEquity + 999));

    const submitButton = screen.getByRole("button", { name: /submit answer/i });
    await userEvent.click(submitButton);

    expect(mockOnSubmit).toHaveBeenCalledTimes(1);
    const envelope = mockOnSubmit.mock.calls[0][0];
    expect(envelope.parts[0].isCorrect).toBe(false);
    expect(screen.getByText(/incorrect/i)).toBeInTheDocument();
    expect(
      screen.getByText(new RegExp(`Expected: ${expectedEquity.toLocaleString("en-US")}`)),
    ).toBeInTheDocument();
  });

  it("hides the submit button after grading and shows the result", async () => {
    render(
      <AccountingEquationInput
        family={accountingEquationFamily}
        definition={definition}
        onSubmit={mockOnSubmit}
      />,
    );

    const input = screen.getByRole("spinbutton");
    await userEvent.type(input, "123");

    const submitButton = screen.getByRole("button", { name: /submit answer/i });
    await userEvent.click(submitButton);

    expect(screen.queryByRole("button", { name: /submit answer/i })).not.toBeInTheDocument();
    expect(screen.getByText(/incorrect/i)).toBeInTheDocument();
  });

  it("does not disclose the expected answer before durable submission completes", async () => {
    let completeSubmission: (() => void) | undefined;
    mockOnSubmit.mockReturnValue(
      new Promise<void>((resolve) => {
        completeSubmission = resolve;
      }),
    );
    render(
      <AccountingEquationInput
        family={accountingEquationFamily}
        definition={definition}
        onSubmit={mockOnSubmit}
      />,
    );

    await userEvent.type(screen.getByRole("spinbutton"), String(expectedEquity + 999));
    await userEvent.click(screen.getByRole("button", { name: /submit answer/i }));

    expect(screen.queryByText(/incorrect/i)).not.toBeInTheDocument();
    expect(
      screen.queryByText(new RegExp(`Expected: ${expectedEquity.toLocaleString("en-US")}`)),
    ).not.toBeInTheDocument();

    completeSubmission?.();
    expect(await screen.findByText(/incorrect/i)).toBeInTheDocument();
  });

  it("keeps feedback and freezes the original input when the parent must retry", async () => {
    mockOnSubmit.mockRejectedValue(new Error("save failed"));
    render(
      <AccountingEquationInput
        family={accountingEquationFamily}
        definition={definition}
        onSubmit={mockOnSubmit}
      />,
    );

    await userEvent.type(screen.getByRole("spinbutton"), String(expectedEquity + 999));
    await userEvent.click(screen.getByRole("button", { name: /submit answer/i }));

    await waitFor(() => expect(mockOnSubmit).toHaveBeenCalledTimes(1));
    expect(await screen.findByRole("status")).toHaveTextContent("Incorrect");
    expect(screen.getByRole("spinbutton")).toBeDisabled();
    expect(screen.queryByRole("button", { name: /submit answer/i })).toBeNull();
    expect(screen.getByRole("status")).not.toHaveTextContent(/saved|mastery/i);
  });

  it("rejects blanks and invalid amounts but submits a numeric zero", async () => {
    render(
      <AccountingEquationInput
        family={accountingEquationFamily}
        definition={definition}
        onSubmit={mockOnSubmit}
      />,
    );
    const input = screen.getByRole("spinbutton");
    const submit = screen.getByRole("button", { name: /submit answer/i });
    for (const value of ["", " ", "1e4", "2.734", "1e999"]) {
      fireEvent.change(input, { target: { value } });
      expect(submit).toBeDisabled();
      await userEvent.click(submit);
    }
    expect(mockOnSubmit).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "0" } });
    await userEvent.click(submit);
    expect(mockOnSubmit.mock.calls[0][0].answers).toEqual({ equity: 0 });
    expect(screen.getByRole("status")).toHaveTextContent("You entered 0.");
  });

  it.each(["assets", "liabilities", "equity"] as const)(
    "shows the calculation for missing %s in guided practice",
    async (hiddenTermId) => {
      const def = accountingEquationFamily.generate(9, { mode: "guided_practice", hiddenTermId });
      render(
        <AccountingEquationInput
          family={accountingEquationFamily}
          definition={def}
          onSubmit={mockOnSubmit}
        />,
      );
      const input = screen.getByRole("spinbutton", {
        name: "Enter " + def.terms[hiddenTermId].label,
      });
      await userEvent.type(input, "12.50");
      await userEvent.click(screen.getByRole("button", { name: /submit answer/i }));
      const amount = (n: number) => n.toLocaleString("en-US");
      const { assets, liabilities, equity } = def.equation;
      const calculation =
        hiddenTermId === "assets"
          ? `${amount(liabilities)} + ${amount(equity)} = ${amount(assets)}`
          : hiddenTermId === "liabilities"
            ? `${amount(assets)} − ${amount(equity)} = ${amount(liabilities)}`
            : `${amount(assets)} − ${amount(liabilities)} = ${amount(equity)}`;
      expect(screen.getByRole("status")).toHaveTextContent(calculation);
      expect(screen.getByRole("status")).toHaveTextContent("Incorrect");
      expect(mockOnSubmit.mock.calls[0][0]).toMatchObject({
        mode: "guided_practice",
        answers: { [hiddenTermId]: 12.5 },
        parts: [{ partId: hiddenTermId, rawAnswer: 12.5, isCorrect: false }],
      });
    },
  );
});
