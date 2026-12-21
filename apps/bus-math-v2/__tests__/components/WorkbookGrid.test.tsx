import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WorkbookGrid } from "@/components/activities/spreadsheet/WorkbookGrid";
import { starter } from "@/lib/curriculum/workbooks/task";

function openGrid(disabled = false) {
  const onChange = vi.fn();
  const data = starter([
    ["Account", "Dollars", "Category"],
    ["Cash", 100, "A"],
    ["Loan", null, null],
    ["Total", null, ""],
  ]);
  data[2][1].value = "=B2*2";
  data[3][1].value = "=B3-B2";
  render(
    <>
      <WorkbookGrid
        data={data}
        sheets={[{ name: "Ledger", rows: 4 }]}
        onChange={onChange}
        disabled={disabled}
      />
      <button>After workbook</button>
    </>,
  );
  return { onChange, user: userEvent.setup() };
}

const input = (name: string) => screen.getByRole<HTMLInputElement>("textbox", { name });

describe("Workbook keyboard and screen reader access", () => {
  it("inspects the assigned text and number with the arrow keys without editing them", async () => {
    const { user, onChange } = openGrid();
    await user.click(input("Formula for A1"));
    await user.keyboard("{Enter}");
    expect(screen.getByText("Account")).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowRight}");
    expect(input("B2")).toHaveFocus();
    expect(input("B2")).toHaveAccessibleDescription(/Cash.*Dollars.*Read only/i);
    expect(input("Formula for B2")).toHaveAttribute("readonly");
    await user.keyboard("123");
    expect(onChange).not.toHaveBeenCalled();
    await user.keyboard("{ArrowDown}");
    expect(input("B3")).toHaveFocus();
    expect(input("B3")).toHaveAccessibleDescription(/Loan.*Dollars.*200.00/i);
    expect(input("B3")).toHaveValue("=B2*2");
  });

  it("keeps text editing shortcuts in the cell and moves only at an unmodified boundary", async () => {
    const { user } = openGrid();
    const cell = input("B3");
    await user.click(cell);
    cell.setSelectionRange(0, 0);
    await user.keyboard("{Shift>}{ArrowRight}{/Shift}");
    expect(cell.selectionEnd).toBe(1);
    await user.keyboard("{Shift>}{ArrowLeft}{/Shift}");
    expect(cell).toHaveFocus();
    cell.setSelectionRange(5, 5);
    await user.keyboard("{Control>}{ArrowRight}{/Control}");
    expect(cell).toHaveFocus();
    fireEvent.keyDown(cell, { key: "Enter", isComposing: true });
    expect(cell).toHaveFocus();
    cell.setSelectionRange(2, 2);
    await user.keyboard("{ArrowRight}");
    expect(cell.selectionStart).toBe(3);
    cell.setSelectionRange(5, 5);
    await user.keyboard("{ArrowRight}");
    const category = screen.getByRole("combobox", { name: "C3" });
    expect(category).toHaveFocus();
    expect(category).toHaveAccessibleDescription(/Loan.*Category.*Asset.*Liability.*Equity/i);
    await user.keyboard("{ArrowDown}");
    expect(category).toHaveFocus();
  });

  it("keeps the same target when moving to the formula bar and filling down", async () => {
    const { user, onChange } = openGrid();
    await user.click(input("B4"));
    await user.keyboard("{F2}");
    expect(input("Formula for B4")).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Fill down" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0][3][1].value).toBe("=B3*2");
    expect(input("B4")).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "After workbook" })).toHaveFocus();
  });

  it("lets the student inspect a submitted category and leave the grid with Tab", async () => {
    const { user, onChange } = openGrid(true);
    await user.click(input("B3"));
    expect(input("B3")).toHaveValue("$200.00");
    expect(input("Formula for B3")).toHaveValue("=B2*2");
    await user.keyboard("{ArrowRight}");
    expect(input("Formula for C3")).toHaveAttribute("readonly");
    expect(screen.getByRole("button", { name: "Fill down" })).toBeDisabled();
    await user.tab();
    expect(screen.getByRole("button", { name: "After workbook" })).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("describes locked labels and formula results when the student moves to the formula bar", async () => {
    const { user } = openGrid();
    await user.click(screen.getByText("A", { selector: "span" }));
    expect(screen.getByText("A", { selector: "span" })).toHaveAccessibleDescription(
      /C2.*Cash.*Category.*Read only/i,
    );
    await user.click(input("B3"));
    await user.keyboard("{F2}");
    expect(input("Formula for B3")).toHaveAccessibleDescription(/Loan.*Dollars.*200.00.*Enter/i);
  });

  it("keeps the category editor separate from the formula bar", async () => {
    const { user, onChange } = openGrid();
    const category = screen.getByRole("combobox", { name: "C3" });
    await user.selectOptions(category, "L");
    expect(onChange.mock.calls[0][0][2][2].value).toBe("L");
    await user.keyboard("{F2}");
    const formula = input("Formula for C3");
    expect(formula).toHaveFocus();
    expect(formula).toHaveAttribute("readonly");
    fireEvent.change(formula, { target: { value: "=2+2" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    await user.keyboard("{Enter}");
    expect(category).toHaveFocus();
  });
});
