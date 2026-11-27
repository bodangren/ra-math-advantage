export const reviewModes = ["worked", "guided", "independent"] as const;
export type ReviewMode = (typeof reviewModes)[number];
export type ReviewStatus = "approved" | "rejected";

export interface ReviewDecision {
  status: ReviewStatus;
  feedback: string;
  savedAt?: string;
}

export interface AuditFinding {
  text: string;
  source?: string;
}

export interface ReviewVariant {
  id: string;
  label: string;
  componentKey?: string;
  props?: Record<string, unknown>;
  markdown?: string;
  blockReason?: string;
  previewSeed?: number;
  finding?: AuditFinding;
}

export interface ReviewCase {
  id: string;
  lesson: number;
  title: string;
  modes: Record<ReviewMode, ReviewVariant[]>;
  skillId?: string;
  source?: string;
  findings?: AuditFinding[];
  relatedCases?: string[];
}

export interface ApprovalCatalog {
  module: number;
  title: string;
  revision: string;
  lessons: Array<{ number: number; title: string }>;
  cases: ReviewCase[];
}

export type Decisions = Record<string, ReviewDecision>;
export type SaveDecision = (
  exampleId: string,
  mode: ReviewMode,
  variantId: string,
  status: ReviewStatus,
  feedback: string,
) => Promise<void>;

export function decisionKey(exampleId: string, mode: ReviewMode, variantId: string): string {
  return `${exampleId}:${mode}:${variantId}`;
}
