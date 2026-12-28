import { afterEach, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { JoinClass } from "@/components/auth/JoinClass";

afterEach(() => vi.unstubAllGlobals());

it("shows a refused code, then links to the joined course", async () => {
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: "Ask for a new code." }, { status: 409 }))
    .mockResolvedValueOnce(Response.json({ className: "Period 1", courseKey: "im2" }));
  vi.stubGlobal("fetch", send);
  render(<JoinClass />);
  const field = screen.getByLabelText("Class code");
  fireEvent.change(field, { target: { value: " abcd3479 " } });
  fireEvent.click(screen.getByRole("button", { name: "Join class" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Ask for a new code.");
  expect(field).toHaveValue(" abcd3479 ");
  fireEvent.click(await screen.findByRole("button", { name: "Join class" }));
  expect(await screen.findByText(/You joined Period 1/)).toBeVisible();
  expect(screen.getByRole("link")).toHaveAttribute("href", "/student/dashboard?course=im2");
  expect(screen.queryByRole("alert")).toBeNull();
  expect(send.mock.calls[0][0]).toBe("/api/users/join-class");
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({ code: "abcd3479" });
});
