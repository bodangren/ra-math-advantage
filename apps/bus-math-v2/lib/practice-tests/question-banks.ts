import type { PracticeTestQuestion } from "./types";

/**
 * Shuffles an array using Fisher-Yates algorithm.
 * @param array - The array to shuffle
 * @returns A new shuffled array (does not mutate original)
 */
function fisherYatesShuffle<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Filters questions to only those belonging to the specified lesson IDs.
 * @param questions - Array of practice test questions
 * @param lessonIds - Array of lesson IDs to filter by
 * @returns Filtered array of questions from specified lessons
 */
export function filterQuestionsByLessonIds(
  questions: PracticeTestQuestion[],
  lessonIds: string[],
): PracticeTestQuestion[] {
  return questions.filter((q) => lessonIds.includes(q.lessonId));
}

/**
 * Randomly draws a specified number of questions from the pool.
 * @param questions - Array of available questions
 * @param count - Number of questions to draw
 * @returns Array of randomly selected questions
 */
export function drawRandomQuestions(
  questions: PracticeTestQuestion[],
  count: number,
): PracticeTestQuestion[] {
  const clampedCount = Math.max(0, Math.min(count, questions.length));
  // Cover distinct lessons before drawing another item from the same lesson.
  const seen = new Set<string>();
  const first: PracticeTestQuestion[] = [];
  const extra: PracticeTestQuestion[] = [];
  for (const item of fisherYatesShuffle(questions)) {
    if (seen.has(item.lessonId)) extra.push(item);
    else first.push(item);
    seen.add(item.lessonId);
  }
  return fisherYatesShuffle([...first, ...extra].slice(0, clampedCount));
}

/**
 * Shuffles the answer choices for a question and returns the new correct index.
 * @param question - The practice test question
 * @returns Object with shuffled choices and new correct index position
 */
export function shuffleAnswers(question: PracticeTestQuestion): {
  correctIndex: number;
  choices: string[];
} {
  const choices = [question.correctAnswer, ...question.distractors];
  const shuffled = fisherYatesShuffle(choices);
  const correctIndex = shuffled.indexOf(question.correctAnswer);
  return { correctIndex, choices: shuffled };
}
