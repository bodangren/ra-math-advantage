import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ComponentProps } from "react";
import { LearningSession } from "@/components/lesson/LearningSession";
import type { Id } from "@/convex/_generated/dataModel";
import checks from "../../curriculum/checkpoint-review.json";
import questions from "../../curriculum/questions.json";

const slug = "module-12-lesson-5";
const title = "Check your understanding";
const source = questions[slug];
const check = checks[slug];
function practiceStates(item: (typeof checks)[keyof typeof checks], worked = false) {
  const step = {
    title: item.title,
    source: item.source,
    stage: "step" as const,
    position: 0,
    submissionId: "miss" as Id<"activity_submissions">,
    prompt: item.step.prompt,
  };
  const retry = {
    ...step,
    stage: "retry" as const,
    position: 2,
    prompt: item.retry.prompt,
    feedback: (worked ? "Worked step. " : "") + item.step.explanation,
  };
  const done = {
    ...retry,
    stage: "return" as const,
    position: 4,
    prompt: "",
    feedback: (worked ? "Worked step. " : "") + item.retry.explanation,
  };
  return { step, retry, done };
}
const { step: review, retry, done } = practiceStates(check);
type Resume = typeof review | typeof retry | typeof done;
function showQuestion(
  resume: Resume | undefined = undefined,
  selected: keyof typeof questions = slug,
  standards: ComponentProps<typeof LearningSession>["lesson"]["standards"] = [
    { code: "S-CP.A.1", isPrimary: true },
    { code: "S-CP.B.7", isPrimary: false },
  ],
  hint = "",
  saved?: { response: string; correct: boolean },
) {
  const question = {
    kind: "question" as const,
    id: "checkpoint" as Id<"activities">,
    prompt: questions[selected].prompt,
    answerType: "numeric" as const,
    hint,
    choices: [],
    saved,
    ...(resume ? { review: resume } : {}),
  };
  const lesson: ComponentProps<typeof LearningSession>["lesson"] = {
    id: "lesson" as Id<"lessons">,
    assignmentId: "assigned" as Id<"class_lessons">,
    className: "Period 4",
    title,
    slug: selected,
    standards,
    phases: [
      {
        id: "phase" as Id<"phase_versions">,
        title,
        number: 1,
        completed: false,
        unlocked: true,
        sections: [question],
      },
    ],
  };
  return { ...render(<LearningSession userId="student" lesson={lesson} />), lesson };
}
function submit(answer: string) {
  fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: answer } });
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
}
function expectRetry(calls: unknown[][], first = 0) {
  const options = calls[first][1] as RequestInit;
  const signal = (calls[first + 1][1] as RequestInit).signal;
  expect(signal).not.toBe(options.signal);
  expect(signal?.aborted).toBe(false);
  expect(calls[first + 1]).toEqual([calls[first][0], { ...options, signal }]);
}
afterEach(() => vi.unstubAllGlobals());

it.each([{}, { score: 0, maxScore: 1, review: {} }, { score: 1, maxScore: 1, feedback: {} }])(
  "retries the same scored submission after an unconfirmed reply %j",
  async (reply) => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(Response.json(reply))
      .mockResolvedValueOnce(Response.json({ score: 0, maxScore: 1, review }));
    vi.stubGlobal("fetch", request);
    showQuestion();
    await act(async () => submit("3"));
    expect(screen.getByLabelText("Your answer")).toHaveValue("3");
    expect(screen.getByText("Could not confirm your answer. Try again.")).toBeVisible();
    expect(screen.getByRole("button", { name: "Complete this phase" })).toBeDisabled();
    expect(screen.queryByLabelText("Answer for this step")).toBeNull();
    await act(async () => submit("3"));
    expectRetry(request.mock.calls);
    expect(screen.getByLabelText("Answer for this step")).toBeVisible();
  },
);

it.each([
  {},
  review,
  { ...retry, submissionId: "another" },
  { ...retry, prompt: "" },
  { ...retry, feedback: 42 },
  { ...review, position: 1 },
])("keeps the prerequisite question and response after an invalid reply %j", async (reply) => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json(reply))
    .mockResolvedValueOnce(Response.json(retry));
  vi.stubGlobal("fetch", request);
  showQuestion(review);
  fireEvent.change(screen.getByLabelText("Answer for this step"), { target: { value: "-5" } });
  const checkStep = screen.getByRole("button", { name: "Check practice answer" });
  await act(async () => {
    fireEvent.click(checkStep);
  });
  expect(screen.getByText("Could not confirm your practice answer. Try again.")).toBeVisible();
  expect(screen.getByText(review.prompt)).toBeVisible();
  expect(screen.getByLabelText("Answer for this step")).toHaveValue("-5");
  await act(async () => {
    fireEvent.click(checkStep);
  });
  expectRetry(request.mock.calls);
  expect(screen.getByLabelText("Answer for the follow-up problem")).toBeVisible();
});

it.each([{}, { success: false }, { success: "true" }])(
  "keeps the phase open when the reply does not confirm completion %j",
  async (reply) => {
    const request = vi
      .fn()
      .mockResolvedValueOnce(Response.json(reply))
      .mockResolvedValueOnce(Response.json({ success: true }));
    vi.stubGlobal("fetch", request);
    showQuestion(undefined, slug, undefined, "", { response: "9", correct: true });
    const complete = screen.getByRole("button", { name: "Complete this phase" });
    await act(async () => {
      fireEvent.click(complete);
    });
    expect(complete).toBeEnabled();
    expect(screen.getByRole("alert")).toHaveTextContent("Could not confirm completion. Try again.");
    await act(async () => {
      fireEvent.click(complete);
    });
    expect(complete).toBeDisabled();
    expect(request).toHaveBeenCalledTimes(2);
  },
);

it.each([
  ["Check answer", { score: 1, maxScore: 1, feedback: "Correct." }],
  ["Check practice answer", retry],
  ["Complete this phase", { success: true }],
] as const)("keeps the answer for a manual %s retry after sign-in", async (action, result) => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(new Response("Unauthorized", { status: 401 }))
    .mockResolvedValueOnce(Response.json(result));
  vi.stubGlobal("fetch", request);
  if (action === "Complete this phase")
    showQuestion(undefined, slug, undefined, "", { response: "18/2", correct: true });
  else showQuestion(action === "Check practice answer" ? review : undefined);
  const checkpoint = screen.getByLabelText("Your answer");
  fireEvent.change(checkpoint, { target: { value: "18/2" } });
  const step = screen.queryByLabelText("Answer for this step");
  if (step) fireEvent.change(step, { target: { value: "-5" } });
  const button = screen.getByRole("button", { name: action });
  await act(async () => {
    fireEvent.click(button);
  });
  const link = screen.getByRole("link", { name: "Sign in with the same account" });
  expect(link).toHaveAttribute("href", "/auth/login");
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", "noreferrer");
  expect(link.parentElement).toHaveTextContent("Keep this tab open.");
  expect(link.parentElement).toHaveTextContent(`return here and select ${action} again`);
  expect(checkpoint).toHaveValue("18/2");
  if (step) expect(step).toHaveValue("-5");
  fireEvent.focus(window);
  expect(request).toHaveBeenCalledTimes(1);
  expect(request.mock.calls[0][1].headers["x-lesson-user"]).toBe("student");
  if (action === "Check answer")
    expect(JSON.parse(request.mock.calls[0][1].body).submissionKey).toBeTruthy();
  await act(async () => {
    fireEvent.click(button);
  });
  expect(request).toHaveBeenCalledTimes(2);
  expectRetry(request.mock.calls);
  expect(link).not.toBeInTheDocument();
  if (action === "Check answer") expect(screen.getByText("Correct.")).toBeVisible();
  if (step) expect(screen.getByLabelText("Answer for the follow-up problem")).toBeVisible();
  if (action === "Complete this phase") expect(button).toBeDisabled();
});

const canLeave = () => window.dispatchEvent(new Event("beforeunload", { cancelable: true }));

it.each([
  ["Check answer", undefined, "Your answer", "9", { score: 1, maxScore: 1 }],
  ["Check practice answer", review, "Answer for this step", "-5", retry],
  ["Check practice answer", retry, "Answer for the follow-up problem", "6", done],
  ["Complete this phase", undefined, "", "", { success: true }],
] as const)(
  "recovers a stalled %s with the same request (case %#)",
  async (action, step, label, value, result) => {
    const first = new AbortController();
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValueOnce(first.signal);
    const request = vi
      .fn()
      .mockImplementationOnce(async (_url, { signal }) => {
        const stalled = new Promise((_, reject) => {
          signal?.addEventListener("abort", () =>
            reject(step ? new DOMException("Body interrupted", "AbortError") : signal.reason),
          );
        });
        // A server can send the headers and then stall while it sends the result.
        return step ? { ok: true, status: 200, json: () => stalled } : stalled;
      })
      .mockResolvedValueOnce(Response.json(result));
    vi.stubGlobal("fetch", request);
    try {
      showQuestion(step, slug, undefined, "", label ? undefined : { response: "9", correct: true });
      const button = screen.getByRole("button", { name: action });
      expect(canLeave()).toBe(true);
      if (label) {
        fireEvent.change(screen.getByLabelText(label), { target: { value } });
        expect(canLeave()).toBe(false);
      }
      fireEvent.click(button);
      expect(button).toBeDisabled();
      expect(timeout).toHaveBeenCalledWith(30_000);
      expect(request.mock.calls[0][1].signal).toBe(first.signal);
      await act(async () => first.abort(new DOMException("Timed out", "TimeoutError")));
      expect(screen.getByText(/30 seconds/)).toHaveTextContent("Select " + action + " again");
      expect(button).toBeEnabled();
      if (label) {
        expect(screen.getByLabelText(label)).toHaveValue(value);
        expect(canLeave()).toBe(false);
      }
      await act(async () => {
        fireEvent.click(button);
      });
      expect(request).toHaveBeenCalledTimes(2);
      expectRetry(request.mock.calls);
      expect(screen.queryByText(/30 seconds/)).toBeNull();
      expect(canLeave()).toBe(true);
      if (step === review)
        expect(screen.getByLabelText("Answer for the follow-up problem")).toBeVisible();
      if (step === retry) expect(screen.getByLabelText("Your answer")).toHaveFocus();
    } finally {
      timeout.mockRestore();
    }
  },
);

it("warns for edits to either answer and clears the warning after both are restored", () => {
  const correction = { ...review, position: 1, hint: check.step.hint, correctionAnswer: "4" };
  showQuestion(correction, slug, undefined, "", { response: "3", correct: false });
  const change = (label: string, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  expect(canLeave()).toBe(true);
  change("Your answer", "9");
  change("Answer for this step", "5");
  expect(canLeave()).toBe(false);
  change("Your answer", "3");
  expect(canLeave()).toBe(false);
  change("Answer for this step", "4");
  expect(canLeave()).toBe(true);
});

it("restores the saved checkpoint answer and verdict without submitting it again", () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  const miss = showQuestion(done, slug, undefined, "", { response: "6/2", correct: false });
  expect(screen.getByLabelText("Your answer")).toHaveValue("6/2");
  expect(screen.getByText("Not correct.")).toBeVisible();
  expect(screen.getByText(/Try the checkpoint again/)).toBeVisible();
  miss.unmount();
  showQuestion(undefined, slug, undefined, "", { response: "18/2", correct: true });
  const input = screen.getByLabelText("Your answer");
  expect(input).toHaveValue("18/2");
  expect(screen.getByText("Correct.")).toBeVisible();
  expect(screen.getByText(/Select Complete this phase/)).toBeVisible();
  expect(screen.queryByText(/Try the checkpoint again/)).toBeNull();
  fireEvent.change(input, { target: { value: "12" } });
  expect(screen.queryByText("Correct.")).toBeNull();
  expect(screen.queryByText(/Select Complete this phase/)).toBeNull();
  expect(request).not.toHaveBeenCalled();
});

it("marks only scored answers and retains the explanation without repeating the verdict", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        score: 0,
        maxScore: 1,
        feedback: "Check your answer and try again.",
        review,
      }),
    )
    .mockResolvedValueOnce(Response.json({ error: "Not saved." }, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ score: 0, maxScore: 0, feedback: "No score." }))
    .mockResolvedValueOnce(
      Response.json({ score: 1, maxScore: 1, feedback: "Correct. " + source.explanation }),
    );
  vi.stubGlobal("fetch", request);
  showQuestion();
  const field = screen.getByLabelText("Your answer");
  expect(field).toHaveAccessibleDescription(/1\.25 or 5\/4/);
  expect(screen.queryByText("Not correct.")).toBeNull();
  submit("3");
  const miss = (await screen.findByText("Not correct.")).closest('[role="status"]')!;
  expect(miss.querySelector("svg[aria-hidden=true]")).not.toBeNull();
  expect(miss).toHaveTextContent(/^Not correct\. Check your answer and try again\./);
  expect(screen.getByLabelText("Answer for this step")).toBeVisible();
  expect(screen.getByLabelText("Answer for this step")).toHaveAccessibleDescription(
    /1\.25 or 5\/4/,
  );
  fireEvent.change(field, { target: { value: "9" } });
  expect(screen.queryByText("Not correct.")).toBeNull();
  submit("9");
  await screen.findByText("Not saved.");
  expect(screen.queryByText(/^(Not correct|Correct)\./)).toBeNull();
  submit("9");
  await screen.findByText("No score.");
  expect(screen.queryByText(/^(Not correct|Correct)\./)).toBeNull();
  submit("9");
  const correct = (await screen.findByText("Correct.")).closest('[role="status"]')!;
  expect(correct.textContent).toBe("Correct. " + source.explanation);
  expect(correct.querySelector("svg[aria-hidden=true]")).not.toBeNull();
  expect(screen.queryByLabelText("Answer for this step")).toBeNull();
});

it.each(["Read the equation.", "Read the equation.\n\nCheck the sign."])(
  "reveals each available hint only once without submitting",
  (hint) => {
    const request = vi.fn();
    vi.stubGlobal("fetch", request);
    showQuestion(undefined, slug, undefined, hint);
    fireEvent.click(screen.getByRole("button", { name: "Show hint" }));
    expect(screen.getByText("Read the equation.")).toBeVisible();
    expect(screen.queryByText("Check the sign.")).toBeNull();
    if (hint.includes("\n")) {
      fireEvent.click(screen.getByRole("button", { name: "Show next hint" }));
      expect(screen.getByText("Read the equation.")).toBeVisible();
      expect(screen.getByText("Check the sign.")).toBeVisible();
    }
    expect(screen.queryByRole("button", { name: /hint/i })).toBeNull();
    expect(request).not.toHaveBeenCalled();
  },
);

it("keeps an additional standard as the main lesson standard in student practice", () => {
  showQuestion(undefined, "module-7-lesson-4", [
    { code: "S-CP.B.9", isPrimary: true, isPlus: true },
  ]);
  fireEvent.click(screen.getByText("Common Core lesson codes"));
  expect(screen.getByText("Main standard (+) · S-CP.B.9")).toBeVisible();
  expect(screen.queryByText(/Optional extension/)).toBeNull();
});

it("labels the optional extension in Lesson 7.6 in student practice", () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  showQuestion(undefined, "module-7-lesson-6", [
    { code: "S-CP.B.7", isPrimary: true },
    { code: "S-CP.A.1", isPrimary: false },
    { code: "S-MD.A.2", isPrimary: false, isPlus: true, isExtension: true },
    { code: "S-MD.B.5", isPrimary: false, isPlus: true, isExtension: true },
  ]);

  const codes = screen.getByText("Common Core lesson codes");
  const complete = screen.getByRole("button", { name: "Complete this phase" });
  expect(complete.compareDocumentPosition(codes)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(screen.getByText("Main standard · S-CP.B.7")).not.toBeVisible();
  fireEvent.click(codes);
  expect(screen.getByText("Main standard · S-CP.B.7")).toBeVisible();
  expect(screen.getByText("Supporting standard · S-CP.A.1")).toBeVisible();
  expect(screen.getByText("Optional extension (+) · S-MD.A.2")).toBeVisible();
  expect(screen.getByText("Optional extension (+) · S-MD.B.5")).toBeVisible();
  expect(screen.getByRole("button", { name: "Check answer" })).toBeEnabled();
  expect(request).not.toHaveBeenCalled();
});

it("saves optional answers separately and returns without revealing the checkpoint answer", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ score: 0, maxScore: 1, feedback: "Try again.", review }))
    .mockResolvedValueOnce(Response.json({ ...review, position: 1, hint: check.step.hint }))
    .mockResolvedValueOnce(Response.json(retry))
    .mockResolvedValueOnce(Response.json({ ...retry, position: 3, hint: check.retry.hint }))
    .mockResolvedValueOnce(Response.json(done))
    .mockResolvedValueOnce(Response.json({ score: 1, maxScore: 1, feedback: "Correct." }));
  vi.stubGlobal("fetch", fetchMock);
  showQuestion();
  expect(screen.queryByText("Practice completing the square")).toBeNull();
  submit("3");
  expect(await screen.findByText("Practice completing the square")).toBeVisible();
  expect(screen.getByText("Integrated Math 2, Lesson 11.7")).toBeVisible();
  expect(screen.getByText(/Your teacher can see/i)).toBeVisible();
  const half = screen.getByLabelText("Answer for this step");
  expect(screen.queryByLabelText("Answer for the follow-up problem")).toBeNull();
  fireEvent.change(half, { target: { value: "5" } });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  expect(await screen.findByText(/keep the negative sign/i)).toBeVisible();
  expect(screen.queryByLabelText("Answer for the follow-up problem")).toBeNull();
  fireEvent.change(half, { target: { value: "-10/2" } });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  const input = await screen.findByLabelText("Answer for the follow-up problem");
  expect(input).toHaveValue("");
  expect(input).toHaveFocus();
  expect(input).toHaveAccessibleDescription(/1\.25 or 5\/4/);
  expect(screen.getByText(/Half of −10 is −5/)).toBeVisible();
  fireEvent.change(input, { target: { value: "-5" } });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  expect(await screen.findByText(/multiply −7 by itself/i)).toBeVisible();
  fireEvent.change(input, { target: { value: "98/2" } });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  expect(await screen.findByText(/Try the checkpoint again/)).toHaveTextContent(
    check.retry.explanation,
  );
  expect(screen.getByLabelText("Your answer")).toHaveFocus();
  expect(screen.getByLabelText("Your answer")).toHaveValue("3");
  expect(screen.getByText(source.prompt)).toBeVisible();
  expect(screen.queryByText(/\b9\b/)).toBeNull();
  expect(fetchMock).toHaveBeenCalledTimes(5);
  submit("9");
  expect(await screen.findByText("Correct.")).toBeVisible();
  expect(fetchMock).toHaveBeenCalledTimes(6);
  const requests = fetchMock.mock.calls.map(([, options]) => JSON.parse(options.body));
  expect(requests[0]).toMatchObject({
    assignmentId: "assigned",
    operation: "submit",
    activityId: "checkpoint",
    answer: "3",
  });
  expect(requests.slice(1, 5)).toEqual(
    ["5", "-10/2", "-5", "98/2"].map((answer, position) => ({
      operation: "review",
      assignmentId: "assigned",
      phaseId: "phase",
      submissionId: "miss",
      prompt: position < 2 ? review.prompt : retry.prompt,
      position,
      answer,
    })),
  );
  expect(requests[5]).toMatchObject({
    assignmentId: "assigned",
    operation: "submit",
    activityId: "checkpoint",
    answer: "9",
  });
  expect(requests[5].submissionKey).not.toBe(requests[0].submissionKey);
});

it.each([
  [false, { score: 0, maxScore: 1 }, 200],
  [true, { score: 1, maxScore: 1 }, 200],
  [true, { score: 0, maxScore: 0 }, 200],
  [true, {}, 200],
  [true, { score: 0, maxScore: 1 }, 503],
] as const)(
  "requires an eligible question and an incorrect server grade",
  async (eligible, result, status) => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          {
            ...result,
            ...(eligible ? { review } : {}),
            feedback: "Server feedback.",
            error: "Server error.",
          },
          { status },
        ),
      ),
    );
    showQuestion();
    submit("3");
    await screen.findByText(status === 200 ? "Server feedback." : "Server error.");
    expect(screen.queryByText("Practice completing the square")).toBeNull();
  },
);

it("restores the review after reload until the checkpoint has a correct grade", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: "Save failed." }, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ score: 0, maxScore: 0, feedback: "No grade." }))
    .mockResolvedValueOnce(Response.json({ score: 1, maxScore: 1, feedback: "Correct." }));
  vi.stubGlobal("fetch", request);
  showQuestion(review);
  expect(screen.getByText("Practice completing the square")).toBeVisible();
  expect(screen.getByLabelText("Your answer")).toHaveValue("");
  expect(screen.getByLabelText("Answer for this step")).toBeVisible();
  fireEvent.click(screen.getByText(review.title));
  expect(screen.getByLabelText("Answer for this step")).not.toBeVisible();
  expect(request).not.toHaveBeenCalled();
  submit("9");
  expect(await screen.findByText("Save failed.")).toBeVisible();
  expect(screen.getByText("Practice completing the square")).toBeVisible();
  submit("9");
  expect(await screen.findByText("No grade.")).toBeVisible();
  expect(screen.getByText("Practice completing the square")).toBeVisible();
  submit("9");
  expect(await screen.findByText("Correct.")).toBeVisible();
  expect(screen.queryByText("Practice completing the square")).toBeNull();
  expect(request).toHaveBeenCalledTimes(3);
});

it("uses the scored lesson to check an intersection, give a follow-up problem and return to the checkpoint", async () => {
  const item = checks["module-7-lesson-2"];
  const states = practiceStates(item);
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ score: 0, maxScore: 1, feedback: "Try again.", review: states.step }),
    )
    .mockResolvedValueOnce(Response.json({ ...states.step, position: 1, hint: item.step.hint }))
    .mockResolvedValueOnce(Response.json(states.retry))
    .mockResolvedValueOnce(Response.json({ ...states.retry, position: 3, hint: item.retry.hint }))
    .mockResolvedValueOnce(Response.json(states.done));
  vi.stubGlobal("fetch", request);
  showQuestion(undefined, "module-7-lesson-2");
  fireEvent.click(screen.getByText("Common Core lesson codes"));
  expect(screen.getByText(/Main standard · S-CP.A.1/)).toBeVisible();
  expect(screen.getByText(/Supporting standard · S-CP.B.7/)).toBeVisible();
  expect(screen.getByText(questions["module-7-lesson-2"].prompt)).toBeVisible();
  expect(screen.queryByText(item.step.prompt)).toBeNull();
  submit("12");
  expect(await screen.findByText(item.title)).toBeVisible();
  expect(screen.getByText(item.step.prompt)).toBeVisible();
  expect(screen.queryByText(item.retry.prompt)).toBeNull();
  const answer = (label: string, value: string) => {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  };
  answer("Answer for this step", "222");
  expect(await screen.findByText(item.step.hint)).toBeVisible();
  answer("Answer for this step", String(item.step.answer));
  expect(await screen.findByText(item.step.explanation)).toBeVisible();
  expect(screen.getByText(item.retry.prompt)).toBeVisible();
  answer("Answer for the follow-up problem", "-123");
  expect(await screen.findByText(item.retry.hint)).toBeVisible();
  answer("Answer for the follow-up problem", String(item.retry.answer));
  expect(await screen.findByText(/Try the checkpoint again/)).toHaveTextContent(
    item.retry.explanation,
  );
  expect(screen.getByLabelText("Your answer")).toHaveValue("12");
  expect(screen.getByLabelText("Your answer")).toHaveFocus();
  expect(request).toHaveBeenCalledTimes(5);
});

it("works through both practice questions after two numeric errors without submitting for credit", async () => {
  const states = practiceStates(check, true);
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ...review, position: 1, hint: check.step.hint }))
    .mockResolvedValueOnce(Response.json(states.retry))
    .mockResolvedValueOnce(Response.json({ ...states.retry, position: 3, hint: check.retry.hint }))
    .mockResolvedValueOnce(Response.json(states.done));
  vi.stubGlobal("fetch", send);
  showQuestion(review);
  expect(screen.getByLabelText("Answer for this step")).toBeVisible();
  const practice = (value: string) => {
    fireEvent.change(screen.getByLabelText(/Answer for /), { target: { value } });
    fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  };
  practice("1/0");
  expect(screen.getByText(/Enter a number or a fraction/)).toBeVisible();
  expect(send).not.toHaveBeenCalled();
  practice("555");
  expect(await screen.findByText(check.step.hint)).toBeVisible();
  expect(screen.queryByText(check.step.explanation)).toBeNull();
  practice("111");
  expect(await screen.findByText(/Worked step/)).toHaveTextContent(check.step.explanation);
  expect(screen.getByLabelText("Answer for the follow-up problem")).toHaveFocus();
  practice("999");
  expect(await screen.findByText(check.retry.hint)).toBeVisible();
  practice("888");
  expect(await screen.findByText(/Try the checkpoint again/)).toHaveTextContent(
    check.retry.explanation,
  );
  expect(screen.getByLabelText("Your answer")).toHaveFocus();
  expect(screen.queryByText(/Correct\./)).toBeNull();
  expect(send).toHaveBeenCalledTimes(4);
  expect(
    send.mock.calls.every(([, options]) => JSON.parse(options.body).operation === "review"),
  ).toBe(true);
});

it("checks the named operation in the smaller question", () => {
  expect(checks["module-7-lesson-8"].title).toMatch(/cell/);
  expect(checks["module-8-lesson-1"].step.prompt).toMatch(/output/);
  const elimination = checks["module-9-lesson-5"];
  expect(elimination.source).toBe("Integrated Math 1, Lesson 7.3");
  expect(elimination.step.prompt).toMatch(/coefficient of y/);
  expect(elimination.step.answer).toBe(0);
});

it("starts a new review at the first step after a second scored checkpoint miss", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ...retry, position: 1 }))
    .mockResolvedValueOnce(Response.json({ ...retry, position: 2, hint: check.retry.hint }))
    .mockResolvedValueOnce(
      Response.json({
        score: 0,
        maxScore: 1,
        feedback: "Check again.",
        review: { ...review, submissionId: "miss2" },
      }),
    );
  vi.stubGlobal("fetch", request);
  showQuestion(review);
  expect(screen.getByLabelText("Answer for this step")).toBeVisible();
  fireEvent.change(screen.getByLabelText("Answer for this step"), {
    target: { value: String(check.step.answer) },
  });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  fireEvent.change(await screen.findByLabelText("Answer for the follow-up problem"), {
    target: { value: "321" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  expect(await screen.findByText(check.retry.hint)).toBeVisible();
  submit("10");
  await screen.findByText("Check again.");
  expect(screen.queryByLabelText("Answer for the follow-up problem")).toBeNull();
  expect(screen.getByLabelText("Answer for this step")).toHaveValue("");
  expect(screen.queryByText(check.retry.hint)).toBeNull();
});

it("restores a missed follow-up from another tab when the first step reply was lost", async () => {
  const request = vi
    .fn()
    .mockRejectedValueOnce(new Error("Lost reply."))
    .mockResolvedValueOnce(
      Response.json({ ...retry, position: 2, hint: check.retry.hint, correctionAnswer: "-49" }),
    )
    .mockResolvedValueOnce(Response.json({ ...done, position: 3 }));
  vi.stubGlobal("fetch", request);
  showQuestion(review);
  const button = screen.getByRole("button", { name: "Check practice answer" });
  const step = screen.getByLabelText("Answer for this step");
  fireEvent.change(step, { target: { value: "-5" } });
  fireEvent.click(button);
  await screen.findByText("Lost reply.");
  expect(step).toHaveValue("-5");
  fireEvent.click(button);
  const followUp = await screen.findByLabelText("Answer for the follow-up problem");
  expectRetry(request.mock.calls);
  expect(followUp).toHaveValue("-49");
  expect(followUp).toHaveFocus();
  expect(followUp).toHaveProperty("selectionStart", 0);
  expect(followUp).toHaveProperty("selectionEnd", 3);
  expect(screen.getByText(check.retry.hint)).toBeVisible();
  expect(screen.queryByText(check.retry.explanation)).toBeNull();
  fireEvent.change(followUp, { target: { value: "49" } });
  fireEvent.click(button);
  await screen.findByText(/Try the checkpoint again/);
  expect(JSON.parse(request.mock.calls[2][1].body)).toMatchObject({
    prompt: check.retry.prompt,
    position: 2,
    answer: "49",
  });
});

it("restores the saved question, hint and return message after reload", () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  const first = { ...review, position: 1, hint: check.step.hint, correctionAnswer: "５/１" };
  const opening = showQuestion(first, slug, undefined, "", { response: "6", correct: false });
  expect(screen.getByLabelText("Answer for this step")).toHaveValue("５/１");
  expect(screen.getByLabelText("Your answer")).toHaveValue("6");
  opening.unmount();
  const saved = { ...retry, position: 3, hint: check.retry.hint, correctionAnswer: "-49" };
  const view = showQuestion(saved);
  expect(screen.getByText(check.step.explanation)).toBeVisible();
  expect(screen.getByText(check.retry.prompt)).toBeVisible();
  expect(screen.getByText(check.retry.hint)).toBeVisible();
  expect(screen.queryByText(check.retry.explanation)).toBeNull();
  expect(screen.getByLabelText("Answer for the follow-up problem")).toHaveValue("-49");
  view.unmount();
  showQuestion(done);
  expect(screen.getByText(/Try the checkpoint again/)).toHaveTextContent(check.retry.explanation);
  expect(screen.queryByText(review.title)).toBeNull();
  expect(screen.getByRole("button", { name: "Check answer" })).toBeEnabled();
  expect(request).not.toHaveBeenCalled();
});

it("restores the exact saved result without another score after editing a checkpoint", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ score: 1, maxScore: 1, feedback: "Correct. " + source.explanation }),
    );
  vi.stubGlobal("fetch", request);
  showQuestion(review, slug, undefined, "", { response: "3", correct: false });
  const edit = (value: string) =>
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value } });
  edit("4");
  expect(screen.queryByText("Not correct.")).toBeNull();
  edit("3");
  expect(screen.getByText("Not correct.")).toBeVisible();
  expect(screen.getByText(review.prompt)).toBeVisible();
  expect(request).not.toHaveBeenCalled();
  submit("9");
  await screen.findByText("Correct.");
  edit("18/2");
  expect(screen.queryByText("Correct.")).toBeNull();
  edit("9");
  expect(screen.getByText("Correct.").closest('[role="status"]')).toHaveTextContent(
    source.explanation,
  );
  expect(screen.queryByText(review.prompt)).toBeNull();
  expect(request).toHaveBeenCalledTimes(1);
});

it("does not restore an older grade when a newer checkpoint reply was lost", async () => {
  const request = vi
    .fn()
    .mockRejectedValueOnce(new Error("Lost reply."))
    .mockResolvedValueOnce(Response.json({ score: 0, maxScore: 1, review }));
  vi.stubGlobal("fetch", request);
  showQuestion(undefined, slug, undefined, "", { response: "9", correct: true });
  submit("3");
  await screen.findByText("Lost reply.");
  fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "9" } });
  expect(screen.queryByText("Correct.")).toBeNull();
  const complete = screen.getByRole("button", { name: "Complete this phase" });
  expect(complete).toBeDisabled();
  fireEvent.click(complete);
  expect(request).toHaveBeenCalledTimes(1);
  submit("3");
  await screen.findByText("Not correct.");
  expectRetry(request.mock.calls);
  expect(screen.getByText(review.prompt)).toBeVisible();
});

it("keeps an edited checkpoint open through a failed save and tracks the last scored answer", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: "Not saved." }, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ score: 1, maxScore: 1, feedback: "Correct." }));
  vi.stubGlobal("fetch", request);
  showQuestion(undefined, slug, undefined, "", { response: "9", correct: true });
  const complete = screen.getByRole("button", { name: "Complete this phase" });
  const field = screen.getByLabelText("Your answer");
  const edit = (value: string) => fireEvent.change(field, { target: { value } });
  edit("3");
  expect(complete).toBeDisabled();
  expect(screen.getByText(/Select Check answer/)).toBeVisible();
  fireEvent.click(complete);
  expect(request).not.toHaveBeenCalled();
  edit("9");
  expect(complete).toBeEnabled();
  submit("18/2");
  await screen.findByText("Not saved.");
  expect(field).toHaveValue("18/2");
  expect(complete).toBeDisabled();
  submit("18/2");
  await screen.findByText("Correct.");
  expectRetry(request.mock.calls);
  expect(complete).toBeEnabled();
  edit("9");
  expect(complete).toBeDisabled();
  edit("18/2");
  expect(complete).toBeEnabled();
  expect(screen.queryByText(/Select Check answer/)).toBeNull();
});

it("resends an unchanged checkpoint once after a lost reply and gives a correction a new key", async () => {
  const confirm = vi.fn().mockReturnValue(true);
  vi.stubGlobal("confirm", confirm);
  const { promise, resolve } = Promise.withResolvers<Response>();
  const request = vi
    .fn()
    .mockRejectedValueOnce(new Error("Lost reply."))
    .mockResolvedValueOnce(Response.json({ error: "Try again." }, { status: 503 }))
    .mockReturnValueOnce(promise)
    .mockResolvedValueOnce(Response.json({ score: 1, maxScore: 1, feedback: "Correct." }));
  vi.stubGlobal("fetch", request);
  showQuestion(review);
  const step = screen.getByLabelText("Answer for this step");
  fireEvent.change(step, { target: { value: "-5" } });
  submit("3");
  await screen.findByText("Lost reply.");
  fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "4" } });
  submit("3");
  await screen.findByText("Try again.");
  expectRetry(request.mock.calls);
  submit("9");
  const form = screen.getByLabelText("Your answer").closest("form")!;
  fireEvent.submit(form);
  expect(request).toHaveBeenCalledTimes(3);
  resolve(Response.json({ error: "Save failed." }, { status: 503 }));
  await screen.findByText("Save failed.");
  expect(screen.getByLabelText("Answer for this step")).toHaveValue("-5");
  expect(screen.getByRole("button", { name: "Complete this phase" })).toBeDisabled();
  submit("9");
  await screen.findByText("Correct.");
  expectRetry(request.mock.calls, 2);
  expect(confirm).toHaveBeenCalledTimes(4);
  expect(screen.queryByLabelText("Answer for this step")).toBeNull();
  const keys = request.mock.calls.map(([, options]) => JSON.parse(options.body).submissionKey);
  expect(keys[2]).toBeTruthy();
  expect(keys[2]).not.toBe(keys[0]);
  expect(screen.getByRole("button", { name: "Complete this phase" })).toBeEnabled();
});

it("checks every changed answer in the current phase, including choices", async () => {
  const { lesson, rerender } = showQuestion();
  const phase = lesson.phases[0];
  phase.sections.push({
    kind: "question",
    id: "choice" as Id<"activities">,
    prompt: "Which number is even?",
    answerType: "choice",
    choices: [
      { id: "a", text: "2" },
      { id: "b", text: "3" },
    ],
    hint: "",
    saved: { response: "a", correct: true },
  });
  rerender(<LearningSession userId="student" lesson={lesson} />);
  const request = vi.fn().mockResolvedValueOnce(Response.json({ score: 1, maxScore: 1 }));
  vi.stubGlobal("fetch", request);
  const complete = screen.getByRole("button", { name: "Complete this phase" });
  const field = screen.getByRole("textbox");
  const choice = screen.getByRole("combobox");
  fireEvent.change(field, { target: { value: "9" } });
  fireEvent.change(choice, { target: { value: "b" } });
  await act(async () => {
    fireEvent.click(screen.getAllByRole("button", { name: "Check answer" })[0]);
  });
  expect(complete).toBeDisabled();
  fireEvent.change(choice, { target: { value: "a" } });
  expect(complete).toBeEnabled();
  fireEvent.change(field, { target: { value: "" } });
  expect(complete).toBeDisabled();
});

it("waits for a changed checkpoint answer before allowing phase completion", async () => {
  const { promise, resolve } = Promise.withResolvers<Response>();
  const request = vi.fn().mockReturnValueOnce(promise);
  vi.stubGlobal("fetch", request);
  showQuestion(undefined, slug, undefined, "", { response: "9", correct: true });
  submit("3");
  const complete = screen.getByRole("button", { name: "Complete this phase" });
  expect(complete).toBeDisabled();
  fireEvent.click(complete);
  expect(request).toHaveBeenCalledTimes(1);
  resolve(Response.json({ score: 0, maxScore: 1, feedback: "Try again.", review }));
  expect(await screen.findByText("Not correct.")).toBeVisible();
  expect(complete).toBeEnabled();
  expect(screen.getByLabelText("Your answer")).toHaveValue("3");
});

it("blocks checkpoint and practice saves during completion and keeps both answers on failure", async () => {
  const { promise, resolve } = Promise.withResolvers<Response>();
  const request = vi.fn().mockReturnValueOnce(promise);
  vi.stubGlobal("fetch", request);
  showQuestion(review, slug, undefined, "", { response: "3", correct: false });
  const step = screen.getByLabelText("Answer for this step");
  fireEvent.change(step, { target: { value: "-5" } });
  fireEvent.click(screen.getByRole("button", { name: "Complete this phase" }));
  const check = screen.getByRole("button", { name: "Check answer" });
  const practice = screen.getByRole("button", { name: "Check practice answer" });
  expect(check).toBeDisabled();
  expect(practice).toBeDisabled();
  fireEvent.submit(check.closest("form")!);
  fireEvent.submit(practice.closest("form")!);
  expect(request).toHaveBeenCalledTimes(1);
  resolve(Response.json({ error: "Check your answer first." }, { status: 400 }));
  expect(await screen.findByText("Check your answer first.")).toBeVisible();
  expect(check).toBeEnabled();
  expect(practice).toBeEnabled();
  expect(screen.getByLabelText("Your answer")).toHaveValue("3");
  expect(step).toHaveValue("-5");
});

it.each([
  { saved: { response: "18/2", correct: true }, result: "Correct." },
  { saved: { response: "3", correct: false }, result: "Not correct." },
  { saved: undefined, result: "Practice complete." },
])("shows a completed question read-only with $result", ({ saved, result }) => {
  const { lesson, rerender } = showQuestion(undefined, slug, undefined, "", saved);
  rerender(
    <LearningSession
      userId="student"
      lesson={{ ...lesson, phases: [{ ...lesson.phases[0], completed: true }] }}
    />,
  );
  fireEvent.click(screen.getByText(/Check your understanding — Complete/));
  expect(screen.getByText(source.prompt)).toBeVisible();
  expect(screen.getByText(result)).toBeVisible();
  if (saved) {
    expect(screen.getByText("Your saved answer")).toBeVisible();
    expect(screen.getByText(saved.response)).toBeVisible();
  } else expect(screen.queryByText(/Your saved answer/)).toBeNull();
  expect(screen.queryByText(source.explanation)).toBeNull();
  expect(screen.queryByRole("textbox")).toBeNull();
  expect(screen.queryByRole("button", { name: /Check answer|Complete this phase/ })).toBeNull();
});

it("keeps a completed phase locked until the refreshed lesson shows the next phase", async () => {
  const request = vi.fn().mockResolvedValueOnce(Response.json({ success: true }));
  vi.stubGlobal("fetch", request);
  const { lesson, rerender } = showQuestion(undefined, slug, undefined, "", {
    response: "9",
    correct: true,
  });
  const complete = screen.getByRole("button", { name: "Complete this phase" });
  await act(async () => {
    fireEvent.click(complete);
  });
  expect(complete).toBeDisabled();
  expect(screen.getByRole("button", { name: "Check answer" })).toBeDisabled();
  const phase = lesson.phases[0];
  const next = { ...phase, id: "next" as Id<"phase_versions">, number: 2 };
  rerender(
    <LearningSession
      userId="student"
      lesson={{ ...lesson, phases: [{ ...phase, completed: true }, next] }}
    />,
  );
  expect(screen.getByRole("button", { name: "Complete this phase" })).toBeEnabled();
  expect(screen.getByRole("button", { name: "Check answer" })).toBeEnabled();
  expect(request).toHaveBeenCalledTimes(1);
});

it("prevents overlapping requests and keeps an unsaved answer for a retry", async () => {
  let fail!: (response: Response) => void;
  const request = vi
    .fn()
    .mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          fail = resolve;
        }),
    )
    .mockResolvedValueOnce(Response.json({ ...retry, position: 1 }));
  vi.stubGlobal("fetch", request);
  showQuestion(review);
  expect(screen.getByLabelText("Answer for this step")).toBeVisible();
  const field = screen.getByLabelText("Answer for this step");
  fireEvent.change(field, { target: { value: "-5" } });
  const save = screen.getByRole("button", { name: "Check practice answer" });
  fireEvent.click(save);
  expect(save).toBeDisabled();
  expect(screen.getByRole("button", { name: "Check answer" })).toBeDisabled();
  const complete = screen.getByRole("button", { name: "Complete this phase" });
  expect(complete).toBeDisabled();
  fireEvent.click(complete);
  fireEvent.click(save);
  expect(request).toHaveBeenCalledTimes(1);
  fail(Response.json({ error: "Could not save your work." }, { status: 503 }));
  expect(await screen.findByText("Could not save your work.")).toBeVisible();
  expect(field).toHaveValue("-5");
  expect(screen.getByRole("button", { name: "Check answer" })).toBeEnabled();
  expect(complete).toBeEnabled();
  fireEvent.click(save);
  expect(await screen.findByText(check.retry.prompt)).toBeVisible();
  expect(request.mock.calls[1][1].body).toEqual(request.mock.calls[0][1].body);
});

it("shows the completed practice when the server returns the same missed checkpoint again", async () => {
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ score: 0, maxScore: 1, feedback: "Try again.", review: done }),
    );
  vi.stubGlobal("fetch", request);
  showQuestion();
  submit("3");
  expect(await screen.findByText(/Try the checkpoint again/)).toHaveTextContent(
    check.retry.explanation,
  );
  expect(screen.queryByText(review.title)).toBeNull();
  expect(screen.getByRole("button", { name: "Check answer" })).toBeEnabled();
});

it("clears the phase alert only after a correct checkpoint response", async () => {
  const error = "Your latest checkpoint answer must be correct.";
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error }, { status: 400 }))
    .mockResolvedValueOnce(Response.json({ score: 0, maxScore: 1, feedback: "Try again.", review }))
    .mockResolvedValueOnce(Response.json({ score: 1, maxScore: 1, feedback: "Correct." }));
  vi.stubGlobal("fetch", request);
  showQuestion(review);
  fireEvent.click(screen.getByRole("button", { name: "Complete this phase" }));
  await screen.findByText(error);
  submit("6");
  await screen.findByText("Try again.");
  expect(screen.getByText(error)).toBeVisible();
  submit("9");
  await screen.findByText("Correct.");
  expect(screen.queryByText(error)).toBeNull();
  expect(screen.queryByText(review.title)).toBeNull();
  expect(request).toHaveBeenCalledTimes(3);
});

it("explains repeating decimals before the 7.2 probability checkpoint", () => {
  showQuestion(undefined, "module-7-lesson-2");
  expect(screen.getByLabelText("Your answer")).toHaveAccessibleDescription(
    /If the decimal repeats, enter an exact fraction/,
  );
  expect(screen.queryByText(/1\/6/)).toBeNull();
});

it("gives fraction entry instructions for 13.1 and keeps a format error out of the checkpoint and practice history", async () => {
  const selected = "module-13-lesson-1";
  const states = practiceStates(checks[selected]);
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ score: 0, maxScore: 1, review: states.step }))
    .mockResolvedValueOnce(Response.json(states.retry));
  vi.stubGlobal("fetch", request);
  showQuestion(undefined, selected);
  expect(screen.getByLabelText("Your answer")).toHaveAccessibleDescription(/fraction/i);
  expect(screen.queryByText(/1.25 or 5\/4/)).toBeNull();
  submit("-0.945945946");
  expect(screen.getByText(/Use integers/)).toBeVisible();
  expect(request).not.toHaveBeenCalled();
  submit("1/3");
  const field = await screen.findByLabelText("Answer for this step");
  expect(field).toHaveAccessibleDescription(/fraction/i);
  fireEvent.change(field, { target: { value: "0.8" } });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  expect(request).toHaveBeenCalledTimes(1);
  expect(screen.getByText(/Use integers/)).toBeVisible();
  fireEvent.change(field, { target: { value: "144/169" } });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  expect(
    await screen.findByLabelText("Answer for the follow-up problem"),
  ).toHaveAccessibleDescription(/fraction/i);
  expect(request).toHaveBeenCalledTimes(2);
});

it("keeps both drafts when the student chooses to check the earlier step first", async () => {
  const confirm = vi.fn().mockReturnValue(false);
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ ...retry, position: 1 }))
    .mockResolvedValueOnce(Response.json({ score: 1, maxScore: 1, feedback: "Correct." }));
  vi.stubGlobal("confirm", confirm);
  vi.stubGlobal("fetch", request);
  showQuestion(review, slug, undefined, "", { response: "7", correct: false });
  const step = screen.getByLabelText("Answer for this step");
  fireEvent.change(step, { target: { value: "-5" } });
  await act(async () => submit("9"));
  expect(confirm).toHaveBeenCalledWith(
    expect.stringContaining("Discard your unsaved practice answer"),
  );
  expect(request).not.toHaveBeenCalled();
  expect(step).toHaveValue("-5");
  expect(screen.getByLabelText("Your answer")).toHaveValue("9");
  expect(canLeave()).toBe(false);
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  await screen.findByLabelText("Answer for the follow-up problem");
  await act(async () => submit("9"));
  expect(screen.getByText("Correct.")).toBeVisible();
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(request.mock.calls.map(([, options]) => JSON.parse(options.body).operation)).toEqual([
    "review",
    "submit",
  ]);
  expect(canLeave()).toBe(true);
});

it("discards an edited follow-up only after confirmation and a saved checkpoint", async () => {
  const confirm = vi.fn().mockReturnValue(true);
  const request = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ error: "Save failed." }, { status: 503 }))
    .mockResolvedValueOnce(
      Response.json({ score: 0, maxScore: 1, review: { ...review, submissionId: "new" } }),
    )
    .mockResolvedValueOnce(Response.json({ score: 1, maxScore: 1 }));
  vi.stubGlobal("confirm", confirm);
  vi.stubGlobal("fetch", request);
  const saved = { ...retry, position: 3, hint: check.retry.hint, correctionAnswer: "40" };
  showQuestion(saved, slug, undefined, "", { response: "7", correct: false });
  const followUp = screen.getByLabelText("Answer for the follow-up problem");
  fireEvent.change(followUp, { target: { value: "49" } });
  await act(async () => submit("10"));
  expect(screen.getByText("Save failed.")).toBeVisible();
  expect(confirm).toHaveBeenCalledTimes(1);
  expect(screen.getByLabelText("Your answer")).toHaveValue("10");
  expect(followUp).toHaveValue("49");
  expect(canLeave()).toBe(false);
  await act(async () => submit("10"));
  expectRetry(request.mock.calls);
  expect(confirm).toHaveBeenCalledTimes(2);
  expect(screen.getByLabelText("Answer for this step")).toHaveValue("");
  expect(canLeave()).toBe(true);
  await act(async () => submit("9"));
  expect(screen.getByText("Correct.")).toBeVisible();
  expect(confirm).toHaveBeenCalledTimes(2);
});

it("does not ask to discard an unchanged saved practice answer", async () => {
  const confirm = vi.fn().mockReturnValue(false);
  vi.stubGlobal("confirm", confirm);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({ score: 1, maxScore: 1 })));
  const saved = { ...review, position: 1, hint: check.step.hint, correctionAnswer: "4" };
  showQuestion(saved, slug, undefined, "", { response: "7", correct: false });
  const step = screen.getByLabelText("Answer for this step");
  fireEvent.change(step, { target: { value: "5" } });
  fireEvent.change(step, { target: { value: "4" } });
  await act(async () => submit("9"));
  expect(screen.getByText("Correct.")).toBeVisible();
  expect(confirm).not.toHaveBeenCalled();
});
