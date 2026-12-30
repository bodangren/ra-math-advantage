import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WorkbookGrid } from "@/components/activities/spreadsheet/WorkbookGrid";
import type { SpreadsheetData } from "@/components/activities/spreadsheet/SpreadsheetHelpers";
import { a1ToCoordinates } from "@/lib/activities/cell-address";
import { validateSubmission } from "@/lib/activities/spreadsheet-validation";
import { lateCapstone } from "@/lib/curriculum/workbooks/capstone-late";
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
  it("marks all editable cells with a solid left border and explains the key before the table", () => {
    openGrid();
    const legend = screen.getByText(/thick left border/);
    const table = screen.getByRole("table");
    expect(legend.compareDocumentPosition(table) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(input("B2").closest("td")).toHaveClass("bg-muted");
    expect(input("B3").closest("td")).toHaveClass("border-l-4");
    expect(screen.getByRole("combobox", { name: "C3" }).closest("td")).toHaveClass("border-l-4");
  });
  it("keeps a wrong unit visible on blur and explains the expected input", () => {
    const onChange = vi.fn();
    const data = starter([
      ["Account", "Balance in dollars", "Side"],
      ["Cash", null, null],
    ]);
    data[1][1].value = "38000%";
    data[1][2].value = "$1";
    render(<WorkbookGrid data={data} disabled={false} onChange={onChange} />);
    fireEvent.blur(input("B2"));
    fireEvent.blur(input("C2"));
    expect(onChange).not.toHaveBeenCalled();
    expect(input("B2")).toHaveAccessibleDescription(/dollar/i);
    expect(input("C2")).toHaveAccessibleDescription(/debit/i);
  });

  it("converts complete amounts on blur and explains invalid grouping in the cell", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    function Editor() {
      const [data, setData] = useState<SpreadsheetData>(() =>
        starter([
          ["Cost", null],
          ["Note", null],
        ]),
      );
      return (
        <WorkbookGrid
          data={data}
          disabled={false}
          writing={new Set(["B2"])}
          onChange={(next) => {
            onChange(next[0][1]?.value);
            setData(next);
          }}
        />
      );
    }
    render(<Editor />);
    const cell = input("B1");
    await user.click(cell);
    fireEvent.change(cell, { target: { value: "$1,930" } });
    expect(onChange).toHaveBeenLastCalledWith("$1,930");
    await user.keyboard("{F2}");
    expect(onChange).toHaveBeenLastCalledWith(1930);
    const formula = input("Formula for B1");
    fireEvent.change(formula, { target: { value: "6%" } });
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(0.06);
    fireEvent.change(cell, { target: { value: "1,93" } });
    await user.click(input("B2"));
    expect(cell).toHaveAttribute("aria-invalid", "true");
    expect(cell).toHaveAccessibleDescription(/1,200/);
    expect(screen.getByText(/1,200/, { selector: "[role=alert]" })).toBeVisible();
    fireEvent.change(input("B2"), { target: { value: "$1,930" } });
    await user.click(cell);
    expect(input("B2")).toHaveValue("$1,930");
    expect(input("B2")).toHaveClass("[&:read-write]:border-l-4");
    fireEvent.change(cell, { target: { value: "INV-46" } });
    await user.tab();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("separates the two Week 12 backup comparisons and updates them after a test change", () => {
    const { rows, targetCells } = lateCapstone[5];
    const data = starter(rows);
    for (const target of targetCells) {
      const { row, col } = a1ToCoordinates(target.cell);
      data[row][col].value = target.expectedFormula!;
    }
    const { rerender } = render(<WorkbookGrid data={data} disabled onChange={vi.fn()} />);
    const profit = screen.getByRole("figure", { name: /profit before and after tax/i });
    const cash = screen.getByRole("figure", { name: /opening and closing cash/i });
    expect(profit).toHaveTextContent("$21,960");
    expect(profit).toHaveTextContent("$17,568");
    expect(profit).not.toHaveTextContent(/cash/i);
    expect(cash).toHaveTextContent("$10,000");
    expect(cash).toHaveTextContent("$27,968");
    const changed = structuredClone(data);
    changed[0][1].value = 1400;
    rerender(<WorkbookGrid data={changed} disabled onChange={vi.fn()} />);
    expect(profit).toHaveTextContent("$20,288");
    expect(cash).toHaveTextContent("$30,688");
  });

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

const fillBelow = () => screen.getByRole("button", { name: "Fill empty cells below" });

describe("Fill empty cells below", () => {
  it("fills Week 10 statements from the first month and the two carry-forward formulas", () => {
    const { rows, sheets, targetCells } = lateCapstone[3];
    let data = starter(rows);
    // Start from the first month in each statement. Cash and equity change rules in month two.
    for (const target of targetCells) {
      const { row, col } = a1ToCoordinates(target.cell);
      if ([15, 28, 41].includes(row + 1) || ["B29", "F42"].includes(target.cell) || row + 1 >= 53) {
        data[row][col].value = target.expectedFormula!;
      }
    }
    const onChange = vi.fn();
    const grid = () => (
      <WorkbookGrid data={data} sheets={sheets} disabled={false} onChange={onChange} />
    );
    const { container, rerender } = render(grid());
    for (const [sheet, columns] of [
      ["Income", "BCDEFGHI"],
      ["Cash", "BCDEF"],
      ["Balance", "BCDEFGH"],
    ]) {
      fireEvent.click(screen.getByRole("button", { name: sheet }));
      for (const column of columns) {
        const carry =
          (sheet === "Cash" && column === "B") || (sheet === "Balance" && column === "F");
        const address = column + (carry ? 3 : 2);
        fireEvent.focus(container.querySelector(`[data-cell="${address}"]`)!);
        fireEvent.click(fillBelow());
        data = onChange.mock.lastCall![0];
        rerender(grid());
      }
    }
    expect(onChange).toHaveBeenCalledTimes(20);
    expect(validateSubmission(data, targetCells, sheets).correctCells).toBe(targetCells.length);
  }, 30000);

  it("fills a single sheet from the keyboard, adjusting only relative rows in one edit", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const data = starter([
      ["Base", 8],
      ["Next", 9],
      ["Last", 10],
      [1, null],
      [2, null],
      [3, null],
      ["Other", null],
    ]);
    data[3][1].value = '=IF($A1=A$1,SUM(Q1!$B1:B1)+$A$1,"B1 ""A2""")';
    const sheets = [
      { name: "Q1", rows: 3 },
      { name: "Model", rows: 3 },
      { name: "Next", rows: 1 },
    ];
    render(<WorkbookGrid data={data} sheets={sheets} disabled={false} onChange={onChange} />);
    await user.click(screen.getByRole("button", { name: "Model" }));
    await user.click(input("B1"));
    await user.keyboard("{F2}");
    await user.tab();
    expect(fillBelow()).toHaveFocus();
    expect(fillBelow()).toHaveAccessibleDescription(/B2:B3/);
    await user.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledTimes(1);
    const next = onChange.mock.calls[0][0];
    expect(next[4][1]).toEqual({
      ...data[4][1],
      value: '=IF($A2=A$1,SUM(Q1!$B2:B2)+$A$1,"B1 ""A2""")',
    });
    expect(next[5][1].value).toBe('=IF($A3=A$1,SUM(Q1!$B3:B3)+$A$1,"B1 ""A2""")');
    expect(next[6]).toBe(data[6]);
    expect(next[3]).toBe(data[3]);
    expect(data[4][1].value).toBe("");
    expect(input("B1")).toHaveFocus();
  });

  it.each(["locked", "written response", "category", "zero", "space", "formula"])(
    "stops at a %s even if there are more blanks below",
    (boundary) => {
      const data = starter([
        [1, null],
        [2, null],
        [3, null],
        [4, null],
      ]);
      data[0][1].value = "=A1*2";
      const stop = data[2][1];
      if (boundary === "locked") stop.readOnly = true;
      if (boundary === "category") Object.assign(stop, { className: "category" });
      if (boundary === "zero") stop.value = 0;
      if (boundary === "space") stop.value = " ";
      if (boundary === "formula") stop.value = '=IF(A3>1,"",A3)';
      const onChange = vi.fn();
      const writing = new Set(boundary === "written response" ? ["B3"] : []);
      render(<WorkbookGrid data={data} writing={writing} disabled={false} onChange={onChange} />);
      fireEvent.focus(input("B1"));
      fireEvent.click(fillBelow());
      expect(onChange).toHaveBeenCalledTimes(1);
      const next = onChange.mock.calls[0][0];
      expect(next[1][1].value).toBe("=A2*2");
      expect(next.slice(2)).toEqual(data.slice(2));
    },
  );

  it("requires an editable formula with an empty destination and a draft", () => {
    const data = starter([
      [1, null],
      [2, null],
      [3, null],
      [4, null],
      [5, null],
    ]);
    data[0][1].value = 10;
    data[1][1].value = "=A2";
    data[2][1].value = "=A3";
    data[4][1].value = "=A5";
    const onChange = vi.fn();
    const { rerender } = render(<WorkbookGrid data={data} disabled={false} onChange={onChange} />);
    for (const key of ["B1", "B2", "B4", "B5"]) {
      fireEvent.focus(input(key));
      expect(fillBelow()).toBeDisabled();
    }
    fireEvent.focus(input("B3"));
    expect(fillBelow()).toBeEnabled();
    rerender(<WorkbookGrid data={data} disabled onChange={onChange} />);
    expect(fillBelow()).toBeDisabled();
    fireEvent.click(fillBelow());
    expect(onChange).not.toHaveBeenCalled();
  });
});
