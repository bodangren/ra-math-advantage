import { fireEvent, screen, within } from "@testing-library/react";
import type { TransferQuestion, TransferResult } from "@/lib/practice/transfer-question";

export function answerTransfer(
  question: TransferQuestion,
  miss?: string,
  attempt = 1,
): TransferResult {
  const parts = question.parts.map(({ id, label, choices, answer, feedback }) => {
    const isCorrect = id !== miss;
    const rawAnswer = String(
      isCorrect ? answer : (choices?.find((choice) => choice !== answer) ?? Number(answer) + 1),
    );
    if (choices) {
      const group = within(screen.getByRole("group", { name: label }));
      fireEvent.click(group.getByRole("radio", { name: rawAnswer }));
    } else {
      fireEvent.change(screen.getByLabelText(label), { target: { value: rawAnswer } });
    }
    return { id, label, rawAnswer, isCorrect, explanation: feedback };
  });
  return {
    submissionId: "saved-" + attempt,
    attempt,
    score: parts.length - Number(!!miss),
    maxScore: parts.length,
    missed: miss ? [miss] : [],
    feedback: miss ? "Check this step." : "All parts are correct.",
    review: { prompt: question.prompt, parts },
  };
}
