import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { AccountingEquationEventActivity } from "@/components/activities/accounting/AccountingEquationEventActivity";
import {
  accountingEquationEventDrafts,
  independentAccountingEquationEventDraft,
} from "@/lib/practice/drafts/accounting-equation-event";

describe("AccountingEquationEventActivity", () => {
  it("shows the source loan sequence and sends only a Worked acknowledgement", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onComplete = vi.fn();
    render(
      <AccountingEquationEventActivity
        {...accountingEquationEventDrafts.worked}
        onSubmit={onSubmit}
        onComplete={onComplete}
      />,
    );

    expect(screen.getByText("5000 = 0 + 5000")).toBeInTheDocument();
    expect(screen.getByText("Cash (Asset): increase by 3000")).toBeInTheDocument();
    expect(screen.getByText("Bank Loan (Liability): increase by 3000")).toBeInTheDocument();
    expect(screen.getByText("8000 = 3000 + 5000")).toBeInTheDocument();
    const button = screen.getByRole("button", { name: "Continue" });
    button.focus();
    fireEvent.click(button);
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute("aria-disabled", "true");
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());
    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      mode: "worked_example",
      answers: {},
      parts: [],
      artifact: { kind: "accounting-equation-event-acknowledgement" },
    });
    expect(onComplete).toHaveBeenCalledOnce();
    expect(button).toHaveFocus();
    expect(button).toHaveTextContent("Saved");
    fireEvent.click(button);
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("records Guided hint assistance for both laptop cases without client grades", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <AccountingEquationEventActivity
        {...accountingEquationEventDrafts.guided}
        onSubmit={onSubmit}
      />,
    );

    expect(screen.getByText(/buys a 2000 laptop with cash/i)).toBeInTheDocument();
    expect(screen.getByText(/buys the same laptop on credit/i)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: "Use hint" })[0]!);
    expect(screen.getByText("Identify how TechStart pays for the laptop.")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Cash: Increase" })).not.toHaveAttribute(
      "aria-describedby",
    );

    fireEvent.click(screen.getByRole("radio", { name: "Cash: Asset" }));
    fireEvent.click(screen.getAllByRole("radio", { name: "Equipment: Asset" })[0]!);
    fireEvent.click(screen.getAllByRole("radio", { name: "Equipment: Asset" })[1]!);
    fireEvent.click(screen.getByRole("radio", { name: "Amount Owed: Liability" }));
    fireEvent.click(screen.getByRole("radio", { name: "Cash: Decrease" }));
    fireEvent.click(screen.getAllByRole("radio", { name: "Equipment: Increase" })[0]!);
    fireEvent.click(screen.getAllByRole("radio", { name: "Equipment: Increase" })[1]!);
    fireEvent.click(screen.getByRole("radio", { name: "Amount Owed: Increase" }));
    const cash = within(screen.getByRole("group", { name: /buys a 2000 laptop with cash/i }));
    const credit = within(screen.getByRole("group", { name: /buys the same laptop on credit/i }));
    fireEvent.change(cash.getByLabelText("Cash change amount"), {
      target: { value: "2,000" },
    });
    fireEvent.change(cash.getByLabelText("Equipment change amount"), {
      target: { value: "2,000" },
    });
    fireEvent.change(credit.getByLabelText("Equipment change amount"), {
      target: { value: "2,000" },
    });
    fireEvent.change(credit.getByLabelText("Amount Owed change amount"), {
      target: { value: "2,000" },
    });
    const assets = screen.getAllByLabelText("Ending Assets amount");
    const liabilities = screen.getAllByLabelText("Ending Liabilities amount");
    const equity = screen.getAllByLabelText("Ending Equity amount");
    expect(screen.queryByText("Equation check")).toBeNull();
    expect(assets[0]).not.toHaveAttribute("placeholder");
    fireEvent.change(assets[0]!, { target: { value: "7000" } });
    expect(screen.getByText("Ending Assets amount updated to 7000")).toHaveClass("sr-only");
    fireEvent.change(liabilities[0]!, { target: { value: "2,000" } });
    fireEvent.change(equity[0]!, { target: { value: "5000" } });
    fireEvent.change(cash.getByLabelText(/^Equation difference/), {
      target: { value: "0" },
    });
    fireEvent.change(assets[1]!, { target: { value: "7000" } });
    fireEvent.change(liabilities[1]!, { target: { value: "2,000" } });
    fireEvent.change(equity[1]!, { target: { value: "5000" } });
    fireEvent.change(credit.getByLabelText(/^Equation difference/), {
      target: { value: "0" },
    });
    fireEvent.change(screen.getByLabelText("Explanation"), {
      target: { value: "Each event changes two accounts by the same amount." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Submit event analysis" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledOnce());

    const envelope = onSubmit.mock.calls[0][0];
    expect(envelope.mode).toBe("guided_practice");
    expect(envelope.answers).toHaveProperty("cash_purchase.account_effects");
    expect(envelope.answers).toHaveProperty("cash_purchase.account_categories", {
      cash: "Asset",
      equipment: "Asset",
    });
    expect(envelope.artifact.cases[0]).toHaveProperty("accountCategories", {
      cash: "Asset",
      equipment: "Asset",
    });
    expect(envelope.answers).toHaveProperty("cash_purchase.account_amounts", {
      cash: 2000,
      equipment: 2000,
    });
    expect(envelope.answers).toHaveProperty("credit_purchase.ending_assets", 7000);
    expect(envelope.parts.some((part: { hintsUsed?: number }) => part.hintsUsed === 1)).toBe(true);
    expect(JSON.stringify(envelope)).not.toMatch(/"isCorrect"|"score"|"maxScore"/);
    expect(
      screen
        .getAllByRole("button", { name: "Use hint" })
        .every((button) => (button as HTMLButtonElement).disabled),
    ).toBe(true);
  });

  it("identifies missing choices and focuses the first one", () => {
    const onSubmit = vi.fn();
    render(
      <AccountingEquationEventActivity
        {...accountingEquationEventDrafts.guided}
        onSubmit={onSubmit}
      />,
    );
    const radio = screen.getByRole("radio", { name: "Cash: Asset" });
    expect(radio.parentElement).toHaveClass("grid-cols-1");
    fireEvent.click(screen.getByRole("button", { name: "Submit event analysis" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/Cash category/);
    expect(screen.getByRole("alert")).toHaveTextContent(/Amount Owed change amount/);
    expect(radio).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("restores prior answers, checks malformed amounts, and starts a new attempt with the same entries", async () => {
    const onSubmit = vi.fn();
    const onRetry = vi.fn();
    const savedAnswers = {
      "owner_investment.account_categories": {
        cash: "Asset",
        owner_equity: "Equity",
        bank_loan: "Liability",
        equipment: "Asset",
      },
      "owner_investment.account_effects": {
        cash: "increase",
        owner_equity: "increase",
        bank_loan: "no-effect",
        equipment: "no-effect",
      },
      "owner_investment.account_amounts": {
        cash: 1000,
        owner_equity: 1000,
        bank_loan: 0,
        equipment: 0,
      },
      "owner_investment.ending_assets": 6000,
      "owner_investment.ending_liabilities": 1000,
      "owner_investment.ending_equity": 5000,
      "owner_investment.equation_difference": 0,
      explanation: "The change in cash equals the change in equity.",
    };
    render(
      <AccountingEquationEventActivity
        {...accountingEquationEventDrafts.independent}
        savedAnswers={savedAnswers}
        onSubmit={onSubmit}
        onRetry={onRetry}
      />,
    );
    const assets = screen.getByLabelText("Ending Assets amount");
    expect(assets).toHaveValue("6000");
    const submit = () =>
      fireEvent.click(screen.getByRole("button", { name: "Submit event analysis" }));
    for (const value of ["6,00", "60%", "1e3", " "]) {
      fireEvent.change(assets, { target: { value } });
      submit();
      expect(assets).toHaveFocus();
      expect(screen.getByRole("alert")).toHaveTextContent("Ending Assets");
      expect(onSubmit).not.toHaveBeenCalled();
    }
    fireEvent.change(assets, { target: { value: "$6,000" } });
    submit();
    const again = await screen.findByRole("button", { name: "Try again" });
    expect(again).toHaveFocus();
    expect(onSubmit.mock.calls[0][0].answers).toEqual(savedAnswers);
    fireEvent.click(again);
    expect(onRetry).toHaveBeenCalledOnce();
    expect(screen.getByLabelText("Ending Assets amount")).toHaveValue("$6,000");
    submit();
    await screen.findByRole("button", { name: "Try again" });
    expect(onSubmit.mock.calls[1][0].submittedAt).not.toBe(onSubmit.mock.calls[0][0].submittedAt);
  });

  it("conceals all answers in the Independent draft", () => {
    expect(independentAccountingEquationEventDraft).not.toHaveProperty("workedSolution");
    expect(independentAccountingEquationEventDraft).not.toHaveProperty("guidedHints");
    expect(JSON.stringify(independentAccountingEquationEventDraft)).not.toMatch(
      /endingTotals|correct|expected|category/i,
    );
    expect(JSON.stringify(accountingEquationEventDrafts.guided)).not.toMatch(/"category"/i);
  });

  it("requires nonnegative change amounts and accepts a corrected amount", () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(
      <AccountingEquationEventActivity
        {...accountingEquationEventDrafts.independent}
        onSubmit={onSubmit}
      />,
    );

    expect(
      screen.getByText("Enter a positive change amount or zero. Choose the direction separately."),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("radio", { name: "Cash: Asset" }));
    fireEvent.click(screen.getByRole("radio", { name: "Owner's Equity: Equity" }));
    fireEvent.click(screen.getByRole("radio", { name: "Bank Loan: Liability" }));
    fireEvent.click(screen.getByRole("radio", { name: "Equipment: Asset" }));
    fireEvent.click(screen.getByRole("radio", { name: "Cash: Increase" }));
    fireEvent.click(screen.getByRole("radio", { name: "Owner's Equity: Increase" }));
    fireEvent.click(screen.getByRole("radio", { name: "Bank Loan: No effect" }));
    fireEvent.click(screen.getByRole("radio", { name: "Equipment: No effect" }));
    fireEvent.change(screen.getByLabelText("Cash change amount"), {
      target: { value: "-1000" },
    });
    fireEvent.change(screen.getByLabelText("Owner's Equity change amount"), {
      target: { value: "1000" },
    });
    fireEvent.change(screen.getByLabelText("Bank Loan change amount"), {
      target: { value: "0" },
    });
    fireEvent.change(screen.getByLabelText("Equipment change amount"), {
      target: { value: "0" },
    });
    fireEvent.change(screen.getAllByLabelText("Ending Assets amount")[0]!, {
      target: { value: "-6000" },
    });
    fireEvent.change(screen.getAllByLabelText("Ending Liabilities amount")[0]!, {
      target: { value: "1000" },
    });
    fireEvent.change(screen.getAllByLabelText("Ending Equity amount")[0]!, {
      target: { value: "5000" },
    });
    fireEvent.change(screen.getByLabelText(/^Equation difference/), {
      target: { value: "-12000" },
    });
    fireEvent.change(screen.getByLabelText("Explanation"), {
      target: { value: "The signs are part of my current answer." },
    });

    const submit = screen.getByRole("button", { name: "Submit event analysis" });
    expect(submit).toBeEnabled();
    fireEvent.click(submit);
    expect(screen.getByRole("alert")).toHaveTextContent(/Cash change amount/);
    expect(screen.getByLabelText("Cash change amount")).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Cash change amount"), {
      target: { value: "1000" },
    });
    expect(submit).toBeEnabled();
  });

  it("blocks double submission and retries the same envelope after a save error", async () => {
    let rejectFirst: ((error: Error) => void) | undefined;
    const onSubmit = vi
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<void>((_resolve, reject) => {
            rejectFirst = reject;
          }),
      )
      .mockResolvedValueOnce(undefined);
    const onComplete = vi.fn();
    render(
      <AccountingEquationEventActivity
        {...accountingEquationEventDrafts.independent}
        onSubmit={onSubmit}
        onComplete={onComplete}
      />,
    );

    fireEvent.click(screen.getByRole("radio", { name: "Cash: Asset" }));
    fireEvent.click(screen.getByRole("radio", { name: "Owner's Equity: Equity" }));
    fireEvent.click(screen.getByRole("radio", { name: "Bank Loan: Liability" }));
    fireEvent.click(screen.getByRole("radio", { name: "Equipment: Asset" }));
    fireEvent.click(screen.getByRole("radio", { name: "Cash: Increase" }));
    fireEvent.click(screen.getByRole("radio", { name: "Owner's Equity: Increase" }));
    fireEvent.click(screen.getByRole("radio", { name: "Bank Loan: No effect" }));
    fireEvent.click(screen.getByRole("radio", { name: "Equipment: No effect" }));
    fireEvent.change(screen.getByLabelText("Cash change amount"), {
      target: { value: "1000" },
    });
    fireEvent.change(screen.getByLabelText("Owner's Equity change amount"), {
      target: { value: "1000" },
    });
    fireEvent.change(screen.getByLabelText("Bank Loan change amount"), {
      target: { value: "0" },
    });
    fireEvent.change(screen.getByLabelText("Equipment change amount"), {
      target: { value: "0" },
    });
    fireEvent.change(screen.getAllByLabelText("Ending Assets amount")[0]!, {
      target: { value: "6000" },
    });
    fireEvent.change(screen.getAllByLabelText("Ending Liabilities amount")[0]!, {
      target: { value: "1000" },
    });
    fireEvent.change(screen.getAllByLabelText("Ending Equity amount")[0]!, {
      target: { value: "5000" },
    });
    fireEvent.change(screen.getByLabelText(/^Equation difference/), {
      target: { value: "0" },
    });
    fireEvent.change(screen.getByLabelText("Explanation"), {
      target: { value: "Cash and equity increase by the same amount." },
    });

    const submit = screen.getByRole("button", { name: "Submit event analysis" });
    fireEvent.click(submit);
    fireEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledOnce();
    const firstEnvelope = onSubmit.mock.calls[0][0];
    rejectFirst?.(new Error("network"));
    await screen.findByText("Your response could not be saved. Try again.");
    expect(screen.getByLabelText("Explanation")).toBeDisabled();
    expect(screen.getByLabelText("Cash change amount")).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
    expect(onSubmit.mock.calls[1][0]).toEqual(firstEnvelope);
    await waitFor(() => expect(onComplete).toHaveBeenCalledOnce());
  });
});
