/** States a result in words. The app reports mastery, not scores. */
export function outcomeText(score: number, maxScore: number) {
  if (maxScore > 0 && score >= maxScore) return "Correct";
  return score > 0 ? "Partly correct" : "Not correct yet";
}

/** The work that is left on one step. The goal is three correct answers to new questions. */
export function stepLeftText(correct: number) {
  const left = 3 - correct;
  if (left <= 0) return "The work on this step is complete.";
  return `This step needs ${left} more correct ${left === 1 ? "answer" : "answers"}.`;
}
