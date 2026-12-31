import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, it, expect, vi } from "vitest";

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

beforeEach(() => {
  vi.stubEnv("BM2_WORKBOOK_PROVIDER", "openrouter");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  history.replaceState(null, "", "/");
});

it("checks the same attempt without a paid request and keeps manual edits across checks", async () => {
  const user = userEvent.setup();
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  auth.mockResolvedValue({ sub: "teacher" });
  const item = { attemptId: "one", attemptNumber: 1, studentName: "Ada", activityTitle: "Budget" };
  const selected = {
    ...item,
    kind: "spreadsheet",
    retryAvailableAt: Date.now() + 30_000,
    spreadsheetData: [[{ value: 25 }]],
    review: {
      status: "pending",
      instructions: "Calculate the cost of the order.",
      maxScore: 2,
      rubric: [{ id: "cost", description: "Compute cost.", cells: ["A1"], points: 2 }],
    },
  };
  history.replaceState(null, "", "/teacher/workbooks?after=prev#review");
  query.mockResolvedValue({ items: [item], selected });
  const { rerender } = render(await Page({ searchParams: Promise.resolve({ after: "prev" }) }));
  expect(screen.getByRole("navigation", { name: "Pending attempts" }).parentElement).toHaveClass(
    "[overflow-wrap:anywhere]",
  );
  expect(screen.getByText("Assignment instructions")).toBeVisible();
  expect(screen.getByText("Calculate the cost of the order.")).toBeVisible();
  const points = screen.getByRole("spinbutton", { name: /Points for Compute cost/ });
  const feedback = screen.getByLabelText("Grade feedback for the student");
  await user.type(points, "0");
  await user.type(feedback, "Check the total.");
  const check = screen.getByRole("button", { name: "Check for preliminary grade" });
  expect(check).toHaveAccessibleDescription("Check for a saved grade at no cost.");
  expect(screen.getByRole("button", { name: /Retry in/ })).toBeDisabled();
  await user.click(check);
  expect(location.search + location.hash).toBe("?after=prev&attempt=one#review");
  const page = () => Page({ searchParams: Promise.resolve({ after: "prev", attempt: "one" }) });
  rerender(await page());
  await user.click(check);
  expect(refresh).toHaveBeenCalledTimes(2);
  expect(fetch).not.toHaveBeenCalled();
  const preliminary = {
    score: 2,
    criteria: [{ id: "cost", points: 2, missingEvidence: false, cells: ["A1"], explanation: "OK" }],
  };
  query.mockResolvedValue({
    items: [item],
    selected: { ...selected, review: { ...selected.review, preliminary } },
  });
  rerender(await page());
  expect(screen.getByText("Preliminary grade 2 / 2")).toBeVisible();
  expect(screen.getByText("Calculate the cost of the order.")).toBeVisible();
  expect(screen.getByRole("spinbutton", { name: /Points for Compute cost/ })).toHaveValue(0);
  expect(screen.getByLabelText("Grade feedback for the student")).toHaveValue("Check the total.");
  expect(screen.getByRole("button", { name: "Save grade" })).toBeEnabled();
  expect(screen.queryByRole("button", { name: /Check for preliminary grade|Retry/ })).toBeNull();
});

it.each([
  ["openrouter", undefined],
  ["openrouter", "   "],
  ["manual", "Calculate the cost."],
  [undefined, "Calculate the cost."],
] as const)(
  "keeps grading available without AI controls for provider %s and instructions %s",
  async (provider, instructions) => {
    vi.stubEnv("BM2_WORKBOOK_PROVIDER", provider);
    auth.mockResolvedValue({ sub: "teacher" });
    const item = {
      attemptId: "old",
      attemptNumber: 1,
      studentName: "Ada",
      activityTitle: "Budget",
    };
    query.mockResolvedValue({
      items: [item],
      selected: {
        ...item,
        kind: "spreadsheet",
        spreadsheetData: [[{ value: 25 }]],
        review: {
          status: "pending",
          instructions,
          maxScore: 2,
          rubric: [{ id: "cost", description: "Compute cost.", cells: ["A1"], points: 2 }],
        },
      },
    });
    render(await Page({ searchParams: Promise.resolve({}) }));
    expect(
      screen.getByText(instructions?.trim() || "This attempt has no saved instructions."),
    ).toBeVisible();
    expect(screen.queryAllByText(/No preliminary grade|cost money|at no cost/)).toHaveLength(0);
    expect(screen.queryByRole("button", { name: /Check for preliminary grade|Retry/ })).toBeNull();
    fireEvent.change(screen.getByRole("spinbutton", { name: /Points for Compute cost/ }), {
      target: { value: "1" },
    });
    expect(screen.getByRole("button", { name: "Save grade" })).toBeEnabled();
  },
);

it("refreshes the review when a retry finds an existing grade", async () => {
  auth.mockResolvedValue({ sub: "teacher" });
  const item = { attemptId: "one", attemptNumber: 1, studentName: "Ada", activityTitle: "Budget" };
  query.mockResolvedValue({
    items: [item],
    selected: {
      ...item,
      kind: "spreadsheet",
      spreadsheetData: [],
      review: { status: "pending", instructions: "Check cash.", maxScore: 1, rubric: [] },
    },
  });
  const fetch = vi
    .fn()
    .mockResolvedValue(
      Response.json({ error: "The review changed. Reload the review." }, { status: 409 }),
    );
  vi.stubGlobal("fetch", fetch);
  render(await Page({ searchParams: Promise.resolve({ attempt: "one" }) }));
  await userEvent.setup().click(screen.getByRole("button", { name: "Retry preliminary grade" }));
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(screen.queryByRole("alert")).toBeNull();
});

it("confirms a saved grade before the teacher advances to the next workbook", async () => {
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
        instructions: "Compute cost.",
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
        review: {
          status: "final",
          decision: "override",
          score: 1,
          maxScore: 2,
          revision: 1,
          rubric: [{ id: "cost", description: "Compute cost.", cells: ["A1"], points: 2 }],
        },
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
  expect(retry).toHaveAccessibleDescription("Ask for an AI grade again. This can cost money.");
  await act(async () => {
    fireEvent.click(retry);
  });
  expect(screen.getByRole("alert")).toHaveTextContent("Try again later.");
  expect(screen.getByRole("button", { name: "Retry in 5 seconds" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Enter a total only" }));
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
  const user = userEvent.setup();
  screen.getByRole("button", { name: "Save grade" }).focus();
  await user.keyboard("{Enter}");
  expect(await screen.findByText("Saved grade for Ada. Attempt 1. Score 1 of 2.")).toHaveFocus();
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Correct grade" })).toHaveAttribute(
    "id",
    "correct-one",
  );
  expect(screen.getByRole("link", { name: "Review saved grade" })).toHaveAttribute(
    "href",
    "#correct-one",
  );
  expect(screen.queryByRole("button", { name: "Retry preliminary grade" })).toBeNull();
  await user.tab();
  expect(screen.getByRole("button", { name: "Next workbook" })).toHaveFocus();
  await user.keyboard("{Enter}");
  expect(refresh).toHaveBeenCalledTimes(2);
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
      review: { status: "pending", instructions: "Check cash.", maxScore: 1, rubric: [] },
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
  expect(retry).toHaveAccessibleDescription("Ask for an AI grade again. This can cost money.");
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
  expect(screen.getByRole("link", { name: "Open the gradebook" })).toHaveAttribute(
    "href",
    "/teacher/gradebook",
  );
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
  expect(screen.queryByRole("main")).toBeNull();
  const heading = screen.getByRole("heading", { level: 2, name: /Attempt 1/i });
  expect(heading).toHaveAttribute("id", "review");
  expect(heading).toHaveAttribute("tabindex", "-1");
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

it("keeps a graded capstone open for its defense and a grade correction", async () => {
  const user = userEvent.setup();
  auth.mockResolvedValue({ sub: "teacher" });
  const item = { attemptId: "plan", attemptNumber: 2, studentName: "Kai", activityTitle: "Plan" };
  const rubric = [{ id: "cash", description: "Check cash.", cells: ["A1"], points: 4 }];
  query.mockResolvedValue({
    items: [item],
    selected: {
      ...item,
      kind: "spreadsheet",
      spreadsheetData: [[{ value: 1 }]],
      review: { status: "pending", maxScore: 4, rubric, defenseRevision: 0 },
    },
  });
  const grade = {
    status: "final",
    decision: "override",
    score: 0,
    maxScore: 4,
    rubric,
    revision: 1,
  };
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ success: true, review: grade }))
    .mockResolvedValueOnce(Response.json({ success: true }))
    .mockResolvedValueOnce(
      Response.json({
        success: true,
        review: {
          ...grade,
          score: 4,
          revision: 2,
          defense: { outcome: "met", feedback: "Clear." },
        },
      }),
    );
  vi.stubGlobal("fetch", fetch);
  render(await Page({ searchParams: Promise.resolve({ attempt: "plan" }) }));
  await user.type(screen.getByRole("spinbutton", { name: /Points for Check cash/ }), "0");
  await user.click(screen.getByRole("button", { name: "Save grade" }));
  expect(await screen.findByText("Saved grade for Kai. Attempt 2. Score 0 of 4.")).toHaveFocus();
  expect(screen.getByRole("link", { name: "Live capstone defense" })).toHaveAttribute(
    "href",
    "#defense-plan",
  );
  expect(screen.getByRole("group", { name: "Live capstone defense" })).toHaveAttribute(
    "id",
    "defense-plan",
  );
  await user.selectOptions(screen.getByLabelText("Observed outcome"), "met");
  await user.type(screen.getByLabelText("Defense feedback for the student"), "Clear.");
  await user.click(screen.getByRole("button", { name: "Save observed defense" }));
  expect(
    await screen.findByText("The student can see the saved outcome and feedback."),
  ).toBeVisible();
  expect(JSON.parse(fetch.mock.calls[1][1].body)).toMatchObject({
    attemptId: "plan",
    expectedRevision: 0,
  });
  await user.click(screen.getByRole("button", { name: "Correct grade" }));
  const score = screen.getByRole("spinbutton", { name: /Points for Check cash/ });
  await user.clear(score);
  await user.type(score, "4");
  await user.click(screen.getByRole("button", { name: "Save grade" }));
  expect(await screen.findByText("Saved grade for Kai. Attempt 2. Score 4 of 4.")).toHaveFocus();
  expect(JSON.parse(fetch.mock.calls[2][1].body)).toMatchObject({
    attemptId: "plan",
    expectedRevision: 1,
  });
  expect(screen.getByRole("button", { name: "Save defense correction" })).toBeDisabled();
  expect(refresh).not.toHaveBeenCalled();
});

it("stops a stalled retry without sending another paid request or blocking manual grading", async () => {
  vi.useFakeTimers();
  auth.mockResolvedValue({ sub: "teacher" });
  const item = { attemptId: "one", attemptNumber: 1, studentName: "Jo", activityTitle: "Budget" };
  query.mockResolvedValue({
    items: [item],
    selected: {
      ...item,
      kind: "spreadsheet",
      spreadsheetData: [],
      review: { status: "pending", instructions: "Check cash.", maxScore: 1, rubric: [] },
    },
  });
  const fetch = vi.fn(
    (_path: string, { signal }: { signal: AbortSignal }) =>
      new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason));
      }),
  );
  vi.stubGlobal("fetch", fetch);
  render(await Page({ searchParams: Promise.resolve({}) }));
  fireEvent.click(screen.getByRole("button", { name: "Retry preliminary grade" }));
  expect(screen.getByRole("button", { name: /Requesting a grade/ })).toBeDisabled();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(30_000);
  });
  expect(screen.getByRole("alert")).toHaveTextContent("Enter a grade or try again later.");
  expect(screen.getByRole("button", { name: "Retry in 30 seconds" })).toBeDisabled();
  expect(fetch).toHaveBeenCalledTimes(1);
  expect(refresh).not.toHaveBeenCalled();
});

it.each(["during", "after"])(
  "keeps a manual decision when a retry finishes %s the save",
  async (when) => {
    const user = userEvent.setup();
    auth.mockResolvedValue({ sub: "teacher" });
    const item = {
      attemptId: "late",
      attemptNumber: 1,
      studentName: "Lin",
      activityTitle: "Budget",
    };
    const rubric = [{ id: "cash", description: "Check cash.", cells: ["A1"], points: 1 }];
    query.mockResolvedValue({
      items: [item],
      selected: {
        ...item,
        kind: "spreadsheet",
        spreadsheetData: [[{ value: 1 }]],
        review: { status: "pending", instructions: "Check cash.", maxScore: 1, rubric },
      },
    });
    let finish!: (result: Response) => void;
    const proposal = new Promise<Response>((resolve) => {
      finish = resolve;
    });
    let save!: (result: Response) => void;
    const decision = new Promise<Response>((resolve) => {
      save = resolve;
    });
    const fetch = vi.fn().mockReturnValueOnce(proposal).mockReturnValueOnce(decision);
    vi.stubGlobal("fetch", fetch);
    render(await Page({ searchParams: Promise.resolve({}) }));
    await user.click(screen.getByRole("button", { name: "Retry preliminary grade" }));
    await user.type(screen.getByRole("spinbutton", { name: /Points for Check cash/ }), "1");
    await user.click(screen.getByRole("button", { name: "Save grade" }));
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true);
    expect(screen.getByRole("button", { name: "Check for preliminary grade" })).toBeDisabled();
    if (when === "during") {
      await act(async () => {
        finish(Response.json({ error: "The review changed." }, { status: 409 }));
      });
    }
    expect(screen.queryByRole("alert")).toBeNull();
    await act(async () => {
      save(
        Response.json({
          success: true,
          review: {
            status: "final",
            decision: "override",
            revision: 1,
            score: 1,
            maxScore: 1,
            rubric,
          },
        }),
      );
    });
    if (when === "after") {
      await act(async () => {
        finish(Response.json({ success: true }));
      });
    }
    expect(screen.getByText("Saved grade for Lin. Attempt 1. Score 1 of 1.")).toHaveFocus();
    expect(refresh).not.toHaveBeenCalled();
  },
);
