import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { PaperResults } from "@/components/teacher/PaperResults";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
afterEach(() => {
  vi.unstubAllGlobals();
  refresh.mockClear();
});

const skills = [{ skillId: "a", title: "Add polynomials", recorded: 1 }];

it("records the first answer to a question on paper", async () => {
  const send = vi.fn().mockResolvedValue(Response.json({ ok: true }));
  vi.stubGlobal("fetch", send);
  render(<PaperResults studentId="s" courseKey="im2" skills={skills} />);
  fireEvent.click(screen.getByRole("button", { name: "Not correct yet: Add polynomials" }));
  expect(await screen.findByRole("status")).toHaveTextContent('Saved for "Add polynomials".');
  expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({
    studentId: "s",
    courseKey: "im2",
    skillId: "a",
    recorded: 1,
    correct: false,
  });
  expect(refresh).toHaveBeenCalledOnce();
});

it("shows the error of the server and nothing without a skill", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(Response.json({ error: "No." }, { status: 409 })),
  );
  const { container, rerender } = render(
    <PaperResults studentId="s" courseKey="im2" skills={skills} />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Correct: Add polynomials" }));
  await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("No."));
  expect(refresh).not.toHaveBeenCalled();
  rerender(<PaperResults key="new" studentId="s" courseKey="im2" skills={[]} />);
  expect(container).toBeEmptyDOMElement();
});
