import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SubmissionDetailModal } from "@/components/teacher/SubmissionDetailModal";

const selected = {
  studentId: "student-1",
  lessonId: "lesson-4",
  studentName: "Student",
  lessonTitle: "Balance sheet",
  assessment: null,
  independentPractice: null,
};
const rubric = [
  { id: "balance", description: "Link assets to the ledger.", points: 4, cells: ["B1", "C1"] },
];
const preliminary = {
  score: 2,
  criteria: [
    {
      id: "balance",
      points: 2,
      explanation: "The formula uses only one asset.",
      cells: ["B1"],
      missingEvidence: true,
    },
  ],
};
const pending = { status: "pending", maxScore: 4, rubric, preliminary };
const first = {
  kind: "spreadsheet",
  attemptId: "attempt-1",
  attemptNumber: 1,
  activityId: "balance-sheet",
  activityTitle: "Classified balance sheet",
  componentKey: "spreadsheet-evaluator",
  submittedAt: "2026-10-01T00:00:00Z",
  spreadsheetData: [[{ value: 200 }, { value: "=A1" }, null]],
  review: pending,
  validationResult: {
    isComplete: false,
    totalCells: 1,
    correctCells: 0,
    timestamp: "2026-10-01T00:00:00Z",
    feedback: [
      {
        cell: "B1",
        isCorrect: false,
        actualValue: 200,
        expectedValue: 500,
        message: "Check the formula links.",
      },
    ],
  },
};
const second = {
  ...first,
  attemptId: "attempt-2",
  attemptNumber: 2,
  review: { ...pending, preliminary: undefined },
};

function detail(...attempts: unknown[]) {
  return {
    studentName: "Student",
    lessonTitle: "Balance sheet",
    phases: [
      {
        phaseId: "phase-4",
        phaseNumber: 5,
        title: "Assessment",
        status: "completed",
        completedAt: null,
        spreadsheetData: null,
        evidence: attempts,
      },
    ],
  };
}
function response(value: unknown, status = 200) {
  return Response.json(value, { status });
}

afterEach(() => vi.unstubAllGlobals());

describe("teacher workbook review", () => {
  it("shows submitted formulas, recalculated values and the proposed criterion score on the assessment tab", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(detail(first, second))));
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    fireEvent.click(await screen.findByRole("button", { name: "Assessment" }));
    const attempt = within(screen.getByRole("region", { name: "Workbook review for attempt 1" }));
    expect(screen.queryByText("No attempt")).toBeNull();
    expect(attempt.getByText("Artificial intelligence (AI) proposed these scores.")).toBeVisible();
    expect(attempt.getByText("=A1")).toBeVisible();
    const row = attempt.getByRole("row", { name: /B1 =A1 200 500/ });
    expect(within(row).getByText("Check the formula links.")).toBeVisible();
    expect(attempt.getByText("Link assets to the ledger.")).toBeVisible();
    expect(attempt.getByText("The formula uses only one asset.")).toBeVisible();
    expect(attempt.getByText("Missing evidence")).toBeVisible();
    expect(attempt.getByText("Preliminary grade 2 / 4")).toBeVisible();
    expect(attempt.getByText("Cited cells B1")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Save observed defense" })).toBeNull();
    expect(screen.getAllByRole("button", { name: "Approve preliminary grade" })).toHaveLength(1);
  });
  it("uses the submitted sheet names and local addresses for rows, checks and rubric citations", async () => {
    const linked = {
      ...first,
      spreadsheetData: [
        [{ value: "Account" }, { value: "Dollars" }],
        [{ value: "Cash" }, { value: 125 }],
        [{ value: "Current assets" }, { value: "=Ledger!B2" }],
      ],
      review: {
        ...pending,
        sheets: [
          { name: "Ledger", rows: 2 },
          { name: "Balance", rows: 1 },
        ],
        rubric: [{ ...rubric[0], cells: ["B2", "B3"] }],
        preliminary: { ...preliminary, criteria: [{ ...preliminary.criteria[0], cells: ["B3"] }] },
      },
      validationResult: {
        ...first.validationResult,
        feedback: [{ cell: "B3", isCorrect: true, actualValue: 125, expectedValue: 125 }],
      },
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(detail(linked))));
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    const heading = await screen.findByRole("rowheader", { name: "Balance!B1" });
    const row = within(heading.closest("tr")!);
    expect(row.getByText("=Ledger!B2")).toBeVisible();
    expect(row.getByText("Current assets")).toBeVisible();
    expect(row.getAllByText("125")).toHaveLength(2);
    expect(screen.getByRole("rowheader", { name: "Ledger!A2" }).closest("tr")).toHaveTextContent(
      "Cash",
    );
    expect(screen.getByText("Cited cells Balance!B1")).toBeVisible();
    expect(screen.getByText("Required cells Ledger!B2, Balance!B1")).toBeVisible();
  });
  it("keeps earlier work visible without counting it in the current lesson score", async () => {
    const oldSheet = {
      ...first,
      earlierVersion: 1,
      activityId: "old-grid",
      attemptId: "old-attempt",
      activityTitle: "Earlier payroll register",
      review: undefined,
    };
    const quiz = {
      kind: "practice",
      activityId: "quiz",
      submissionId: "quiz-now",
      componentKey: "comprehension-quiz",
      activityTitle: "Current quiz",
      score: 3,
      maxScore: 4,
      attemptNumber: 1,
      submittedAt: first.submittedAt,
      submissionData: { mode: "assessment", parts: [] },
    };
    const earlier = {
      ...quiz,
      earlierVersion: 1,
      activityId: "old-quiz",
      submissionId: "quiz-old",
      activityTitle: "Earlier quiz",
      score: 9,
      maxScore: 10,
    };
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(response(detail(first, oldSheet, quiz, earlier))),
    );
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    fireEvent.click(await screen.findByRole("button", { name: "Assessment" }));
    expect(screen.getByText("Earlier payroll register")).toBeVisible();
    expect(screen.getByText("Earlier quiz")).toBeVisible();
    expect(screen.getByText("3 / 4 correct")).toBeVisible();
    expect(screen.queryByText("12 / 14 correct")).toBeNull();
  });

  it("approves the selected attempt and reads the final decision again", async () => {
    const final = { status: "final", maxScore: 4, score: 2, decision: "approve" };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response(detail(first, second)))
      .mockResolvedValueOnce(response({ success: true, review: final }))
      .mockResolvedValueOnce(
        response(detail({ ...first, review: { ...pending, ...final } }, second)),
      );
    vi.stubGlobal("fetch", fetch);
    const refresh = vi.fn();
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} onGradeSaved={refresh} />);
    fireEvent.click(await screen.findByRole("button", { name: "Approve preliminary grade" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
    expect(fetch.mock.calls[1][0]).toBe("/api/teacher/workbook-grades");
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
      attemptId: "attempt-1",
      decision: "approve",
    });
    expect(refresh).toHaveBeenCalledTimes(1);
    const reviewed = within(screen.getByRole("region", { name: "Workbook review for attempt 1" }));
    expect(reviewed.getByText("Final grade 2 / 4")).toBeVisible();
    expect(reviewed.queryByRole("button", { name: "Approve preliminary grade" })).toBeNull();
    expect(screen.getByRole("region", { name: "Workbook review for attempt 2" })).toHaveTextContent(
      "Pending teacher review",
    );
  });
  it("lets the teacher override a proposal and reload a conflicting decision", async () => {
    const final = { status: "final", maxScore: 4, score: 1.5, decision: "override" };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response(detail(first)))
      .mockResolvedValueOnce(
        response({ error: "This attempt already has a grade. Reload the review." }, 409),
      )
      .mockResolvedValueOnce(response(detail({ ...first, review: { ...pending, ...final } })));
    vi.stubGlobal("fetch", fetch);
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    const score = await screen.findByRole("spinbutton", { name: "Teacher score" });
    fireEvent.change(score, { target: { value: "3.5" } });
    fireEvent.click(screen.getByRole("button", { name: "Save teacher grade" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("This attempt already has a grade.");
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
      attemptId: "attempt-1",
      decision: "override",
      score: 3.5,
    });
    fireEvent.click(screen.getByRole("button", { name: "Reload review" }));
    expect(await screen.findByText("Final grade 1.5 / 4")).toBeVisible();
    expect(screen.getByText("Preliminary grade 2 / 4")).toBeVisible();
    expect(screen.queryByRole("spinbutton")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Correct grade" }));
    expect(screen.getByText("Proposed points 2 / 4")).toBeVisible();
    expect(screen.getByRole("spinbutton", { name: /Points for Link assets/ })).toHaveValue(null);
    expect(
      screen.getByRole("checkbox", { name: /Mark missing evidence for Link assets/ }),
    ).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Save criterion scores" })).toBeDisabled();
  });
  it("keeps a manual score after a failed save and accepts zero on retry without a proposal", async () => {
    const final = { status: "final", maxScore: 4, score: 0, decision: "override" };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response(detail(second)))
      .mockResolvedValueOnce(response({ error: "The app could not save this grade." }, 500))
      .mockResolvedValueOnce(response({ success: true, review: final }))
      .mockResolvedValueOnce(
        response(detail({ ...second, review: { ...second.review, ...final } })),
      );
    vi.stubGlobal("fetch", fetch);
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    const score = await screen.findByRole("spinbutton", { name: "Teacher score" });
    const save = screen.getByRole("button", { name: "Save teacher grade" });
    expect(save).toBeDisabled();
    expect(screen.getByText(/no preliminary grade/i)).toBeVisible();
    fireEvent.change(score, { target: { value: "5" } });
    expect(save).toBeDisabled();
    fireEvent.change(score, { target: { value: "0" } });
    fireEvent.click(save);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The app could not save this grade.",
    );
    expect(score).toHaveValue(0);
    fireEvent.click(save);
    expect(await screen.findByText("Final grade 0 / 4")).toBeVisible();
    expect(JSON.parse(fetch.mock.calls[2][1].body)).toEqual({
      attemptId: "attempt-2",
      decision: "override",
      score: 0,
    });
  });
  it("lets the teacher score each criterion without a proposal and keeps blank cells flagged", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        response(detail({ ...second, review: { ...second.review, missingCells: ["C1"] } })),
      )
      .mockResolvedValueOnce(response({ error: "Reload the review." }, 409));
    vi.stubGlobal("fetch", fetch);
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    const input = await screen.findByRole("spinbutton", { name: /Points for Link assets/ });
    const save = screen.getByRole("button", { name: "Save criterion scores" });
    expect(input).toHaveValue(null);
    expect(save).toBeDisabled();
    expect(screen.getByText("Blank cells C1")).toBeVisible();
    expect(
      screen.getByRole("checkbox", { name: /Mark missing evidence for Link assets/ }),
    ).toBeDisabled();
    fireEvent.change(input, { target: { value: "1.5" } });
    fireEvent.click(save);
    expect(await screen.findByRole("alert")).toBeVisible();
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
      attemptId: "attempt-2",
      decision: "override",
      criteria: [{ id: "balance", points: 1.5, missingEvidence: true }],
    });
  });

  it("keeps the other criterion score when the teacher changes one proposal", async () => {
    const proposal = {
      ...pending,
      maxScore: 6,
      rubric: [
        ...rubric,
        { id: "note", description: "Explain the balance.", points: 2, cells: ["A1"] },
      ],
      preliminary: {
        score: 4,
        criteria: [
          ...preliminary.criteria,
          { id: "note", points: 2, missingEvidence: false, cells: ["A1"], explanation: "Correct." },
        ],
      },
    };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response(detail({ ...first, review: proposal })))
      .mockResolvedValueOnce(response({ error: "Reload this grade." }, 409));
    vi.stubGlobal("fetch", fetch);
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    const input = await screen.findByRole("spinbutton", { name: /Points for Link assets/ });
    fireEvent.change(input, { target: { value: "5" } });
    const save = screen.getByRole("button", { name: "Save criterion scores" });
    expect(save).toBeDisabled();
    fireEvent.change(input, { target: { value: "3" } });
    fireEvent.click(
      screen.getByRole("checkbox", { name: /Mark missing evidence for Link assets/ }),
    );
    expect(screen.getByRole("button", { name: "Approve preliminary grade" })).toBeDisabled();
    expect(screen.getByText("Total 5 / 6")).toBeVisible();
    fireEvent.click(save);
    expect(await screen.findByRole("alert")).toBeVisible();
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
      attemptId: "attempt-1",
      decision: "override",
      criteria: [
        { id: "balance", points: 3, missingEvidence: false },
        { id: "note", points: 2, missingEvidence: false },
      ],
    });
  });

  it("corrects the displayed decision and preserves the proposal", async () => {
    const user = userEvent.setup();
    const final = {
      ...pending,
      status: "final",
      score: 3,
      decision: "override",
      revision: 2,
      finalCriteria: [{ id: "balance", points: 3, missingEvidence: true }],
    };
    const corrected = {
      ...final,
      score: 1,
      revision: 3,
      finalCriteria: [{ ...final.finalCriteria[0], points: 1 }],
    };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response(detail({ ...first, review: final })))
      .mockResolvedValueOnce(response({ success: true, review: corrected }))
      .mockResolvedValueOnce(response(detail({ ...first, review: corrected })));
    vi.stubGlobal("fetch", fetch);
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    expect(await screen.findByText("Final points 3 / 4")).toBeVisible();
    const edit = screen.getByRole("button", { name: "Correct grade" });
    expect(edit).not.toHaveFocus();
    edit.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("spinbutton", { name: /Points for Link assets/ })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Cancel correction" }));
    expect(screen.getByRole("button", { name: "Correct grade" })).toHaveFocus();
    await user.keyboard("{Enter}");
    const input = screen.getByRole("spinbutton", { name: /Points for Link assets/ });
    expect(input).toHaveValue(3);
    fireEvent.change(input, { target: { value: "1" } });
    await user.click(screen.getByRole("button", { name: "Save criterion scores" }));
    expect(await screen.findByText("Final points 1 / 4")).toBeVisible();
    expect(screen.getByRole("button", { name: "Correct grade" })).toHaveFocus();
    expect(screen.getByText("Proposed points 2 / 4")).toBeVisible();
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
      attemptId: "attempt-1",
      decision: "override",
      expectedRevision: 2,
      criteria: corrected.finalCriteria,
    });
  });
});

it("records and corrects a live defense separately from a final workbook score", async () => {
  const review = {
    ...pending,
    status: "final",
    decision: "override",
    score: 4,
    revision: 5,
    defenseRevision: 0,
  };
  const defense = { outcome: "revise", feedback: "Trace the change to cash." };
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(response(detail({ ...first, review })))
    .mockResolvedValueOnce(response({ success: true }))
    .mockResolvedValueOnce(
      response(detail({ ...first, review: { ...review, defenseRevision: 1, defense } })),
    )
    .mockResolvedValueOnce(response({ error: "Reload the review." }, 409));
  vi.stubGlobal("fetch", fetch);
  const refresh = vi.fn();
  render(<SubmissionDetailModal selected={selected} onClose={() => {}} onGradeSaved={refresh} />);
  const save = await screen.findByRole("button", { name: "Save observed defense" });
  expect(save).toBeDisabled();
  fireEvent.change(screen.getByRole("combobox", { name: "Observed outcome" }), {
    target: { value: "revise" },
  });
  fireEvent.change(screen.getByRole("textbox", { name: "Defense feedback for the student" }), {
    target: { value: defense.feedback },
  });
  fireEvent.click(save);
  const correct = await screen.findByRole("button", { name: "Save defense correction" });
  expect(refresh).toHaveBeenCalledTimes(1);
  expect(fetch.mock.calls[1][0]).toBe("/api/teacher/workbook-grades/defense");
  expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
    ...defense,
    attemptId: "attempt-1",
    expectedRevision: 0,
  });
  expect(screen.getByText("Final grade 4 / 4")).toBeVisible();
  fireEvent.change(screen.getByRole("combobox", { name: "Observed outcome" }), {
    target: { value: "met" },
  });
  fireEvent.click(correct);
  expect(await screen.findByRole("alert")).toHaveTextContent("Reload the review.");
  expect(JSON.parse(fetch.mock.calls[3][1].body)).toEqual({
    ...defense,
    outcome: "met",
    attemptId: "attempt-1",
    expectedRevision: 1,
  });
  expect(refresh).toHaveBeenCalledTimes(1);
});
