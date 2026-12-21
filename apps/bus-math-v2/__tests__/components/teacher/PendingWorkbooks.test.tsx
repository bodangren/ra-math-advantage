import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";

const { auth, query, refresh, redirect } = vi.hoisted(() => ({
  auth: vi.fn(),
  query: vi.fn(),
  refresh: vi.fn(),
  redirect: vi.fn((url: string) => {
    throw new Error("redirect " + url);
  }),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }), redirect }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { activities: { pendingWorkbooks: "queue" } },
}));
const { default: Page } = await import("@/app/teacher/workbooks/page");

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("opens a pending attempt, retries a proposal and refreshes the list after a manual grade", async () => {
  vi.useFakeTimers();
  auth.mockResolvedValue({ sub: "teacher" });
  const item = {
    attemptId: "one",
    attemptNumber: 1,
    studentName: "Ada",
    activityTitle: "Cash ledger",
  };
  query.mockResolvedValue({
    items: [item, { ...item, attemptId: "two", attemptNumber: 2 }],
    selected: {
      ...item,
      submittedAt: new Date(Date.now() - 28_000).toISOString(),
      kind: "spreadsheet",
      spreadsheetData: [[{ value: 25 }]],
      review: {
        status: "pending",
        maxScore: 2,
        rubric: [{ id: "cost", description: "Compute cost.", cells: ["A1"], points: 2 }],
      },
    },
  });
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json(
        { error: "Try again later." },
        { status: 503, headers: { "Retry-After": "5" } },
      ),
    )
    .mockResolvedValueOnce(Response.json({ success: true }))
    .mockResolvedValueOnce(
      Response.json({
        success: true,
        review: { status: "final", decision: "override", score: 1, maxScore: 2 },
      }),
    );
  vi.stubGlobal("fetch", fetch);
  render(await Page({ searchParams: Promise.resolve({ attempt: "one" }) }));
  expect(query).toHaveBeenCalledWith("queue", { teacherId: "teacher", attemptId: "one" });
  expect(screen.getByRole("link", { name: /Attempt 2/i })).toHaveAttribute(
    "href",
    "/teacher/workbooks?attempt=two#review",
  );
  expect(screen.getByRole("region", { name: "Workbook review for attempt 1" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Retry in 2 seconds" })).toBeDisabled();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(2000);
  });
  const retry = screen.getByRole("button", { name: "Retry preliminary grade" });
  expect(retry).toHaveAccessibleDescription(/Another request may cost money/);
  await act(async () => {
    fireEvent.click(retry);
  });
  expect(screen.getByRole("alert")).toHaveTextContent("Try again later.");
  expect(screen.getByRole("button", { name: "Retry in 5 seconds" })).toBeDisabled();
  expect(screen.getByRole("spinbutton", { name: "Teacher score" })).toBeEnabled();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3000);
  });
  fireEvent.click(screen.getByRole("button", { name: "Retry in 2 seconds" }));
  expect(fetch).toHaveBeenCalledTimes(1);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(2000);
  });
  vi.useRealTimers();
  expect(fetch.mock.calls[0][0]).toBe("/api/teacher/workbook-grades/retry");
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ attemptId: "one" });
  fireEvent.click(screen.getByRole("button", { name: "Retry preliminary grade" }));
  await waitFor(() => expect(refresh).toHaveBeenCalledTimes(1));
  fireEvent.change(screen.getByRole("spinbutton", { name: "Teacher score" }), {
    target: { value: "1" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save teacher grade" }));
  await waitFor(() => expect(refresh).toHaveBeenCalledTimes(2));
});

it("waits after a busy response and after a lost response without sending an automatic retry", async () => {
  vi.useFakeTimers();
  auth.mockResolvedValue({ sub: "teacher" });
  const item = { attemptId: "one", attemptNumber: 1, studentName: "Ada", activityTitle: "Budget" };
  query.mockResolvedValue({
    items: [item],
    selected: {
      ...item,
      kind: "spreadsheet",
      submittedAt: new Date(Date.now() - 60_000).toISOString(),
      retryAvailableAt: Date.now() + 6000,
      spreadsheetData: [[{ value: 1 }]],
      review: { status: "pending", maxScore: 1, rubric: [] },
    },
  });
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ error: "Wait." }, { status: 429, headers: { "Retry-After": "3" } }),
    )
    .mockRejectedValueOnce(new Error("Lost response"));
  vi.stubGlobal("fetch", fetch);
  render(await Page({ searchParams: Promise.resolve({}) }));
  expect(screen.getByRole("button", { name: "Retry in 6 seconds" })).toBeDisabled();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(6000);
  });
  const retry = screen.getByRole("button", { name: "Retry preliminary grade" });
  await act(async () => {
    fireEvent.click(retry);
  });
  expect(screen.getByRole("button", { name: "Retry in 3 seconds" })).toBeDisabled();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(3000);
  });
  expect(retry).toBeEnabled();
  await act(async () => {
    fireEvent.click(retry);
  });
  expect(screen.getByRole("button", { name: "Retry in 30 seconds" })).toBeDisabled();
  expect(retry).toHaveAccessibleDescription(/Another request may cost money/);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(30_000);
  });
  expect(retry).toBeEnabled();
  expect(fetch).toHaveBeenCalledTimes(2);
});

it("shows an empty queue after all reviews", async () => {
  auth.mockResolvedValue({ sub: "teacher" });
  query.mockResolvedValue({ items: [], selected: null });
  render(await Page({ searchParams: Promise.resolve({}) }));
  expect(screen.getByText("No workbooks need review.")).toBeVisible();
  expect(screen.queryByRole("spinbutton")).toBeNull();
});

it("keeps the page in attempt links and offers both directions without grading", async () => {
  auth.mockResolvedValue({ sub: "teacher" });
  const item = { attemptId: "a20", attemptNumber: 1, studentName: "Ada", activityTitle: "Budget" };
  query.mockResolvedValue({
    items: [item, { ...item, attemptId: "a39", attemptNumber: 2 }],
    hasMore: true,
    hasPrevious: true,
    selected: {
      ...item,
      kind: "spreadsheet",
      spreadsheetData: [[{ value: 1 }]],
      review: { status: "pending", maxScore: 1, rubric: [] },
    },
  });
  render(await Page({ searchParams: Promise.resolve({ after: "a19" }) }));
  expect(query).toHaveBeenCalledWith("queue", { teacherId: "teacher", after: "a19" });
  expect(screen.getByRole("link", { name: "Previous attempts" })).toHaveAttribute(
    "href",
    "/teacher/workbooks?before=a20",
  );
  expect(screen.getByRole("link", { name: "Next attempts" })).toHaveAttribute(
    "href",
    "/teacher/workbooks?after=a39",
  );
  expect(screen.getByRole("link", { name: /Attempt 2/i })).toHaveAttribute(
    "href",
    "/teacher/workbooks?after=a19&attempt=a39#review",
  );
});

it("returns to the same batch after a grade and restarts only when that page is empty", async () => {
  auth.mockResolvedValue({ sub: "teacher" });
  query.mockResolvedValueOnce({ items: [{ attemptId: "a21" }], selected: null });
  await expect(
    Page({ searchParams: Promise.resolve({ after: "a19", attempt: "a20" }) }),
  ).rejects.toThrow("redirect /teacher/workbooks?after=a19");
  query.mockResolvedValueOnce({ items: [], selected: null });
  await expect(Page({ searchParams: Promise.resolve({ before: "stale" }) })).rejects.toThrow(
    "redirect /teacher/workbooks",
  );
  expect(redirect).toHaveBeenLastCalledWith("/teacher/workbooks");
});
