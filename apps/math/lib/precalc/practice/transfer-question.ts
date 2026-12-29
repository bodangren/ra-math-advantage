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

const digits = (n: number) => String(n).replace("-", "−");

/** In check 925 the marked angle is first in the form. The plot uses increasing angle order. */
export function polarSamples(seed: number) {
  const turns = [1, 1, 2, 3][seed % 4];
  const angles = [
    ["0", "π/2", "π", "3π/2"],
    ["0", "π/4", "π/2", "3π/4"],
    ["0", "π/6", "π/3", "π/2"],
  ][turns - 1];
  return { turns, angles, order: seed < 4 ? [0, 1, 2, 3] : [2, 0, 1, 3] };
}

// Writes a leading term such as 3x, x or −x.
export function leadingTerm(n: number, factor: string) {
  if (n === 1) return factor;
  return (n === -1 ? "−" : digits(n)) + factor;
}

// Writes an added term such as " + 2π" or " − π". Zero gives no term.
export function addedTerm(n: number, factor = "") {
  if (n === 0) return "";
  const size = Math.abs(n);
  return (n < 0 ? " − " : " + ") + (factor ? leadingTerm(size, factor) : size);
}

// The conjugate question has two forms. Older attempts can repeat a form after 12.
export function stepProgressLimit(row: number) {
  return row === 776 ? 24 : 12;
}

export function stepHistoryTitle(row: number, attempt: number) {
  if (attempt <= 12) return;
  return `Step history · attempts 1–${Math.min(attempt, stepProgressLimit(row))}`;
}

// These full questions vary, but one part can repeat the same calculation.
export function freshStepCheck(row: number, part: string) {
  if (row === 928 && part === "axis")
    return "The same axis question repeats. Which coordinate is zero on the horizontal axis? Give a point on each axis.";
  if (row === 928 && (part === "landing" || part === "peak"))
    return "The height rules repeat. For y = 16t(7 − t), find the landing time and maximum height. Show both steps.";
  if (row === 929 && part === "upright")
    return "Each question uses the same secant type. What changes if both endpoints are the same point? Compare that case with two distinct points that have the same x-coordinate.";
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
  version: number;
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
