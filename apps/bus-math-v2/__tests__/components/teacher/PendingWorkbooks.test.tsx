import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";

const { auth, query, refresh } = vi.hoisted(() => ({
  auth: vi.fn(),
  query: vi.fn(),
  refresh: vi.fn(),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }), redirect: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: auth }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { activities: { pendingWorkbooks: "queue" } },
}));
const { default: Page } = await import("@/app/teacher/workbooks/page");

afterEach(() => vi.unstubAllGlobals());

it("opens a pending attempt, retries a proposal and refreshes the list after a manual grade", async () => {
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
    .mockResolvedValueOnce(Response.json({ error: "Try again later." }, { status: 503 }))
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
  fireEvent.click(screen.getByRole("button", { name: "Retry preliminary grade" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Try again later.");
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

it("shows an empty queue after all reviews", async () => {
  auth.mockResolvedValue({ sub: "teacher" });
  query.mockResolvedValue({ items: [], selected: null });
  render(await Page({ searchParams: Promise.resolve({}) }));
  expect(screen.getByText("No workbooks need review.")).toBeVisible();
  expect(screen.queryByRole("spinbutton")).toBeNull();
});
