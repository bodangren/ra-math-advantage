import { afterEach, it, expect, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { StudentPasswordReset } from "../components/StudentPasswordReset";
afterEach(() => vi.unstubAllGlobals());
const user = { studentId: "s", username: "river", classId: "a" };
function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}
it("confirms a named student before saving and clears the result when dismissed", async () => {
  const send = vi.fn().mockResolvedValue(Response.json({ password: "example-result" }));
  vi.stubGlobal("fetch", send);
  render(<StudentPasswordReset {...user} />);
  click("Reset password for river");
  click("Cancel");
  expect(send).not.toHaveBeenCalled();
  click("Reset password for river");
  click("Confirm reset");
  expect(await screen.findByText("example-result")).toBeTruthy();
  expect(send.mock.calls[0][0]).toBe("/api/teacher/reset-password");
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({ studentId: "s", classId: "a" });
  click("Hide password");
  expect(screen.queryByText("example-result")).toBeNull();
});
it("clears a pending confirmation when the class changes", () => {
  const { rerender } = render(<StudentPasswordReset {...user} />);
  click("Reset password for river");
  rerender(<StudentPasswordReset {...user} classId="b" />);
  expect(screen.queryByRole("button", { name: "Confirm reset" })).toBeNull();
});
it("does not display data from a failed response", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(Response.json({ password: "ignored" }, { status: 403 })),
  );
  render(<StudentPasswordReset {...user} />);
  click("Reset password for river");
  click("Confirm reset");
  expect(await screen.findByRole("alert")).toBeTruthy();
  expect(screen.queryByText("ignored")).toBeNull();
});
