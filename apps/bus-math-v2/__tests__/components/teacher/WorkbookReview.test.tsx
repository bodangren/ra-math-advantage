import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { a1ToCoordinates, validateSubmission } from "@/lib/activities/spreadsheet-validation";
import { lateCapstone } from "@/lib/curriculum/workbooks/capstone-late";
import { starter } from "@/lib/curriculum/workbooks/task";
import { WorkbookGradeReview } from "@/components/teacher/WorkbookGradeReview";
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
const pending = { status: "pending" as const, maxScore: 4, rubric, preliminary };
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
  const reminder = "Review the flagged evidence before you give full credit.";
  it.each([
    ["B1", false, "A cell failed a check."],
    ["A1", true, "AI marked evidence as missing."],
    ["C1", false, "A required cell is blank."],
  ] as const)(
    "flags full credit for %s and keeps the teacher in control",
    (cell, missingEvidence, reason) => {
      const review = {
        ...pending,
        missingCells: ["C1"],
        rubric: [{ ...rubric[0], cells: [cell] }],
        preliminary: {
          score: 4,
          criteria: [{ ...preliminary.criteria[0], points: 4, cells: [], missingEvidence }],
        },
      };
      render(
        <WorkbookGradeReview
          evidence={{ ...first, kind: "spreadsheet", review }}
          attemptId={first.attemptId}
          review={review}
          onGradeSaved={vi.fn()}
          onReload={vi.fn()}
        />,
      );
      const points = screen.getByRole("spinbutton", { name: /Points for Link assets/ });
      const warning = `AI proposed full credit. ${reason}`;
      expect(within(points.closest("li")!).getByText(warning)).toBeVisible();
      expect(points).toHaveAccessibleDescription(warning);
      const save = screen.getByRole("button", { name: cell === "C1" ? "Save grade" : "Approve" });
      expect(save).toBeEnabled();
      expect(save).toHaveAccessibleDescription(reminder);
      expect(screen.getByText(reminder)).toBeVisible();
      fireEvent.change(points, { target: { value: "3" } });
      expect(screen.queryByText(reminder)).toBeNull();
      expect(screen.getByRole("button", { name: "Save grade" })).toBeEnabled();
      fireEvent.change(points, { target: { value: "4" } });
      expect(screen.getByText(reminder)).toBeVisible();
      fireEvent.click(screen.getByRole("button", { name: "Enter a total only" }));
      expect(screen.queryByText(reminder)).toBeNull();
    },
  );

  it("checks the current criterion score during a correction", () => {
    const review = {
      ...pending,
      status: "final" as const,
      score: 3,
      decision: "override" as const,
      finalCriteria: [{ id: "balance", points: 3, missingEvidence: true }],
      preliminary: { score: 4, criteria: [{ ...preliminary.criteria[0], points: 4 }] },
    };
    render(
      <WorkbookGradeReview
        evidence={{ ...first, kind: "spreadsheet", review }}
        attemptId={first.attemptId}
        review={review}
        onGradeSaved={vi.fn()}
        onReload={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Correct grade" }));
    expect(screen.queryByText(reminder)).toBeNull();
    fireEvent.change(screen.getByRole("spinbutton", { name: /Points for Link assets/ }), {
      target: { value: "4" },
    });
    expect(screen.getByRole("button", { name: "Save grade" })).toHaveAccessibleDescription(
      reminder,
    );
    fireEvent.click(screen.getByRole("button", { name: "Cancel correction" }));
    expect(screen.queryByText(reminder)).toBeNull();
  });

  it("keeps Week 10 errors, blanks and written responses visible when passed checks collapse", async () => {
    const user = userEvent.setup();
    const { rows, sheets, targetCells, rubric } = lateCapstone[3];
    const spreadsheetData = starter(rows);
    for (const target of targetCells) {
      const { row, col } = a1ToCoordinates(target.cell);
      spreadsheetData[row][col].value = target.expectedFormula!;
    }
    // A constant gives the right initial value but fails the input change.
    spreadsheetData[52][1].value = "=17568";
    spreadsheetData[56][1].value = "";
    spreadsheetData[57][1].value = "I assumed that all of the customers pay immediately.";
    const validationResult = validateSubmission(spreadsheetData, targetCells, sheets);
    // A missing server result must stay visible even if the student entered a formula.
    validationResult.feedback = validationResult.feedback.filter((item) => item.cell !== "C15");
    const review = {
      ...pending,
      maxScore: 16,
      sheets,
      rubric,
      missingCells: ["B57", "B59", "B60"],
      preliminary: {
        score: 2,
        criteria: [{ ...preliminary.criteria[0], id: "income-model", cells: ["D15", "B53"] }],
      },
    };
    render(
      <WorkbookGradeReview
        evidence={{ ...first, kind: "spreadsheet", spreadsheetData, validationResult }}
        attemptId="ten"
        review={review}
        onGradeSaved={vi.fn()}
        onReload={vi.fn()}
      />,
    );
    const button = screen.getByRole("button", { name: /Show 95 passed checks/ });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(button).toHaveTextContent(/AI cited 1/);
    const income = within(button.closest("li")!);
    expect(button).toHaveAccessibleDescription(rubric[0].description);
    const headers = income.getAllByRole("rowheader");
    expect(headers).toHaveLength(2);
    expect(headers[0]).toHaveTextContent("Review!B1");
    expect(headers[1]).toHaveTextContent("Income!C2");
    expect(income.getByText("=17568")).toBeVisible();
    expect(screen.getByText(/Blank\. Expected/)).toBeVisible();
    expect(income.getByText(spreadsheetData[14][2].value.toString())).toBeVisible();
    expect(screen.getByText(/I assumed that/)).toBeVisible();
    expect(screen.getByRole("button", { name: "Show 60 passed checks" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Show 87 passed checks" })).toBeVisible();
    button.focus();
    await user.keyboard("{Enter}");
    expect(button).toHaveAttribute("aria-expanded", "true");
    const cited = income.getByRole("rowheader", { name: /Income!D2.*Cited by AI/ });
    expect(cited.closest("tr")).toHaveTextContent(spreadsheetData[14][3].value.toString());
    expect(cited.closest("tr")).toHaveTextContent("Checked value");
    expect(cited.closest("tr")).toHaveTextContent("Passed");
    await user.keyboard(" ");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(income.queryByText("Income!D2")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Show the full workbook" }));
    const workbook = within(
      screen.getByRole("table", { name: "Submitted cells and server checks" }),
    );
    expect(workbook.getByText("Income!D2")).toBeVisible();
  }, 15000);
  it("explains why a Week 12 total alone cannot provide a journal score", async () => {
    const { rows, rubric } = lateCapstone[5];
    render(
      <WorkbookGradeReview
        evidence={{ ...first, kind: "spreadsheet", spreadsheetData: starter(rows) }}
        attemptId="twelve"
        review={{ status: "pending", maxScore: 11, rubric }}
        onGradeSaved={vi.fn()}
        onReload={vi.fn()}
      />,
    );
    const toggle = screen.getByRole("button", { name: "Enter a total only" });
    fireEvent.click(toggle);
    const total = screen.getByRole("spinbutton", { name: "Teacher score" });
    expect(total).toHaveAccessibleDescription(
      /The final grade stays pending until you score the Week 12 journal separately\. Only the journal counts toward the final grade\./,
    );
    fireEvent.change(total, { target: { value: "7" } });
    expect(screen.getByRole("button", { name: "Save grade" })).toBeEnabled();
    fireEvent.click(toggle);
    expect(screen.queryByText(/Week 12 journal/)).toBeNull();
    expect(
      screen.getByRole("spinbutton", { name: /Points for Award 1 for a specific challenge/ }),
    ).toBeEnabled();
  });
  it("shows each attempt's saved instructions and keeps an older proposal available", async () => {
    const latest = {
      ...second,
      review: { ...second.review, instructions: "Explain why the two totals match." },
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(detail(first, latest))));
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    const old = within(
      await screen.findByRole("region", { name: "Workbook review for attempt 1" }),
    );
    const current = within(screen.getByRole("region", { name: "Workbook review for attempt 2" }));
    expect(old.getByText("This attempt has no saved instructions.")).toBeVisible();
    expect(old.getByText("Preliminary grade 2 / 4")).toBeVisible();
    expect(old.getByRole("button", { name: "Approve" })).toBeEnabled();
    expect(current.getByText("Assignment instructions")).toBeVisible();
    expect(current.getByText(latest.review.instructions)).toBeVisible();
    expect(old.queryByText(latest.review.instructions)).toBeNull();
  });

  it("shows submitted formulas, recalculated values and the proposed criterion score on the assessment tab", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(detail(first, second))));
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    fireEvent.click(await screen.findByRole("button", { name: "Assessment" }));
    const attempt = within(screen.getByRole("region", { name: "Workbook review for attempt 1" }));
    expect(screen.queryByText("No attempt")).toBeNull();
    expect(attempt.getByText("Artificial intelligence (AI) proposed these scores.")).toBeVisible();
    expect(attempt.getByText("=A1")).toBeVisible();
    const row = attempt.getByRole("row", { name: /B1.*=A1/ });
    expect(row).toHaveTextContent("Checked value 200");
    expect(row).toHaveTextContent("Expected 500");
    expect(row).toHaveTextContent("Failed");
    expect(within(row).getByText("Check the formula links.")).toBeVisible();
    expect(attempt.getByText("Link assets to the ledger.")).toBeVisible();
    expect(attempt.getByText("The formula uses only one asset.")).toBeVisible();
    expect(attempt.getByText("Missing evidence")).toBeVisible();
    expect(attempt.getByText("Preliminary grade 2 / 4")).toBeVisible();
    expect(row).toHaveTextContent("Cited by AI");
    expect(attempt.queryByText(/Cited cells|Required cells|Row label/)).toBeNull();
    expect(attempt.queryByRole("button", { name: "Save grade" })).toBeNull();
    expect(attempt.queryByRole("spinbutton", { name: "Teacher score" })).toBeNull();
    expect(attempt.getByRole("button", { name: "Enter a total only" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.queryByRole("button", { name: "Save observed defense" })).toBeNull();
    expect(screen.getAllByRole("button", { name: "Approve" })).toHaveLength(1);
    expect(screen.queryByText(/AI proposed full credit/)).toBeNull();
    expect(screen.queryByText(reminder)).toBeNull();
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
    const heading = await screen.findByRole("rowheader", { name: /Balance!B1/ });
    const row = within(heading.closest("tr")!);
    expect(row.getByText("=Ledger!B2")).toBeVisible();
    expect(row.getByText("Current assets")).toBeVisible();
    expect(heading).toHaveTextContent("Current assets");
    expect(heading).toHaveTextContent("Cited by AI");
    expect(row.getByText("Checked value 125")).toBeVisible();
    expect(row.getByText("Expected 125")).toBeVisible();
    expect(screen.queryByRole("rowheader", { name: "Ledger!A2" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Show the full workbook" }));
    expect(screen.getByRole("rowheader", { name: "Ledger!A2" }).closest("tr")).toHaveTextContent(
      "Cash",
    );
    expect(screen.getByRole("rowheader", { name: /Ledger!A1/ }).closest("tr")).toHaveTextContent(
      "Account",
    );
  });
  it("puts failed checks first, sorts by row and column, and keeps each score near its cells", async () => {
    const evidence = {
      ...first,
      review: {
        ...second.review,
        rubric: [
          { ...rubric[0], cells: ["A8", "C5", "A2", "B5"] },
          { id: "rent", cells: ["B1"], description: "Check rent.", points: 1 },
        ],
      },
      validationResult: {
        ...first.validationResult,
        feedback: [
          {
            cell: "C5",
            isCorrect: false,
            actualValue: "",
            expectedValue: 12960,
            message: 'Expected "12960", got ""',
          },
          { cell: "B5", isCorrect: false, actualValue: "", expectedValue: 0 },
        ],
      },
    };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(detail(evidence))));
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    const input = await screen.findByRole("spinbutton", { name: /Points for Link assets/ });
    const criterion = within(input.closest("li")!);
    expect(criterion.getAllByRole("rowheader").map((header) => header.textContent)).toEqual([
      "B5",
      "C5",
      "A2",
      "A8",
    ]);
    expect(criterion.getByText("Blank. Expected 12960")).toBeVisible();
    expect(criterion.getByText("Blank. Expected 0")).toBeVisible();
    expect(criterion.queryByText(/got ""/)).toBeNull();
    expect(criterion.queryByText("=A1")).toBeNull();
    const rent = screen.getByRole("spinbutton", { name: /Points for Check rent/ });
    expect(within(rent.closest("li")!).getByText("=A1")).toBeVisible();
  });

  it("restores approval after undoing edits and reports the saved decision", async () => {
    const user = userEvent.setup();
    const onGradeSaved = vi.fn();
    const final = { ...pending, status: "final", score: 2, decision: "approve", revision: 1 };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response({ success: true, review: final })));
    render(
      <WorkbookGradeReview
        evidence={{ ...first, kind: "spreadsheet", spreadsheetData: [] }}
        attemptId="one"
        review={pending}
        onGradeSaved={onGradeSaved}
        onReload={vi.fn()}
      />,
    );
    const mark = screen.getByRole("checkbox", { name: /Mark missing evidence/ });
    await user.click(mark);
    expect(screen.getByRole("button", { name: "Save grade" })).toBeEnabled();
    const disclose = screen.getByRole("button", { name: "Enter a total only" });
    await user.click(disclose);
    expect(screen.getByRole("button", { name: "Save grade" })).toBeDisabled();
    await user.click(disclose);
    expect(mark).not.toBeChecked();
    await user.click(mark);
    await user.click(screen.getByRole("button", { name: "Approve" }));
    await waitFor(() => expect(onGradeSaved).toHaveBeenCalledWith(final));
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
    expect(screen.getByText(/Completed 1 of 1 phase/)).toHaveTextContent("3 / 4 points");
    expect(screen.queryByText(/12 \/ 14 points/)).toBeNull();
  });

  it("presents the newest pending attempt before a final grade and previous attempts", async () => {
    const old = {
      ...first,
      activityTitle: "Old book (earlier lesson version 3)",
      earlierVersion: 3,
      attemptId: "old",
    };
    const final = {
      ...first,
      activityTitle: "Graded work",
      review: { ...pending, status: "final", score: 4, decision: "approve" },
    };
    const latest = { ...second, activityTitle: "Latest submission" };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response(detail(final, old, latest))));
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    const list = await screen.findByTestId("phase-list");
    expect(list.textContent!.indexOf("Latest submission")).toBeLessThan(
      list.textContent!.indexOf("Graded work"),
    );
    expect(screen.queryByText(/earlier lesson version/)).toBeNull();
    expect(screen.getByText("Old book")).toBeVisible();
    expect(screen.getByText("Earlier work")).toBeVisible();
    expect(screen.queryByText(/4 \/ 4 points/)).toBeNull();
  });
  it("approves the selected attempt and reads the final decision again", async () => {
    const studentFeedback = "Include both assets.";
    const final = { status: "final", maxScore: 4, score: 2, decision: "approve", studentFeedback };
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
    const region = await screen.findByRole("region", { name: "Workbook review for attempt 1" });
    const feedback = within(region).getByRole("textbox", {
      name: "Grade feedback for the student",
    });
    expect(feedback).toHaveAttribute("maxlength", "500");
    expect(feedback).toHaveValue("");
    fireEvent.change(feedback, { target: { value: "  " + studentFeedback + "  " } });
    fireEvent.click(await screen.findByRole("button", { name: "Approve" }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(3));
    expect(fetch.mock.calls[1][0]).toBe("/api/teacher/workbook-grades");
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
      attemptId: "attempt-1",
      decision: "approve",
      studentFeedback,
    });
    expect(refresh).toHaveBeenCalledTimes(1);
    const reviewed = within(screen.getByRole("region", { name: "Workbook review for attempt 1" }));
    expect(reviewed.getByText("Final grade 2 / 4")).toBeVisible();
    expect(reviewed.getByText(studentFeedback)).toBeVisible();
    expect(reviewed.queryByRole("button", { name: "Approve" })).toBeNull();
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
    fireEvent.click(await screen.findByRole("button", { name: "Enter a total only" }));
    const score = screen.getByRole("spinbutton", { name: "Teacher score" });
    expect(score).toHaveAccessibleDescription(/removes.*criterion scores.*no skill credit/i);
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
    expect(screen.getByRole("spinbutton", { name: /Points for Link assets/ })).toBeDisabled();
    fireEvent.change(score, { target: { value: "3.5" } });
    fireEvent.click(screen.getByRole("button", { name: "Save grade" }));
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
    expect(screen.getByRole("button", { name: "Save grade" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Enter a total only" }));
    expect(screen.getByRole("spinbutton", { name: "Teacher score" })).toHaveValue(1.5);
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
    fireEvent.click(await screen.findByRole("button", { name: "Enter a total only" }));
    const score = screen.getByRole("spinbutton", { name: "Teacher score" });
    expect(score).toHaveAccessibleDescription(/removes.*criterion scores.*no skill credit/i);
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
    expect(screen.getByRole("spinbutton", { name: /Points for Link assets/ })).toBeDisabled();
    const save = screen.getByRole("button", { name: "Save grade" });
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
    const save = screen.getByRole("button", { name: "Save grade" });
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
    expect(screen.queryByText(/AI proposed full credit/)).toBeNull();
    expect(screen.queryByText(reminder)).toBeNull();
    fireEvent.change(input, { target: { value: "5" } });
    const save = screen.getByRole("button", { name: "Save grade" });
    expect(save).toBeDisabled();
    fireEvent.change(input, { target: { value: "3" } });
    fireEvent.click(
      screen.getByRole("checkbox", { name: /Mark missing evidence for Link assets/ }),
    );
    expect(screen.queryByRole("button", { name: "Approve" })).toBeNull();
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

  it("keeps the teacher approval when only the feedback changes", async () => {
    const final = {
      ...pending,
      status: "final",
      score: 2,
      decision: "approve",
      revision: 1,
      finalCriteria: [{ id: "balance", points: 2, missingEvidence: true }],
    };
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(response(detail({ ...first, review: final })))
      .mockResolvedValueOnce(response({ error: "Reload the grade." }, 409));
    vi.stubGlobal("fetch", fetch);
    render(<SubmissionDetailModal selected={selected} onClose={() => {}} />);
    fireEvent.click(await screen.findByRole("button", { name: "Correct grade" }));
    const feedback = screen.getByLabelText("Grade feedback for the student");
    fireEvent.change(feedback, { target: { value: "Check the dates." } });
    fireEvent.click(screen.getByRole("button", { name: "Save grade" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Reload the grade.");
    expect(feedback).toHaveValue("Check the dates.");
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
      attemptId: "attempt-1",
      decision: "approve",
      expectedRevision: 1,
      studentFeedback: "Check the dates.",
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
      studentFeedback: "Check the dates.",
      finalCriteria: [{ id: "balance", points: 3, missingEvidence: true }],
    };
    const corrected = {
      ...final,
      score: 1,
      revision: 3,
      studentFeedback: undefined,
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
    expect(edit).toHaveAttribute("id", "correct-attempt-1");
    expect(edit).not.toHaveFocus();
    edit.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("spinbutton", { name: /Points for Link assets/ })).toHaveFocus();
    const feedback = () => screen.getByRole("textbox", { name: "Grade feedback for the student" });
    expect(feedback()).toHaveValue(final.studentFeedback);
    await user.clear(feedback());
    await user.click(screen.getByRole("button", { name: "Cancel correction" }));
    expect(screen.getByRole("button", { name: "Correct grade" })).toHaveFocus();
    await user.keyboard("{Enter}");
    const input = screen.getByRole("spinbutton", { name: /Points for Link assets/ });
    expect(input).toHaveValue(3);
    expect(feedback()).toHaveValue(final.studentFeedback);
    await user.clear(feedback());
    fireEvent.change(input, { target: { value: "1" } });
    await user.click(screen.getByRole("button", { name: "Save grade" }));
    expect(await screen.findByText("Final points 1 / 4")).toBeVisible();
    expect(screen.getByRole("button", { name: "Correct grade" })).toHaveFocus();
    expect(screen.getByText("Proposed points 2 / 4")).toBeVisible();
    expect(JSON.parse(fetch.mock.calls[1][1].body)).toEqual({
      attemptId: "attempt-1",
      decision: "override",
      expectedRevision: 2,
      studentFeedback: "",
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
  expect(save.closest("fieldset")).toHaveAttribute("id", "defense-attempt-1");
  expect(save.closest("fieldset")).toHaveAttribute("tabindex", "-1");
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

it("returns a saved defense to the queue without reloading the grade", async () => {
  const onReload = vi.fn();
  const onDefenseSaved = vi.fn();
  const review = { ...pending, defenseRevision: 0 };
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(response({ success: true })));
  render(
    <WorkbookGradeReview
      evidence={{ ...first, kind: "spreadsheet", spreadsheetData: [] }}
      attemptId="one"
      review={review}
      onGradeSaved={vi.fn()}
      onReload={onReload}
      onDefenseSaved={onDefenseSaved}
    />,
  );
  fireEvent.change(screen.getByRole("combobox"), { target: { value: "met" } });
  fireEvent.change(screen.getByRole("textbox", { name: "Defense feedback for the student" }), {
    target: { value: "  Explained the change. " },
  });
  fireEvent.click(screen.getByRole("button", { name: "Save observed defense" }));
  await waitFor(() =>
    expect(onDefenseSaved).toHaveBeenCalledWith({
      outcome: "met",
      feedback: "Explained the change.",
    }),
  );
  expect(onReload).not.toHaveBeenCalled();
});
