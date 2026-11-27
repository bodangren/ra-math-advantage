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
  status: ReviewStatus,
  feedback: string,
) => Promise<void>;

export function decisionKey(exampleId: string, mode: ReviewMode): string {
  return `${exampleId}:${mode}`;
}

export function canApprove(variants: ReviewVariant[]): boolean {
  return variants.some((variant) => !variant.blockReason || Boolean(variant.markdown));
}

export function phaseDecisions(catalog: ApprovalCatalog, stored: Decisions): Decisions {
  const phases: Decisions = {};
  for (const example of catalog.cases) {
    for (const mode of reviewModes) {
      const phaseKey = decisionKey(example.id, mode);
      const storedKey = `${catalog.revision}:${phaseKey}`;
      let decision = stored[storedKey];
      if (!decision) {
        // Older reports saved one decision per preview. Keep those records on disk.
        const variants = example.modes[mode];
        const legacyIds = variants.length ? variants.map((variant) => variant.id) : ["missing"];
        for (const id of legacyIds) {
          const legacy = stored[`${storedKey}:${id}`];
          if (legacy && (!decision || (legacy.savedAt ?? "") > (decision.savedAt ?? ""))) {
            decision = legacy;
          }
        }
      }
      if (decision) phases[phaseKey] = decision;
    }
  }
  return phases;
}
