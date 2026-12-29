import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { LessonResponse } from "@/components/precalc/course/LessonResponse";
import { ResponseGradeForm } from "@/components/precalc/course/TeacherCourse";
import { Topic11ExposureForm } from "@/components/precalc/course/Topic11ExposureForm";

const refresh = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  refresh.mockClear();
});

async function delayedSave(name: string, receipt: object) {
  const deadline = new AbortController();
  const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValueOnce(deadline.signal);
  const post = vi
    .fn()
    .mockImplementationOnce(
      (_url, { signal }) =>
        new Promise((_resolve, reject) =>
          signal?.addEventListener("abort", () => reject(signal.reason)),
        ),
    )
    .mockResolvedValueOnce(Response.json(receipt));
  vi.stubGlobal("fetch", post);
  const button = screen.getByRole("button", { name });
  fireEvent.click(button);
  expect(button.matches(":disabled, [aria-disabled=true]")).toBe(true);
  expect(timeout).toHaveBeenCalledWith(30_000);
  expect(post.mock.calls[0][1].signal).toBe(deadline.signal);
  await act(async () => deadline.abort(new DOMException("Time limit", "TimeoutError")));
  expect(button).toBeEnabled();
  expect(refresh).not.toHaveBeenCalled();
  expect(post).toHaveBeenCalledTimes(1);
  return async () => {
    await act(async () => {
      fireEvent.click(button);
    });
    const [url, request] = post.mock.calls[0];
    expect(post.mock.calls[1]).toEqual([url, { ...request, signal: expect.any(AbortSignal) }]);
    expect(post.mock.calls[1][1].signal.aborted).toBe(false);
  };
}

it("retains the written response and original submission key after the wait expires", async () => {
  render(<LessonResponse phaseId="phase" />);
  const work = screen.getByRole("textbox");
  fireEvent.change(work, { target: { value: "The two quantities increase together." } });
  const retry = await delayedSave("Submit response", { id: "saved" });
  expect(screen.getByRole("status")).toHaveTextContent(/could not confirm/i);
  expect(work).toHaveValue("The two quantities increase together.");
  await retry();
  expect(screen.getByRole("status")).toHaveTextContent(/saved for teacher review/i);
  expect(work).toHaveValue("");
  fireEvent.change(work, { target: { value: "A new explanation" } });
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

it("retains the result and teacher feedback after a timeout and clears confirmation on edit", async () => {
  render(
    <ResponseGradeForm
      response={{ _id: "written", score: 2, maxScore: 4, feedback: "Check the signs." }}
    />,
  );
  const retry = await delayedSave("Save review", { ok: true });
  expect(screen.getByRole("status")).toHaveTextContent(/check.*before.*try again/i);
  expect(screen.getByLabelText("Result")).toHaveValue("1");
  expect(screen.getByLabelText("Feedback")).toHaveValue("Check the signs.");
  await retry();
  expect(screen.getByRole("status")).toHaveTextContent("Review saved.");
  fireEvent.change(screen.getByLabelText("Result"), { target: { value: "0" } });
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});

it.each([{}, { ok: false }])(
  "keeps the teacher's work if the course does not confirm the review with %j",
  async (result) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValueOnce(Response.json(result)));
    render(<ResponseGradeForm response={{ _id: "written", score: 2, maxScore: 4 }} />);
    const score = screen.getByLabelText("Result");
    fireEvent.click(screen.getByRole("button", { name: "Save review" }));
    expect(score).toBeDisabled();
    await waitFor(() => expect(score).toBeEnabled());
    expect(screen.getByRole("status")).toHaveTextContent(/could not confirm/i);
    expect(score).toHaveValue("1");
    expect(refresh).not.toHaveBeenCalled();
  },
);

it("keeps the same class and submission for a delayed teacher confirmation", async () => {
  render(
    <Topic11ExposureForm
      studentId="student"
      studentName="Learner"
      submissionId="source"
      lessonTitle="Change in Tandem"
      submittedAt={Date.UTC(2026, 8, 7)}
      classes={[
        { id: "c", name: "Class A" },
        { id: "d", name: "Class B" },
      ]}
    />,
  );
  const select = screen.getByLabelText("Class");
  fireEvent.change(select, { target: { value: "d" } });
  const retry = await delayedSave("Confirm that you taught this", { delivery: "replay" });
  expect(select).toHaveValue("d");
  expect(select).toBeDisabled();
  expect(screen.getByRole("alert")).toHaveTextContent(/could not confirm/i);
  await retry();
  expect(screen.getByRole("status")).toHaveTextContent("Saved");
});
