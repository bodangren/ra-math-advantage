import type { WaveData, SemiLogData } from "@math-platform/app-shell/components";
export type TransferQuestion = {
  wave?: WaveData;
  semiLog?: SemiLogData;
  prompt: string;
  points?: [number, number][];
  curve?: { coefficients: number[]; min: number; max: number; tails: boolean };
  parts: {
    id: string;
    label: string;
    answer: number | string;
    choices?: string[];
    feedback: string;
  }[];
};

export type SharedStep = {
  title: string;
  earlierLesson: string;
  responses: {
    stage: "step" | "retry" | "returnTask";
    earlierLesson?: string;
    prompt: string;
    choice: string;
    correct: boolean;
  }[];
};

// The conjugate question has two forms. Older attempts can repeat a form after 12.
export function stepProgressLimit(row: number) {
  return row === 776 ? 24 : 12;
}

export function stepHistoryTitle(row: number, attempt: number) {
  if (attempt <= 12) return;
  return `Step history · attempts 1–${Math.min(attempt, stepProgressLimit(row))}`;
}

export type StepProgress = {
  title: string;
  earlierLesson: string;
  partId: string;
  missedAt: number;
  correct: number;
};

export type TransferResult = {
  stepProgress?: StepProgress[];
  review?: Pick<TransferQuestion, "prompt" | "points" | "semiLog" | "wave"> & {
    parts: {
      id: string;
      label: string;
      rawAnswer: string;
      isCorrect: boolean;
      explanation: string;
    }[];
  };
  submissionId?: string;
  sharedSteps?: SharedStep[];
  missed: string[];
  score: number;
  maxScore: number;
  feedback: string;
  attempt: number;
};
export function needsEarlierPractice(row: number, result: TransferResult | null) {
  if (!result || (row !== 760 && row !== 919)) return false;
  const relevant = (part: string) =>
    row === 760 ? part === "lower" || part === "upper" : part === "slope" || part === "axes";
  return (
    (result.score < result.maxScore && result.missed.some(relevant)) ||
    result.stepProgress?.some(
      (step) => step.missedAt < result.attempt && step.correct < 3 && relevant(step.partId),
    )
  );
}

export type TransferTask = Pick<
  TransferQuestion,
  "prompt" | "points" | "curve" | "semiLog" | "wave"
> & {
  parts: Pick<TransferQuestion["parts"][number], "id" | "label" | "choices">[];
  row: number;
  nodeId: string;
  topic: string;
  title: string;
  attempt: number;
  last: TransferResult | null;
  previousCurve?: TransferQuestion["curve"];
};

export type TransferReview = Pick<TransferQuestion, "points" | "curve" | "semiLog" | "wave"> & {
  row: number;
  sharedSteps?: SharedStep[];
  missed: string[];
  title: string;
  prompt: string;
  attempt: number;
  parts: { label: string; rawAnswer: string; isCorrect: boolean }[];
};
