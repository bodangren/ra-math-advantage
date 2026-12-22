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

export type TransferResult = {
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
  last: TransferResult | null;
};

export type TransferReview = Pick<TransferQuestion, "points" | "curve" | "semiLog" | "wave"> & {
  row: number;
  missed: string[];
  title: string;
  prompt: string;
  attempt: number;
  parts: { label: string; rawAnswer: string; isCorrect: boolean }[];
};
