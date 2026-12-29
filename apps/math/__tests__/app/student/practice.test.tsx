import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

const { query, access, refresh } = vi.hoisted(() => ({
  query: vi.fn(),
  access: vi.fn(),
  refresh: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh }),
  redirect: (path: string) => {
    throw new Error("redirect " + path);
  },
}));
vi.mock("@/lib/courses/access", () => ({ requireCourse: access }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { mastery: { getNext: "next" } },
}));
import Practice from "@/app/student/[course]/practice/page";

const params = Promise.resolve({ course: "im3" });
const question = {
  skillId: "factor",
  form: 3,
  version: 1,
  reason: "check",
  title: "Factor a trinomial",
  target: "Simplify rational expressions",
  prompt: "Factor x² + 5x + 6 as (x + a)(x + b) with a < b.",
  fields: [{ label: "a" }, { label: "b" }],
};
const fetchMock = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", fetchMock);
  access.mockResolvedValue({ claims: { sub: "ana" }, courseKey: "im3", completed: false });
  query.mockResolvedValue({ today: 2, question });
});

it("shows one question, its reason and the class skill that needs it", async () => {
  render(await Practice({ params }));
  expect(screen.getByText(question.prompt)).toBeVisible();
  expect(
    screen.getByText("Check an earlier skill for Simplify rational expressions."),
  ).toBeVisible();
  expect(screen.queryByText(question.title)).toBeNull();
  expect(screen.getByText("Questions answered today: 2")).toBeVisible();
});

it("saves the answer, shows the result and loads the next question", async () => {
  fetchMock.mockResolvedValue(
    Response.json({ correct: [true, false], hints: ["Find two numbers with the product 6."] }),
  );
  render(await Practice({ params }));
  fireEvent.change(screen.getByLabelText("a"), { target: { value: "2" } });
  fireEvent.change(screen.getByLabelText("b"), { target: { value: "4" } });
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  expect(await screen.findByText("Find two numbers with the product 6.")).toBeVisible();
  expect(screen.getByText(question.title)).toBeVisible();
  expect(screen.getByText(/^Partly correct\./)).toBeVisible();
  expect(screen.getByText("Questions answered today: 3")).toBeVisible();
  const [, request] = fetchMock.mock.calls[0];
  expect(JSON.parse(request.body)).toEqual({
    courseKey: "im3",
    skillId: "factor",
    form: 3,
    version: 1,
    answers: ["2", "4"],
  });
  // The first answer is the evidence. The student cannot send a correction as new evidence.
  expect(screen.queryByRole("button", { name: "Check answer" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Next question" }));
  expect(refresh).toHaveBeenCalled();
});

it("shows a worked example after a missed prerequisite without opening another course", async () => {
  const workedExample =
    "For x² + 7x + 10, 2 × 5 = 10 and 2 + 5 = 7. The factors are (x + 2)(x + 5).";
  fetchMock.mockResolvedValue(
    Response.json({ correct: [false, false], hints: ["Check the sum."], workedExample }),
  );
  render(await Practice({ params }));
  expect(screen.queryByText(workedExample)).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "I do not know this yet" }));
  expect(await screen.findByText(workedExample)).toBeVisible();
  expect(screen.getByRole("heading", { name: "Worked example" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Next question" })).toBeEnabled();
});

it("counts the twentieth answer once after a failed save, a retry and a refresh", async () => {
  query.mockResolvedValue({ today: 19, question });
  fetchMock
    .mockResolvedValueOnce(new Response(null, { status: 500 }))
    .mockResolvedValueOnce(Response.json({ correct: [true, true], hints: [] }));
  const view = render(await Practice({ params }));
  fireEvent.change(screen.getByLabelText("a"), { target: { value: "2" } });
  fireEvent.change(screen.getByLabelText("b"), { target: { value: "3" } });
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Your work is still here");
  expect(screen.getByLabelText("a")).toHaveValue("2");
  expect(screen.getByText("Questions answered today: 19")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
  expect(await screen.findByText("Questions answered today: 20")).toBeVisible();
  expect(screen.queryByText("Questions answered today: 19")).toBeNull();
  expect(screen.getByText("Correct.")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Next question" }));
  query.mockResolvedValue({ today: 20, question: { ...question, form: 4 } });
  view.rerender(await Practice({ params }));
  expect(screen.getByText("Questions answered today: 20")).toBeVisible();
  expect(screen.queryByText("Correct.")).toBeNull();
  query.mockResolvedValue({ today: 20, question: null, usedUp: [] });
  view.rerender(await Practice({ params }));
  expect(screen.getByText("Questions answered today: 20")).toBeVisible();
});

it("lets the student say that the skill is not known", async () => {
  query.mockResolvedValue({ today: 0, question });
  fetchMock.mockResolvedValue(Response.json({ correct: [false, false], hints: [] }));
  render(await Practice({ params }));
  fireEvent.click(screen.getByRole("button", { name: "I do not know this yet" }));
  await waitFor(() => expect(fetchMock).toHaveBeenCalled());
  expect(JSON.parse(fetchMock.mock.calls[0][1].body).answers).toEqual([]);
  expect(await screen.findByText("Questions answered today: 1")).toBeVisible();
});

it("asks for a paper question when the required type has run out", async () => {
  query.mockResolvedValue({ today: 0, question: null, usedUp: ["Find a transformation matrix"] });
  render(await Practice({ params }));
  expect(screen.getByText(/Ask your teacher for a question on paper/)).toBeVisible();
  expect(screen.getByText("Find a transformation matrix")).toBeVisible();
});

it("says when no practice is due, and does not open a completed course", async () => {
  query.mockResolvedValue({ today: 0, question: null, usedUp: [] });
  render(await Practice({ params }));
  expect(screen.getByText(/You finished the practice/)).toBeVisible();
  access.mockResolvedValue({ claims: { sub: "ana" }, courseKey: "im3", completed: true });
  await expect(Practice({ params })).rejects.toThrow("redirect");
});
