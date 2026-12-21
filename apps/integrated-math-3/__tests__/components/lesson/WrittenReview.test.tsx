import { render, fireEvent, screen } from "@testing-library/react";
import { expect, it } from "vitest";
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
