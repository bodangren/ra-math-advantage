import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import {
  SubmissionDetailModal,
  type SelectedCell,
} from "@/components/teacher/SubmissionDetailModal";
import type { SubmissionDetail } from "@/lib/teacher/submission-detail";

// ---------------------------------------------------------------------------
// Mock Convex server module
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Mock fetch
// ---------------------------------------------------------------------------

const SELECTED: SelectedCell = {
  studentId: "00000000-0000-0000-0000-000000000002",
  studentName: "Alice Brown",
  lessonId: "00000000-0000-0000-0000-000000000003",
  lessonTitle: "Accounting Equation",
  independentPractice: null,
  assessment: null,
};

const MOCK_DETAIL: SubmissionDetail = {
  studentName: "Alice Brown",
  lessonTitle: "Accounting Equation",
  phases: [
    {
      phaseNumber: 1,
      phaseId: "p1",
      title: "Hook",
      status: "completed",
      completedAt: "2024-01-10T12:00:00.000Z",
      spreadsheetData: null,
    },
    {
      phaseNumber: 2,
      phaseId: "p2",
      title: "Introduction",
      status: "completed",
      completedAt: "2024-01-11T12:00:00.000Z",
      spreadsheetData: null,
    },
    {
      phaseNumber: 3,
      phaseId: "p3",
      title: "Guided Practice",
      status: "in_progress",
      completedAt: null,
      spreadsheetData: null,
    },
    {
      phaseNumber: 4,
      phaseId: "p4",
      title: "Independent Practice",
      status: "not_started",
      completedAt: null,
      spreadsheetData: null,
    },
    {
      phaseNumber: 5,
      phaseId: "p5",
      title: "Assessment",
      status: "not_started",
      completedAt: null,
      spreadsheetData: null,
    },
    {
      phaseNumber: 6,
      phaseId: "p6",
      title: "Closing",
      status: "not_started",
      completedAt: null,
      spreadsheetData: null,
    },
  ],
};

const PRACTICE_DETAIL: SubmissionDetail = {
  ...MOCK_DETAIL,
  phases: [
    {
      ...MOCK_DETAIL.phases[0],
      evidence: [
        {
          kind: "practice",
          activityId: "practice-1",
          activityTitle: "Journal Entry Check",
          componentKey: "journal-entry-building",
          submittedAt: "2026-03-19T12:30:00.000Z",
          attemptNumber: 2,
          score: 6,
          maxScore: 8,
          feedback: "Strong structure, but credit/debit order still needs work.",
          submissionData: {
            contractVersion: "practice.v1",
            activityId: "practice-1",
            mode: "guided_practice",
            status: "submitted",
            attemptNumber: 2,
            submittedAt: "2026-03-19T12:30:00.000Z",
            answers: {
              q1: "Cash",
              q2: "Revenue",
            },
            parts: [
              {
                partId: "q1",
                rawAnswer: "Cash",
                normalizedAnswer: "cash",
                isCorrect: true,
                score: 1,
                maxScore: 1,
                misconceptionTags: [],
                hintsUsed: 1,
                revealStepsSeen: 0,
                changedCount: 2,
              },
              {
                partId: "q2",
                rawAnswer: "Revenue",
                normalizedAnswer: "revenue",
                isCorrect: false,
                score: 0,
                maxScore: 1,
                misconceptionTags: ["normal-balance"],
                hintsUsed: 0,
                revealStepsSeen: 1,
                changedCount: 1,
              },
            ],
            artifact: {
              kind: "journal_entry",
              title: "Two-line journal",
            },
            interactionHistory: [],
            analytics: {
              source: "student-runtime",
            },
            studentFeedback: "I mixed up one line.",
            teacherSummary: "Review the credit line order.",
          },
        },
      ],
    },
    ...MOCK_DETAIL.phases.slice(1),
  ],
};

function mockFetchSuccess(detail: SubmissionDetail = MOCK_DETAIL) {
  global.fetch = vi.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve(detail),
  } as Response);
}

function mockFetchError(message = "Lesson not found or has no published phases") {
  global.fetch = vi.fn().mockResolvedValue({
    ok: false,
    json: () => Promise.resolve({ error: message }),
  } as Response);
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe("SubmissionDetailModal", () => {
  const onClose = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  function testDetail(status: "open" | "available" | "pending"): SubmissionDetail {
    const entry = PRACTICE_DETAIL.phases[0].evidence![0];
    if (entry.kind !== "practice") throw new Error("Expected practice");
    const quiz = {
      ...entry,
      componentKey: "tiered-assessment",
      activityTitle: "Knowledge Check",
      submissionData: { ...entry.submissionData, mode: "assessment" },
    };
    return {
      ...MOCK_DETAIL,
      phases: [
        {
          ...MOCK_DETAIL.phases[0],
          evidence: [
            { ...quiz, submissionId: "a1", attemptNumber: 1, score: 0 },
            { ...quiz, submissionId: "a2", retest: { part: "Unit 1 Knowledge Check", status } },
          ],
        },
      ],
    };
  }

  it("confirms a named retest, ignores double clicks and keeps earlier results", async () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValue(true);
    global.fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(testDetail("available")))
      .mockResolvedValueOnce(Response.json({ retestOpen: true }))
      .mockResolvedValue(Response.json(testDetail("open")));
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);
    const button = await screen.findByRole("button", {
      name: "Open retest for Unit 1 Knowledge Check",
    });
    expect(screen.getByText(/Latest score 6 \/ 8.*Previous score 0 \/ 8/)).toBeVisible();
    fireEvent.click(button);
    expect(confirm).toHaveBeenCalledWith(
      expect.stringMatching(/Alice Brown.*Unit 1 Knowledge Check/),
    );
    expect(global.fetch).toHaveBeenCalledTimes(1);
    fireEvent.click(button);
    fireEvent.click(button);
    expect(await screen.findByText("Retest open for Unit 1 Knowledge Check.")).toBeVisible();
    expect(screen.queryByRole("button", { name: /Open retest/ })).toBeNull();
    expect(vi.mocked(fetch).mock.calls.filter(([, init]) => init?.method === "POST")).toEqual([
      [
        "/api/teacher/retest",
        expect.objectContaining({
          body: JSON.stringify({
            studentId: SELECTED.studentId,
            lessonId: SELECTED.lessonId,
            submissionId: "a2",
          }),
        }),
      ],
    ]);
    expect(screen.getByText("Attempt 1")).toBeVisible();
    expect(screen.getByText("Attempt 2")).toBeVisible();
  });

  it("lets a new teacher open a retest without access to the previous class scores", async () => {
    mockFetchSuccess({
      ...MOCK_DETAIL,
      phases: [],
      transferredRetests: [
        { part: "Unit 2 quiz", status: "available", submissionId: "a3" },
        {
          part: "Unit 2 workbook",
          status: "available",
          submissionId: "s3",
          previousClassPending: true,
        },
      ],
    });
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);
    expect(
      await screen.findByRole("button", { name: "Open retest for Unit 2 quiz" }),
    ).toBeVisible();
    expect(screen.getByText(/previous class has no grade/i)).toBeVisible();
    expect(screen.queryByText("No submissions yet.")).toBeNull();
    expect(screen.queryByText(/Latest score/)).toBeNull();
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    fireEvent.click(screen.getByRole("button", { name: "Open retest for Unit 2 workbook" }));
    expect(confirm).toHaveBeenCalledWith(
      expect.stringMatching(/previous class has no grade.*Alice Brown.*Unit 2 workbook/i),
    );
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("identifies pending workbook grades before any retest action", async () => {
    const detail = structuredClone(MOCK_DETAIL);
    detail.phases[0].evidence = [
      {
        kind: "spreadsheet",
        activityId: "book",
        activityTitle: "Unit 1 application",
        componentKey: "spreadsheet-evaluator",
        submittedAt: null,
        spreadsheetData: [],
        submissionId: "a3",
        attemptNumber: 3,
        retest: { part: "Unit 1 workbook", status: "pending" },
      },
    ];
    mockFetchSuccess(detail);
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);
    expect(
      await screen.findByText(
        "Grade each Unit 1 workbook attempt in this class before you open a retest.",
      ),
    ).toBeVisible();
    expect(screen.queryByRole("button", { name: /Open retest/ })).toBeNull();
  });

  it("keeps an open retest visible without another action", async () => {
    mockFetchSuccess(testDetail("open"));
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);
    expect(await screen.findByText("Retest open for Unit 1 Knowledge Check.")).toBeVisible();
    expect(screen.queryByRole("button", { name: /Open retest/ })).toBeNull();
  });

  it("keeps the button available after a failed retest, without reporting success", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    global.fetch = vi
      .fn()
      .mockResolvedValueOnce(Response.json(testDetail("available")))
      .mockResolvedValueOnce(Response.json({ error: "Reload the result." }, { status: 409 }));
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);
    const button = await screen.findByRole("button", {
      name: "Open retest for Unit 1 Knowledge Check",
    });
    fireEvent.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent("Reload the result.");
    expect(button).toBeEnabled();
    expect(screen.queryByText(/Retest open/)).toBeNull();
  });

  it("shows the student name and lesson title in the header", async () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFetchSuccess();
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);

    await waitFor(() => expect(screen.getByTestId("phase-list")).toBeInTheDocument());
    expect(screen.getByText("Alice Brown")).toBeInTheDocument();
    expect(screen.getByText("Accounting Equation")).toBeInTheDocument();

    const actWarnings = consoleErrorSpy.mock.calls
      .flatMap((call) => call.map((value) => String(value)))
      .filter((message) => message.includes("not wrapped in act"));

    expect(actWarnings).toHaveLength(0);
  });

  it("shows a loading indicator before data arrives", () => {
    // Pending promise — never resolves during this test
    global.fetch = vi.fn().mockReturnValue(new Promise(() => {}));
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);

    expect(document.querySelector(".lucide-loader-circle")).toBeInTheDocument();
  });

  it("allows keyboard dismissal while loading and restores focus", () => {
    global.fetch = vi.fn().mockReturnValue(new Promise(() => {}));
    const opener = document.createElement("button");
    document.body.append(opener);
    opener.focus();
    const view = render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);
    const dialog = screen.getByRole("dialog", { name: /Alice Brown.*Accounting Equation/ });
    expect(dialog).toHaveAttribute("open");
    expect(screen.getByRole("status")).toHaveTextContent("Loading submissions");
    expect(screen.getByRole("button", { name: "Close submission detail" })).toHaveFocus();
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
    view.unmount();
    expect(opener).toHaveFocus();
    opener.remove();
  });

  it.each([null, 0])("keeps legacy feedback readable with a teacher score of %s", async (score) => {
    mockFetchSuccess({
      ...MOCK_DETAIL,
      phases: [
        {
          ...MOCK_DETAIL.phases[0],
          evidence: [
            {
              kind: "spreadsheet",
              activityId: "old",
              activityTitle: "Earlier workbook",
              componentKey: "spreadsheet",
              submittedAt: null,
              spreadsheetData: [[{ value: 3 }]],
              teacherScoreOverride: score,
              teacherFeedbackOverride: "Check the cost.",
            },
          ],
        },
      ],
    });
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);
    expect(await screen.findByText("Check the cost.")).toBeVisible();
    if (score == null) expect(screen.queryByText(/Teacher Reviewed/)).toBeNull();
    else expect(screen.getByText("0 / 40 (Teacher Reviewed)")).not.toHaveClass("bg-green-200");
  });

  it.each(["Team 2", "Partner group", undefined])(
    "keeps four critique responses visible when the recorded group is %s",
    async (peerName) => {
      const peer = {
        ...PRACTICE_DETAIL.phases[0].evidence![0],
        componentKey: "peer-critique-form",
        activityTitle: "Peer critique",
        submissionData: {
          answers: { peerName },
          parts: [
            ...(peerName === "Team 2" ? [{ partId: "peerName", rawAnswer: peerName }] : []),
            ...[1, 2, 3, 4].map((n) => ({ partId: "r" + n, rawAnswer: "Comment " + n })),
          ],
        },
      };
      mockFetchSuccess({
        ...MOCK_DETAIL,
        phases: [{ ...MOCK_DETAIL.phases[0], evidence: [peer] }],
      });
      render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);
      expect(await screen.findByText("Comment 4")).toBeVisible();
      expect(screen.getByText("Question 4")).toBeVisible();
      if (peerName === "Team 2") expect(screen.getByText("Group reviewed · Team 2")).toBeVisible();
      else expect(screen.queryByText(/Group reviewed|Partner group/)).toBeNull();
    },
  );

  it("shows one summary, numbered answers and no internal fields", async () => {
    mockFetchSuccess(PRACTICE_DETAIL);
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);
    await screen.findByText("Journal Entry Check");
    expect(screen.getByText(/Completed 2 of 6 phases/)).toHaveTextContent("6 / 8 points");
    expect(screen.getByText("Attempt 2")).toBeVisible();
    expect(screen.getByText("Question 1")).toBeVisible();
    expect(screen.getByText("Cash")).toBeVisible();
    expect(screen.getByText("Revenue")).toBeVisible();
    expect(
      screen.queryByText(
        /Submission Snapshot|Normalized:|Scaffold|Artifact|raw answers|normal-balance|journal-entry-building|^q1$/i,
      ),
    ).toBeNull();
    expect(screen.getByText("Normal balance")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Assessment" }));
    expect(screen.getByText("No assessment work yet.")).toBeVisible();
    expect(screen.queryByText("Cash")).toBeNull();
    expect(screen.getByRole("button", { name: "Assessment" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("keeps worked examples out of the score and shows structured answers only once", async () => {
    const item = PRACTICE_DETAIL.phases[0].evidence![0];
    const example = {
      ...item,
      activityId: "demo",
      activityTitle: "Bank loan",
      submissionData: {
        mode: "worked_example",
        parts: [
          { partId: "bank_loan.account_effects", rawAnswer: { bank_loan: "increase", cash: 0 } },
        ],
      },
    };
    mockFetchSuccess({
      ...MOCK_DETAIL,
      phases: [{ ...MOCK_DETAIL.phases[0], evidence: [example, item] }],
    });
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);
    expect(await screen.findByText("Bank loan", { selector: "dt" })).toBeVisible();
    expect(screen.getByText(/Completed 1 of 1 phase/)).toHaveTextContent("6 / 8 points");
    expect(screen.getByText("increase")).toBeVisible();
    expect(screen.getByText("0")).toBeVisible();
    expect(screen.queryByText(/bank_loan|account_effects|\{"bank/)).toBeNull();
  });

  it("preserves saved answers when parts are absent and hides blank panels", async () => {
    const item = PRACTICE_DETAIL.phases[0].evidence![0];
    const legacy = {
      ...item,
      submissionData: { mode: "guided_practice", answers: { opaque_id: ["Checking", "Savings"] } },
    };
    mockFetchSuccess({
      ...MOCK_DETAIL,
      phases: [{ ...MOCK_DETAIL.phases[0], evidence: [legacy] }],
    });
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);
    await screen.findByText("Journal Entry Check");
    expect(screen.getByText("Checking")).toBeVisible();
    expect(screen.getByText("Savings")).toBeVisible();
    expect(screen.queryByText(/opaque_id|No parts|raw answers/i)).toBeNull();
  });

  it("shows an error message when the fetch fails", async () => {
    mockFetchError("Lesson not found or has no published phases");
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);

    await waitFor(() =>
      expect(screen.getByText(/lesson not found or has no published phases/i)).toBeInTheDocument(),
    );
  });

  it("calls onClose when the close button is clicked", async () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFetchSuccess();
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);

    await waitFor(() => expect(screen.getByTestId("phase-list")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: /close submission detail/i }));
    expect(onClose).toHaveBeenCalledTimes(1);

    const actWarnings = consoleErrorSpy.mock.calls
      .flatMap((call) => call.map((value) => String(value)))
      .filter((message) => message.includes("not wrapped in act"));

    expect(actWarnings).toHaveLength(0);
  });

  it("calls onClose when Escape key is pressed", async () => {
    mockFetchSuccess();
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);

    await waitFor(() => expect(screen.getByTestId("phase-list")).toBeInTheDocument());
    fireEvent(screen.getByRole("dialog"), new Event("cancel", { cancelable: true }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('has role="dialog" and aria-modal="true" for accessibility', async () => {
    mockFetchSuccess();
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);

    await waitFor(() => expect(screen.getByTestId("phase-list")).toBeInTheDocument());
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
  });

  it("explains when there is no submitted work", async () => {
    mockFetchSuccess();
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);

    await waitFor(() => expect(screen.getByTestId("phase-list")).toBeInTheDocument());
    expect(screen.getByText("No submissions yet.")).toBeVisible();
    expect(screen.queryByText(/read-only evidence review/i)).toBeNull();
  });

  // ── Mutation-guard tests ───────────────────────────────────────────────────

  it("contains no submit, save, or edit buttons — teacher cannot mutate student work", async () => {
    mockFetchSuccess();
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);

    await waitFor(() => screen.getByTestId("phase-list"));

    const buttons = screen.getAllByRole("button");
    const mutationLabels = /submit|save|edit|update|delete|mark complete|reset/i;

    for (const btn of buttons) {
      expect(btn.textContent).not.toMatch(mutationLabels);
      expect(btn.getAttribute("aria-label") ?? "").not.toMatch(mutationLabels);
    }
  });

  it("contains no input, textarea, or select elements — view is read-only", async () => {
    mockFetchSuccess();
    const { container } = render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);

    await waitFor(() => screen.getByTestId("phase-list"));

    // Forms and editable widgets should be absent
    expect(container.querySelectorAll("input:not([readonly])")).toHaveLength(0);
    expect(container.querySelectorAll("textarea:not([readonly])")).toHaveLength(0);
    expect(container.querySelectorAll("select")).toHaveLength(0);
  });

  it("fetches with correct studentId and lessonId from selected prop", async () => {
    global.fetch = vi.fn().mockReturnValue(new Promise(() => {}));
    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        `/api/teacher/submission-detail?studentId=${SELECTED.studentId}&lessonId=${SELECTED.lessonId}`,
        { cache: "no-store" },
      );
    });
  });

  it("does not emit React act warnings while fetched detail data settles", async () => {
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    mockFetchSuccess();

    render(<SubmissionDetailModal selected={SELECTED} onClose={onClose} />);

    await waitFor(() => expect(screen.getByTestId("phase-list")).toBeInTheDocument());

    const actWarnings = consoleErrorSpy.mock.calls
      .flatMap((call) => call.map((value) => String(value)))
      .filter((message) => message.includes("not wrapped in act"));

    expect(actWarnings).toHaveLength(0);
  });
});
