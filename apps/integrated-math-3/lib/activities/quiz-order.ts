import { mulberry32 } from "@math-platform/math-content";

/** A transient seed for display order only. */
export function quizOrderSeed(studentId: string, activityId: string): number {
  let seed = 0;
  for (const char of `${studentId}:${activityId}`)
    seed = (Math.imul(seed, 31) + char.charCodeAt(0)) | 0;
  return seed;
}

export function shuffleQuizOptions<T extends { options?: string[] }>(
  questions: T[],
  seed: number,
): T[] {
  const random = mulberry32(seed);
  return questions.map((question) => {
    if (!question.options) return question;
    const options = [...question.options];
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    return { ...question, options };
  });
}
