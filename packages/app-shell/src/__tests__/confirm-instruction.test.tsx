import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  ConfirmInstruction,
  InstructionTime,
  useInstructionConfirmation,
} from "../components/ConfirmInstruction";

const candidate = { studentId: "s", classId: "class", submissionId: "work" };
function Example() {
  const { status, confirm, confirmed } = useInstructionConfirmation("/confirm");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void confirm(candidate);
      }}
    >
      <ConfirmInstruction status={status} />
      <span>{confirmed.length}</span>
    </form>
  );
}
afterEach(() => vi.unstubAllGlobals());
it("disables the form while saving, retries the same request after a malformed receipt and then removes the button", async () => {
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ replay: true }))
    .mockResolvedValueOnce(Response.json({ evidenceId: "valid", replay: true }));
  vi.stubGlobal("fetch", send);
  render(<Example />);
  const button = screen.getByRole("button", { name: "Confirm that you taught this" });
  const form = button.closest("form")!;
  fireEvent.submit(form);
  fireEvent.submit(form);
  expect((button as HTMLButtonElement).disabled).toBe(true);
  expect(send).toHaveBeenCalledTimes(1);
  expect((await screen.findByRole("alert")).textContent).toBe(
    "Could not confirm the save. Try again.",
  );
  fireEvent.click(button);
  expect((await screen.findByRole("status")).textContent).toBe("Saved");
  expect(screen.queryByRole("button")).toBeNull();
  expect(send.mock.calls[0]).toEqual(send.mock.calls[1]);
  expect(screen.getByText("1")).toBeTruthy();
  fireEvent.submit(form);
  expect(send).toHaveBeenCalledTimes(2);
});
it("displays Beijing time across the year boundary without changing its machine-readable timestamp", () => {
  const stamp = Date.UTC(2026, 11, 31, 22, 45);
  const { container, rerender } = render(<InstructionTime submittedAt={stamp} />);
  expect(container.querySelector("time")?.dateTime).toBe(new Date(stamp).toISOString());
  expect(container.textContent).toBe("1 Jan 2027, 06:45:00 Beijing time");
  expect(renderToString(<InstructionTime submittedAt={stamp} />)).toContain(container.textContent);
  rerender(<InstructionTime submittedAt={Date.parse("2026-07-01T15:59:59Z")} />);
  expect(container.textContent).toBe("1 Jul 2026, 23:59:59 Beijing time");
  rerender(<InstructionTime submittedAt={NaN} />);
  expect(container.querySelector("time")).toBeNull();
});

it.each([
  [403, "Not saved. Try again."],
  [503, "Could not confirm the save. Try again."],
] as const)("handles HTTP %i without reporting success", async (status, message) => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status })));
  render(<Example />);
  fireEvent.click(screen.getByRole("button"));
  expect((await screen.findByRole("alert")).textContent).toBe(message);
  expect(screen.queryByText("Saved")).toBeNull();
});
