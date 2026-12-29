import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { PaperResults } from "@/components/teacher/PaperResults";
import { POST } from "@/app/api/teacher/paper-result/route";
import { fetchInternalMutation } from "@/lib/convex/server";

const refresh = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("@/lib/auth/server", () => ({
  requireTeacherRequestClaims: async () => ({ sub: "teacher" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: vi.fn().mockResolvedValue(true),
  internal: { teacher: { recordPaperResult: "recordPaperResult" } },
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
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

const request = (body: string) =>
  new Request("https://school.test/api/teacher/paper-result", {
    method: "POST",
    headers: { origin: "https://school.test", "Content-Type": "application/json" },
    body,
  });

it.each(["first", "second"] as const)(
  "saves the %s paper task without its example",
  async (paperTask) => {
    vi.stubGlobal("fetch", (_: string, init: RequestInit) => POST(request(String(init.body))));
    const skill = {
      ...skills[0],
      paperTask,
      exampleForm: 0,
      example: {
        prompt: "Find the sum of 3x and 4x.",
        chart: undefined,
        fields: [{ label: "Coefficient of x", options: ["7", "12"] }],
      },
    };
    render(<PaperResults studentId="s" courseKey="precalc" skills={[skill]} />);
    expect(screen.getByText(/write a new question/i)).toHaveTextContent(
      /same operation.*different values/i,
    );
    expect(screen.getByText(skill.example.prompt)).toBeVisible();
    expect(screen.getByText("Coefficient of x")).toBeVisible();
    expect(screen.queryByText("7")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Correct: Add polynomials" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Saved");
    expect(fetchInternalMutation).toHaveBeenCalledWith("recordPaperResult", {
      teacherId: "teacher",
      studentId: "s",
      courseKey: "precalc",
      skillId: "a",
      recorded: 1,
      paperTask,
      correct: true,
    });
  },
);

it("rejects an unknown paper task", async () => {
  const body = { studentId: "s", courseKey: "precalc", skillId: "a", recorded: 1, correct: true };
  const result = await POST(request(JSON.stringify({ ...body, paperTask: "third" })));
  expect(result.status).toBe(400);
  expect(fetchInternalMutation).not.toHaveBeenCalled();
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
