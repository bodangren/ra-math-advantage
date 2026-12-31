import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SpreadsheetEvaluator,
  type SpreadsheetEvaluatorActivity,
} from "@/components/activities/spreadsheet/SpreadsheetEvaluator";

const initialData = [
  [
    { value: "Quantity", readOnly: true },
    { value: 4, readOnly: true },
  ],
  [
    { value: "Total", readOnly: true },
    { value: "", readOnly: false },
  ],
  [
    { value: "Next", readOnly: true },
    { value: "", readOnly: false },
  ],
];
const activity = {
  id: "budget",
  componentKey: "spreadsheet-evaluator",
  displayName: "Budget",
  props: {
    templateId: "budget",
    instructions: "Double the quantity.",
    teacherReview: true,
    initialData,
    targetCells: [{ cell: "B2" }, { cell: "B3" }],
    sheets: [
      { name: "Inputs", rows: 1 },
      { name: "Cost", rows: 2 },
    ],
  },
  gradingConfig: null,
  standardId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  description: "Check costs.",
} as SpreadsheetEvaluatorActivity;
const request = vi.fn();
const pending = { status: "pending", maxScore: 10 };
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status });
const get = (name: string) => screen.getByRole("textbox", { name });
const open = async (onComplete = vi.fn()) => {
  render(<SpreadsheetEvaluator activity={activity} onComplete={onComplete} />);
  fireEvent.click(await screen.findByRole("button", { name: "Cost" }));
};
const submit = () => fireEvent.click(screen.getByRole("button", { name: "Submit for review" }));
beforeEach(() => {
  request.mockReset();
  vi.stubGlobal("fetch", request);
  vi.stubGlobal(
    "confirm",
    vi.fn(() => true),
  );
});
afterEach(() => vi.unstubAllGlobals());

describe("Student workbook", () => {
  it("binds reads, draft saves and submission to the student who opened the lesson", async () => {
    request
      .mockResolvedValueOnce(reply({}, 404))
      .mockResolvedValueOnce(reply({}))
      .mockResolvedValueOnce(reply({ success: true, attemptNumber: 1, review: pending }));
    render(<SpreadsheetEvaluator studentId="original" activity={activity} />);
    fireEvent.click(await screen.findByRole("button", { name: "Cost" }));
    fireEvent.change(get("B1"), { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await screen.findByText("Draft saved");
    submit();
    await screen.findByText(/Waiting for teacher review/);
    expect(request).toHaveBeenCalledTimes(3);
    for (const [, init] of request.mock.calls)
      expect(init.headers["X-Activity-Student"]).toBe("original");
  });

  it.each(["pagehide", "unmount"])(
    "keeps the original student on the last draft before %s",
    async (why) => {
      request.mockResolvedValueOnce(reply({}, 404)).mockResolvedValue(reply({}));
      const view = render(<SpreadsheetEvaluator studentId="original" activity={activity} />);
      fireEvent.click(await screen.findByRole("button", { name: "Cost" }));
      fireEvent.change(get("B1"), { target: { value: "8" } });
      if (why === "pagehide") fireEvent(window, new Event("pagehide"));
      else view.unmount();
      expect(request.mock.calls[1][1]).toMatchObject({
        keepalive: true,
        headers: { "X-Activity-Student": "original" },
      });
    },
  );

  it("counts empty fields across sheets, keeps a canceled attempt, and focuses a saved result", async () => {
    const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
    vi.stubGlobal("confirm", confirm);
    request
      .mockResolvedValueOnce(reply({ attempts: 1, maxAttempts: 4 }))
      .mockResolvedValueOnce(reply({ success: true, attemptNumber: 2, review: pending }));
    const complete = vi.fn();
    await open(complete);
    expect(screen.getByText("Attempt 2 of 4")).toBeVisible();
    fireEvent.change(get("B1"), { target: { value: "8" } });
    fireEvent.click(screen.getByRole("button", { name: "Inputs" }));
    submit();
    expect(confirm).toHaveBeenCalledWith(
      expect.stringMatching(/Submit with 1 empty cell[?][\s\S]*Cost!B2/),
    );
    expect(request).toHaveBeenCalledOnce();
    expect(complete).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Cost" }));
    expect(get("B1")).toHaveValue("8");
    submit();
    expect(await screen.findByText(/Waiting for teacher review/)).toHaveFocus();
    expect(complete).toHaveBeenCalledOnce();
  });

  it("skips the warning for a complete workbook including zero", async () => {
    request
      .mockResolvedValueOnce(reply({}, 404))
      .mockResolvedValueOnce(reply({ success: true, attemptNumber: 1, review: pending }));
    await open();
    fireEvent.change(get("B1"), { target: { value: "0" } });
    fireEvent.change(get("B2"), { target: { value: "8" } });
    submit();
    await screen.findByText(/Waiting for teacher review/);
    expect(window.confirm).not.toHaveBeenCalled();
  });

  it("submits written lists and returns to the correct sheet and box for an invalid formula", async () => {
    request
      .mockResolvedValueOnce(reply({}, 404))
      .mockResolvedValueOnce(reply({ success: true, review: pending, attemptNumber: 1 }));
    render(
      <SpreadsheetEvaluator
        activity={{
          ...activity,
          props: { ...activity.props, targetCells: [{ cell: "B3", expectedValue: 8 }] },
        }}
      />,
    );
    fireEvent.click(await screen.findByRole("button", { name: "Cost" }));
    fireEvent.change(get("B1"), { target: { value: '  =HYPERLINK("javascript:alert(1)")' } });
    fireEvent.click(screen.getByRole("button", { name: "Inputs" }));
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent("Cost!B1");
    expect(get("B1")).toHaveFocus();
    const note =
      "- Cash (asset) is a resource the business owns.\n- The description of each account shows its type.\n- Subscription revenue (May) is higher";
    fireEvent.change(get("B1"), { target: { value: note } });
    submit();
    expect(await screen.findByText(/Waiting for teacher review/)).toBeVisible();
    expect(JSON.parse(request.mock.calls[1][1].body).spreadsheetData[1][1].value).toBe(note);
  });

  it("distinguishes Week 12 draft feedback from the journal, including earlier total-only grades", async () => {
    const total = { status: "final", score: 9, maxScore: 11 };
    request.mockResolvedValueOnce(
      reply({
        attempts: 2,
        review: {
          ...total,
          score: 9.5,
          marks: [{ description: "Journal", points: 0.5, maxPoints: 1, missingEvidence: false }],
        },
        attemptHistory: [{ attemptNumber: 1, spreadsheetData: initialData, review: total }],
      }),
    );
    render(
      <SpreadsheetEvaluator
        activity={{
          ...activity,
          props: { ...activity.props, templateId: "capstone-week-12-project-evidence" },
        }}
      />,
    );
    expect(await screen.findByText(/10 draft points.*feedback only/i)).toHaveTextContent(
      /only the 1-point journal counts/i,
    );
    expect(screen.getByText("0.5 / 1 point")).toBeVisible();
    expect(screen.queryByText(/score the journal separately/i)).toBeNull();
    fireEvent.change(screen.getByRole("combobox", { name: "Saved submissions" }), {
      target: { value: "1" },
    });
    expect(screen.getByText(/score the journal separately/i)).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("9 / 11");
  });

  it("preserves the formula and repeats only the failed draft request", async () => {
    request
      .mockResolvedValueOnce(reply({}, 404))
      .mockResolvedValueOnce(reply({}, 503))
      .mockResolvedValueOnce(reply({ success: true }));
    await open();
    fireEvent.change(get("B1"), { target: { value: "=4*2" } });
    const save = screen.getByRole("button", { name: "Save draft" });
    fireEvent.click(save);
    expect(await screen.findByRole("alert")).toHaveTextContent("Select Save draft");
    fireEvent.focus(get("B1"));
    expect(get("B1")).toHaveValue("=4*2");
    expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(false);
    fireEvent.click(save);
    await screen.findByText("Draft saved");
    expect(window.dispatchEvent(new Event("beforeunload", { cancelable: true }))).toBe(true);
    expect(request.mock.calls[2]).toEqual(request.mock.calls[1]);
    expect(request.mock.calls[2][0]).toMatch(/\/draft$/);
    expect(screen.queryByRole("alert")).toBeNull();
  });
  it("keeps the local formula visible and stops edits after a draft conflict", async () => {
    request.mockResolvedValueOnce(reply({}, 404)).mockResolvedValueOnce(reply({}, 409));
    await open();
    fireEvent.change(get("B1"), { target: { value: "=4*2" } });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Reload");
    fireEvent.focus(get("B1"));
    expect(get("Formula for B1")).toHaveValue("=4*2");
    expect(get("B1")).toHaveAttribute("readonly");
    expect(screen.getByRole("button", { name: "Save draft" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Submit for review" })).toBeDisabled();
    fireEvent(window, new Event("pagehide"));
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("stops a pending submission when the outstanding save reports a conflict", async () => {
    const save = Promise.withResolvers<Response>();
    request.mockResolvedValueOnce(reply({}, 404)).mockReturnValueOnce(save.promise);
    await open();
    fireEvent.change(get("B1"), { target: { value: "=4*2" } });
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    submit();
    expect(screen.getByText("Submitting…")).toBeVisible();
    save.resolve(reply({}, 409));
    expect(await screen.findByRole("alert")).toHaveTextContent("Reload");
    expect(screen.getByRole("button", { name: "Submit for review" })).toBeDisabled();
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("numbers the instructions without splitting amounts or lesson numbers", async () => {
    request.mockResolvedValueOnce(reply({}, 404));
    render(
      <SpreadsheetEvaluator
        activity={{
          ...activity,
          props: {
            ...activity.props,
            instructions: "Use Lesson 1.5. Enter $32.50. Check your total. Explain the change.",
          },
        }}
      />,
    );
    const list = await screen.findByRole("list", { name: "Workbook instructions" });
    expect(Array.from(list.children, (x) => x.textContent)).toEqual([
      "Use Lesson 1.5.",
      "Enter $32.50.",
      "Check your total.",
      "Explain the change.",
    ]);
  });
  it("saves multiline responses on later sheets and keeps the formula editor separate", async () => {
    const user = userEvent.setup();
    request.mockResolvedValueOnce(reply({}, 404)).mockResolvedValueOnce(reply({ success: true }));
    render(
      <SpreadsheetEvaluator
        activity={{
          ...activity,
          props: { ...activity.props, targetCells: activity.props.targetCells.slice(0, 1) },
        }}
      />,
    );
    await user.click(await screen.findByRole("button", { name: "Cost" }));
    const response = get("B2");
    expect(response.tagName).toBe("TEXTAREA");
    expect(response).toHaveAccessibleDescription(/Next/);
    await user.click(screen.getByRole("button", { name: "Write in B2" }));
    expect(response).toHaveFocus();
    await user.keyboard("One{Enter}Two{ArrowUp}{ArrowDown}");
    expect(response).toHaveValue("One\nTwo");
    expect(response).toHaveFocus();
    expect(screen.getByRole("button", { name: "Fill down" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Save draft" }));
    await screen.findByText("Draft saved");
    expect(JSON.parse(request.mock.calls[1][1].body).draftData[2][1].value).toBe("One\nTwo");
    await user.click(screen.getByRole("button", { name: "Test a change" }));
    expect(get("B2")).toHaveAttribute("readonly");
    await user.click(screen.getByRole("button", { name: "Restore workbook" }));
    expect(get("B2")).toHaveValue("One\nTwo");
  });
  it("shows public criteria before submission and the selected teacher feedback after grading", async () => {
    const user = userEvent.setup();
    const graded = {
      status: "final",
      maxScore: 4,
      score: 2,
      studentFeedback: "Check the volume.",
      marks: [{ description: "Show your costs.", points: 2, maxPoints: 4, missingEvidence: true }],
    };
    request.mockResolvedValueOnce(
      reply({
        draftData: initialData,
        attempts: 2,
        attemptHistory: [
          { attemptNumber: 1, spreadsheetData: initialData, review: graded },
          {
            attemptNumber: 2,
            spreadsheetData: initialData,
            review: { status: "final", maxScore: 4, score: 3, studentFeedback: "Good revision." },
          },
        ],
      }),
    );
    render(
      <SpreadsheetEvaluator
        activity={{
          ...activity,
          props: {
            ...activity.props,
            gradingGuide: [{ description: "Explain your calculation.", points: 4 }],
          },
        }}
      />,
    );
    expect(await screen.findByText("Explain your calculation.")).toBeVisible();
    expect(screen.getByText("4 points")).toBeVisible();
    expect(screen.queryByText("Check the volume.")).toBeNull();
    const select = screen.getByRole("combobox", { name: "Saved submissions" });
    await user.selectOptions(select, "1");
    expect(screen.getByText("Check the volume.")).toBeVisible();
    expect(screen.getByText("Show your costs.")).toBeVisible();
    expect(screen.getByText("2 / 4 points")).toBeVisible();
    expect(screen.getByText("Evidence missing")).toBeVisible();
    await user.selectOptions(select, "2");
    expect(screen.queryByText("Check the volume.")).toBeNull();
    expect(screen.getByText("Good revision.")).toBeVisible();
    expect(screen.queryByText("2 / 4 points")).toBeNull();
    expect(screen.getByText(/total score only/i)).toBeVisible();
  });
  it("keeps an empty workbook as a draft without sending it for grading", async () => {
    request.mockResolvedValueOnce(reply({}, 404)).mockResolvedValueOnce(reply({ success: true }));
    await open();
    fireEvent.change(get("B1"), { target: { value: "   " } });
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent(/enter your work/i);
    expect(request).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    expect(await screen.findByText("Draft saved")).toBeVisible();
    expect(request.mock.calls[1][0]).toMatch(/\/draft$/);
  });
  it("keeps the workbook editable when no teacher can review it", async () => {
    request
      .mockResolvedValueOnce(reply({}, 404))
      .mockResolvedValueOnce(reply({ error: "Ask your teacher to add you to the class." }, 422));
    await open();
    fireEvent.change(get("B1"), { target: { value: "0" } });
    submit();
    expect(await screen.findByText(/Ask your teacher/)).toBeVisible();
    expect(get("B1")).not.toHaveAttribute("readonly");
  });
  it("shows formula examples with payment periods and fixed references", async () => {
    request.mockResolvedValueOnce(reply({}, 404));
    await open();
    fireEvent.click(screen.getByText("Formula examples"));
    expect(screen.getByText("=PMT(0.06/12,24,-1200)")).toBeVisible();
    for (const name of ["COUNTIF", "SQRT", "SUMIFS", "IPMT", "PPMT"])
      expect(screen.getByText(new RegExp("^=" + name + "[(]"))).toBeVisible();
    expect(screen.getByText("=C2*$B$1")).toBeVisible();
  });
  it("calculates local sheet references, moves with Enter, fills down and saves the latest raw formula", async () => {
    request.mockResolvedValueOnce(reply({}, 404)).mockResolvedValueOnce(reply({ success: true }));
    await open();
    expect(screen.getByText("Total")).toBeVisible();
    const cell = get("B1");
    fireEvent.focus(cell);
    fireEvent.change(get("Formula for B1"), { target: { value: "=Inputs!$B$1*2" } });
    fireEvent.keyDown(cell, { key: "Enter" });
    expect(get("B2")).toHaveFocus();
    expect(cell).toHaveValue("8");
    fireEvent.click(screen.getByRole("button", { name: "Fill down" }));
    fireEvent.click(screen.getByRole("button", { name: "Save draft" }));
    await screen.findByText("Draft saved");
    const [url, options] = request.mock.calls[1];
    expect(url).toBe("/api/activities/spreadsheet/budget/draft");
    const payload = JSON.parse(options.body);
    expect(payload.attemptNumber).toBe(0);
    expect(payload.draftRevision).toBe(2);
    expect(payload.draftData[2][1].value).toBe("=Inputs!$B$1*2");
    expect(screen.queryByText(/import|export|download/i)).toBeNull();
  });
  it("restores a draft, retries the same submission and waits for teacher review", async () => {
    const draft = structuredClone(initialData);
    draft[1][1].value = "=Inputs!B1*2";
    const complete = vi.fn();
    request
      .mockResolvedValueOnce(reply({ attempts: 1, draftData: draft, spreadsheetData: initialData }))
      .mockRejectedValueOnce(new Error("timeout"))
      .mockResolvedValueOnce(reply({ success: true, attemptNumber: 2, review: pending }));
    await open(complete);
    expect(get("B1")).toHaveValue("8");
    submit();
    await screen.findByRole("alert");
    expect(complete).not.toHaveBeenCalled();
    submit();
    await screen.findByText(/Waiting for teacher review/);
    expect(get("B1")).toHaveAttribute("readonly");
    expect(complete).toHaveBeenCalledTimes(1);
    const post = request.mock.calls[1][1];
    expect(post.headers["Idempotency-Key"]).toBeTruthy();
    expect(request.mock.calls[2][1]).toEqual(post);
    expect(JSON.parse(post.body)).toEqual({ spreadsheetData: draft, attemptNumber: 1 });
  });
  it("protects the pending attempt during a delayed grade check and a missing response", async () => {
    const prior = { attempts: 1, spreadsheetData: initialData, review: pending };
    let finish!: (response: Response) => void;
    request
      .mockResolvedValueOnce(reply(prior))
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            finish = resolve;
          }),
      )
      .mockResolvedValueOnce(
        reply({ ...prior, review: { ...pending, status: "final", score: 9 } }),
      );
    await open();
    fireEvent.click(screen.getByRole("button", { name: "Check review" }));
    expect(screen.getByRole("button", { name: /Checking review/ })).toBeDisabled();
    const revise = screen.getByRole("button", { name: "Revise workbook" });
    expect(revise).toBeDisabled();
    fireEvent.click(revise);
    expect(get("B1")).toHaveAttribute("readonly");
    finish(reply({}, 404));
    expect(await screen.findByRole("alert")).toHaveTextContent(/could not load/i);
    expect(screen.getByText(/Waiting for teacher review · Attempt 1/)).toBeVisible();
    expect(revise).toBeEnabled();
    fireEvent.click(screen.getByRole("button", { name: "Check review" }));
    expect(await screen.findByText("Teacher grade · 9 / 10")).toBeVisible();
    expect(request).toHaveBeenCalledTimes(3);
    for (const [url, options] of request.mock.calls) {
      expect(url).toBe("/api/activities/spreadsheet/budget/submit");
      expect(options.method ?? "GET").toBe("GET");
      expect(options.signal).toBeInstanceOf(AbortSignal);
    }
  });

  it("restores the saved workbook only after the failed read succeeds", async () => {
    const draft = structuredClone(initialData);
    draft[1][1].value = "=4*2";
    request
      .mockRejectedValueOnce(new DOMException("Read expired", "TimeoutError"))
      .mockResolvedValueOnce(reply({ attempts: 0, draftData: draft, draftRevision: 1 }));
    render(<SpreadsheetEvaluator activity={activity} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(/could not load/i);
    expect(screen.queryByRole("button", { name: "Submit for review" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    fireEvent.click(await screen.findByRole("button", { name: "Cost" }));
    fireEvent.focus(get("B1"));
    expect(get("Formula for B1")).toHaveValue("=4*2");
    expect(request).toHaveBeenCalledTimes(2);
  });

  it("shows observed defense feedback only for the selected submission", async () => {
    const reviewed = {
      status: "final",
      score: 7,
      maxScore: 10,
      defense: { outcome: "revise", feedback: "Trace the cash change." },
    };
    request.mockResolvedValueOnce(
      reply({
        attempts: 2,
        spreadsheetData: initialData,
        review: pending,
        attemptHistory: [
          { attemptNumber: 1, spreadsheetData: initialData, review: reviewed },
          { attemptNumber: 2, spreadsheetData: initialData, review: pending },
        ],
      }),
    );
    await open();
    expect(screen.queryByText(reviewed.defense.feedback)).toBeNull();
    fireEvent.change(screen.getByRole("combobox", { name: "Saved submissions" }), {
      target: { value: "1" },
    });
    expect(screen.getByText("Live defense · Try again")).toBeVisible();
    expect(screen.getByText(reviewed.defense.feedback)).toBeVisible();
    expect(screen.getByText("Teacher grade · 7 / 10")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Save observed defense" })).toBeNull();
  });
  it.each([pending, { status: "final", score: 7, maxScore: 10 }])(
    "explains the limit after the last $status submission without reopening the workbook",
    async (review) => {
      request.mockResolvedValueOnce(
        reply({ attempts: 2, maxAttempts: 2, spreadsheetData: initialData, review }),
      );
      await open();
      expect(screen.getByText(/No attempts remain/)).toHaveTextContent(/2 of 2.*Ask your teacher/i);
      expect(get("B1")).toHaveAttribute("readonly");
      expect(screen.queryByRole("button", { name: "Revise workbook" })).toBeNull();
      expect(screen.queryByRole("button", { name: "Submit for review" })).toBeNull();
      if (review.status === "pending") {
        expect(screen.getByRole("button", { name: "Check review" })).toBeEnabled();
      } else {
        expect(screen.getByText("Teacher grade · 7 / 10")).toBeVisible();
      }
      expect(request).toHaveBeenCalledTimes(1);
    },
  );
  it("restores the final grade and starts a distinct revision", async () => {
    const user = userEvent.setup();
    request.mockResolvedValueOnce(
      reply({
        attempts: 2,
        maxAttempts: 3,
        spreadsheetData: initialData,
        review: { status: "final", score: 7, maxScore: 10 },
      }),
    );
    await open();
    expect(screen.getByText(/Teacher grade.*7.*10/)).toBeVisible();
    expect(screen.getByText(/Teacher grade.*7.*10/)).not.toHaveFocus();
    expect(screen.queryByText(/No attempts remain/)).toBeNull();
    screen.getByRole("button", { name: "Revise workbook" }).focus();
    await user.keyboard("{Enter}");
    expect(get("B1")).toHaveFocus();
    expect(get("B1")).not.toHaveAttribute("readonly");
    expect(screen.getByRole("button", { name: "Submit for review" })).toBeEnabled();
    await user.keyboard("{Enter}");
    expect(get("B2")).toHaveFocus();
    expect(request).toHaveBeenCalledTimes(1);
  });
  it("returns to the sheet controls when a revision starts on a locked sheet", async () => {
    const user = userEvent.setup();
    request.mockResolvedValueOnce(
      reply({ attempts: 1, spreadsheetData: initialData, review: pending }),
    );
    render(<SpreadsheetEvaluator activity={activity} />);
    await user.click(await screen.findByRole("button", { name: "Revise workbook" }));
    expect(screen.getByRole("button", { name: "Inputs" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Cost" })).toHaveFocus();
  });
  it("does not replace an inaccessible saved workbook with a blank draft", async () => {
    request.mockResolvedValueOnce(reply({}, 500));
    render(<SpreadsheetEvaluator activity={activity} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(/load/);
    expect(screen.queryByRole("button", { name: "Save draft" })).toBeNull();
  });

  it("explores changes without saving them or changing the submitted inputs", async () => {
    const draft = structuredClone(initialData);
    draft[1][1].value = "=Inputs!B1*2";
    request.mockResolvedValueOnce(reply({ attempts: 1, spreadsheetData: draft, review: pending }));
    await open();
    fireEvent.click(screen.getByRole("button", { name: "Test a change" }));
    fireEvent.click(screen.getByRole("button", { name: "Inputs" }));
    fireEvent.change(get("B1"), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Cost" }));
    expect(get("B1")).toHaveValue("20");
    fireEvent.click(screen.getByRole("button", { name: "Restore workbook" }));
    expect(get("B1")).toHaveValue("8");
    expect(request).toHaveBeenCalledTimes(1);
  });
  it("validates category choices and updates a linked chart", async () => {
    request.mockResolvedValueOnce(reply({}, 404));
    render(
      <SpreadsheetEvaluator
        activity={{
          ...activity,
          props: {
            ...activity.props,
            sheets: undefined,
            initialData: [
              [
                { value: "Total", readOnly: true },
                { value: "", className: "chart-dollar" },
              ],
              [
                { value: "Code", readOnly: true },
                { value: "", className: "category" },
              ],
            ],
          },
        }}
      />,
    );
    const code = await screen.findByRole("combobox", { name: "B2" });
    expect(screen.getAllByRole("option").map((item) => item.textContent)).toEqual([
      "Choose",
      "A",
      "L",
      "E",
    ]);
    submit();
    expect(await screen.findByRole("alert")).toHaveTextContent(/category/i);
    fireEvent.change(code, { target: { value: "A" } });
    fireEvent.change(get("B1"), { target: { value: "=100+50" } });
    expect(screen.getByRole("figure")).toHaveTextContent("$150.00");
  });
});

it("lets the learner inspect an older graded submission during a revision without replacing the draft", async () => {
  request.mockReset();
  vi.stubGlobal("fetch", request);
  vi.stubGlobal(
    "confirm",
    vi.fn(() => true),
  );
  const first = structuredClone(initialData);
  first[1][1].value = "=Inputs!B1*2";
  const draft = structuredClone(first);
  draft[1][1].value = "=Inputs!B1*3";
  request.mockResolvedValueOnce(
    reply({
      attempts: 1,
      draftData: draft,
      spreadsheetData: first,
      attemptHistory: [
        {
          attemptNumber: 1,
          spreadsheetData: first,
          review: { status: "final", score: 8, maxScore: 10 },
        },
      ],
    }),
  );
  await open();
  const choice = screen.getByRole("combobox", { name: "Saved submissions" });
  fireEvent.change(choice, { target: { value: "1" } });
  expect(get("B1")).toHaveValue("8");
  expect(get("B1")).toHaveAttribute("readonly");
  expect(screen.getByText(/Teacher grade.*8.*10/)).toBeVisible();
  fireEvent.change(choice, { target: { value: "" } });
  expect(get("B1")).toHaveValue("12");
  expect(get("B1")).not.toHaveAttribute("readonly");
  vi.unstubAllGlobals();
});

it.each([0, 1])(
  "restores %i submitted workbooks alongside a draft without another save",
  async (attempts) => {
    const onRestored = vi.fn();
    const onComplete = vi.fn();
    request.mockResolvedValueOnce(
      reply({ attempts, draftData: initialData, review: attempts ? pending : undefined }),
    );
    render(
      <SpreadsheetEvaluator activity={activity} onRestored={onRestored} onComplete={onComplete} />,
    );
    expect(await screen.findByText("Draft restored")).toBeVisible();
    expect(onRestored.mock.calls).toEqual(attempts ? [[activity.id]] : []);
    expect(onComplete).not.toHaveBeenCalled();
    expect(request).toHaveBeenCalledTimes(1);
  },
);

it("detects a newly opened test on focus, starts blank and keeps all three grades", async () => {
  const answers = structuredClone(initialData);
  answers[1][1].value = "=4*2";
  const review = { status: "final", score: 8, maxScore: 10 };
  const prior = {
    spreadsheetData: answers,
    review,
    attempts: 3,
    maxAttempts: 3,
    attemptHistory: [1, 2, 3].map((attemptNumber) => ({
      attemptNumber,
      spreadsheetData: answers,
      review,
    })),
  };
  request
    .mockResolvedValueOnce(reply(prior))
    .mockResolvedValueOnce(reply({ ...prior, retestOpen: true, maxAttempts: 4 }));
  render(
    <SpreadsheetEvaluator
      activity={{
        ...activity,
        props: { ...activity.props, templateId: "unit-2-lesson-11-model-proof" },
      }}
      studentId="s"
    />,
  );
  fireEvent.click(await screen.findByRole("button", { name: "Cost" }));
  expect(get("B1")).toHaveValue("8");
  fireEvent.focus(window);
  const start = await screen.findByRole("button", { name: "Start workbook retest" });
  expect(get("B1")).toHaveValue("8");
  fireEvent.click(start);
  expect(screen.getByText("Attempt 4 of 4")).toBeVisible();
  expect(get("B1")).toHaveValue("");
  const select = screen.getByRole("combobox", { name: "Saved submissions" });
  fireEvent.change(select, { target: { value: "3" } });
  expect(get("B1")).toHaveValue("8");
  expect(screen.getByText(/Teacher grade.*8.*10/)).toBeVisible();
  fireEvent.change(select, { target: { value: "" } });
  expect(get("B1")).toHaveValue("");
  fireEvent.focus(window);
  expect(request).toHaveBeenCalledTimes(2);
});
