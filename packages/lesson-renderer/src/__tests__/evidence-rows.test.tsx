import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, it, vi, expect } from "vitest";
import { EvidenceRows } from "../components/EvidenceRows";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const props = { label: "Grade rows", value: "first\t1\nsecond\t2", className: "field", rows: 2 };
function enter(value: string) {
  fireEvent.change(screen.getByLabelText("Temporary review key (optional)"), { target: { value } });
}
const text = () => (screen.getByLabelText("Grade rows") as HTMLTextAreaElement).value;
it("prefixes each row and keeps temporary keys local to the selected student", () => {
  const local = vi.spyOn(Storage.prototype, "setItem");
  const view = render(<EvidenceRows key="first" {...props} />);
  expect(text()).toBe(props.value);
  enter("S2_a-b");
  expect(text()).toBe("@S2_a-b\tfirst\t1\n@S2_a-b\tsecond\t2");
  view.rerender(<EvidenceRows key="second" {...props} />);
  expect(text()).toBe(props.value);
  expect(local).not.toHaveBeenCalled();
  local.mockRestore();
});
it("copies only the displayed rows and removes stale confirmation after an edit", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  render(<EvidenceRows {...props} copy />);
  const copy = screen.getByRole("button", { name: "Copy evidence text" }) as HTMLButtonElement;
  for (const bad of ["A B", "@A", "A,B", " A", "A.B"]) {
    enter(bad);
    expect(text()).toBe("");
    expect(copy.disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toContain("letters");
  }
  enter("S2");
  fireEvent.click(copy);
  await waitFor(() => expect(screen.queryByText("Evidence text copied.")).not.toBeNull());
  expect(writeText).toHaveBeenCalledWith(text());
  enter("");
  expect(screen.queryByText("Evidence text copied.")).toBeNull();
  expect(text()).toBe(props.value);
});
