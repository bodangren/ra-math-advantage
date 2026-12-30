import { z } from "zod";
import { normalizePracticeValue as normalizeAnswer } from "../practice/contract";
import { applyWorkbookStarter } from "@/convex/workbookReview";
import { validateSubmission } from "@/lib/activities/spreadsheet-validation";
import { workbookGridSchema } from "@/lib/schemas/activities-spreadsheet";

import { isCorrectAnswer, matchesNumericAnswer } from "@/lib/assessments/numeric-answer";
import { generateProblemInstance } from "@/lib/curriculum/problem-generator";
import { activityPropsSchemas } from "@/lib/schemas/activity-props";
import type { Activity } from "@/lib/schemas/validators";

const DEFAULT_PASSING_SCORE = 70;

const questionSchema = z.object({
  id: z.string(),
  text: z.string().optional(),
  correctAnswer: z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.array(z.string()),
    z.array(z.number()),
  ]),
});

const sentenceSchema = z.object({
  id: z.string(),
  answer: z.string(),
  alternativeAnswers: z.array(z.string()).optional(),
});

const applicationProblemSchema = z.object({
  id: z.string(),
  problemTemplate: z
    .object({
      tolerance: z.number().nonnegative().optional(),
    })
    .passthrough(),
});

type Question = z.infer<typeof questionSchema>;
type Sentence = z.infer<typeof sentenceSchema>;
type ApplicationProblem = z.infer<typeof applicationProblemSchema>;

export interface ScoreResult {
  /** Number of correctly answered items */
  score: number;
  /** Total number of gradable items */
  maxScore: number;
  /** Percentage score in the 0-100 range */
  percentage: number;
  /** Human-readable feedback for the student */
  feedback: string;
  missedNoteIds?: string[];
}

/** Calculates percentage score from correct and total values */
function calculatePercentage(correct: number, total: number): number {
  if (total <= 0) {
    return 0;
  }

  return Math.round((correct / total) * 100);
}

/** Builds feedback message based on percentage and passing score */
function buildFeedback(percentage: number, passingScore: number): string {
  if (percentage >= passingScore) {
    return `Great work! You scored ${percentage}% which meets the goal.`;
  }

  if (percentage === 0) {
    return "Keep going! Review the lesson and try again.";
  }

  return `You scored ${percentage}%. Review the hints and give it another shot.`;
}

/** Computes a stable hash of a string for consistent problem seeding */
function stableHash(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

/** Type guard to check if props has a questions array */
function hasQuestionBank(props: Activity["props"]): props is Activity["props"] & {
  questions: Question[];
} {
  return Boolean(
    props &&
    typeof props === "object" &&
    Array.isArray((props as { questions?: unknown }).questions),
  );
}

/** Type guard to check if props has a sentences array */
function hasSentences(props: Activity["props"]): props is Activity["props"] & {
  sentences: Sentence[];
} {
  return Boolean(
    props &&
    typeof props === "object" &&
    Array.isArray((props as { sentences?: unknown }).sentences),
  );
}

/** Type guard to check if props has an applicationProblems array */
function hasApplicationProblems(props: Activity["props"]): props is Activity["props"] & {
  applicationProblems: ApplicationProblem[];
} {
  return Boolean(
    props &&
    typeof props === "object" &&
    Array.isArray((props as { applicationProblems?: unknown }).applicationProblems),
  );
}

type SavedAttempt<T> = {
  answers: Record<string, T>;
  attempts: number;
  score?: number;
  maxScore?: number;
};

export type QuizReview = {
  hasPassed?: boolean;
  retestOpen?: boolean;
  history?: SavedAttempt<string>[];
  passingScore?: number;
  savedTotal?: { score: number; maxScore: number };
  answers: Record<string, string>;
  correct: Record<string, boolean>;
  attempts: number;
  maxAttempts?: number;
  passed: boolean;
};

function scoreQuestions(questions: Question[], answers: Record<string, unknown>) {
  const parsed = questions.map((question) => questionSchema.parse(question));
  const correct = parsed.filter((q) =>
    isCorrectAnswer(q.correctAnswer, answers[q.id], q.text),
  ).length;
  return { correct, total: parsed.length };
}

/** Return only this learner's answers and marks. Keep answer keys and solution text on the server. */
export function quizReview(
  props: unknown,
  passingScore: number | undefined | null,
  saved: SavedAttempt<unknown> & {
    retestOpen?: boolean;
    maxAttempts?: number;
    history?: SavedAttempt<unknown>[];
  },
): QuizReview | undefined {
  const fill = hasSentences(props);
  if (!fill && !hasQuestionBank(props)) return;
  const items = fill ? props.sentences : props.questions;
  const publicAnswers = (responses: Record<string, unknown>) => {
    const answers: Record<string, string> = {};
    for (const { id } of items) {
      const value = responses[id];
      answers[id] =
        typeof value === "string" || typeof value === "number" || typeof value === "boolean"
          ? String(value)
          : "";
    }
    return answers;
  };
  const answers = publicAnswers(saved.answers);
  const correct: Record<string, boolean> = fill
    ? scoreSentences(props.sentences, saved.answers).marks
    : {};
  if (!fill)
    for (const item of props.questions)
      correct[item.id] = isCorrectAnswer(item.correctAnswer, saved.answers[item.id], item.text);
  // Ungraded practice gives feedback but requires only a submitted response.
  if (fill && passingScore === null)
    return { answers, correct, attempts: saved.attempts, passed: true };
  if (!saved.maxScore || saved.score === undefined) return;
  // Older attempts store a total. Only show reconstructed marks that agree with it.
  const agrees =
    items.length === saved.maxScore &&
    Object.values(correct).filter(Boolean).length === saved.score;
  const maxAttempts =
    saved.maxAttempts ??
    ("maxAttempts" in props && typeof props.maxAttempts === "number"
      ? props.maxAttempts
      : undefined);
  const passes = ({ score, maxScore }: SavedAttempt<unknown>) =>
    score !== undefined &&
    maxScore !== undefined &&
    maxScore > 0 &&
    (score / maxScore) * 100 >= (passingScore ?? DEFAULT_PASSING_SCORE);
  const passed = passes(saved);
  return {
    answers,
    ...(agrees
      ? { correct }
      : { correct: {}, savedTotal: { score: saved.score, maxScore: saved.maxScore } }),
    attempts: saved.attempts,
    ...(fill && { passingScore: passingScore ?? DEFAULT_PASSING_SCORE }),
    ...(maxAttempts !== undefined && { maxAttempts }),
    ...(saved.retestOpen !== undefined && { retestOpen: saved.retestOpen }),
    ...(saved.history && {
      hasPassed: passed || saved.history.some(passes),
      history: [...saved.history, saved].map(({ answers, attempts, score, maxScore }) => ({
        answers: publicAnswers(answers),
        attempts,
        score,
        maxScore,
      })),
    }),
    passed,
  };
}

/** Scores a sentence-fill-in-blank activity */
function scoreSentences(sentences: Sentence[], answers: Record<string, unknown>) {
  const parsed = sentences.map((sentence) => sentenceSchema.parse(sentence));
  const marks: Record<string, boolean> = {};
  for (const sentence of parsed) {
    const accepted = [sentence.answer, ...(sentence.alternativeAnswers ?? [])];
    const provided = answers[sentence.id];
    marks[sentence.id] =
      Boolean(provided) && accepted.map(normalizeAnswer).includes(normalizeAnswer(provided));
  }
  return { marks, correct: Object.values(marks).filter(Boolean).length, total: parsed.length };
}

/** Scores application problems by generating expected answers and comparing */
function scoreApplicationProblems(
  activityId: string,
  applicationProblems: ApplicationProblem[],
  answers: Record<string, unknown>,
) {
  const parsed = applicationProblems.map((problem) => applicationProblemSchema.parse(problem));

  let correct = 0;
  parsed.forEach((problem) => {
    const response = answers[problem.id];
    if (response == null || response === "") {
      return;
    }

    const seed = stableHash(`${activityId}:${problem.id}`);
    const generated = generateProblemInstance(problem.problemTemplate, seed);
    const tolerance = problem.problemTemplate.tolerance ?? 1;

    if (
      matchesNumericAnswer(generated.correctAnswer, response, tolerance, generated.questionText)
    ) {
      correct += 1;
    }
  });

  return { correct, total: parsed.length };
}

/** Scores notebook placements against the authored item's categories. */
function scoreNotebookOrganizer(props: Activity["props"], answers: Record<string, unknown>) {
  const parsed = activityPropsSchemas["notebook-organizer"].parse(props);
  const missedNoteIds = parsed.items
    .filter((item) => normalizeAnswer(item.category) !== normalizeAnswer(answers[item.id]))
    .map((item) => item.id);
  return {
    correct: parsed.items.length - missedNoteIds.length,
    total: parsed.items.length,
    missedNoteIds,
  };
}

/**
 * Calculates the score for an auto-graded activity.
 * @param activity - The activity with grading configuration
 * @param answers - Map of question IDs to student answers
 * @returns Score result with score, maxScore, percentage, and feedback
 * @throws Error if activity is not configured for auto-grading or type unsupported
 */
export function calculateScore(activity: Activity, answers: Record<string, unknown>): ScoreResult {
  if (!activity.gradingConfig?.autoGrade) {
    throw new Error("Activity is not configured for auto-grading.");
  }

  if (activity.componentKey === "spreadsheet") {
    const { initialData, targetCells } = activityPropsSchemas.spreadsheet.parse(activity.props);
    const data = applyWorkbookStarter(
      workbookGridSchema.parse(answers.spreadsheetData),
      initialData,
    );
    if (!data || !targetCells) throw new Error("Use the assigned balance sheet.");
    const result = validateSubmission(data, targetCells);
    const missed = result.feedback.filter((item) => !item.isCorrect).map((item) => item.cell);
    // The chart explanation is a discussion prompt. Require an entry without assigning a grade for its content.
    const blank = data.flatMap((row, r) =>
      row.flatMap((cell, c) =>
        !cell.readOnly && !String(cell.value).trim() ? [String.fromCharCode(65 + c) + (r + 1)] : [],
      ),
    );
    const maxScore = result.totalCells;
    const score = blank.length ? 0 : result.correctCells;
    const feedback = blank.length
      ? "Complete these cells before you continue. " + blank.join(", ")
      : missed.length
        ? "Check the account codes and formula links in these cells. " + missed.join(", ")
        : "The account codes and formula links are correct.";
    return { score, maxScore, percentage: calculatePercentage(score, maxScore), feedback };
  }

  const passingScore = activity.gradingConfig.passingScore ?? DEFAULT_PASSING_SCORE;

  let correct = 0;
  let total = 0;
  let foundSupportedScoring = false;
  let missedNoteIds: string[] | undefined;

  if (hasQuestionBank(activity.props)) {
    const result = scoreQuestions(activity.props.questions as Question[], answers);
    correct += result.correct;
    total += result.total;
    foundSupportedScoring = true;
  }

  if (hasSentences(activity.props)) {
    const result = scoreSentences(activity.props.sentences as Sentence[], answers);
    correct += result.correct;
    total += result.total;
    foundSupportedScoring = true;
  }

  if (hasApplicationProblems(activity.props)) {
    const result = scoreApplicationProblems(
      activity.id,
      activity.props.applicationProblems as ApplicationProblem[],
      answers,
    );
    correct += result.correct;
    total += result.total;
    foundSupportedScoring = true;
  }

  if (activity.componentKey === "notebook-organizer") {
    const result = scoreNotebookOrganizer(activity.props, answers);
    missedNoteIds = result.missedNoteIds;
    correct += result.correct;
    total += result.total;
    foundSupportedScoring = true;
  }

  if (!foundSupportedScoring) {
    throw new Error("Activity type is not yet supported for auto-grading.");
  }

  const percentage = calculatePercentage(correct, total);

  return {
    score: correct,
    maxScore: total,
    percentage,
    feedback: missedNoteIds
      ? total > 0 && (correct / total) * 100 >= passingScore
        ? "You passed this activity."
        : "Check the marked notes. Correct the folders and submit again."
      : buildFeedback(percentage, passingScore),
    ...(missedNoteIds && { missedNoteIds }),
  };
}
