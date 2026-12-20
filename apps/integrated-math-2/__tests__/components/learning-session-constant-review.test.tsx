import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { ComponentProps } from "react";
import { LearningSession } from "@/components/lesson/LearningSession";
import type { Id } from "@/convex/_generated/dataModel";
import checks from "../../curriculum/checkpoint-review.json";
import questions from "../../curriculum/questions.json";

const slug = "module-12-lesson-5";
const title = "Check your understanding";
const source = questions[slug];
const review = checks[slug];
function showQuestion(
  resume = false,
  selected: keyof typeof questions = slug,
  standards: ComponentProps<typeof LearningSession>["lesson"]["standards"] = [
    { code: "S-CP.A.1", isPrimary: true },
    { code: "S-CP.B.7", isPrimary: false },
  ],
) {
  const question = {
    kind: "question" as const,
    id: "checkpoint" as Id<"activities">,
    prompt: questions[selected].prompt,
    answerType: "numeric" as const,
    hint: "",
    choices: [],
    ...(resume ? { review } : {}),
  };
  const lesson: ComponentProps<typeof LearningSession>["lesson"] = {
    id: "lesson" as Id<"lessons">,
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
  render(<LearningSession lesson={lesson} />);
}
function submit(answer: string) {
  fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: answer } });
  fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
}
afterEach(() => vi.unstubAllGlobals());

it("labels advanced standards as an optional extension in student practice", () => {
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  showQuestion(false, "module-7-lesson-6", [
    { code: "S-CP.B.7", isPrimary: true },
    { code: "S-CP.A.1", isPrimary: false },
    { code: "S-MD.A.2", isPrimary: false, isExtension: true },
    { code: "S-MD.B.5", isPrimary: false, isExtension: true },
  ]);

  expect(screen.getByText("Main standard · S-CP.B.7")).toBeVisible();
  expect(screen.getByText("Supporting standard · S-CP.A.1")).toBeVisible();
  expect(screen.getByText("Optional extension (+) · S-MD.A.2")).toBeVisible();
  expect(screen.getByText("Optional extension (+) · S-MD.B.5")).toBeVisible();
  expect(screen.getByRole("button", { name: "Check answer" })).toBeEnabled();
  expect(request).not.toHaveBeenCalled();
});

it("returns to the same question without submitting or revealing its answer", async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ score: 0, maxScore: 1, feedback: "Try again.", review }))
    .mockResolvedValueOnce(Response.json({ score: 1, maxScore: 1, feedback: "Correct." }));
  vi.stubGlobal("fetch", fetchMock);
  showQuestion();
  expect(screen.queryByText("Practice completing the square")).toBeNull();
  submit("3");
  fireEvent.click(await screen.findByText("Practice completing the square"));
  expect(screen.getByText("Integrated Math 2, Lesson 11.7")).toBeVisible();
  const half = screen.getByLabelText("Answer for this step");
  expect(screen.queryByLabelText("Answer for the new problem")).toBeNull();
  fireEvent.change(half, { target: { value: "5" } });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  expect(screen.getByText(/keep the negative sign/i)).toBeVisible();
  expect(screen.queryByLabelText("Answer for the new problem")).toBeNull();
  fireEvent.change(half, { target: { value: "-10/2" } });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  const input = screen.getByLabelText("Answer for the new problem");
  expect(input).toHaveValue("");
  expect(input).toHaveFocus();
  expect(screen.getByText(/Half of −10 is −5/)).toBeVisible();
  fireEvent.change(input, { target: { value: "-5" } });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  expect(screen.getByText(/multiply −7 by itself/i)).toBeVisible();
  fireEvent.change(input, { target: { value: "98/2" } });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  expect(screen.getByLabelText("Your answer")).toHaveFocus();
  expect(screen.getByLabelText("Your answer")).toHaveValue("3");
  expect(screen.getByText(source.prompt)).toBeVisible();
  expect(screen.queryByText(/\b9\b/)).toBeNull();
  expect(fetchMock).toHaveBeenCalledTimes(1);
  submit("9");
  expect(await screen.findByText("Correct.")).toBeVisible();
  expect(fetchMock).toHaveBeenCalledTimes(2);
  const requests = fetchMock.mock.calls.map(([, options]) => JSON.parse(options.body));
  expect(requests[0]).toMatchObject({ operation: "submit", activityId: "checkpoint", answer: "3" });
  expect(requests[1]).toMatchObject({ operation: "submit", activityId: "checkpoint", answer: "9" });
  expect(requests[1].submissionKey).not.toBe(requests[0].submissionKey);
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
  showQuestion(true);
  expect(screen.getByText("Practice completing the square")).toBeVisible();
  expect(screen.getByLabelText("Your answer")).toHaveValue("");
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

it("uses the scored lesson to check an intersection, give a new problem and return to the checkpoint", async () => {
  const item = checks["module-7-lesson-2"];
  const request = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ score: 0, maxScore: 1, feedback: "Try again.", review: item }),
    );
  vi.stubGlobal("fetch", request);
  showQuestion(false, "module-7-lesson-2");
  expect(screen.getByText(/Main standard · S-CP.A.1/)).toBeVisible();
  expect(screen.getByText(/Supporting standard · S-CP.B.7/)).toBeVisible();
  expect(screen.getByText(questions["module-7-lesson-2"].prompt)).toBeVisible();
  expect(screen.queryByText(item.step.prompt)).toBeNull();
  submit("12");
  fireEvent.click(await screen.findByText(item.title));
  expect(screen.getByText(item.step.prompt)).toBeVisible();
  expect(screen.queryByText(item.retry.prompt)).toBeNull();
  const answer = (label: string, value: string) => {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  };
  answer("Answer for this step", "222");
  expect(screen.getByText(item.step.hint)).toBeVisible();
  answer("Answer for this step", String(item.step.answer));
  expect(screen.getByText(item.step.explanation)).toBeVisible();
  expect(screen.getByText(item.retry.prompt)).toBeVisible();
  answer("Answer for the new problem", "-123");
  expect(screen.getByText(item.retry.hint)).toBeVisible();
  answer("Answer for the new problem", String(item.retry.answer));
  expect(screen.getByText(/Try the checkpoint again/)).toHaveTextContent(item.retry.explanation);
  expect(screen.getByLabelText("Your answer")).toHaveValue("12");
  expect(screen.getByLabelText("Your answer")).toHaveFocus();
  expect(request).toHaveBeenCalledTimes(1);
});

it("works through both practice questions after two numeric errors without submitting for credit", () => {
  const send = vi.fn();
  vi.stubGlobal("fetch", send);
  showQuestion(true);
  fireEvent.click(screen.getByText(review.title));
  const practice = (value: string) => {
    fireEvent.change(screen.getByLabelText(/Answer for /), { target: { value } });
    fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  };
  practice("1/0");
  expect(screen.getByText(/Enter a number or a fraction/)).toBeVisible();
  practice("555");
  expect(screen.getByText(review.step.hint)).toBeVisible();
  expect(screen.queryByText(review.step.explanation)).toBeNull();
  practice("111");
  expect(screen.getByText(/Worked step/)).toHaveTextContent(review.step.explanation);
  expect(screen.getByLabelText("Answer for the new problem")).toHaveFocus();
  practice("999");
  expect(screen.getByText(review.retry.hint)).toBeVisible();
  practice("888");
  expect(screen.getByLabelText("Your answer")).toHaveFocus();
  expect(screen.getByText(/Try the checkpoint again/)).toHaveTextContent(review.retry.explanation);
  expect(screen.queryByText(/Correct\./)).toBeNull();
  expect(send).not.toHaveBeenCalled();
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
    .mockResolvedValueOnce(
      Response.json({ score: 0, maxScore: 1, feedback: "Check again.", review }),
    );
  vi.stubGlobal("fetch", request);
  showQuestion(true);
  fireEvent.click(screen.getByText(review.title));
  fireEvent.change(screen.getByLabelText("Answer for this step"), {
    target: { value: String(review.step.answer) },
  });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  fireEvent.change(screen.getByLabelText("Answer for the new problem"), {
    target: { value: "321" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Check practice answer" }));
  expect(screen.getByText(review.retry.hint)).toBeVisible();
  submit("10");
  await screen.findByText("Check again.");
  expect(screen.queryByLabelText("Answer for the new problem")).toBeNull();
  expect(screen.getByLabelText("Answer for this step")).toHaveValue("");
  expect(screen.queryByText(review.retry.hint)).toBeNull();
});
