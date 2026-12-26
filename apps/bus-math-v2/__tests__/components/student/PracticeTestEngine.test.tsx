import { StrictMode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PracticeTestEngine from "@/components/student/PracticeTestEngine";
import type { PracticeTestUnitConfig } from "@/lib/practice-tests/types";

const unit: PracticeTestUnitConfig = {
  unitNumber: 1,
  unitTitle: "Financial records",
  lessons: [
    { id: "unit-1-lesson-1", title: "Assets" },
    { id: "unit-1-lesson-2", title: "Liabilities" },
  ],
  questions: [
    {
      id: "asset",
      lessonId: "unit-1-lesson-1",
      prompt: "Which item is an asset?",
      correctAnswer: "Cash",
      distractors: ["A loan payable"],
      explanation: "The company owns its cash.",
    },
    {
      id: "liability",
      lessonId: "unit-1-lesson-2",
      prompt: "Which item is a liability?",
      correctAnswer: "A bill to pay",
      distractors: ["A machine"],
      explanation: "The company owes the supplier money.",
    },
  ],
};

function button(name: string | RegExp) {
  return screen.getByRole("button", { name });
}

function lesson(name: string) {
  return screen.getByRole("checkbox", { name });
}

describe("PracticeTestEngine", () => {
  it("offers all lessons and starts the first question in one action", async () => {
    const user = userEvent.setup();
    render(<PracticeTestEngine unitConfig={unit} />);
    expect(screen.getByText(unit.unitTitle)).toBeVisible();
    expect(lesson("Assets")).toBeChecked();
    expect(lesson("Liabilities")).toBeChecked();
    const count = screen.getByRole("spinbutton", { name: "Number of questions" });
    expect(count).toHaveValue(2);
    await user.click(button("Start Test"));
    expect(screen.getByText("Question 1 of 2")).toBeVisible();
    expect(screen.getByRole("heading", { name: /Which item/ })).toHaveFocus();
    expect(screen.queryByText(/Continue|Correct answer/)).toBeNull();
  });

  it("clamps the count when the selection changes and handles an empty selection", async () => {
    const user = userEvent.setup();
    render(<PracticeTestEngine unitConfig={unit} />);
    const count = screen.getByRole("spinbutton", { name: "Number of questions" });
    await user.click(lesson("Assets"));
    expect(count).toHaveValue(1);
    expect(count).toHaveAttribute("max", "1");
    await user.click(button("Clear All"));
    expect(count).toHaveValue(0);
    expect(count).toBeDisabled();
    expect(button("Start Test")).toBeDisabled();
    expect(screen.getByText("Select at least one lesson.")).toBeVisible();
    await user.click(button("Select All"));
    await user.clear(count);
    expect(button("Start Test")).toBeDisabled();
    await user.type(count, "9");
    expect(count).toHaveValue(2);
    fireEvent.change(count, { target: { value: "0" } });
    expect(count).toHaveValue(1);
    await user.click(button("Start Test"));
    expect(screen.getByText("Question 1 of 1")).toBeVisible();
  });

  it("does not start a test if the selected lessons have no questions", () => {
    render(<PracticeTestEngine unitConfig={{ ...unit, questions: [] }} />);
    expect(button("Start Test")).toBeDisabled();
    expect(screen.getByText("These lessons have no practice questions.")).toBeVisible();
  });

  it("identifies the wrong choice and the correct choice and keeps keyboard focus on feedback", async () => {
    const user = userEvent.setup();
    render(<PracticeTestEngine unitConfig={unit} />);
    await user.click(lesson("Liabilities"));
    await user.click(button("Start Test"));
    const wrong = button("A loan payable");
    const right = button("Cash");
    wrong.focus();
    await user.keyboard("{Enter}");
    expect(wrong).toBeDisabled();
    expect(wrong).toHaveClass("border-red-600", "whitespace-normal");
    expect(wrong.querySelector("svg.lucide-x")).toBeInTheDocument();
    expect(wrong).toHaveAccessibleName(/Your answer.*incorrect/i);
    expect(right).toBeDisabled();
    expect(right).toHaveAccessibleName(/Correct answer/);
    expect(screen.getByText(unit.questions[0].explanation)).toBeVisible();
    expect(screen.getByText("Incorrect.")).toHaveFocus();
    expect(screen.getByText("Incorrect.")).toHaveAccessibleDescription(
      /Cash.*Correct answer.*company owns its cash/,
    );
    await user.tab();
    expect(button("Show results")).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { name: "Score 0 of 1 (0%)" })).toHaveFocus();
    expect(screen.getByRole("link", { name: "Review Assets" })).toHaveAttribute(
      "href",
      "/student/lesson/unit-1-lesson-1",
    );
    expect(screen.queryByText(/Liabilities|Great job|Results saved/)).toBeNull();
    await user.click(button("Retry Test"));
    expect(lesson("Liabilities")).not.toBeChecked();
    expect(screen.getByRole("heading", { name: "Select lessons" })).toHaveFocus();
    await user.click(button("Start Test"));
    expect(button("Cash")).toBeEnabled();
    expect(screen.queryByText("Incorrect.")).toBeNull();
  });

  it("counts each answer once and links only missed lessons", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(
      <StrictMode>
        <PracticeTestEngine unitConfig={unit} onComplete={save} />
      </StrictMode>,
    );
    await user.click(button("Start Test"));
    for (let index = 0; index < 2; index++) {
      expect(screen.getByRole("heading", { name: /Which item/ })).toHaveFocus();
      const asset = screen.queryByText(unit.questions[0].prompt);
      await user.click(button(asset ? "Cash" : "A machine"));
      expect(screen.getByText(asset ? "Correct." : "Incorrect.")).toHaveFocus();
      expect(save).not.toHaveBeenCalled();
      await user.click(button(index === 0 ? "Continue" : "Show results"));
    }
    expect(await screen.findByText("Results saved.")).toBeVisible();
    expect(screen.getByRole("heading", { name: "Score 1 of 2 (50%)" })).toHaveFocus();
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Review Liabilities" })).toHaveAttribute(
      "href",
      "/student/lesson/unit-1-lesson-2",
    );
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({
      unitNumber: 1,
      lessonsTested: ["unit-1-lesson-1", "unit-1-lesson-2"],
      questionCount: 2,
      score: 1,
      perLessonBreakdown: [
        { lessonId: "unit-1-lesson-1", correct: 1, total: 1 },
        { lessonId: "unit-1-lesson-2", correct: 0, total: 1 },
      ],
    });
  });

  it("combines two questions from a single lesson and saves once on a double click", async () => {
    const user = userEvent.setup();
    const save = vi.fn();
    const questions = unit.questions.map((item) => ({ ...item, lessonId: unit.lessons[0].id }));
    render(<PracticeTestEngine unitConfig={{ ...unit, questions }} onComplete={save} />);
    await user.click(button("Start Test"));
    for (let i = 0; i < 2; i++) {
      await user.click(button(screen.queryByText(unit.questions[0].prompt) ? "Cash" : "A machine"));
      if (!i) await user.click(button("Continue"));
    }
    await user.dblClick(button("Show results"));
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({
      unitNumber: 1,
      lessonsTested: [unit.lessons[0].id],
      questionCount: 2,
      score: 1,
      perLessonBreakdown: [{ lessonId: unit.lessons[0].id, correct: 1, total: 2 }],
    });
    expect(screen.getByText("1 of 2 correct")).toBeVisible();
    expect(screen.getByRole("link", { name: "Review Assets" })).toBeVisible();
  });

  it("saves only the lesson drawn, reports rejection and allows a new test", async () => {
    const user = userEvent.setup();
    let reject!: (error: Error) => void;
    const save = vi.fn().mockReturnValueOnce(
      new Promise((_resolve, fail) => {
        reject = fail;
      }),
    );
    const start = vi.fn();
    render(<PracticeTestEngine unitConfig={unit} onComplete={save} onStart={start} />);
    expect(start).not.toHaveBeenCalled();
    const count = screen.getByRole("spinbutton", { name: "Number of questions" });
    await user.clear(count);
    await user.type(count, "1");
    await user.click(button("Start Test"));
    const tested = unit.questions.find((question) => screen.queryByText(question.prompt))!;
    await user.click(button(tested.correctAnswer));
    await user.click(button("Show results"));
    expect(screen.getByRole("status")).toHaveTextContent("Saving results");
    expect(save).toHaveBeenCalledWith({
      unitNumber: 1,
      lessonsTested: [tested.lessonId],
      questionCount: 1,
      score: 1,
      perLessonBreakdown: [{ lessonId: tested.lessonId, correct: 1, total: 1 }],
    });
    expect(
      screen.queryByText(unit.lessons.find((item) => item.id !== tested.lessonId)!.title),
    ).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
    await act(async () => {
      reject(new Error("server details"));
    });
    expect(screen.getByRole("alert")).toHaveTextContent("The app could not confirm the save.");
    expect(screen.queryByText(/server details|Results saved/)).toBeNull();
    expect(screen.getByRole("heading", { name: "Score 1 of 1 (100%)" })).toBeVisible();
    expect(save).toHaveBeenCalledTimes(1);
    await user.click(button("Retry Test"));
    await user.click(button("Start Test"));
    await user.click(
      button(screen.queryByText(unit.questions[0].prompt) ? "Cash" : "A bill to pay"),
    );
    await user.click(button("Show results"));
    expect(await screen.findByText("Results saved.")).toBeVisible();
    expect(save).toHaveBeenCalledTimes(2);
    expect(start).toHaveBeenCalledTimes(2);
  });
});
