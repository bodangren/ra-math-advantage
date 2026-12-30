import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { WorkbookGrid } from "@/components/activities/spreadsheet/WorkbookGrid";
import { starter } from "@/lib/curriculum/workbooks/task";
import { units23 } from "@/lib/curriculum/workbooks/units23";

const nextCell = () => screen.getByRole("button", { name: "Next cell to complete" });

describe("Workbook navigation", () => {
  it("shows how to find the first editable cell in Lesson 2.1 and moves there from the keyboard", async () => {
    const user = userEvent.setup();
    const data = starter(units23[2][0].rows);
    const onChange = vi.fn();
    render(<WorkbookGrid data={data} disabled={false} onChange={onChange} />);
    expect(screen.getByText(/scroll sideways/i)).toBeVisible();
    nextCell().focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("textbox", { name: "E2" })).toHaveFocus();
    await user.click(nextCell());
    expect(screen.getByRole("textbox", { name: "F2" })).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();
  });

  it("skips locked cells and zeros, changes sheets, and wraps to an empty category", async () => {
    const user = userEvent.setup();
    const data = starter([
      ["Account", "Dollars", "Category"],
      ["Cash", null, null],
      ["Reason", null, ""],
    ]);
    data[1][1].value = 0;
    const sheets = [
      { name: "Ledger", rows: 2 },
      { name: "Notes", rows: 1 },
    ];
    const grid = (disabled: boolean) => (
      <WorkbookGrid
        data={data}
        sheets={sheets}
        writing={new Set(["B3"])}
        disabled={disabled}
        onChange={vi.fn()}
      />
    );
    const { rerender } = render(grid(false));
    await user.click(nextCell());
    expect(screen.getByRole("combobox", { name: "C2" })).toHaveFocus();
    await user.click(nextCell());
    expect(screen.getByRole("button", { name: "Notes" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("textbox", { name: "B1" })).toHaveFocus();
    await user.click(nextCell());
    expect(screen.getByRole("combobox", { name: "C2" })).toHaveFocus();
    rerender(grid(true));
    expect(screen.queryByRole("button", { name: "Next cell to complete" })).toBeNull();
  });
});
