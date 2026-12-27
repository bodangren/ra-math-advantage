import { render, fireEvent, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { earlyChecks } from "@/lib/activities/early-checks";
import { WrittenReview } from "@/components/activities/lesson-1-1/WrittenReview";
const task = {
  partId: "square",
  step: "Square",
  question: "Which sign do you need?",
  explanation: "Use the sign of the factor.",
  problem: "Solve the new problem on paper.",
  solution: "Paper solution.",
  check: {
    source: "IM2 Lesson 12.5",
    prompt: "What is the square of −3?",
    choices: ["−9", "6", "9"],
    answer: "9",
    hint: "Multiply two negative factors.",
    explanation: "The product of −3 and −3 is 9.",
  },
};
function pick(value: string) {
  fireEvent.click(screen.getByRole("radio", { name: value }));
  fireEvent.click(screen.getByRole("button", { name: "Check my answer" }));
}
it("offers a hint and a second chance, then explains and returns to the written task", () => {
  render(<WrittenReview task={task} />);
  expect(screen.getByText(task.check.source)).toBeVisible();
  expect(screen.getByRole("button", { name: "Check my answer" })).toBeDisabled();
  expect(screen.queryByText(task.check.explanation)).toBeNull();
  pick("−9");
  expect(screen.getByText(task.check.hint)).toBeVisible();
  expect(screen.queryByText(task.check.explanation)).toBeNull();
  pick("9");
  expect(screen.getByText(task.check.explanation)).toBeVisible();
  expect(screen.getByText(/Correct after a hint/)).toBeVisible();
  expect(screen.getByText(task.problem)).toBeVisible();
  expect(screen.getByText(task.solution)).not.toBeVisible();
});
it("shows a solution after two misses and resets when the check changes", () => {
  const { rerender } = render(<WrittenReview task={task} />);
  pick("6");
  pick("−9");
  expect(screen.getByText(task.check.explanation)).toBeVisible();
  expect(screen.queryByText(/Correct/)).toBeNull();
  rerender(
    <WrittenReview
      task={{ ...task, partId: "new", check: { ...task.check, prompt: "Find (−3)²." } }}
    />,
  );
  expect(screen.queryByText(task.check.explanation)).toBeNull();
  pick("9");
  expect(screen.getByText(/Correct on the first attempt/)).toBeVisible();
});
it("keeps teacher answers folded and leaves older paper checks available", () => {
  const { rerender } = render(<WrittenReview teacher task={task} />);
  expect(screen.getByText(task.check.prompt)).toBeVisible();
  expect(screen.queryByRole("radio")).toBeNull();
  expect(screen.getByText(task.check.explanation)).not.toBeVisible();
  rerender(<WrittenReview task={{ ...task, check: undefined }} />);
  expect(screen.getByText(task.question)).toBeVisible();
  expect(screen.queryByText(task.check.prompt)).toBeNull();
});

const later = {
  partId: "roots",
  step: "Both roots",
  check: {
    source: "IM2 Lesson 12.5",
    prompt: "Which values of x satisfy x² = 4?",
    choices: ["2", "−2", "−2 and 2"],
    answer: "−2 and 2",
    hint: "Try both signs.",
    explanation: "Both −2 and 2 have a square of 4.",
  },
};
const several = { ...task, otherChecks: [later] };
const summary = "Check another step · Both roots";

it("waits for the first result and keeps the next check optional with its own hint", () => {
  const { rerender } = render(<WrittenReview task={several} />);
  expect(screen.queryByText(summary)).toBeNull();
  pick("6");
  expect(screen.queryByText(summary)).toBeNull();
  pick("−9");
  expect(screen.getByText(/One error can affect later answers/)).toBeVisible();
  expect(screen.getByText(later.check.prompt)).not.toBeVisible();
  fireEvent.click(screen.getByText(summary));
  expect(screen.getByText(later.check.prompt)).toBeVisible();
  expect(screen.queryByText(later.check.explanation)).toBeNull();
  pick("2");
  expect(screen.getByText(later.check.hint)).toBeVisible();
  expect(screen.queryByText(later.check.explanation)).toBeNull();
  pick("−2 and 2");
  expect(screen.getByText(later.check.explanation)).toBeVisible();
  expect(screen.getByText(task.check.explanation)).toBeVisible();
  expect(screen.getByText(task.problem)).toBeVisible();
  rerender(<WrittenReview task={{ ...several, partId: "another" }} />);
  expect(screen.queryByText(summary)).toBeNull();
  pick("9");
  fireEvent.click(screen.getByText(summary));
  expect(screen.queryByText(later.check.explanation)).toBeNull();
  expect(screen.getByRole("radio", { name: "2" })).toBeEnabled();
});

it("lets the teacher inspect other missed steps without revealing the answer", () => {
  render(<WrittenReview teacher task={several} />);
  expect(screen.getByText(/Check another step only if the student still needs help/)).toBeVisible();
  fireEvent.click(screen.getByText(summary));
  expect(screen.getByText(later.check.prompt)).toBeVisible();
  expect(screen.queryByRole("radio")).toBeNull();
  expect(screen.getByText(later.check.explanation)).not.toBeVisible();
  fireEvent.click(screen.getAllByText("Show the check and answer")[1]);
  expect(screen.getByText(later.check.explanation)).toBeVisible();
  expect(screen.getByText(task.check.explanation)).not.toBeVisible();
});

it("keeps the independent skill question in the teacher view and names the relevant step", () => {
  const written = { ...task, teacherCheck: { code: "8f" as const, step: "Probability of zero" } };
  const { rerender } = render(<WrittenReview task={written} />);
  expect(screen.queryByRole("link")).toBeNull();
  rerender(<WrittenReview teacher task={written} />);
  const link = screen.getByRole("link", { name: /skill check 8f/i });
  expect(link).toHaveAttribute("href", "/teacher/assessments?standard=8f");
  expect(link).toHaveAttribute("target", "_blank");
  expect(screen.getByText(/Probability of zero/)).toBeVisible();
  expect(screen.getByText(/no automatic credit/i)).toBeVisible();
  rerender(<WrittenReview teacher task={task} />);
  expect(screen.queryByRole("link")).toBeNull();
});

const [source, prompt, answer, difference, reversed, hint, explanation] =
  earlyChecks["1.1-4"]["average-rate"];
const rate = {
  ...task,
  partId: "average-rate",
  step: "Average rate of change",
  check: { source, prompt, answer, choices: [difference, answer, reversed], hint, explanation },
};

it("practices a fresh signed rate after the marked check and shares only the original answers", () => {
  const onChecked = vi.fn();
  const view = render(<WrittenReview task={rate} onChecked={onChecked} />);
  expect(screen.queryByLabelText("New average rate")).toBeNull();
  pick(difference);
  expect(screen.queryByLabelText("New average rate")).toBeNull();
  pick(answer);
  const input = screen.getByLabelText("New average rate");
  const send = screen.getByRole("button", { name: "Check rate" });
  const enter = (value: string) => fireEvent.change(input, { target: { value } });
  expect(input).toHaveAccessibleDescription(/g\(−3\) = −8 and g\(1\) = 2/);
  expect(send).toBeDisabled();
  expect(screen.queryByText(/10\/4 = 5\/2/)).toBeNull();
  for (const [value, message] of [
    ["1/0", "Enter a number or a fraction."],
    ["10", "Divide the output change"],
    ["−5/2", "Use the same order"],
    ["−3", "Subtract the first output"],
  ]) {
    enter(value);
    fireEvent.click(send);
    expect(input).toHaveFocus();
    expect(input).toHaveAccessibleDescription(expect.stringContaining(message));
    expect(screen.queryByText(/10\/4 = 5\/2/)).toBeNull();
  }
  enter("１０／４");
  fireEvent.keyDown(input, { key: "Enter" });
  expect(screen.getByText(/Correct.*10\/4 = 5\/2/)).toBeVisible();
  expect(screen.getByText(rate.problem)).toBeVisible();
  expect(onChecked).toHaveBeenCalledTimes(1);
  expect(onChecked).toHaveBeenCalledWith({
    step: "average-rate",
    prompt,
    first: [difference],
    retry: [answer],
  });
  view.rerender(<WrittenReview task={{ ...rate, problem: "Find the next rate." }} />);
  expect(screen.queryByLabelText("New average rate")).toBeNull();
  pick(answer);
  expect(screen.getByLabelText("New average rate")).toHaveValue("");
  view.rerender(<WrittenReview task={rate} teacher />);
  expect(screen.queryByLabelText("New average rate")).toBeNull();
});

it("keeps a missed endpoint first and offers rate practice only after its own check", () => {
  render(<WrittenReview task={{ ...task, partId: "left-output", otherChecks: [rate] }} />);
  pick("9");
  expect(screen.queryByLabelText("New average rate")).toBeNull();
  fireEvent.click(screen.getByText("Check another step · Average rate of change"));
  pick(difference);
  pick(reversed);
  const input = screen.getByLabelText("New average rate");
  fireEvent.change(input, { target: { value: "2.5" } });
  fireEvent.click(screen.getByRole("button", { name: "Check rate" }));
  expect(screen.getByText(/Correct.*10\/4 = 5\/2/)).toBeVisible();
});
