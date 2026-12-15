// Misconception remediation loop — severity, lifecycle, and per-student state.
//
// Severity controls the rating cap. The lifecycle applies the resolution rule
// in kst-srs.v3.2 §13.3 to a practice submission and prior per-student state.

import type { PracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import { z } from "zod";

// ---------------------------------------------------------------------------
// 1. MisconceptionSeverity — closed-set enum
// ---------------------------------------------------------------------------

export const misconceptionSeveritySchema = z.enum(["minor", "severe"]);

export type MisconceptionSeverity = z.infer<typeof misconceptionSeveritySchema>;

// ---------------------------------------------------------------------------
// 2. MisconceptionLifecycleStatus — closed-set enum
// ---------------------------------------------------------------------------

export const misconceptionLifecycleStatusSchema = z.enum(["active", "resolved"]);

export type MisconceptionLifecycleStatus = z.infer<typeof misconceptionLifecycleStatusSchema>;

// ---------------------------------------------------------------------------
// 3. StudentMisconceptionState — domain-neutral state record
// ---------------------------------------------------------------------------

export const studentMisconceptionStateSchema = z.object({
  studentId: z.string().min(1),
  misconceptionId: z.string().min(1),
  status: misconceptionLifecycleStatusSchema,
  severity: misconceptionSeveritySchema,
  cleanStreak: z.number().int().min(0),
  firstDetectedAt: z.number(),
  lastUpdatedAt: z.number(),
  affectedSkills: z.array(z.string().min(1)).min(1),
});

export type StudentMisconceptionState = z.infer<typeof studentMisconceptionStateSchema>;

// ---------------------------------------------------------------------------
// 4. getMisconceptionSeverity — canonical accessor
// ---------------------------------------------------------------------------

/**
 * Canonical severity accessor for a misconception node's metadata.
 *
 * Takes `metadata: Record<string, unknown>` (not a full KnowledgeSpaceNode)
 * so it stays a pure function with no cross-package dependency. Returns
 * 'minor' when metadata.severity is absent, undefined, or not a valid
 * MisconceptionSeverity value — this invariant is critical for Phase 2's
 * computeBaseRating truth table.
 */
export function getMisconceptionSeverity(metadata: Record<string, unknown>): MisconceptionSeverity {
  const result = misconceptionSeveritySchema.safeParse(metadata.severity);
  return result.success ? result.data : "minor";
}

// ---------------------------------------------------------------------------
// 5. runRealT6Loop — pure active→resolved transition function
// ---------------------------------------------------------------------------
//
// Each detected misconception starts or resets its streak. A verified
// independent submission advances the streak once when its affected parts
// are correct and unassisted. The function returns a new state record.

/**
 * Domain-neutral per-student misconception lifecycle state.
 * The `active` list preserves insertion order; `cleanStreaks` is keyed by
 * the misconception slug.
 */
export interface StudentMisconceptionLoopState {
  readonly active: readonly string[];
  readonly cleanStreaks: Readonly<Record<string, number>>;
}

/** Input to the transition function. */
export interface RunRealT6LoopInput {
  /** Use a server-scored submission when applying evidence to a learner's state. */
  readonly submission: PracticeSubmissionEnvelope;
  readonly state: StudentMisconceptionLoopState;
  readonly resolutionThreshold: number;
  /** Skill identifiers from the misconception definition, keyed by misconception slug. */
  readonly affectedSkillsByMisconception?: ReadonlyMap<string, readonly string[]>;
  /** Skill bindings from the trusted scorer for verified parts of this submission. */
  readonly verifiedSkillIdsByPart?: ReadonlyMap<string, readonly string[]>;
}

/** Output from the transition function. */
export interface RunRealT6LoopOutput {
  readonly detected: readonly string[];
  readonly active: readonly string[];
  readonly resolved: readonly string[];
  readonly updatedState: StudentMisconceptionLoopState;
}

export function runRealT6Loop(input: RunRealT6LoopInput): RunRealT6LoopOutput {
  const {
    submission,
    state,
    resolutionThreshold,
    affectedSkillsByMisconception,
    verifiedSkillIdsByPart,
  } = input;

  if (!Number.isInteger(resolutionThreshold) || resolutionThreshold <= 0) {
    throw new Error(
      `runRealT6Loop: resolutionThreshold must be a positive integer, received ${resolutionThreshold}`,
    );
  }

  const detectedSet = new Set<string>();
  const detected: string[] = [];
  for (const part of submission.parts) {
    for (const tag of part.misconceptionTags ?? []) {
      if (!detectedSet.has(tag)) {
        detectedSet.add(tag);
        detected.push(tag);
      }
    }
  }

  const newActiveOrdered: string[] = [];
  const seen = new Set<string>();
  for (const slug of state.active) {
    if (!seen.has(slug)) {
      seen.add(slug);
      newActiveOrdered.push(slug);
    }
  }
  for (const slug of detected) {
    if (!seen.has(slug)) {
      seen.add(slug);
      newActiveOrdered.push(slug);
    }
  }

  const resolved: string[] = [];
  const finalActive: string[] = [];
  const newCleanStreaks: Record<string, number> = {};
  const canUseResolutionEvidence =
    submission.mode === "independent_practice" && submission.status === "graded";

  for (const slug of newActiveOrdered) {
    if (detectedSet.has(slug)) {
      newCleanStreaks[slug] = 0;
      finalActive.push(slug);
      continue;
    }
    const prevStreak = state.cleanStreaks[slug] ?? 0;
    const affectedSkills = affectedSkillsByMisconception?.get(slug);
    const relevantParts =
      canUseResolutionEvidence && affectedSkills && verifiedSkillIdsByPart
        ? submission.parts.filter((part) =>
            verifiedSkillIdsByPart
              .get(part.partId)
              ?.some((skill) => affectedSkills.includes(skill)),
          )
        : [];
    const hasIncorrectPart = relevantParts.some((part) => part.isCorrect === false);
    const isCleanAttempt =
      relevantParts.length > 0 &&
      relevantParts.every(
        (part) =>
          part.isCorrect === true &&
          part.hintsUsed === 0 &&
          part.revealStepsSeen === 0 &&
          !part.misconceptionTags?.length,
      );
    if (!isCleanAttempt) {
      finalActive.push(slug);
      newCleanStreaks[slug] = hasIncorrectPart ? 0 : prevStreak;
      continue;
    }
    const nextStreak = prevStreak + 1;
    if (nextStreak >= resolutionThreshold) {
      resolved.push(slug);
      newCleanStreaks[slug] = 0;
    } else {
      finalActive.push(slug);
      newCleanStreaks[slug] = nextStreak;
    }
  }

  return {
    detected,
    active: finalActive,
    resolved,
    updatedState: {
      active: finalActive,
      cleanStreaks: newCleanStreaks,
    },
  };
}
