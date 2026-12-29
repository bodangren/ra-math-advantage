import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { reviewChecks } from "@/lib/activities/lesson-review";

const fields = [
  { id: "first", label: "First value" },
  { id: "second", label: "Second value" },
];
const receipt = {
  answers: { first: "7", second: "4" },
  parts: fields.map(({ id }) => ({ partId: id, isCorrect: false })),
  score: 0,
  maxScore: 2,
  share: { submissionId: "saved", attempt: 2, steps: [] },
};
const question = {
  source: "IM1 Lesson 1.4",
  prompt: "What is −2 × 3?",
  choices: ["6", "−6", "−1"],
  answer: "−6",
  hint: "Check the sign.",
  explanation: "The signs differ.",
};
const writtenReview = {
  partId: "first",
  step: "First value",
  check: question,
  otherChecks: [
    { partId: "second", step: "Second value", check: { ...question, prompt: "What is 3 × −2?" } },
  ],
  question: "Find the product.",
  explanation: "Multiply.",
  problem: "Find the product of 3 and 4.",
  solution: "12",
};

function open(saved: unknown, submit = vi.fn()) {
  const request = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce(Response.json({ receipt: saved }));
  const view = render(
    <Lesson11PracticeActivity
      activityId="one"
      mode="practice"
      fields={fields}
      onSubmissionRestored={vi.fn()}
      onSubmit={submit}
    />,
  );
  return { request, ...view };
}
function checkChoice(value: string) {
  fireEvent.click(screen.getAllByLabelText(value).at(-1)!);
  fireEvent.click(screen.getByRole("button", { name: "Check my answer" }));
}
function answer(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
function steps() {
  return within(screen.getByRole("region", { name: "Step answers" }));
}
function shareButtons() {
  return steps().getAllByRole("button", { name: "Share this step" });
}
afterEach(() => vi.restoreAllMocks());

it("keeps checks private until selected, saves a retry once and prevents a correction while sharing", async () => {
  const { request } = open({ ...receipt, writtenReview });
  const correct = await screen.findByRole("button", { name: "Correct my answers" });
  checkChoice("6");
  expect(screen.queryByRole("region", { name: "Step answers" })).toBeNull();
  checkChoice("−1");
  fireEvent.click(screen.getByText("Check another step · Second value"));
  const pendingChoice = screen.getAllByLabelText("−6").at(-1)!;
  fireEvent.click(pendingChoice);
  fireEvent.click(screen.getByText("Show the solution"));
  expect(screen.getByText(writtenReview.solution)).toBeVisible();
  expect(pendingChoice).toBeChecked();
  fireEvent.click(screen.getByRole("button", { name: "Check my answer" }));
  expect(steps().getByText(/Attempt 2/)).toBeVisible();
  expect(steps().getByText(/your teacher/)).toBeVisible();
  expect(steps().getByText("First answer · 6")).toBeVisible();
  expect(steps().getByText("Retry · −1")).toBeVisible();
  expect(shareButtons()).toHaveLength(2);
  expect(request).toHaveBeenCalledOnce();
  const pending = Promise.withResolvers<Response>();
  request.mockReturnValueOnce(pending.promise);
  const [first, second] = shareButtons();
  fireEvent.click(first);
  expect(second).toHaveAccessibleDescription("What is 3 × −2?");
  expect(second).toBeDisabled();
  expect(correct).toBeDisabled();
  expect(screen.getByRole("button", { name: "Return to my answers" })).toBeDisabled();
  fireEvent.click(first);
  fireEvent.click(correct);
  expect(request).toHaveBeenCalledTimes(2);
  const [url, init] = request.mock.calls[1];
  expect(url).toBe("/api/activities/steps");
  expect(init?.method).toBe("POST");
  expect(JSON.parse(String(init?.body))).toEqual({
    submissionId: "saved",
    check: { step: "first", prompt: question.prompt, first: ["6"], retry: ["−1"] },
  });
  await act(async () => pending.resolve(Response.json({ shared: true })));
  expect(steps().getByText("Shared with your teacher.")).toBeVisible();
  expect(shareButtons()).toHaveLength(1);
  expect(correct).toBeEnabled();
  expect(screen.getByText("Result · Not correct yet")).toBeVisible();
  request.mockResolvedValueOnce(Response.json({ shared: true }));
  fireEvent.click(second);
  expect(JSON.parse(String(request.mock.calls[2][1]?.body)).check).toEqual({
    step: "second",
    prompt: "What is 3 × −2?",
    first: ["−6"],
  });
  await waitFor(() => expect(steps().getAllByText("Shared with your teacher.")).toHaveLength(2));
  expect(steps().queryByRole("button")).toBeNull();
});

it("requires confirmation before reporting a shared answer and allows the same retry after timeout", async () => {
  const { request } = open({ ...receipt, writtenReview });
  const correct = await screen.findByRole("button", { name: "Correct my answers" });
  checkChoice("−6");
  const timeout = vi.spyOn(AbortSignal, "timeout");
  request
    .mockResolvedValueOnce(new Response())
    .mockResolvedValueOnce(Response.json({ shared: false }))
    .mockResolvedValueOnce(Response.json({ shared: "true" }))
    .mockRejectedValueOnce(new DOMException("Timed out", "TimeoutError"))
    .mockResolvedValueOnce(Response.json({ shared: true }));
  for (let i = 0; i < 4; i++) {
    fireEvent.click(shareButtons()[0]);
    expect(await steps().findByRole("alert")).toHaveTextContent(/did not confirm sharing/i);
    expect(steps().queryByText("Shared with your teacher.")).toBeNull();
    expect(correct).toBeEnabled();
  }
  fireEvent.click(shareButtons()[0]);
  await steps().findByText("Shared with your teacher.");
  expect(steps().queryByRole("alert")).toBeNull();
  const saves = request.mock.calls.slice(1).map(([, options]) => options);
  expect(new Set(saves.map((options) => options?.body)).size).toBe(1);
  expect(timeout).toHaveBeenCalledTimes(5);
  for (const [i, options] of saves.entries()) {
    expect(timeout.mock.calls[i]).toEqual([30000]);
    expect(options?.signal).toBe(timeout.mock.results[i].value);
  }
  expect(new Set(saves.map((options) => options?.signal)).size).toBe(5);
});

it("restores the shared first attempt after correction and never offers to overwrite it", async () => {
  const { request } = open({
    ...receipt,
    score: 2,
    parts: receipt.parts.map((part) => ({ ...part, isCorrect: true })),
    followUp: { parts: receipt.parts, writtenReview },
    share: {
      submissionId: "first",
      attempt: 1,
      steps: [{ step: "first", prompt: question.prompt, first: ["−1"], retry: ["−6"] }],
    },
  });
  fireEvent.click(await screen.findByText("Practice with a different problem"));
  expect(steps().getByText(/Attempt 1/)).toBeVisible();
  expect(steps().getByText("First answer · −1")).toBeVisible();
  expect(steps().getByText("Retry · −6")).toBeVisible();
  checkChoice("−6");
  expect(steps().queryByRole("button")).toBeNull();
  expect(steps().getByText("Shared with your teacher.")).toBeVisible();
  expect(request).toHaveBeenCalledOnce();
});

it("shares only the checked step and its optional second check, not a warmup or return problem", async () => {
  const { request } = open({
    ...receipt,
    review: "constant",
    otherReviews: ["imaginary"],
    parts: [{ partId: "binomial", isCorrect: false }],
  });
  await screen.findByLabelText("Signed half");
  answer("Signed half", "-5");
  fireEvent.click(screen.getByText("Check step"));
  expect(screen.queryByRole("region", { name: "Step answers" })).toBeNull();
  expect(screen.getByLabelText("Value of c")).toHaveAttribute("maxlength", "100");
  answer("Value of c", "25");
  fireEvent.click(screen.getByText("Check step"));
  fireEvent.click(screen.getByText(reviewChecks.imaginary.title));
  answer("Value of i²", "1");
  answer("Value of k", "2");
  answer("Value of r", "3/0");
  fireEvent.click(screen.getByText("Check step"));
  answer("Value of r", "3");
  fireEvent.click(screen.getByText("Check step"));
  answer("Value of i²", "0");
  fireEvent.click(screen.getByText("Check step"));
  answer("Value of i²", "-2/2");
  fireEvent.click(screen.getByText("Check step"));
  answer("Signed term p", "-13/2");
  answer("Value of c", "169/4");
  fireEvent.click(screen.getByText("Check solution"));
  expect(screen.queryByText("Check solution")).toBeNull();
  expect(steps().getByText("First answer · 25")).toBeVisible();
  expect(steps().getByText("First answer · 1, 2, 3")).toBeVisible();
  expect(steps().getByText("Retry · -2/2, 2, 3")).toBeVisible();
  expect(shareButtons()).toHaveLength(2);
  request.mockResolvedValueOnce(Response.json({ shared: true }));
  fireEvent.click(shareButtons()[1]);
  await steps().findByText("Shared with your teacher.");
  expect(JSON.parse(String(request.mock.calls[1][1]?.body))).toEqual({
    submissionId: "saved",
    check: {
      step: "imaginary",
      prompt: reviewChecks.imaginary.prompt,
      first: ["1", "2", "3"],
      retry: ["-2/2", "2", "3"],
    },
  });
});

it("returns to the missed answer after the written check without sharing or submitting it", async () => {
  const submit = vi.fn();
  const { request } = open(
    {
      ...receipt,
      score: 1,
      parts: [
        { partId: "first", isCorrect: true },
        { partId: "second", isCorrect: false },
      ],
      writtenReview: { ...writtenReview, partId: "second", step: "Second value", otherChecks: [] },
    },
    submit,
  );
  const review = await screen.findByRole("region", { name: "Written review" });
  checkChoice("6");
  checkChoice("−6");
  fireEvent.click(screen.getByText("Show the solution"));
  const back = screen.getByRole("button", { name: "Return to my answers" });
  expect(review.compareDocumentPosition(back) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  fireEvent.click(back);
  expect(screen.getByDisplayValue("4")).toHaveFocus();
  expect(screen.getByDisplayValue("7")).toBeEnabled();
  expect(screen.queryByRole("region", { name: "Written review" })).toBeNull();
  expect(request).toHaveBeenCalledOnce();
  expect(submit).not.toHaveBeenCalled();
});

it("keeps an optional rate check in progress after the student solves the new graph", async () => {
  const submit = vi.fn();
  const { request } = open(
    {
      ...receipt,
      review: "polyElapsed",
      otherReviews: ["polyRate"],
      score: 4,
      maxScore: 6,
      parts: ["plot", "estimate", "change", "elapsed", "rate", "direction"].map((partId) => ({
        partId,
        isCorrect: partId !== "elapsed" && partId !== "rate",
      })),
    },
    submit,
  );
  const elapsed = await screen.findByLabelText("Elapsed time (years)");
  expect(screen.queryByText(reviewChecks.polyRate.title)).toBeNull();
  fireEvent.change(elapsed, { target: { value: "7" } });
  fireEvent.click(screen.getByText("Check step"));
  fireEvent.click(screen.getByText(reviewChecks.polyRate.title));
  const label = "Rate (cm per hour)";
  answer(label, "2.5");
  fireEvent.click(screen.getByText("Check step"));
  answer(label, "-5/2");

  for (const [field, value] of reviewChecks.polyElapsed.retry.fields) {
    answer(field, String(value));
  }
  fireEvent.click(screen.getByText("Check solution"));
  expect(screen.getByText(reviewChecks.polyElapsed.retry.feedback)).toBeVisible();
  expect(screen.getByLabelText(label)).toHaveValue("-5/2");
  expect(screen.getByText(/One error can affect later answers/)).toBeVisible();
  expect(shareButtons()).toHaveLength(1);
  fireEvent.click(screen.getByText("Check step"));
  expect(screen.queryByText(/Continue with the new problem/)).toBeNull();
  expect(shareButtons()).toHaveLength(2);
  expect(request).toHaveBeenCalledOnce();
  request.mockResolvedValueOnce(Response.json({ shared: true }));
  fireEvent.click(shareButtons()[1]);
  await steps().findByText("Shared with your teacher.");
  expect(JSON.parse(String(request.mock.calls[1][1]?.body))).toEqual({
    submissionId: "saved",
    check: {
      step: "polyRate",
      prompt: reviewChecks.polyRate.prompt,
      first: ["2.5"],
      retry: ["-5/2"],
    },
  });
  expect(screen.getByText("Result · Partly correct")).toBeVisible();
  expect(submit).not.toHaveBeenCalled();
});

it("keeps an unsaved check after a network error, detects a stale attempt and clears it on correction", async () => {
  const submit = vi.fn().mockResolvedValue({
    ...receipt,
    review: "half",
    share: { submissionId: "next", attempt: 3, steps: [] },
  });
  const { request } = open({ ...receipt, review: "half" }, submit);
  await screen.findByLabelText("Signed half");
  answer("Signed half", "-5");
  fireEvent.click(screen.getByText("Check step"));
  request
    .mockRejectedValueOnce(Error("network"))
    .mockResolvedValueOnce(new Response(null, { status: 409 }));
  fireEvent.click(shareButtons()[0]);
  expect(await steps().findByRole("alert")).toHaveTextContent(/Try again/);
  fireEvent.click(shareButtons()[0]);
  expect(await steps().findByRole("alert")).toHaveTextContent(/Reload/);
  expect(steps().queryByRole("button")).toBeNull();
  fireEvent.click(screen.getByText("Correct my answers"));
  fireEvent.click(screen.getByText("Submit"));
  await screen.findByLabelText("Signed half");
  expect(screen.queryByRole("region", { name: "Step answers" })).toBeNull();
  answer("Signed half", "-5");
  fireEvent.click(screen.getByText("Check step"));
  expect(steps().getByText(/Attempt 3/)).toBeVisible();
  request.mockResolvedValueOnce(Response.json({ shared: true }));
  fireEvent.click(shareButtons()[0]);
  await steps().findByText("Shared with your teacher.");
  expect(JSON.parse(String(request.mock.calls[3][1]?.body)).submissionId).toBe("next");
  expect(submit).toHaveBeenCalledOnce();
});

it("offers a new function after two missed hole inputs without sharing it or replacing written work", async () => {
  const parts = [
    "hole-2-y",
    "hole-2-x",
    "hole-1-y",
    "hole-1-x",
    "restrictions",
    "reduced-function",
  ].map((id) => ({ partId: "independent-22-" + id, isCorrect: !id.startsWith("hole") }));
  const { request } = open({
    ...receipt,
    followUp: { parts, writtenReview: { ...writtenReview, partId: "independent-22-hole-1-x" } },
  });
  fireEvent.click(await screen.findByText("Practice with a different problem"));
  expect(screen.getByText(writtenReview.question)).toBeVisible();
  fireEvent.click(screen.getByText("Check holes and vertical asymptotes"));
  const practice = within(screen.getByRole("region", { name: "Extra practice" }));
  expect(practice.getByText(reviewChecks.rationalHoleInputs.prompt)).toBeVisible();
  answer("Left hole x-coordinate", "-7");
  answer("Right hole x-coordinate", "5");
  answer("Vertical asymptote x =", "2");
  fireEvent.click(practice.getByRole("button", { name: "Check step" }));
  expect(practice.getAllByText("Find both hole heights")).toHaveLength(1);
  expect(practice.queryByText("Find both excluded inputs")).toBeNull();
  const retry = reviewChecks.rationalHoleInputs.retry;
  for (const [label, value] of retry.fields) {
    const input = practice.getByRole(typeof value === "number" ? "textbox" : "combobox", {
      name: label,
    });
    fireEvent.change(input, { target: { value: String(value) } });
  }
  answer("At the middle input", "Hole");
  fireEvent.click(practice.getByRole("button", { name: "Check solution" }));
  expect(practice.getByLabelText("At the middle input")).toHaveFocus();
  answer("At the middle input", "Vertical asymptote");
  fireEvent.click(practice.getByRole("button", { name: "Check solution" }));
  expect(practice.getByText(retry.feedback)).toBeVisible();
  expect(screen.queryByRole("region", { name: "Step answers" })).toBeNull();
  expect(screen.getByText(writtenReview.question)).toBeVisible();
  expect(request).toHaveBeenCalledOnce();
});

it("does not attach the hole problem to a different written task with one matching field", async () => {
  const parts = [{ partId: "independent-22-hole-1-x", isCorrect: false }];
  open({ ...receipt, writtenReview, parts });
  expect(await screen.findByText(writtenReview.question)).toBeVisible();
  expect(screen.queryByText("Check holes and vertical asymptotes")).toBeNull();
});
