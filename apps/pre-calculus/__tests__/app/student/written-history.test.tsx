import { render, screen } from "@testing-library/react";
import { expect, it, vi, beforeEach } from "vitest";
import LessonsPage from "@/app/student/lessons/page";
const mocks = vi.hoisted(() => ({ auth: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentSessionClaims: mocks.auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: mocks.query,
  internal: { course: { getLessons: "lessons", getStudentResponses: "history" } },
}));
beforeEach(() => {
  vi.clearAllMocks();
  mocks.auth.mockResolvedValue({ sub: "signed-student" });
});
const page = (params: Record<string, string> = {}) =>
  LessonsPage({ searchParams: Promise.resolve(params) });

it("groups the course by unit and resumes one assigned topic with reflection status", async () => {
  const list = [
    { id: "first", topic: "1.1", title: "First", reflection: "Reviewed" },
    { id: "second", topic: "1.2", title: "Second", reflection: "Submitted" },
    { id: "last", topic: "2.1", title: "Growth", reflection: "Not started", resume: true },
  ];
  mocks.query.mockResolvedValueOnce(list);
  const { unmount } = render(await page({ learnerId: "other" }));
  expect(mocks.query).toHaveBeenCalledWith("lessons", {
    learnerId: "signed-student",
    asOf: expect.any(Number),
  });
  for (const unit of ["Unit 1", "Unit 2"])
    expect(screen.getByRole("heading", { name: unit })).toBeVisible();
  for (const name of ["Reflection reviewed", "Reflection submitted", "Reflection not started"])
    expect(screen.getByText(name)).toBeVisible();
  expect(screen.getByRole("link", { name: /Continue.*2\.1/ })).toHaveAttribute(
    "href",
    "/student/lessons/2.1",
  );
  expect(screen.getByRole("link", { name: "1.1 First" })).toHaveAttribute(
    "href",
    "/student/lessons/1.1",
  );
  unmount();
  mocks.query.mockResolvedValueOnce(list.slice(0, 2));
  render(await page());
  expect(screen.queryByRole("link", { name: /Continue/ })).toBeNull();
  expect(screen.getByText(/all reflections/i)).toBeVisible();
});

it("links to history even if no current lesson is available", async () => {
  mocks.query.mockResolvedValueOnce([]);
  render(await page());
  expect(screen.getByRole("link", { name: "My written work" })).toHaveAttribute(
    "href",
    "/student/lessons?view=history",
  );
});
it("uses the signed student and shows previous responses and feedback without controls", async () => {
  mocks.query.mockResolvedValueOnce({
    page: [
      {
        _id: "old",
        createdAt: Date.UTC(2026, 11, 1),
        gradedAt: Date.UTC(2026, 11, 2),
        topic: "1.6",
        lessonTitle: "End behavior",
        version: 3,
        phaseTitle: "Independent Practice",
        prompts: ["Old question."],
        response: "My work",
        score: 0,
        maxScore: 2,
        feedback: "Check the left end.",
        current: false,
      },
      {
        _id: "new",
        createdAt: Date.UTC(2026, 11, 3),
        topic: "1.6",
        lessonTitle: "End behavior",
        version: 4,
        phaseTitle: "Independent Practice",
        prompts: ["New question."],
        response: "Revised",
        current: true,
      },
    ],
    isDone: false,
    continueCursor: "a+b&c",
  });
  render(await page({ view: "history", cursor: "older", learnerId: "other" }));
  expect(mocks.query).toHaveBeenCalledWith("history", {
    learnerId: "signed-student",
    paginationOpts: { cursor: "older", numItems: 10 },
  });
  expect(screen.getByText(/Version 3.*Earlier/)).toBeVisible();
  expect(screen.getByText(/Version 4.*Current/)).toBeVisible();
  expect(screen.getByText(/2026-12-01/)).toBeVisible();
  expect(screen.getByText(/2026-12-02/)).toBeVisible();
  expect(screen.getByText("My work")).toBeVisible();
  expect(screen.getByText("Old question.")).toBeInTheDocument();
  expect(screen.getByText(/Score 0\/2/)).toBeVisible();
  expect(screen.getByText("Check the left end.")).toBeVisible();
  expect(screen.getByText("Awaiting teacher review")).toBeVisible();
  expect(screen.getByRole("link", { name: "Older submissions" })).toHaveAttribute(
    "href",
    "/student/lessons?view=history&cursor=a%2Bb%26c",
  );
  expect(screen.getByRole("link", { name: "Newest submissions" })).toHaveAttribute(
    "href",
    "/student/lessons?view=history",
  );
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.queryByText("Teacher key")).toBeNull();
});
it("handles empty history and errors without exposing an internal failure", async () => {
  mocks.query.mockResolvedValueOnce({ page: [], isDone: true });
  const { unmount } = render(await page({ view: "history" }));
  expect(screen.getByText(/No written work/)).toBeVisible();
  expect(screen.queryByText("Older submissions")).toBeNull();
  unmount();
  mocks.query.mockRejectedValueOnce(Error("Internal"));
  render(await page({ view: "history", cursor: "bad" }));
  expect(screen.getByRole("alert")).toHaveTextContent("Could not open");
  expect(screen.queryByText("Internal")).toBeNull();
});
it("requires a student session before reading history", async () => {
  mocks.auth.mockRejectedValueOnce(Error("Sign in"));
  await expect(page({ view: "history" })).rejects.toThrow("Sign in");
  expect(mocks.query).not.toHaveBeenCalled();
});
