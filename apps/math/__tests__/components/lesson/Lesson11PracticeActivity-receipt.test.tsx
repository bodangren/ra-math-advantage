import { outcomeText } from "@/lib/practice/outcome";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Lesson11PracticeActivity } from "@/components/activities/lesson-1-1/Lesson11PracticeActivity";
import { StepProgress } from "@/components/activities/lesson-1-1/StepProgress";
import { LessonPracticeReview } from "@/components/activities/lesson-1-1/LessonPracticeReview";
import { stepExercise } from "@/lib/activities/step-exercise";
import { reviewChecks } from "@/lib/activities/lesson-review";

import { lesson82Examples } from "@/curriculum/im3/lesson-8-2-revised";
import { publicLesson11Practice } from "@/lib/activities/lesson-1-1-practice";
import { lesson15Examples } from "@/curriculum/im3/lesson-1-5-revised";

const receipt = {
  answers: { first: "7", second: "4" },
  parts: [
    { partId: "first", isCorrect: true },
    { partId: "second", isCorrect: false },
  ],
  score: 1,
  maxScore: 2,
};

const fields = [
  { id: "first", label: "First answer" },
  { id: "second", label: "Second answer" },
];

describe("Independent step progress", () => {
  const region = { name: "Progress on earlier steps" };
  const step = {
    title: reviewChecks.constant.title,
    lesson: "1.5",
    example: 4,
    correct: 1,
    nextExample: 8,
  };

  const nextCheck = {
    submissionId: "private-submission",
    number: 1,
    prompt: "Find c to complete the square in x² + 8x + c.",
  };
  const fresh = { ...step, nextExample: undefined, nextCheck };
  const lastCheck = {
    number: 1,
    prompt: nextCheck.prompt,
    answer: "16",
    correct: true,
    explain: "Half of 8 is 4. Its square is 16.",
  };
  const continued = {
    ...fresh,
    lastCheck,
    correct: 2,
    nextCheck: { ...nextCheck, number: 2, prompt: "Find c for x² − 12x + c." },
  };

  it.each(["1.4", "1.5", "2.4", "7.4"])(
    "explains gaps in Lesson %s without reporting skipped work as progress",
    (lesson) => {
      const question = {
        ...fresh,
        lesson,
        correct: 0,
        nextCheck: { ...nextCheck, number: 3, prompt: "Enter your answer." },
      };
      const view = render(<StepProgress student steps={[question]} />);
      const progress = within(screen.getByRole("region", region));
      expect(progress.getByText("Extra practice · Question 3")).toBeVisible();
      expect(progress.getByText("We skip some numbers to avoid repeated questions.")).toBeVisible();
      expect(progress.getByLabelText("Answer to question 3")).toHaveAccessibleDescription(
        question.nextCheck.prompt,
      );
      expect(progress.getByText("This step needs 3 more correct answers.")).toBeVisible();
      view.rerender(<StepProgress student steps={[{ ...fresh, lesson: "1.6" }]} />);
      expect(progress.getByText("Extra practice · Question 1 of 24")).toBeVisible();
      expect(progress.queryByText(/We skip/)).toBeNull();
    },
  );

  it.each([
    ["1.5", 3, " ５６．２５ ", "56.25", true],
    ["2.4", 3, "－２９／２", "-29/2", true],
    ["2.4", 7, "33/-2", "-33/2", true],
    ["2.4", 7, "ｘ！＝－３３／＋２", "x!=-33/2", true],
    ["2.4", 6, "-26 / −2", "26/2", true],
    ["7.4", 3, "x = 23/-2", "x = -23/2", true],
    ["2.4", 7, "-33/-2", "33/2", false],
    ["2.4", 7, "33/-0", "33/-0", false],
    ["2.4", 7, "3 3/-2", "3 3/-2", false],
    ["2.4", 7, "1+33/-2", "1+33/-2", false],
    ["8.3", 1, "３３／４", "33/4", true],
    ["5.1", 1, "ｙ＝＋１", "y=+1", true],
    ["5.1", 1, "ｘ＝１", "x=1", false],
    ["1.5", 3, "５ ６．２５", "5 6.25", false],
    ["1.5", 3, "５６²", "56²", false],
  ] as const)(
    "checks IM3 %s question %i from the keyboard as %s",
    async (lesson, number, typed, answer, correct) => {
      const exercise = stepExercise(lesson, number)!;
      const request = vi.spyOn(globalThis, "fetch").mockImplementation(async (_, init) => {
        const sent = JSON.parse(String(init?.body)).answer;
        const passed = exercise.accepts(sent);
        return Response.json({
          step: {
            ...step,
            lesson,
            correct: Number(passed),
            lastCheck: {
              number,
              prompt: exercise.prompt,
              answer: sent,
              correct: passed,
              explain: exercise.explain,
            },
          },
        });
      });
      try {
        render(
          <StepProgress
            student
            steps={[
              {
                ...fresh,
                lesson,
                nextCheck: { ...nextCheck, number, prompt: exercise.prompt },
              },
            ]}
          />,
        );
        const input = screen.getByLabelText("Answer to question " + number);
        fireEvent.change(input, { target: { value: typed } });
        fireEvent.keyDown(input, { key: "Enter" });
        expect(JSON.parse(String(request.mock.calls[0][1]?.body)).answer).toBe(answer);
        expect(await screen.findByText(exercise.explain)).toBeVisible();
        expect(screen.getByRole("region", region)).toHaveTextContent(
          `needs ${correct ? 2 : 3} more`,
        );
      } finally {
        request.mockRestore();
      }
    },
  );

  it("keeps the keyboard answer after a timeout and counts it once after confirmation", async () => {
    const pending = Promise.withResolvers<Response>();
    const timeout = vi.spyOn(AbortSignal, "timeout");
    const request = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ receipt: { ...receipt, stepProgress: [fresh] } }))
      .mockReturnValueOnce(pending.promise)
      .mockResolvedValueOnce(Response.json({ step: continued }));
    try {
      const submit = vi.fn();
      render(
        <Lesson11PracticeActivity
          activityId="one"
          mode="practice"
          fields={fields}
          onSubmissionRestored={vi.fn()}
          onSubmit={submit}
        />,
      );
      const progress = await screen.findByRole("region", region);
      const input = within(progress).getByRole("textbox", { name: "Answer to question 1" });
      expect(input).toHaveAccessibleDescription(nextCheck.prompt);
      expect(input).toHaveAttribute("maxlength", "100");
      expect(progress).toHaveTextContent(/teacher can see your answer/i);
      expect(progress).toHaveTextContent(/only your practice count/i);
      expect(progress).not.toHaveTextContent(nextCheck.submissionId);
      expect(document.querySelector("form form")).toBeNull();
      const check = within(progress).getByRole("button", { name: "Check answer" });
      fireEvent.change(input, { target: { value: "    " } });
      expect(check).toBeDisabled();
      fireEvent.change(input, { target: { value: "2".repeat(101) } });
      expect(check).toBeDisabled();
      fireEvent.change(input, { target: { value: " 16 " } });
      expect(fireEvent.keyDown(input, { key: "Enter" })).toBe(false);
      fireEvent.keyDown(input, { key: "Enter" });
      fireEvent.click(check);
      expect(input).toBeDisabled();
      expect(screen.getByRole("button", { name: "Correct my answers" })).toBeDisabled();
      expect(request).toHaveBeenCalledTimes(2);
      expect(request).toHaveBeenLastCalledWith(
        "/api/activities/step-practice",
        expect.objectContaining({
          method: "POST",
          body: JSON.stringify({ submissionId: nextCheck.submissionId, number: 1, answer: "16" }),
        }),
      );
      expect(progress).toHaveTextContent("needs 2 more correct answers");
      pending.reject(new DOMException("Timed out", "TimeoutError"));
      const retry = await within(progress).findByRole("button", { name: "Retry answer" });
      expect(input).toHaveValue(" 16 ");
      expect(progress).toHaveTextContent("needs 2 more correct answers");
      expect(screen.getByRole("button", { name: "Correct my answers" })).toBeEnabled();
      fireEvent.click(retry);
      expect(await within(progress).findByText(lastCheck.explain)).toBeVisible();
      const [, first, second] = request.mock.calls;
      expect(second[1]?.body).toBe(first[1]?.body);
      expect(timeout.mock.calls.slice(-2)).toEqual([[30000], [30000]]);
      expect(first[1]?.signal).toBe(timeout.mock.results.at(-2)?.value);
      expect(second[1]?.signal).toBe(timeout.mock.results.at(-1)?.value);
      expect(second[1]?.signal).not.toBe(first[1]?.signal);
      expect(progress).toHaveTextContent("needs 1 more correct answer");
      expect(progress).toHaveTextContent("Correct.");
      expect(progress).toHaveTextContent("Answer · 16");
      expect(within(progress).getByLabelText("Answer to question 2")).toHaveValue("");
      expect(screen.getByText("Result · Partly correct")).toBeVisible();
      expect(screen.getByRole("button", { name: "Correct my answers" })).toBeEnabled();
      expect(submit).not.toHaveBeenCalled();
    } finally {
      timeout.mockRestore();
      request.mockRestore();
    }
  });

  it("shows saved answers to teachers and restored students but reserves extra questions for students", async () => {
    const teacher = render(<StepProgress steps={[continued]} />);
    expect(screen.getByText(lastCheck.prompt)).toBeVisible();
    expect(screen.getByText(lastCheck.explain)).toBeVisible();
    expect(screen.queryByText(continued.nextCheck.prompt)).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
    teacher.unmount();
    const request = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ receipt: { ...receipt, stepProgress: [continued] } }))
      .mockResolvedValueOnce(
        Response.json({
          step: {
            ...continued,
            nextCheck: undefined,
            correct: 3,
            lastCheck: {
              number: 2,
              prompt: continued.nextCheck.prompt,
              answer: "36",
              correct: true,
              explain: "The square of −6 is 36.",
            },
          },
        }),
      );
    try {
      render(
        <Lesson11PracticeActivity
          activityId="reload"
          mode="practice"
          fields={fields}
          onSubmissionRestored={vi.fn()}
        />,
      );
      const progress = await screen.findByRole("region", region);
      expect(progress).toHaveTextContent(lastCheck.explain);
      fireEvent.change(within(progress).getByLabelText("Answer to question 2"), {
        target: { value: "36" },
      });
      fireEvent.click(within(progress).getByRole("button", { name: "Check answer" }));
      expect(await within(progress).findByText("Practice goal met")).toBeVisible();
      expect(progress).toHaveTextContent("step is complete");
      expect(within(progress).queryByRole("textbox")).toBeNull();
      expect(progress).not.toHaveTextContent(/ask your teacher/i);
    } finally {
      request.mockRestore();
    }
  });

  it("keeps the draft on a failed save and requests a reload on a stale question", async () => {
    const request = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("Unavailable"))
      .mockResolvedValueOnce(Response.json({}))
      .mockResolvedValueOnce(new Response(null, { status: 409 }));
    try {
      render(<StepProgress student steps={[fresh]} />);
      const input = screen.getByLabelText("Answer to question 1");
      fireEvent.change(input, { target: { value: "8" } });
      fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
      for (let i = 0; i < 2; i++) {
        const retry = await screen.findByRole("button", { name: "Retry answer" });
        expect(input).toHaveValue("8");
        fireEvent.click(retry);
      }
      expect(await screen.findByText(/reload this page/i)).toBeVisible();
      expect(screen.getByRole("region", region)).toHaveTextContent("needs 2 more correct answers");
      expect(input).toBeDisabled();
      fireEvent.keyDown(input, { key: "Enter" });
      expect(request).toHaveBeenCalledTimes(3);
    } finally {
      request.mockRestore();
    }
  });

  it("leaves local answers behind when the exercise or viewer changes", async () => {
    const request = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({
        step: { ...continued, nextCheck: { ...continued.nextCheck, submissionId: "another" } },
      }),
    );
    try {
      const view = render(<StepProgress student steps={[fresh]} />);
      const draft = screen.getByLabelText("Answer to question 1");
      fireEvent.change(draft, { target: { value: "wrong exercise" } });
      const other = { ...fresh, nextCheck: { ...nextCheck, submissionId: "another" } };
      view.rerender(<StepProgress student steps={[other]} />);
      const input = screen.getByLabelText("Answer to question 1");
      expect(input).toHaveValue("");
      fireEvent.change(input, { target: { value: "16" } });
      fireEvent.keyDown(input, { key: "a" });
      expect(request).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole("button", { name: "Check answer" }));
      expect(await screen.findByText(lastCheck.explain)).toBeVisible();
      view.rerender(<StepProgress steps={[other]} />);
      expect(screen.queryByText(lastCheck.explain)).toBeNull();
      expect(screen.queryByRole("textbox")).toBeNull();
    } finally {
      request.mockRestore();
    }
  });

  it("asks for help after a new miss if the student already used all extra questions", () => {
    render(<StepProgress student steps={[{ ...step, nextExample: undefined, correct: 0 }]} />);
    expect(screen.getByRole("region", region)).toHaveTextContent(/ask your teacher/i);
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("asks for teacher help when question 24 ends without the goal", () => {
    const end = {
      ...step,
      nextExample: undefined,
      correct: 0,
      lastCheck: { ...lastCheck, number: 24, answer: "8", correct: false },
    };
    render(<StepProgress student steps={[end]} />);
    expect(screen.getByText("Not correct.")).toBeVisible();
    expect(screen.getByText(lastCheck.explain)).toBeVisible();
    expect(screen.getByRole("region", region)).toHaveTextContent(/ask your teacher/i);
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("restores progress separately from the grade and keeps the count after correction", async () => {
    const saved = { ...receipt, stepProgress: [step] };
    const load = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ receipt: saved }));
    try {
      const submit = vi.fn().mockResolvedValue({
        ...saved,
        score: 2,
        parts: receipt.parts.map((p) => ({ ...p, isCorrect: true })),
        answers: { first: "7", second: "5" },
        followUp: { review: "constant", parts: receipt.parts },
      });
      render(
        <Lesson11PracticeActivity
          activityId="one"
          mode="practice"
          fields={fields}
          onSubmissionRestored={vi.fn()}
          onSubmit={submit}
        />,
      );
      const progress = await screen.findByRole("region", region);
      expect(progress).toHaveTextContent(step.title);
      expect(progress).toHaveTextContent("Missed in Lesson 1.5 · Example 4");
      expect(progress).toHaveTextContent("This step needs 2 more correct answers.");
      expect(progress).toHaveTextContent("Try Example 8 in Lesson 1.5");
      expect(progress).toHaveTextContent(/first attempts without help/i);
      expect(progress).toHaveTextContent(/corrections do not count/i);
      expect(progress).toHaveTextContent(/no mastery credit/i);
      expect(screen.getByText("Result · Partly correct")).toBeVisible();
      fireEvent.click(screen.getByRole("button", { name: "Correct my answers" }));
      fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "5" } });
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      expect(await screen.findByText("Result · Correct")).toBeVisible();
      const corrected = screen.getByRole("region", region);
      expect(corrected).toBeVisible();
      expect(corrected).toHaveTextContent("needs 2 more correct answers");
      expect(corrected).not.toHaveTextContent("Practice goal met");
      expect(
        screen.getByText("Practice with a different problem").closest("details"),
      ).not.toHaveAttribute("open");
      expect(submit).toHaveBeenCalledOnce();
    } finally {
      load.mockRestore();
    }
  });

  it("shows the goal only for the completed step and leaves out unavailable suggestions", async () => {
    const steps = [
      { ...step, correct: 3 },
      { title: "Check the sign", lesson: "1.6", example: 2, correct: 0 },
    ];
    const submit = vi.fn().mockResolvedValue({ ...receipt, stepProgress: steps });
    render(
      <Lesson11PracticeActivity
        activityId="new"
        mode="practice"
        fields={fields}
        onSubmit={submit}
      />,
    );
    for (const field of fields)
      fireEvent.change(screen.getByLabelText(field.label), { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    const progress = await screen.findByRole("region", region);
    const [resolved, active] = within(progress).getAllByRole("listitem");
    expect(resolved).toHaveTextContent("step is complete");
    expect(resolved).toHaveTextContent("Practice goal met");
    expect(active).toHaveTextContent("needs 3 more correct answers");
    expect(active).not.toHaveTextContent("Practice goal met");
    expect(progress).not.toHaveTextContent(/Try Example|mastered/i);
    expect(screen.getByText("Result · Partly correct")).toBeVisible();
  });

  it.each([
    ["guided", [step]],
    ["practice", []],
  ] as const)("omits progress when unavailable in %s", async (mode, stepProgress) => {
    const submit = vi.fn().mockResolvedValue({ ...receipt, stepProgress });
    render(
      <Lesson11PracticeActivity activityId="other" mode={mode} fields={fields} onSubmit={submit} />,
    );
    for (const field of fields)
      fireEvent.change(screen.getByLabelText(field.label), { target: { value: "5" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText("Result · Partly correct")).toBeVisible();
    expect(screen.queryByRole("region", region)).toBeNull();
  });
});

describe("lesson practice receipt", () => {
  it.each([
    ["polyEstimate", "IM1 Lesson 4.2"],
    ["polyChange", "IM1 Lesson 4.2"],
    ["polyElapsed", "IM1 Lesson 4.2"],
    ["polyRate", "IM1 Lesson 4.2"],
    ["discriminant", "IM2 Lesson 12.6"],
    ["realCount", "IM2 Lesson 12.6"],
    ["half", "IM2 Lesson 12.5"],
    ["move", "IM1 Lesson 2.2"],
    ["binomial", "IM2 Lesson 11.4"],
    ["substitute", "IM1 Lesson 1.2"],
    ["vertexForm", "IM2 Lesson 12.5"],
    ["axis", "IM2 Lesson 12.1"],
    ["vertex", "IM2 Lesson 12.1"],
    ["extremum", "IM2 Lesson 12.1"],
    ["extremumValue", "IM2 Lesson 12.1"],
    ["radical", "IM2 Lesson 10.5"],
    ["divide", "IM1 Lesson 2.2"],
    ["balance", "IM2 Lesson 12.5"],
    ["denominator", "IM2 Lesson 12.6"],
    ["fnInput", "IM1 Lesson 3.2"],
    ["fnDirect", "IM1 Lesson 3.2"],
    ["fnYear", "IM1 Lesson 3.2"],
    ["fnConvert", "IM2 Lesson 10.4"],
    ["fnEvenDomain", "IM2 Lesson 10.4"],
    ["fnRoot", "IM2 Lesson 10.4"],
    ["graphCosecantFromRatio", "IM2 Lesson 13.1"],
    ["graphSecantFromLengths", "IM2 Lesson 13.1"],
    ["graphCostPlot", "IM1 Lesson 3.3"],
    ["fnRewrite", "IM2 Lesson 10.4"],
    ["graphReciprocalSubstitute", "IM1 Lesson 3.2"],
    ["graphCostTable", "IM1 Lesson 3.2"],
    ["graphSine", "IM2 Lesson 4.5"],
    ["graphCosineFromLengths", "IM2 Lesson 4.5"],
    ["graphTangentFromLengths", "IM2 Lesson 4.5"],
    ["graphCosineFromRatio", "IM2 Lesson 4.5"],
    ["graphTangentFromRatio", "IM2 Lesson 4.5"],
  ] as const)("names the earlier lesson only during the %s check", (step, lesson) => {
    const parts = [{ partId: "square-count", isCorrect: false }];
    render(<LessonPracticeReview step={step} parts={parts} />);
    expect(screen.getByText(lesson)).toBeVisible();
    expect(screen.getByText(reviewChecks[step].prompt)).toBeVisible();
    for (const [label, value] of reviewChecks[step].fields) {
      fireEvent.change(screen.getByLabelText(label), { target: { value: String(value) } });
    }
    fireEvent.click(screen.getByRole("button", { name: "Check step" }));
    expect(screen.getByRole("button", { name: "Check solution" })).toBeVisible();
    expect(screen.queryByText(lesson)).toBeNull();
  });

  it.each([
    "polyPlot",
    "polyDirection",
    "rootType",
    "fnMultiply",
    "graphReciprocalVertical",
    "graphAdjacentFromRatio",
  ] as const)("does not infer a prior course from a different operation in %s", (step) => {
    render(<LessonPracticeReview step={step} parts={receipt.parts} />);
    expect(screen.queryByText(/IM[12] Lesson/)).toBeNull();
  });

  it("checks every field for invalid input before giving help or sharing a first answer", () => {
    const onChecked = vi.fn();
    render(
      <LessonPracticeReview
        step="graphCosineFromRatio"
        parts={receipt.parts}
        onChecked={onChecked}
      />,
    );
    const leg = screen.getByLabelText("Adjacent leg");
    const ratio = screen.getByLabelText("Cosine");
    const check = screen.getByRole("button", { name: "Check step" });
    fireEvent.change(ratio, { target: { value: "12/" } });
    for (const value of ["QR", "PQ"]) {
      fireEvent.change(leg, { target: { value } });
      fireEvent.click(check);
      expect(screen.getByRole("status")).toHaveTextContent("Cosine. Enter a number or a fraction.");
      expect(ratio).toHaveFocus();
      expect(screen.getByRole("status")).not.toHaveTextContent(/meets angle P|PR/);
    }
    expect(onChecked).not.toHaveBeenCalled();
    fireEvent.change(ratio, { target: { value: "5/13" } });
    fireEvent.keyDown(ratio, { key: "Enter" });
    expect(leg).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent(/meets angle P/);
    fireEvent.change(leg, { target: { value: "PR" } });
    fireEvent.change(ratio, { target: { value: "12/13" } });
    fireEvent.click(check);
    expect(onChecked).toHaveBeenCalledExactlyOnceWith({
      step: "graphCosineFromRatio",
      prompt: reviewChecks.graphCosineFromRatio.prompt,
      first: ["PQ", "5/13"],
      retry: ["PR", "12/13"],
    });
    expect(screen.getByRole("button", { name: "Check solution" })).toBeVisible();
  });

  it("checks the reference leg separately from the ratio and keeps the original score", async () => {
    const submit = vi.fn().mockResolvedValue({ ...receipt, review: "graphCosineFromRatio" });
    render(
      <Lesson11PracticeActivity
        activityId="cosine"
        mode="practice"
        fields={fields}
        onSubmit={submit}
      />,
    );
    for (const field of fields)
      fireEvent.change(screen.getByLabelText(field.label), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    const panel = within(await screen.findByRole("region", { name: "Extra practice" }));
    const button = panel.getByRole("button", { name: "Check step" });
    const leg = panel.getByLabelText("Adjacent leg");
    const ratio = panel.getByLabelText("Cosine");
    expect(panel.queryByText(/12\/13/)).toBeNull();
    fireEvent.change(leg, { target: { value: "QR" } });
    fireEvent.change(ratio, { target: { value: "5/13" } });
    fireEvent.click(button);
    expect(panel.getByRole("status")).toHaveTextContent(/meets angle P/);
    fireEvent.change(leg, { target: { value: "PR" } });
    fireEvent.click(button);
    expect(panel.getByRole("status")).toHaveTextContent(/Divide the adjacent leg/);
    fireEvent.change(ratio, { target: { value: "12/13" } });
    fireEvent.click(button);
    expect(panel.getByRole("heading")).toHaveTextContent("Find five more ratios from sine");
    expect(screen.getByText("Result · Partly correct")).toBeVisible();
    expect(submit).toHaveBeenCalledOnce();
  });

  it.each(["guided", "practice"] as const)(
    "shows one action and identifies each graded %s field by word, icon and color",
    async (mode) => {
      const load = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(Response.json({ receipt: null }));
      try {
        const submit = vi.fn().mockResolvedValue(receipt);
        const { container } = render(
          <Lesson11PracticeActivity
            activityId="one"
            mode={mode}
            prompt="Find the two values."
            fields={fields}
            onSubmit={submit}
            onSubmissionRestored={vi.fn()}
          />,
        );
        await waitFor(() => expect(screen.getByLabelText("First answer")).toBeEnabled());
        fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
        fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
        expect(screen.getAllByRole("button")).toHaveLength(1);
        fireEvent.click(screen.getByRole("button", { name: "Submit" }));
        const score = await screen.findByText("Result · Partly correct");
        expect(container.querySelector("form")?.firstElementChild).toBe(score);
        expect(score).toHaveAttribute("role", "status");
        await waitFor(() => expect(score).toHaveFocus());
        expect(screen.getByLabelText("First answer")).toHaveAccessibleDescription("Correct");
        expect(screen.getByLabelText("Second answer")).toHaveAccessibleDescription("Not correct");
        const correct = screen.getByText("Correct");
        const incorrect = screen.getByText("Not correct");
        expect(correct).toHaveClass("text-emerald-800");
        expect(incorrect).toHaveClass("text-red-800");
        const check = correct.querySelector('svg[aria-hidden="true"]');
        const cross = incorrect.querySelector('svg[aria-hidden="true"]');
        expect(check).toBeVisible();
        expect(cross).toBeVisible();
        expect(check?.innerHTML).not.toEqual(cross?.innerHTML);
        expect(screen.getAllByRole("button")).toHaveLength(1);
        expect(screen.getByRole("button", { name: "Correct my answers" })).toBeEnabled();
        expect(submit).toHaveBeenCalledOnce();
      } finally {
        load.mockRestore();
      }
    },
  );
  it("displays the grade from the submission response", async () => {
    const submit = vi.fn().mockResolvedValue(receipt);
    render(
      <Lesson11PracticeActivity
        activityId="one"
        mode="practice"
        fields={fields}
        onSubmit={submit}
      />,
    );
    fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));

    expect(await screen.findByText("Result · Partly correct")).toBeVisible();
    expect(screen.getByText("Correct")).toBeVisible();
    expect(screen.getByText("Not correct")).toBeVisible();
  });

  const fullScore = {
    ...receipt,
    attemptNumber: 1,
    parts: receipt.parts.map((part) => ({ ...part, isCorrect: true })),
    score: 2,
    extraPractice: {
      problem: "Find the vertex of y = (x − 3)² + 8.",
      solution: "The square is zero at x = 3. The vertex is (3, 8).",
    },
  };

  it("keeps the paper problem for a first correct answer without a mastery skill", async () => {
    render(
      <Lesson11PracticeActivity
        activityId="one"
        mode="practice"
        practiceOnly
        fields={fields}
        onSubmit={vi.fn().mockResolvedValue(fullScore)}
      />,
    );
    fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText(/no automatic mastery credit/i)).toBeVisible();
    fireEvent.click(screen.getByText("Practice with a different problem"));
    expect(screen.getByText(fullScore.extraPractice.problem)).toBeVisible();
  });

  it("offers a closed paper problem after a perfect first answer and again on reload", async () => {
    const fetchReceipt = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ receipt: null }))
      .mockResolvedValueOnce(Response.json({ receipt: fullScore }));
    const submit = vi.fn().mockResolvedValue(fullScore);
    const complete = vi.fn();
    const restored = vi.fn();
    const exercise = (
      <Lesson11PracticeActivity
        activityId="one"
        mode="practice"
        fields={fields}
        onSubmit={submit}
        onSubmissionRestored={restored}
        onComplete={complete}
      />
    );
    try {
      const view = render(exercise);
      await waitFor(() => expect(screen.getByLabelText("First answer")).toBeEnabled());
      expect(screen.queryByText(fullScore.extraPractice.problem)).toBeNull();
      fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
      fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      for (const reload of [false, true]) {
        if (reload) {
          view.unmount();
          render(exercise);
        }
        const score = await screen.findByText("Result · Correct");
        if (reload) expect(score).not.toHaveFocus();
        else await waitFor(() => expect(score).toHaveFocus());
        const summary = screen.getByText("Practice with a different problem");
        expect(summary.tagName).toBe("SUMMARY");
        expect(summary.closest("details")).not.toHaveAttribute("open");
        fireEvent.click(summary);
        expect(screen.getByText(/on paper.*no extra credit/i)).toBeVisible();
        expect(screen.getByText(fullScore.extraPractice.problem)).toBeVisible();
        expect(screen.getByText(fullScore.extraPractice.solution)).not.toBeVisible();
        fireEvent.click(screen.getByText("Show the solution"));
        expect(screen.getByText(fullScore.extraPractice.solution)).toBeVisible();
        expect(score).toHaveTextContent("Result · Correct");
        expect(screen.queryByRole("button")).toBeNull();
      }
      expect(restored).toHaveBeenCalledOnce();
      expect(submit).toHaveBeenCalledOnce();
      expect(complete).toHaveBeenCalledOnce();
      expect(fetchReceipt).toHaveBeenCalledTimes(2);
    } finally {
      fetchReceipt.mockRestore();
    }
  });

  it.each([
    ["guided", {}],
    ["correction", { attemptNumber: 2 }],
    ["missing attempt", { attemptNumber: undefined }],
    ["partial", { score: 1 }],
    ["conflicting", { parts: receipt.parts }],
    ["unscored", { score: 0, maxScore: 0 }],
    ["changed", { readOnly: true }],
    ["superseded", { superseded: true }],
    ["follow-up", { followUp: { parts: receipt.parts, review: "constant" } }],
  ] as const)("omits the first-answer paper problem for %s results", async (kind, change) => {
    const result = { ...fullScore, ...change };
    render(
      <Lesson11PracticeActivity
        activityId="one"
        mode={kind === "guided" ? "guided" : "practice"}
        fields={fields}
        onSubmit={vi.fn().mockResolvedValue(result)}
      />,
    );
    fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText(/^Result · /)).toHaveTextContent(
      outcomeText(result.score, result.maxScore),
    );
    expect(screen.queryByText(fullScore.extraPractice.problem)).toBeNull();
    expect(screen.queryByText(fullScore.extraPractice.solution)).toBeNull();
  });

  it.each(["written", "interactive"])(
    "keeps the %s check available after a full correction without changing either score",
    async (kind) => {
      const submit = vi.fn();
      const fixed = {
        answers: { first: "7", second: "5" },
        parts: receipt.parts.map((part) => ({ ...part, isCorrect: true })),
        score: 2,
        maxScore: 2,
        comparison: {
          attempt: 3,
          firstScore: 1,
          currentScore: 2,
          maxScore: 2,
          parts: [
            {
              partId: "second",
              label: "Second answer",
              firstCorrect: false,
              currentCorrect: true,
              firstAnswer: "4",
              currentAnswer: "5",
            },
          ],
        },
        followUp: {
          parts: receipt.parts,
          ...(kind === "written"
            ? {
                writtenReview: {
                  partId: "second",
                  step: "Second answer",
                  question: "Find the midpoint of 2 and 8.",
                  explanation: "The mean of the inputs is 5.",
                  problem: "Find the axis of y = (x − 7)².",
                  solution: "The square is zero at x = 7.",
                },
              }
            : { review: "constant" }),
        },
      };
      const load = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(new Response(JSON.stringify({ receipt: fixed })));
      try {
        render(
          <Lesson11PracticeActivity
            activityId="one"
            mode="practice"
            fields={fields}
            onSubmissionRestored={vi.fn()}
            onSubmit={submit}
          />,
        );
        expect(await screen.findByText("Result · Correct")).toBeVisible();
        const table = within(screen.getByRole("table", { name: "Compare attempts" }));
        expect(
          table.getByRole("columnheader", { name: "Attempt 1 · Partly correct" }),
        ).toBeVisible();
        expect(table.getByRole("columnheader", { name: "Attempt 3 · Correct" })).toBeVisible();
        expect(table.getByRole("rowheader", { name: "Second answer" })).toBeVisible();
        expect(table.getByRole("cell", { name: "Not correct 4" })).toBeVisible();
        expect(table.getByRole("cell", { name: "Correct 5" })).toBeVisible();
        const summary = screen.getByText("Practice with a different problem");
        expect(summary.closest("details")).not.toHaveAttribute("open");
        fireEvent.click(summary);
        if (kind === "written") {
          expect(screen.getByText("Find the axis of y = (x − 7)².")).toBeVisible();
          expect(screen.getByText("The square is zero at x = 7.")).not.toBeVisible();
        } else {
          fireEvent.change(screen.getByLabelText("Value of c"), { target: { value: "25" } });
          fireEvent.click(screen.getByRole("button", { name: "Check step" }));
          expect(screen.getByText("Try another quadratic")).toBeVisible();
        }
        expect(screen.getByText("Result · Correct")).toBeVisible();
        expect(screen.queryByRole("button", { name: "Correct my answers" })).toBeNull();
        expect(submit).not.toHaveBeenCalled();
      } finally {
        load.mockRestore();
      }
    },
  );

  it("shows a written check only after scoring and keeps both keys closed", async () => {
    const writtenReview = {
      partId: "axis",
      step: "Axis of symmetry",
      question: "Find the midpoint of 2 and 8.",
      explanation: "The mean of the inputs is 5.",
      problem: "Find the axis of y = (x − 7)².",
      solution: "The square is zero at x = 7.",
    };
    const submit = vi.fn().mockResolvedValue({ ...receipt, writtenReview });
    render(
      <Lesson11PracticeActivity
        activityId="one"
        mode="practice"
        fields={fields}
        onSubmit={submit}
      />,
    );
    expect(screen.queryByText(writtenReview.question)).toBeNull();
    fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText(writtenReview.question)).toBeVisible();
    expect(screen.getByText(writtenReview.step)).toBeVisible();
    expect(screen.getByText(writtenReview.problem)).toBeVisible();
    for (const key of [writtenReview.explanation, writtenReview.solution]) {
      const answer = screen.getByText(key);
      expect(answer).not.toBeVisible();
      fireEvent.click(answer.closest("details")!.querySelector("summary")!);
      expect(answer).toBeVisible();
    }
    expect(screen.getByText("Result · Partly correct")).toBeVisible();
    expect(submit).toHaveBeenCalledTimes(1);
  });

  it("checks the specific prerequisite and returns to a fresh problem without new credit", async () => {
    const submit = vi.fn().mockResolvedValue({ ...receipt, review: "constant" });
    render(
      <Lesson11PracticeActivity
        activityId="one"
        mode="practice"
        fields={fields}
        onSubmit={submit}
      />,
    );
    expect(screen.queryByText("Check the constant")).toBeNull();
    fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByText("Check the constant")).toBeVisible();
    const input = screen.getByLabelText("Value of c");
    const check = screen.getByRole("button", { name: "Check step" });
    fireEvent.change(input, { target: { value: "5" } });
    fireEvent.click(check);
    expect(screen.getByText(/Square half/)).toBeVisible();
    expect(input).toHaveFocus();
    expect(input).toHaveAccessibleDescription(/Square half/);
    const practice = within(screen.getByRole("region", { name: "Extra practice" }));
    for (const value of ["5", "10/2", "1/0"]) {
      fireEvent.change(input, { target: { value } });
      fireEvent.click(check);
      expect(practice.queryByText(/25/)).toBeNull();
    }
    expect(practice.getByRole("status")).toHaveTextContent("Enter a number or a fraction.");
    fireEvent.change(input, { target: { value: "100" } });
    fireEvent.click(check);
    expect(practice.getByRole("status")).toHaveTextContent("−10 ÷ 2 = −5. Then (−5)² = 25.");
    expect(practice.queryByText(/Try another quadratic/)).toBeNull();
    fireEvent.change(input, { target: { value: "25" } });
    fireEvent.click(check);
    expect(screen.getByText("Try another quadratic")).toBeVisible();
    expect(practice.queryByText(/25/)).toBeNull();
    for (const [label, value] of [
      ["Number added to both sides", "4"],
      ["Coefficient of x after division", "-4"],
      ["Constant after division", "11"],
      ["Signed term p", "-2"],
      ["Right side of the squared equation", "-7"],
      ["Real part", "2"],
      ["Positive radicand", "7"],
      ["Positive imaginary coefficient", "1"],
      ["Negative imaginary coefficient", "-1"],
    ]) {
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    }
    fireEvent.click(screen.getByRole("button", { name: "Check solution" }));
    expect(screen.getByText(/Both roots are correct/)).toBeVisible();
    expect(screen.getByText("Result · Partly correct")).toBeVisible();
    expect(submit).toHaveBeenCalledOnce();
  });

  it("checks another missed step without replacing the retry or changing the score", async () => {
    const submit = vi.fn().mockResolvedValue({
      ...receipt,
      parts: receipt.parts.map((part) => ({ ...part, isCorrect: false })),
      score: 0,
      review: "constant",
      otherReviews: ["imaginary", "branches"],
    });
    render(
      <Lesson11PracticeActivity
        activityId="one"
        mode="practice"
        fields={fields}
        onSubmit={submit}
      />,
    );
    for (const field of fields)
      fireEvent.change(screen.getByLabelText(field.label), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    const panel = within(await screen.findByRole("region", { name: "Extra practice" }));
    expect(panel.queryByText(reviewChecks.imaginary.title)).toBeNull();
    fireEvent.change(panel.getByLabelText("Value of c"), { target: { value: "25" } });
    fireEvent.click(panel.getByRole("button", { name: "Check step" }));
    const start = panel.getByLabelText("Number added to both sides");
    expect(panel.getByLabelText("Coefficient of x after division")).toHaveFocus();
    fireEvent.change(start, { target: { value: "4" } });
    expect(panel.getByText(/One error can affect later answers/)).toBeVisible();
    expect(panel.getByText(reviewChecks.imaginary.prompt)).not.toBeVisible();
    fireEvent.click(panel.getByText(reviewChecks.imaginary.title));
    const extra = within(panel.getByRole("region", { name: reviewChecks.imaginary.title }));
    const unit = extra.getByLabelText("Value of i²");
    fireEvent.change(extra.getByLabelText("Value of k"), { target: { value: "2" } });
    fireEvent.change(extra.getByLabelText("Value of r"), { target: { value: "3" } });
    for (const value of ["1", "0", "-1"]) {
      fireEvent.change(unit, { target: { value } });
      fireEvent.keyDown(unit, { key: "Enter" });
      if (value === "1") {
        expect(unit).toHaveFocus();
        expect(extra.getByRole("status")).not.toHaveTextContent("i² = −1");
      }
      if (value === "0") expect(extra.getByRole("status")).toHaveTextContent("i² = −1");
    }
    expect(extra.getByText("Correct. Continue with the new problem.")).toBeVisible();
    expect(start).toHaveValue("4");
    expect(panel.getByText(reviewChecks.branches.prompt)).not.toBeVisible();
    for (const [label, value] of [
      ["Coefficient of x after division", "-4"],
      ["Constant after division", "11"],
      ["Signed term p", "-2"],
      ["Right side of the squared equation", "-7"],
      ["Real part", "2"],
      ["Positive radicand", "7"],
      ["Positive imaginary coefficient", "1"],
      ["Negative imaginary coefficient", "-1"],
    ])
      fireEvent.change(panel.getByLabelText(label), { target: { value } });
    fireEvent.click(panel.getByRole("button", { name: "Check solution" }));
    expect(panel.getByText(/Both roots are correct/)).toBeVisible();
    expect(panel.getByText(reviewChecks.imaginary.title)).toBeVisible();
    expect(extra.getByText("Correct.")).toBeVisible();
    expect(screen.getByText("Result · Not correct yet")).toBeVisible();
    expect(submit).toHaveBeenCalledOnce();
  });

  it("shows how to halve the signed coefficient before asking for the constant", () => {
    render(
      <LessonPracticeReview
        step="constant"
        parts={[{ ...receipt.parts[0], partId: "binomial" }]}
      />,
    );
    const check = screen.getByRole("button", { name: "Check step" });
    const half = screen.getByLabelText("Signed half");
    for (const value of ["5", "-10"]) {
      fireEvent.change(half, { target: { value } });
      fireEvent.click(check);
    }
    expect(screen.getByRole("status")).toHaveTextContent("−10 ÷ 2 = −5");
    expect(screen.queryByText(/25/)).toBeNull();
    fireEvent.change(half, { target: { value: "-5" } });
    fireEvent.click(check);
    expect(screen.getByLabelText("Value of c")).toHaveFocus();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("checks one field at a time and keeps the imaginary unit separate from the radical", () => {
    render(<LessonPracticeReview step="imaginary" parts={receipt.parts} />);
    const check = screen.getByRole("button", { name: "Check step" });
    const enter = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    enter("Value of k", "4");
    enter("Value of r", "4");
    for (const value of ["1", "0"]) {
      enter("Value of i²", value);
      fireEvent.click(check);
    }
    expect(screen.getByRole("status")).toHaveTextContent("i² = −1");
    expect(screen.getByRole("status")).not.toHaveTextContent(/√3|square factor/);
    enter("Value of i²", "-1");
    fireEvent.click(check);
    expect(screen.getByRole("status")).not.toHaveTextContent(/i²|k = 2/);
    expect(screen.getByLabelText("Value of k")).toHaveFocus();
    enter("Value of k", "6");
    fireEvent.click(check);
    expect(screen.getByRole("status")).toHaveTextContent("√4 = 2");
    expect(screen.getByRole("status")).not.toHaveTextContent(/r = 3/);
    enter("Value of k", "2");
    fireEvent.click(check);
    expect(screen.getByLabelText("Value of r")).toHaveFocus();
    enter("Value of r", "6");
    fireEvent.click(check);
    expect(screen.getByRole("status")).toHaveTextContent("12 ÷ 4 = 3");
    enter("Value of r", "3");
    fireEvent.click(check);
    expect(screen.getByText("Try another quadratic")).toBeVisible();
    expect(screen.getByLabelText("Coefficient of x after division")).toHaveFocus();
  });

  it("explains a missed ratio only after two different answers for that ratio", () => {
    render(<LessonPracticeReview step="graphCosineFromRatio" parts={receipt.parts} />);
    const check = screen.getByRole("button", { name: "Check step" });
    const leg = screen.getByLabelText("Adjacent leg");
    const ratio = screen.getByLabelText("Cosine");
    fireEvent.change(ratio, { target: { value: "5/13" } });
    for (const value of ["PQ", "QR"]) {
      fireEvent.change(leg, { target: { value } });
      fireEvent.click(check);
    }
    expect(screen.getByRole("status")).toHaveTextContent("Adjacent leg → PR");
    expect(screen.queryByText(/12\/13/)).toBeNull();
    fireEvent.change(leg, { target: { value: "PR" } });
    fireEvent.click(check);
    expect(screen.queryByText(/12\/13/)).toBeNull();
    fireEvent.change(ratio, { target: { value: "13/12" } });
    fireEvent.click(check);
    expect(screen.getByRole("status")).toHaveTextContent("Cosine → 12/13");
    expect(screen.getByRole("status")).not.toHaveTextContent("0.923");
  });

  it("gives an exact fraction on the retry and does not finish until it is corrected", () => {
    render(<LessonPracticeReview step="fnFraction" parts={receipt.parts} />);
    const enter = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    enter("Denominator", "243");
    enter("Exact fraction", "1/243");
    fireEvent.click(screen.getByRole("button", { name: "Check step" }));
    const check = screen.getByRole("button", { name: "Check solution" });
    enter("Reciprocal form", "1/(27^(4/3))");
    enter("Radical form", "1/(∛27)⁴");
    enter("Value of the root", "3");
    enter("Denominator after raising the root to a power", "81");
    for (const value of ["81", "1/27"]) {
      enter("Exact fraction", value);
      fireEvent.click(check);
    }
    expect(screen.getByRole("status")).toHaveTextContent("Exact fraction → 1/81");
    expect(screen.getByRole("status")).not.toHaveTextContent("0.012");
    expect(check).toBeEnabled();
    enter("Exact fraction", "1/81");
    fireEvent.click(check);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("heading")).toHaveTextContent("The cube root of 27 is 3.");
  });

  it("offers a domain check for a scored domain miss without a second submission", async () => {
    const submit = vi.fn().mockResolvedValue({ ...receipt, review: "fnLinearDomain" });
    render(
      <Lesson11PracticeActivity
        activityId="inverse"
        mode="practice"
        fields={fields}
        onSubmit={submit}
      />,
    );
    for (const field of fields)
      fireEvent.change(screen.getByLabelText(field.label), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    const review = within(await screen.findByRole("region", { name: "Extra practice" }));
    expect(review.getByText(/real domain/i)).toBeVisible();
    expect(review.getByRole("button", { name: "Check step" })).toBeDisabled();
    const enter = (label: string, value: string) =>
      fireEvent.change(review.getByLabelText(label), { target: { value } });
    enter("Domain of f(x) = 7x − 2", "Positive numbers");
    enter("Domain of g(x) = x/7 + 1", "All real numbers");
    fireEvent.click(review.getByRole("button", { name: "Check step" }));
    expect(review.getByRole("status")).toHaveTextContent(/fixed nonzero number/);
    enter("Domain of f(x) = 7x − 2", "All real numbers");
    fireEvent.click(review.getByRole("button", { name: "Check step" }));
    expect(review.getByRole("heading")).toHaveTextContent("Test another pair of functions");
    for (const [label, value] of [
      ["Domain of f", "All real numbers"],
      ["Domain of g", "All real numbers"],
      ["Coefficient m in f(g(x))", "1"],
      ["Constant b in f(g(x))", "0"],
      ["Coefficient m in g(f(x))", "1"],
      ["Constant b in g(f(x))", "0"],
      ["Are the functions inverses?", "Yes"],
    ])
      enter(label, value);
    fireEvent.click(review.getByRole("button", { name: "Check solution" }));
    expect(review.getByRole("heading")).toHaveTextContent(
      "Both compositions return x for every real input.",
    );
    expect(screen.getByText("Result · Partly correct")).toBeVisible();
    expect(submit).toHaveBeenCalledOnce();
  });

  it("asks for teacher help when the saved exercise no longer matches the answer key", async () => {
    const warning =
      "This exercise does not match the answer key. Ask your teacher to check the lesson.";
    const submit = vi.fn().mockRejectedValue(new Error(warning));
    const complete = vi.fn();
    render(
      <Lesson11PracticeActivity
        activityId="one"
        mode="practice"
        fields={fields}
        onSubmit={submit}
        onComplete={complete}
      />,
    );
    fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(warning);
    expect(screen.queryByRole("button", { name: "Retry submission" })).not.toBeInTheDocument();
    expect(screen.getByLabelText("First answer")).toHaveValue("7");
    expect(complete).not.toHaveBeenCalled();
  });

  it.each(["guided", "practice"] as const)(
    "keeps a stale %s correction on screen without replacing a newer grade",
    async (mode) => {
      const load = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(Response.json({ receipt: { ...receipt, attemptNumber: 3 } }));
      try {
        const warning =
          "A newer answer is saved. This response was not saved. Reload the lesson to see the latest result.";
        const submit = vi
          .fn()
          .mockRejectedValueOnce(new Error("offline"))
          .mockRejectedValueOnce(new Error(warning));
        const complete = vi.fn();
        render(
          <Lesson11PracticeActivity
            activityId="one"
            mode={mode}
            fields={fields}
            onSubmissionRestored={vi.fn()}
            onSubmit={submit}
            onComplete={complete}
          />,
        );
        fireEvent.click(await screen.findByRole("button", { name: "Correct my answers" }));
        fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "12" } });
        fireEvent.click(screen.getByRole("button", { name: "Submit" }));
        fireEvent.click(await screen.findByRole("button", { name: "Retry submission" }));
        expect(await screen.findByRole("alert")).toHaveTextContent(warning);
        expect(submit.mock.calls[0][0].attemptNumber).toBe(4);
        expect(submit.mock.calls[1]).toEqual(submit.mock.calls[0]);
        expect(screen.getByLabelText("Second answer")).toHaveValue("12");
        expect(screen.queryByRole("button", { name: "Retry submission" })).toBeNull();
        expect(screen.getByRole("button", { name: "Submit" })).toBeDisabled();
        expect(complete).not.toHaveBeenCalled();
      } finally {
        load.mockRestore();
      }
    },
  );

  it("identifies an older retry at the score and directs the student to reload", async () => {
    const load = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ receipt: null }));
    try {
      const submit = vi
        .fn()
        .mockRejectedValueOnce(new Error("Lost response"))
        .mockResolvedValueOnce({ ...receipt, readOnly: true, superseded: true });
      render(
        <Lesson11PracticeActivity
          activityId="one"
          mode="guided"
          fields={fields}
          onSubmissionRestored={vi.fn()}
          onSubmit={submit}
        />,
      );
      fireEvent.change(await screen.findByLabelText("First answer"), { target: { value: "7" } });
      fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      fireEvent.click(await screen.findByRole("button", { name: "Retry submission" }));
      const score = await screen.findByRole("status");
      expect(score).toHaveTextContent(/Result · Partly correct.*newer answer.*reload the lesson/i);
      expect(score).toHaveFocus();
      expect(screen.getByLabelText("Second answer")).toHaveValue("4");
      expect(screen.getByLabelText("Second answer")).toBeDisabled();
      expect(screen.queryByText(/answer key/i)).toBeNull();
      expect(screen.queryByRole("button", { name: "Correct my answers" })).toBeNull();
      expect(screen.queryByRole("button", { name: "Submit" })).toBeNull();
      expect(submit.mock.calls[1]).toEqual(submit.mock.calls[0]);
    } finally {
      load.mockRestore();
    }
  });

  it("shows saved text that has no matching radio or select option", async () => {
    const answers = { first: "negative time", second: "None" };
    const load = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ receipt: { ...receipt, answers, readOnly: true } }));
    try {
      const restored = vi.fn();
      render(
        <Lesson11PracticeActivity
          activityId="one"
          mode="practice"
          fields={[
            { ...fields[0], options: ["The time from the start cannot be negative", "Other"] },
            { ...fields[1], options: ["one", "none"] },
          ]}
          onSubmissionRestored={restored}
          onSubmit={vi.fn()}
        />,
      );
      expect(await screen.findByText("Result · Partly correct")).toBeVisible();
      expect(screen.getByLabelText("First answer")).toHaveTextContent("negative time");
      expect(screen.getByLabelText("Second answer")).toHaveTextContent("None");
      expect(screen.queryByRole("radio")).toBeNull();
      expect(screen.queryByRole("combobox")).toBeNull();
      expect(restored).toHaveBeenCalledOnce();
      expect(load).toHaveBeenCalledOnce();
    } finally {
      load.mockRestore();
    }
  });

  it("shows a saved grade without offering a correction when the exercise has changed", async () => {
    const load = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ receipt: { ...receipt, readOnly: true } })),
      );
    try {
      render(
        <Lesson11PracticeActivity
          activityId="one"
          mode="practice"
          fields={fields}
          onSubmissionRestored={vi.fn()}
          onSubmit={vi.fn()}
        />,
      );
      expect(await screen.findByText("Result · Partly correct")).toBeVisible();
      expect(screen.getByLabelText("Second answer")).toHaveValue("4");
      expect(screen.getByLabelText("Second answer")).toBeDisabled();
      expect(screen.getByText(/does not match the answer key/i)).toBeVisible();
      expect(screen.queryByRole("button", { name: "Correct my answers" })).toBeNull();
      expect(screen.queryByRole("button", { name: "Submit" })).toBeNull();
    } finally {
      load.mockRestore();
    }
  });

  it("prompts a student to rerun the calculator for a restored correction until it is ready", async () => {
    const load = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ receipt: { ...receipt, answers: { first: "1, 3, 5", second: "4" } } }),
        ),
      );
    try {
      render(
        <Lesson11PracticeActivity
          activityId="one"
          mode="practice"
          fields={fields}
          populationStatistics={[{ id: "first", label: "Scores" }]}
          onSubmissionRestored={vi.fn()}
          onSubmit={vi.fn()}
        />,
      );
      const correct = await screen.findByRole("button", { name: "Correct my answers" });
      expect(screen.getByLabelText("Scores")).toHaveAccessibleDescription("Correct");
      expect(screen.getByText("Correct").querySelector('svg[aria-hidden="true"]')).toBeVisible();
      fireEvent.click(correct);
      const submit = screen.getByRole("button", { name: "Submit" });
      fireEvent.click(submit);
      expect(screen.getByRole("alert")).toHaveTextContent("Complete these parts.");
      expect(screen.getByText(/run the calculator again/i)).toBeVisible();
      fireEvent.click(screen.getByRole("button", { name: "Run 1-Var Stats for Scores" }));
      expect(screen.queryByText(/run the calculator again/i)).toBeNull();
      expect(submit).toBeEnabled();
    } finally {
      load.mockRestore();
    }
  });

  it.each(["guided", "practice"] as const)(
    "lets a student correct a restored %s response and save a distinct attempt",
    async (mode) => {
      const load = vi
        .spyOn(globalThis, "fetch")
        .mockResolvedValueOnce(new Response(JSON.stringify({ receipt })));
      try {
        const fixed = {
          ...receipt,
          answers: { first: "7", second: "5" },
          parts: receipt.parts.map((part) => ({ ...part, isCorrect: true })),
          score: 2,
        };
        const submit = vi
          .fn()
          .mockRejectedValueOnce(new Error("Save failed"))
          .mockResolvedValue(fixed);
        render(
          <Lesson11PracticeActivity
            activityId="one"
            mode={mode}
            fields={fields}
            onSubmissionRestored={vi.fn()}
            onSubmit={submit}
          />,
        );
        const restoredScore = await screen.findByText("Result · Partly correct");
        expect(restoredScore).toBeVisible();
        expect(restoredScore).not.toHaveFocus();
        expect(screen.queryByRole("button", { name: "Submit" })).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "Correct my answers" }));
        expect(screen.getByLabelText("First answer")).toHaveValue("7");
        expect(screen.getByLabelText("Second answer")).toHaveValue("4");
        expect(screen.getByLabelText("Second answer")).toHaveFocus();
        expect(screen.getByLabelText("Second answer")).toBeEnabled();
        expect(screen.queryByText("Not correct")).toBeNull();
        expect(screen.getByText(/Previous result · Partly correct/)).toBeVisible();
        expect(screen.queryByText(/teacher can see both attempts/i)).toBeNull();
        expect(screen.queryByText(/run the calculator again/i)).toBeNull();
        expect(submit).not.toHaveBeenCalled();
        fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "5" } });
        fireEvent.click(screen.getByRole("button", { name: "Submit" }));
        const retry = await screen.findByRole("button", { name: "Retry submission" });
        expect(screen.getByLabelText("Second answer")).toBeDisabled();
        fireEvent.click(retry);
        expect(await screen.findByText("Result · Correct")).toBeVisible();
        expect(screen.queryByRole("button", { name: "Submit" })).toBeNull();
        expect(submit.mock.calls[0][0]).toMatchObject({
          answers: fixed.answers,
          mode: mode === "guided" ? "guided_practice" : "independent_practice",
        });
        expect(submit.mock.calls[1][0]).toBe(submit.mock.calls[0][0]);
        expect(screen.queryByRole("button", { name: "Correct my answers" })).toBeNull();
        expect(load).toHaveBeenCalledTimes(1);
      } finally {
        load.mockRestore();
      }
    },
  );

  it("returns to the original task after help and clears the previous request and review", async () => {
    const load = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ receipt: null })));
    try {
      const submit = vi
        .fn()
        .mockResolvedValueOnce({ ...receipt, review: "half" })
        .mockResolvedValueOnce({
          ...receipt,
          answers: { first: "7", second: "6" },
          review: "constant",
        });
      render(
        <Lesson11PracticeActivity
          activityId="one"
          mode="practice"
          fields={fields}
          onSubmissionRestored={vi.fn()}
          onSubmit={submit}
        />,
      );
      await screen.findByRole("button", { name: "Submit" });
      await waitFor(() => expect(screen.getByLabelText("Second answer")).toBeEnabled());
      for (const [k, v] of [
        ["First answer", "7"],
        ["Second answer", "4"],
      ])
        fireEvent.change(screen.getByLabelText(k), { target: { value: v } });
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      expect(await screen.findByRole("region", { name: "Extra practice" })).toBeVisible();
      fireEvent.click(screen.getByRole("button", { name: "Correct my answers" }));
      expect(screen.queryByRole("region", { name: "Extra practice" })).toBeNull();
      fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "6" } });
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      expect(await screen.findByRole("region", { name: "Extra practice" })).toBeVisible();
      expect(submit.mock.calls.map(([item]) => item.answers.second)).toEqual(["4", "6"]);
      expect(screen.getByRole("button", { name: "Correct my answers" })).toBeEnabled();
    } finally {
      load.mockRestore();
    }
  });

  it("preserves the first submission when the save fails", async () => {
    const submit = vi
      .fn()
      .mockRejectedValueOnce(new Error("Save failed"))
      .mockResolvedValue(receipt);
    const complete = vi.fn();
    render(
      <Lesson11PracticeActivity
        activityId="one"
        mode="practice"
        fields={fields}
        onSubmit={submit}
        onComplete={complete}
      />,
    );
    fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
    fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("We could not save your responses.");
    expect(complete).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Retry submission" }));
    expect(await screen.findByText("Result · Partly correct")).toBeVisible();
    expect(submit.mock.calls[1]?.[0]).toBe(submit.mock.calls[0]?.[0]);
    expect(complete).toHaveBeenCalledOnce();
  });

  it("collects a selected answer and a required written response", async () => {
    const answer = "Would you use the exercise room?";
    const submit = vi.fn().mockResolvedValue({
      answers: { method: "Systematic", question: answer },
      parts: [{ partId: "method", isCorrect: true }],
      score: 1,
      maxScore: 1,
    });
    render(
      <Lesson11PracticeActivity
        activityId="survey-design"
        mode="guided"
        fields={[
          { id: "method", label: "Sampling method", options: ["Cluster", "Systematic"] },
          { id: "question", label: "Write a question", reviewText: true },
        ]}
        onSubmit={submit}
      />,
    );

    const button = screen.getByRole("button", { name: "Submit" });
    fireEvent.change(screen.getByRole("combobox", { name: "Sampling method" }), {
      target: { value: "Systematic" },
    });
    fireEvent.click(button);
    expect(screen.getByRole("alert")).toHaveTextContent("Complete these parts.");
    fireEvent.change(screen.getByLabelText("Write a question"), { target: { value: answer } });
    fireEvent.click(button);

    expect(await screen.findByText("Result · Correct")).toBeVisible();
    expect(screen.getByLabelText("Write a question")).toHaveValue(answer);
    expect(screen.getByText("Written response saved.")).toBeVisible();
    expect(screen.queryByText("Not correct")).not.toBeInTheDocument();
  });

  it.each(["7", 7])("restores the original response %j for the same activity", async (first) => {
    const fetchReceipt = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({ receipt: { ...receipt, answers: { ...receipt.answers, first } } }),
        ),
      );
    try {
      const restored = vi.fn();
      render(
        <Lesson11PracticeActivity
          activityId="one"
          mode="practice"
          fields={fields}
          onSubmissionRestored={restored}
        />,
      );
      expect(await screen.findByText("Result · Partly correct")).toBeVisible();
      expect(screen.getByLabelText("First answer")).toHaveValue("7");
      expect(screen.getByLabelText("Second answer")).toHaveValue("4");
      expect(screen.getByLabelText("First answer")).toBeDisabled();
      expect(restored).toHaveBeenCalledOnce();
      expect(fetchReceipt).toHaveBeenCalledWith("/api/activities/submit?activityId=one");
    } finally {
      fetchReceipt.mockRestore();
    }
  });
});

describe("Lesson 1.6 extra practice", () => {
  const cases = [
    [
      "discriminant",
      "center",
      "Check the discriminant",
      [
        ["b²", "4"],
        ["4ac", "-48"],
        ["Discriminant D", "52"],
      ],
    ],
    ["negate", "center", "Check the sign of −b", [["Value of −b", "7"]]],
    [
      "denominator",
      "positive-imaginary-root",
      "Check the denominator",
      [
        ["Coefficient a", "-3"],
        ["Value of 2a", "-6"],
      ],
    ],
    [
      "radical",
      "center",
      "Simplify the radical",
      [
        ["Largest square factor", "36"],
        ["Factor m", "6"],
        ["Radicand r", "5"],
      ],
    ],
    [
      "radical",
      "positive-imaginary-root",
      "Simplify the radical",
      [
        ["Largest square factor", "36"],
        ["Factor m", "6"],
        ["Radicand r", "5"],
      ],
    ],
    ["quotient", "positive-imaginary-root", "Divide the first term", [["Value of p", "-7/4"]]],
    [
      "rootCoefficients",
      "center",
      "Check both coefficients",
      [
        ["Positive k", "3/4"],
        ["Negative k", "-3/4"],
      ],
    ],
    [
      "rootCoefficients",
      "positive-imaginary-root",
      "Check both coefficients",
      [
        ["Positive k", "3/4"],
        ["Negative k", "-3/4"],
      ],
    ],
    [
      "realCount",
      "square-count",
      "Count the distinct real roots",
      [
        ["D = 0", "1"],
        ["D = −12", "0"],
        ["D = 25", "2"],
        ["D = 13", "2"],
      ],
    ],
    [
      "rootType",
      "square-count",
      "Classify the roots",
      [
        ["D = 0", "One repeated rational root"],
        ["D = −12", "Two nonreal conjugates"],
        ["D = 25", "Two distinct rational roots"],
        ["D = 13", "Two irrational real roots"],
      ],
    ],
  ] as const;
  it.each(cases)(
    "checks %s and returns to %s without additional credit",
    async (review, marker, title, answers) => {
      const submit = vi.fn().mockResolvedValue({
        ...receipt,
        review,
        parts: [
          { partId: marker, isCorrect: true },
          { partId: marker === "square-count" ? "nonsquare-type" : "second", isCorrect: false },
        ],
      });
      const complete = vi.fn();
      render(
        <Lesson11PracticeActivity
          activityId="one"
          mode="practice"
          fields={fields}
          onSubmit={submit}
          onComplete={complete}
        />,
      );
      fireEvent.change(screen.getByLabelText("First answer"), { target: { value: "7" } });
      fireEvent.change(screen.getByLabelText("Second answer"), { target: { value: "4" } });
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      const panel = within(await screen.findByRole("region", { name: "Extra practice" }));
      expect(panel.getByText(title)).toBeVisible();
      if (review === "radical") {
        expect(panel.getByText(marker === "center" ? /√180/ : /√\(−180\)/)).toBeVisible();
      }
      const check = panel.getByRole("button", { name: "Check step" });
      expect(check).toBeDisabled();
      const enter = (label: string, value: string) =>
        fireEvent.change(panel.getByLabelText(label), { target: { value } });
      for (const [label, value] of answers) enter(label, value);
      for (const [label, value] of answers) {
        const incorrect =
          review === "rootType"
            ? value === "Two nonreal conjugates"
              ? "Two distinct rational roots"
              : "Two nonreal conjugates"
            : "9";
        enter(label, incorrect);
        fireEvent.click(check);
        expect(panel.getByRole("status")).toBeVisible();
        expect(panel.getByText(title)).toBeVisible();
        enter(label, value);
      }
      fireEvent.click(check);
      const nonreal = marker === "positive-imaginary-root";
      const classify = marker === "square-count";
      const solve = panel.getByRole("button", { name: "Check solution" });
      expect(solve).toBeDisabled();
      if (classify) {
        expect(panel.getByText(/2x² − 6x \+ 1 = 0/)).toBeVisible();
        enter("Discriminant D", "28");
        enter("Number of distinct real roots", "2");
        enter("Root type", "Two distinct rational roots");
      } else {
        expect(panel.getByText(nonreal ? /4x² \+ 6x \+ 5 = 0/ : /2x² − 6x − 5 = 0/)).toBeVisible();
        enter("Discriminant D", nonreal ? "-44" : "76");
        enter("Value of −b", nonreal ? "-6" : "6");
        enter("Value of 2a", nonreal ? "8" : "4");
        enter("Factor m", "2");
        enter("Radicand r", nonreal ? "11" : "19");
        enter("Value of p", nonreal ? "-3/4" : "3/2");
        enter("Positive k", nonreal ? "1/4" : "1/2");
        enter("Negative k", nonreal ? "1/4" : "1/2");
      }
      fireEvent.click(solve);
      expect(panel.getByRole("status")).toBeVisible();
      if (classify) enter("Root type", "Two irrational real roots");
      else enter("Negative k", nonreal ? "-1/4" : "-1/2");
      fireEvent.click(solve);
      expect(
        panel.getByText(
          classify
            ? /28.*two irrational real roots/
            : nonreal
              ? /−3\/4 ± i√11\/4/
              : /3\/2 ± √19\/2/,
        ),
      ).toBeVisible();
      expect(screen.getByText("Result · Partly correct")).toBeVisible();
      expect(submit).toHaveBeenCalledOnce();
      expect(complete).toHaveBeenCalledOnce();
    },
  );

  it("rechecks each missed discriminant case once, even when the saved parts are reversed", () => {
    render(
      <LessonPracticeReview
        step="realCount"
        parts={[
          { partId: "negative-type", isCorrect: false },
          { partId: "negative-count", isCorrect: false },
          { partId: "zero-count", isCorrect: false },
          { partId: "nonsquare-d", isCorrect: true },
          { partId: "square-count", isCorrect: false },
        ]}
      />,
    );
    const enter = (label: string, value: string) =>
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    for (const [label, value] of reviewChecks.realCount.fields) enter(label, String(value));
    fireEvent.click(screen.getByRole("button", { name: "Check step" }));
    expect(screen.getAllByRole("combobox")).toHaveLength(3);
    expect(screen.queryByText(/2x² − 6x \+ 1 = 0/)).toBeNull();
    const solve = screen.getByRole("button", { name: "Check solution" });
    const cases = [
      ["2x² − 7x + 3 = 0", "25", "2", "Two distinct rational roots"],
      ["2x² − 12x + 18 = 0", "0", "1", "One repeated rational root"],
      ["3x² + 4x + 5 = 0", "-44", "0", "Two nonreal conjugates"],
    ];
    for (const [equation, d, count, type] of cases) {
      expect(solve).toBeDisabled();
      enter(equation + " · Discriminant D", d);
      enter(equation + " · Number of distinct real roots", count);
      enter(equation + " · Root type", type);
    }
    const last = cases[2][0] + " · Number of distinct real roots";
    enter(last, "2");
    fireEvent.click(solve);
    expect(screen.getByLabelText(last)).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent(/sign/);
    enter(last, "0");
    fireEvent.click(solve);
    expect(screen.queryByRole("button")).toBeNull();
    for (const [, , , type] of cases)
      expect(screen.getByRole("heading").textContent?.toLowerCase()).toContain(type.toLowerCase());
  });

  it("restores the classification review and resets the optional check on a mode change", async () => {
    const restored = vi.fn();
    const fetchReceipt = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          receipt: {
            ...receipt,
            review: "discriminant",
            parts: [
              { partId: "square-count", isCorrect: true },
              { partId: "zero-d", isCorrect: false },
            ],
          },
        }),
      ),
    );
    try {
      const props = { activityId: "one", fields, onSubmissionRestored: restored };
      const view = render(<Lesson11PracticeActivity {...props} mode="practice" />);
      expect(await screen.findByText("Check the discriminant")).toBeVisible();
      for (const [label, value] of [
        ["b²", "4"],
        ["4ac", "-48"],
        ["Discriminant D", "52"],
      ]) {
        fireEvent.change(screen.getByLabelText(label), { target: { value } });
      }
      fireEvent.keyDown(screen.getByLabelText("Discriminant D"), { key: "Enter" });
      expect(screen.getByText(/2x² − 12x \+ 18 = 0/)).toBeVisible();
      view.rerender(<Lesson11PracticeActivity {...props} mode="guided" />);
      expect(screen.queryByRole("region", { name: "Extra practice" })).toBeNull();
      expect(screen.queryByText(/2x² − 12x \+ 18 = 0/)).toBeNull();
      expect(restored).toHaveBeenCalledOnce();
      expect(fetchReceipt).toHaveBeenCalledOnce();
    } finally {
      fetchReceipt.mockRestore();
    }
  });
});

describe("Lesson 1.5 completing the square", () => {
  const targets = {
    4: [/x² − 13x \+ c/, { "Signed term p": "-13/2", "Value of c": "169/4" }],
    5: [
      /x² \+ 4x − 21 = 0/,
      {
        "Right side after moving the constant": "21",
        "Number added to both sides": "4",
        "Signed term p": "2",
        "Right side of the squared equation": "25",
        "Root from +√q": "3",
        "Root from −√q": "-7",
        "Original left side at either root": "0",
      },
    ],
    7: [
      /6x² − 5x − 4 = 0/,
      {
        "New coefficient of x": "-5/6",
        "New constant": "-2/3",
        "Signed term p": "-5/12",
        "Number added to both sides": "25/144",
        "Right side of the squared equation": "121/144",
        "Smaller root": "-1/2",
        "Larger root": "4/3",
        "Original left side at the smaller root": "0",
        "Original left side at the larger root": "0",
      },
    ],
    8: [
      /2x² − 8x \+ 22 = 0/,
      {
        "Number added to both sides": "4",
        "Coefficient of x after division": "-4",
        "Constant after division": "11",
        "Signed term p": "-2",
        "Right side of the squared equation": "-7",
        "Real part": "2",
        "Positive radicand": "7",
        "Positive imaginary coefficient": "1",
        "Negative imaginary coefficient": "-1",
      },
    ],
    10: [
      /y = −3x² − 24x − 37/,
      {
        "Number added inside": "16",
        "Adjustment outside": "+48",
        "Vertex x-coordinate h": "-4",
        "Vertex y-coordinate k": "11",
        "Axis x =": "-4",
        Extremum: "Maximum",
        "Extremum value": "11",
      },
    ],
  } as const;
  const half = { "Signed half": "-5" };
  const constant = { "Value of c": "25" };
  const cases = [
    [4, "half", "half", half],
    [4, "constant", "constant", constant],
    [4, "binomial", "binomial", { "Coefficient b": "-8", "Constant c": "16" }],
    [5, "normalized", "move", { "New right side": "-8" }],
    [5, "add", "constant", constant],
    [
      5,
      "root-negative",
      "realBranches",
      {
        "Positive value of u": "4",
        "Negative value of u": "-4",
        "Smaller root": "1",
        "Larger root": "9",
      },
    ],
    [7, "normalized", "divide", { "New coefficient of x": "-3", "New constant": "5" }],
    [7, "square-term", "constant", constant],
    [7, "check-one", "substitute", { "f(−2)": "0", "f(3)": "0", "f(0)": "-6" }],
    [8, "square-term", "constant", constant],
    [8, "radicand", "imaginary", { "Value of i²": "-1", "Value of k": "2", "Value of r": "3" }],
    [10, "square-term", "constant", constant],
    [
      10,
      "vertex-form",
      "vertexForm",
      { "Adjustment outside": "-18", "Value of h": "3", "Value of k": "-13" },
    ],
    [10, "axis", "axis", { "Axis x =": "-5" }],
    [10, "vertex", "vertex", { "Vertex x-coordinate h": "2", "Vertex y-coordinate k": "-9" }],
    [10, "extremum", "extremum", { Extremum: "Minimum" }],
    [10, "extremum-value", "extremumValue", { "Extremum value": "-5" }],
  ] as const;

  it.each(cases)(
    "restores Example %i after a miss on %s and checks %s without credit",
    async (number, miss, review, answers) => {
      const source = lesson15Examples.find((e) => e.number === number)!.independent.fields;
      const parts = source.map(({ id }) => ({ partId: id, isCorrect: id !== miss }));
      const restored = vi.fn();
      const submit = vi.fn();
      const complete = vi.fn();
      const fetchReceipt = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            receipt: {
              answers: Object.fromEntries(
                source.map(({ id, answer }) => [
                  id,
                  id === miss ? "999" : String(Array.isArray(answer) ? answer[0] : answer),
                ]),
              ),
              parts,
              review,
              score: source.length - 1,
              maxScore: source.length,
            },
          }),
        ),
      );
      try {
        render(
          <Lesson11PracticeActivity
            activityId={"math.im3.lesson.1.5.example-" + number + ".independent"}
            fields={source.map(({ id, label }) => ({ id, label }))}
            mode="practice"
            onSubmissionRestored={restored}
            onSubmit={submit}
            onComplete={complete}
          />,
        );
        const panel = within(await screen.findByRole("region", { name: "Extra practice" }));
        function exercise(values: Record<string, string>, name = "Check step") {
          const button = panel.getByRole("button", { name });
          expect(button).toBeDisabled();
          const enter = (label: string, value: string) =>
            fireEvent.change(panel.getByLabelText(label), { target: { value } });
          for (const [label, value] of Object.entries(values)) enter(label, value);
          for (const [label, value] of Object.entries(values)) {
            enter(label, value === "Minimum" ? "Maximum" : value === "Maximum" ? "Minimum" : "999");
            fireEvent.click(button);
            const hint = panel.getByRole("status");
            expect(hint).toBeVisible();
            if (review === "imaginary" && name === "Check step") {
              if (label === "Value of i²") {
                expect(hint).toHaveTextContent(/IM3 Lesson 1\.3/);
                expect(hint).not.toHaveTextContent(/square factor/);
              } else {
                expect(hint).toHaveTextContent(/square factor of 12/);
                expect(hint).not.toHaveTextContent(/IM3 Lesson 1\.3|i²/);
              }
            }
            enter(label, value);
          }
          fireEvent.click(button);
        }
        if (review === "constant" && number !== 8) exercise(half);
        if (number === 8 && review === "constant") {
          expect(panel.getByText(/IM2 Lesson 12\.5/)).toBeVisible();
          expect(panel.getByText(/Find c so that x² − 10x \+ c/)).toBeVisible();
        }
        if (review === "imaginary") {
          expect(panel.queryByText(/IM2 Lesson 12\.5/)).toBeNull();
          expect(panel.getByText(/principal square root of −12/)).toBeVisible();
        }
        exercise(answers);
        const [prompt, retry] = targets[number];
        expect(panel.getByText(prompt)).toBeVisible();
        exercise(retry, "Check solution");
        expect(panel.queryByRole("button")).toBeNull();
        expect(
          screen.getByText("Result · " + outcomeText(source.length - 1, source.length)),
        ).toBeVisible();
        expect(fetchReceipt).toHaveBeenCalledOnce();
        expect(restored).toHaveBeenCalledOnce();
        expect(submit).not.toHaveBeenCalled();
        expect(complete).not.toHaveBeenCalled();
      } finally {
        fetchReceipt.mockRestore();
      }
    },
  );
});

describe("Lesson 8.2 simulation answers", () => {
  it.each([
    [2, "guided"],
    [2, "independent"],
    [3, "guided"],
    [3, "independent"],
  ] as const)("clears only the result fields for a new run in Example %i %s", (example, mode) => {
    const exercise = lesson82Examples[example - 1][mode];
    const { resultBindings, requiredFields } = exercise.probabilitySimulation!;
    const results = new Set(resultBindings.map(({ fieldId }) => fieldId));
    const submit = vi.fn();
    render(
      <Lesson11PracticeActivity
        activityId="simulation"
        mode={mode === "guided" ? "guided" : "practice"}
        {...publicLesson11Practice(exercise)}
        onSubmit={submit}
      />,
    );
    const run = screen.getByRole("button", { name: "Run simulation" });
    const save = screen.getByRole("button", { name: "Submit" });
    const fill = () => {
      for (const field of exercise.fields) {
        const value = String(field.answer);
        if (field.options) fireEvent.click(screen.getByRole("radio", { name: value }));
        else fireEvent.change(screen.getByLabelText(field.label), { target: { value } });
      }
    };
    const cleared = () => {
      for (const field of exercise.fields) {
        if (field.options) {
          const group = screen.getByRole("group", { name: field.label });
          const selected = within(group).queryByRole("radio", { checked: true });
          if (results.has(field.id)) expect(selected).toBeNull();
          else expect(selected).toHaveAttribute("value", String(field.answer));
        } else
          expect(screen.getByLabelText(field.label)).toHaveValue(
            results.has(field.id) ? "" : String(field.answer),
          );
      }
      fireEvent.click(save);
      expect(screen.getByRole("alert")).toHaveTextContent("Complete these parts.");
      expect(submit).not.toHaveBeenCalled();
    };
    fill();
    fireEvent.click(run);
    expect(save).toBeEnabled();
    fireEvent.click(run);
    cleared();
    fill();
    const setup = exercise.fields.find(({ id }) => id === requiredFields[0])!;
    const input = screen.getByLabelText(setup.label);
    fireEvent.change(input, { target: { value: "" } });
    fireEvent.change(input, { target: { value: String(setup.answer) } });
    fireEvent.click(run);
    cleared();
  });

  it("keeps the saved run during correction until a student requests a new simulation", async () => {
    const exercise = lesson82Examples[1].independent;
    const answers = Object.fromEntries(
      exercise.fields.map((field) => [field.id, String(field.answer)]),
    );
    const acesLabel = exercise.fields.find(
      ({ id }) => id === "independent-17-observed-aces",
    )!.label;
    answers["independent-17-observed-aces"] = "67";
    answers["independent-17-experimental-probability"] = "0.67";
    answers["independent-17-compare"] = "Below the model";
    const parts = exercise.fields.map(({ id }) => ({
      partId: id,
      isCorrect: !id.endsWith("-compare"),
    }));
    const request = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({
        receipt: { answers: { ...answers, simulationSeed: 1 }, parts, score: 6, maxScore: 7 },
      }),
    );
    try {
      render(
        <Lesson11PracticeActivity
          activityId="simulation"
          mode="practice"
          {...publicLesson11Practice(exercise)}
          onSubmissionRestored={vi.fn()}
          onSubmit={vi.fn()}
        />,
      );
      const correct = await screen.findByRole("button", { name: "Correct my answers" });
      const saved = screen.getByRole("radio", { name: "Below the model" });
      expect(saved).toBeChecked();
      expect(saved).toBeDisabled();
      expect(saved).toHaveAttribute("value", "Below the model");
      fireEvent.click(correct);
      expect(screen.getByRole("radio", { name: "Below the model" })).toBeChecked();
      expect(screen.getByLabelText("Number of aces")).toHaveTextContent("67");
      expect(screen.getByLabelText(acesLabel)).toHaveValue("67");
      expect(screen.getByRole("button", { name: "Submit" })).toBeEnabled();
      fireEvent.click(screen.getByRole("button", { name: "Run simulation" }));
      expect(screen.getByLabelText(acesLabel)).toHaveValue("");
      fireEvent.click(screen.getByRole("button", { name: "Submit" }));
      expect(screen.getByRole("alert")).toHaveTextContent("Complete these parts.");
    } finally {
      request.mockRestore();
    }
  });
});
