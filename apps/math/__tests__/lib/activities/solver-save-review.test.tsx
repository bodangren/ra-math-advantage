import { expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StepByStepSolverActivity } from "@/components/activities/algebraic/StepByStepSolverActivity";
import { gradeServerOwnedSubmission } from "@/lib/activities/server-grading";
import { normalizeSolverAnswer } from "@math-platform/activity-components/schemas/step-by-step-solver";
import { practiceSubmissionEnvelopeSchema } from "@math-platform/practice-core/contract";

it.each([
  ["(x-2)(x-3)=0", true],
  ["(x-3)(x-2)=0", true],
  [" (x − 3) (x − 2) = 0 ", true],
  ["(x-3)*(x-2)=0", true],
  ["(x − 2) × (x − 3) = 0", true],
  ["0=(x-3)(x-2)", true],
  ["0 = (x - 2) * (x - 3)", true],
  ["0=(x-3)×(x-2)", true],
  ["0=(x-3)*(x-2)=0", false],
  ["0=(x-3)**(x-2)", false],
  ["0=(x-3)/(x-2)", false],
  ["0=x^2-5x+6", false],
  ["(x+3)(x-2)=0", false],
  ["(x-4)(x-2)=0", false],
  ["(x-3)(x-3)=0", false],
  ["(x-3)(x-2)", false],
  ["(x-3)+(x-2)=0", false],
  ["(x-3)(x-2)=0=0", false],
  ["x^2-5x+6=0", false],
  ["x=3 or x=2", false],
] as const)(
  "grades Lesson 1.4 Explore factorization %s consistently on screen and on the server",
  (answer, correct) => {
    const props = {
      problemType: "factoring" as const,
      equation: "x^2 - 5x + 6 = 0",
      steps: [
        { expression: "(x-2)(x-3)=0", explanation: "Factor the quadratic." },
        { expression: "x=2 or x=3", explanation: "Apply the zero product property." },
      ],
    };
    const submit = vi.fn();
    render(
      <StepByStepSolverActivity
        {...props}
        activityId="activity"
        mode="practice"
        onSubmit={submit}
      />,
    );
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: answer } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByText(correct ? "✓ Correct!" : "✗ Incorrect")).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Next Step" }));
    fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "x=3 or x=2" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    const submission = practiceSubmissionEnvelopeSchema.parse(submit.mock.calls[0][0]);
    expect(submission.parts[0]).toMatchObject({ rawAnswer: answer, isCorrect: correct });
    const graded = gradeServerOwnedSubmission(
      { id: "activity", componentKey: "step-by-step-solver", props },
      submission,
    );
    expect(graded.submissionData.parts[0]).toMatchObject({ rawAnswer: answer, isCorrect: correct });
    expect(graded.score).toBe(correct ? 2 : 1);
  },
);

it.each([
  ["= -12", "= −12", true],
  ["= -12", "＝ －１２", true],
  ["= -12", "＝ －１ ２", false],
  ["= 1.5", "＝ １． ５", false],
  ["= 1.5", "＝ １ ．５", false],
  ["= 23", "＝ ２³", false],
  ["x<=5", "ｘ⩽５", true],
  ["x<=5", "ｘ＜ ＝５", false],
  ["(x,y)=(-0.5,+3/4)", "（ｘ，ｙ）＝（－０．５，＋３／４）", true],
  ["x ≥ -1 or x ≤ -1", "ｘ⩽−１ or ｘ⩾－１", true],
  ["x ≥ -1", "ｘ＜－１", false],
  ["x ≤ 2", "ｘ≧２", false],
  ["g(x) = \\log_{10}(x - 2)", "g(x)＝lg（ｘ－２）", true],
  ["log(2) / log(8)", "lg（２）／lg（８）", true],
  ["log(2) / log(8)", "lg（８）／lg（２）", false],
  ["= 4 + log3 5", "＝４＋lg３ ５", false],
  ["= 4 + log3 5", "＝４＋lg ３ ５", false],
  ["= log_2(5)", "＝lg_２（５）", false],
  ["= log 15", "＝lg １５", true],
  ["= log 15", "＝lg １ ５", false],
  ["= -12", "= -1 2", false],
  ["= 4 + log3 5", "=4+log3   5", true],
  ["= 4 + log3 5", "=4+log35", false],
] as const)("keeps digit boundaries in %s when grading %s", (expression, answer, correct) => {
  const props = {
    equation: expression.includes("log") ? "log3 405" : "3i * 4i",
    problemType: "expression" as const,
    steps: [{ expression, explanation: "Simplify." }],
  };
  const submit = vi.fn();
  render(
    <StepByStepSolverActivity {...props} activityId="activity" mode="practice" onSubmit={submit} />,
  );
  fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: answer } });
  fireEvent.click(screen.getByRole("button", { name: "Submit" }));
  const submission = practiceSubmissionEnvelopeSchema.parse(submit.mock.calls[0][0]);
  expect(submission.parts[0]).toMatchObject({ rawAnswer: answer, isCorrect: correct });
  const graded = gradeServerOwnedSubmission(
    { id: "activity", componentKey: "step-by-step-solver", props },
    submission,
  );
  expect(graded.submissionData.parts[0]).toMatchObject({ rawAnswer: answer, isCorrect: correct });
  expect(graded.score).toBe(correct ? 1 : 0);
});

it("keeps integer constants intact and limits factor reordering to zero-product equations", () => {
  const expected = normalizeSolverAnswer("(x+12)(x-5)=0");
  expect(normalizeSolverAnswer("(x-5)(x+12)=0")).toBe(expected);
  expect(normalizeSolverAnswer("(x-5)(x+1 2)=0")).not.toBe(expected);
  expect(normalizeSolverAnswer("(x-5)(x+12)=7")).not.toBe(normalizeSolverAnswer("(x+12)(x-5)=7"));
});

it("keeps completion pending when the server rejects the answer", async () => {
  const submit = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(undefined);
  const complete = vi.fn();
  const user = userEvent.setup();
  render(
    <StepByStepSolverActivity
      activityId="activity"
      mode="practice"
      steps={[{ expression: "x=2", explanation: "Solve." }]}
      onSubmit={submit}
      onComplete={complete}
    />,
  );
  await user.type(screen.getByLabelText("Your answer"), "x=2");
  await user.click(screen.getByRole("button", { name: "Submit" }));
  expect(complete).not.toHaveBeenCalled();
  await user.click(await screen.findByRole("button", { name: "Retry save" }));
  expect(complete).toHaveBeenCalledTimes(1);
});
