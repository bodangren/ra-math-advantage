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

export interface PhaseFinding {
  status: "meets" | "partial" | "fails" | "missing" | "revised";
  finding: string;
}

export type PhaseAudit = Record<ReviewMode, PhaseFinding> & {
  objective: string;
  sources: string[];
};

export interface RubricScore {
  marks: Array<"P" | "F" | "U" | "—">;
  note: string;
  critical: string[];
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
  phaseAudit?: PhaseAudit;
  rubricScores?: Partial<Record<ReviewMode, RubricScore>>;
  relatedCases?: string[];
  workedSequence?: boolean;
  reviewRevision?: string;
  phaseReviewRevisions?: Partial<Record<ReviewMode, string>>;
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

export function phaseReviewRevision(
  catalog: ApprovalCatalog,
  example: ReviewCase,
  mode: ReviewMode,
) {
  return example.phaseReviewRevisions?.[mode] ?? example.reviewRevision ?? catalog.revision;
}

export function phaseDecisions(
  catalog: ApprovalCatalog,
  stored: Decisions,
  previous = false,
): Decisions {
  const phases: Decisions = {};
  const records = Object.entries(stored);
  for (const example of catalog.cases) {
    for (const mode of reviewModes) {
      const phaseKey = decisionKey(example.id, mode);
      const current = phaseReviewRevision(catalog, example, mode);
      const revisions = previous
        ? [...new Set([example.reviewRevision ?? catalog.revision, catalog.revision])].filter(
            (revision) => revision !== current,
          )
        : [current];
      for (const revision of revisions) {
        const storedKey = `${revision}:${phaseKey}`;
        let decision = stored[storedKey];
        if (!decision) {
          // Older reports saved one decision per preview.
          for (const [key, legacy] of records) {
            if (
              key.startsWith(`${storedKey}:`) &&
              (!decision || (legacy.savedAt ?? "") > (decision.savedAt ?? ""))
            ) {
              decision = legacy;
            }
          }
        }
        if (decision) {
          phases[phaseKey] = decision;
          break;
        }
      }
    }
  }
  return phases;
}
