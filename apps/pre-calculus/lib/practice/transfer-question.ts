export type TransferQuestion = {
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
export type TransferTask = Pick<TransferQuestion, "prompt" | "points" | "curve"> & {
  parts: Pick<TransferQuestion["parts"][number], "id" | "label" | "choices">[];
  row: number;
  nodeId: string;
  topic: string;
  title: string;
  attempt: number;
  last: TransferResult | null;
};

export type TransferReview = Pick<TransferQuestion, "points" | "curve"> & {
  row: number;
  missed: string[];
  title: string;
  prompt: string;
  attempt: number;
  parts: { label: string; rawAnswer: string; isCorrect: boolean }[];
};
