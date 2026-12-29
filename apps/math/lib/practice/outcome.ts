/** States a result in words. The app reports mastery, not scores. */
export function outcomeText(score: number, maxScore: number) {
  if (maxScore > 0 && score >= maxScore) return "Correct";
  return score > 0 ? "Partly correct" : "Not correct yet";
}
