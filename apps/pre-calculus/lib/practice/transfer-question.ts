export type TransferQuestion = {
  prompt: string;
  points?: [number, number][];
  parts: {
    id: string;
    label: string;
    answer: number | string;
    choices?: string[];
    feedback: string;
  }[];
};

export type TransferResult = { score: number; maxScore: number; feedback: string; attempt: number };
export type TransferTask = Pick<TransferQuestion, "prompt" | "points"> & {
  parts: Pick<TransferQuestion["parts"][number], "id" | "label" | "choices">[];
  row: number;
  nodeId: string;
  topic: string;
  review: number;
  title: string;
  attempt: number;
  last: TransferResult | null;
};

export type TransferReview = {
  title: string;
  prompt: string;
  attempt: number;
  parts: { label: string; rawAnswer: string; isCorrect: boolean }[];
};
