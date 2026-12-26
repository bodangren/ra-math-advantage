import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { AccountSettings } from "../components/AccountSettings";

const setTheme = vi.hoisted(() => vi.fn());
vi.mock("next-themes", () => ({ useTheme: () => ({ theme: "system", setTheme }) }));
afterEach(() => vi.unstubAllGlobals());

function fill(value: string, confirm = value) {
  for (const [label, input] of [
    ["Current password", "x".repeat(6)],
    ["New password", value],
    ["Confirm new password", confirm],
  ]) {
    const field = screen.getByLabelText(label);
    expect(field.getAttribute("type")).toBe("password");
    expect(field.getAttribute("autocomplete")).toBe(
      label === "Current password" ? "current-password" : "new-password",
    );
    fireEvent.change(field, { target: { value: input } });
  }
  fireEvent.click(screen.getByRole("button", { name: "Update password" }));
}

it("uses the current account, theme preference and student policy", async () => {
  const send = vi.fn().mockResolvedValue(Response.json({ ok: true }));
  vi.stubGlobal("fetch", send);
  render(<AccountSettings username="learner" role="student" organizationName="School" />);
  expect(screen.getByText("School")).toBeTruthy();
  const select = screen.getByRole("combobox", { name: "Select theme" });
  expect(select.classList.contains("min-h-11")).toBe(true);
  expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
    "Light",
    "Dark",
    "System",
  ]);
  fireEvent.change(select, { target: { value: "light" } });
  expect(setTheme).toHaveBeenCalledWith("light");
  expect(screen.getByText(/Use at least 6 characters/)).toBeTruthy();
  const value = "a".repeat(6);
  fill(value);
  expect((await screen.findByRole("status")).textContent).toBe("Password changed.");
  expect(screen.queryByLabelText("Current password")).toBeNull();
  expect(send).toHaveBeenCalledOnce();
  const [url, request] = send.mock.calls[0];
  expect(url).toBe("/api/auth/change-password");
  expect(request.method).toBe("POST");
  expect(JSON.parse(request.body)).toEqual({
    currentPassword: "x".repeat(6),
    newPassword: value,
    confirmPassword: value,
  });
});
it("uses the staff policy and catches mismatch before sending a change", () => {
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  render(<AccountSettings username="staff" role="teacher" />);
  expect(screen.getByText(/Use at least 8 characters/)).toBeTruthy();
  fill("a".repeat(8));
  expect(screen.getByRole("alert").textContent).toMatch(/letter and one number/);
  fill("a".repeat(8) + "1", "b".repeat(8));
  expect(screen.getByRole("alert").textContent).toMatch(/do not match/);
  expect(send).not.toHaveBeenCalled();
});
it.each([
  [401, /sign in/i],
  [403, /current password/i],
  [409, /try again/i],
  [503, /try again/i],
  [200, /try again/i],
] as const)(
  "reports an unsuccessful response (%s) without server details",
  async (status, copy) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(Response.json({ error: "server details" }, { status })),
    );
    render(<AccountSettings username="learner" role="student" />);
    fill("a".repeat(6));
    const alert = await screen.findByRole("alert");
    expect(alert.textContent).toMatch(copy);
    expect(alert.textContent).not.toContain("server details");
    if (status === 401)
      expect(screen.getByRole("link", { name: "Sign in" }).getAttribute("href")).toBe(
        "/auth/login?redirect=/settings",
      );
    expect(screen.queryByRole("status")).toBeNull();
  },
);
it("prevents a second submission and allows retry after a connection failure", async () => {
  const send = vi
    .fn()
    .mockRejectedValueOnce(Error("connection"))
    .mockResolvedValueOnce(Response.json({ ok: true }));
  vi.stubGlobal("fetch", send);
  render(<AccountSettings username="learner" role="student" />);
  fill("a".repeat(6));
  expect(screen.getByRole("button").hasAttribute("disabled")).toBe(true);
  expect((await screen.findByRole("alert")).textContent).toMatch(/try again/i);
  fireEvent.click(screen.getByRole("button", { name: "Update password" }));
  expect(await screen.findByRole("status")).toBeTruthy();
});
