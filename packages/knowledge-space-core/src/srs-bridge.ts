// SRS → KST bridge — Phase 3 implementation (kst-srs.v2 §5 + §3).
//
// The structural type for `ObjectiveProficiencyResult` is **re-declared
// locally** to keep `knowledge-space-core` dependency-free — see
// test-strategy §1.4 risk #3. A Phase 3 round-trip test guards against drift.
//
// Domain-neutral boundary: no app, convex, curriculum, or srs-engine imports.

import type { KnowledgeSpace } from "./types";
import type { KnowledgeStateEntry, MasteryConfig } from "./mastery-state";
import { normalizeMasteryConfig } from "./mastery-state";
import {
  getKnowledgeState,
  isObservationTime,
  stabilityToRetention,
} from "./knowledge-state-engine";
import type { KnowledgeStateEvidence } from "./knowledge-state-engine";
import { getOuterFringe, getOuterFringeV3 } from "./outer-fringe";
import type { FringeEntry, OuterFringeV3 } from "./outer-fringe";

// Re-export stabilityToRetention for bridge consumers
export { stabilityToRetention };

// ---------------------------------------------------------------------------
// Structural SRS types — re-declared to avoid a runtime dependency on
// packages/srs-engine. Compatible with `ObjectiveProficiencyResult` from
// packages/srs-engine/src/srs/objective-proficiency.ts.
// ---------------------------------------------------------------------------

/**
 * Structural mirror of `ObjectiveProficiencyResult` from
 * `packages/srs-engine/src/srs/objective-proficiency.ts`. Kept narrow on
 * purpose — only the fields the bridge forwards.
 */
export interface ObjectiveProficiencyResult {
  objectiveId: string;
  /** Per-objective retention in [0, 1]. */
  retentionStrength: number;
  /** Per-objective practice coverage in [0, 1]. */
  practiceCoverage: number;
  /** A recorded score can be zero even when no practice qualifies for coverage. */
  hasScoredReview?: boolean;
  /** Time of scored evidence for this result. A card update alone is not a score. */
  observedAt?: number;
  /** Whether proficiency evidence meets the objective's policy. */
  isProficient: boolean;
}

/**
 * Structural mirror retained for the v2 bridge compatibility surface.
 * v3 retention must arrive through an aggregated proficiency result.
 */
export interface SrsCardState {
  cardId: string;
  objectiveId: string;
  /** Optional FSRS-style stability in days. */
  stability?: number;
  /** Optional raw review state. */
  state?: "new" | "learning" | "review" | "relearning";
  /** Optional card review time. This can include unscored actions. */
  lastReviewedAt?: number;
}

// ---------------------------------------------------------------------------
// Bridge input/output
// ---------------------------------------------------------------------------

/**
 * Input to the SRS → KST bridge (kst-srs.v2 §5).
 */
export interface SrsBridgeInput {
  /** Per-card SRS state. */
  cards: readonly SrsCardState[];
  /** Per-objective proficiency results (structural mirror of srs-engine output). */
  proficiencyResults: readonly ObjectiveProficiencyResult[];
}

/**
 * Output of the SRS → KST bridge — the learner-state envelope consumed by
 * `getKnowledgeState`. The `evidence` field is the cross-module contract
 * seam.
 */
export interface LearnerStateOutput {
  /**
   * Evidence records consumable by `getKnowledgeState`'s `evidence`
   * parameter. The types are structurally compatible by construction.
   */
  evidence: ReadonlyArray<{
    sourceId: string;
    observedAt?: number;
    mastery?: number;
    retention?: number;
    isProficient?: boolean;
  }>;
  /** Optional reference timestamp emitted by the bridge. */
  generatedAt?: number;
}

// ---------------------------------------------------------------------------
// Bridge interface
// ---------------------------------------------------------------------------

/**
 * The SRS → KST bridge contract (kst-srs.v2 §5).
 */
export interface SrsToKstBridge {
  /**
   * Build a `LearnerStateOutput` from SRS card states and objective
   * proficiency results.
   *
   * @param input - Combined SRS card states + objective proficiency
   * @param now - Reference timestamp (epoch ms) injected by the caller
   */
  buildLearnerState(input: SrsBridgeInput, now: number): LearnerStateOutput;
}

// ---------------------------------------------------------------------------
// Convert arguments
// ---------------------------------------------------------------------------

/**
 * Arguments for the bridge's `convert` method.
 */
export interface ConvertArgs {
  cards: readonly SrsCardState[];
  proficiencies: readonly ObjectiveProficiencyResult[];
  graph: KnowledgeSpace;
  now: number;
  /** Optional previous knowledge state for hysteresis. */
  previousState?: Map<string, KnowledgeStateEntry> | null;
}

// ---------------------------------------------------------------------------
// DefaultSrsToKstBridge — concrete Phase 3 implementation
// ---------------------------------------------------------------------------

/**
 * Default SRS→KST bridge implementation.
 *
 * Converts SRS card states and objective-proficiency results into evidence
 * records for `getKnowledgeState`, then computes the full knowledge state.
 *
 * Pure, deterministic; no I/O, no Convex, no app imports.
 */
export class DefaultSrsToKstBridge implements SrsToKstBridge {
  private readonly config: MasteryConfig;

  constructor(config?: Partial<MasteryConfig>) {
    this.config = normalizeMasteryConfig(config);
  }

  /**
   * Build a `LearnerStateOutput` from SRS card states and objective
   * proficiency results. Implements `SrsToKstBridge.buildLearnerState`.
   */
  buildLearnerState(input: SrsBridgeInput, now: number): LearnerStateOutput {
    const evidence = buildEvidence(input.cards, input.proficiencyResults, now);
    return {
      evidence,
      generatedAt: now,
    };
  }

  /**
   * Convert SRS card states + objective-proficiency results → full
   * knowledge state map (one entry per graph node).
   *
   * Internally builds evidence records then delegates to `getKnowledgeState`
   * with the configured thresholds.
   */
  convert(args: ConvertArgs): Map<string, KnowledgeStateEntry> {
    const evidence = buildEvidence(args.cards, args.proficiencies, args.now);
    return getKnowledgeState(
      { id: "bridge.anonymous" },
      evidence,
      args.graph,
      args.now,
      this.config,
      args.previousState,
    );
  }
}

// ---------------------------------------------------------------------------
// Evidence building — shared between buildLearnerState and convert
// ---------------------------------------------------------------------------

/**
 * Build knowledge-state evidence records from SRS cards and proficiency
 * results.
 *
 * For each unique objective ID found in cards or proficiencies:
 *   - Uses only the observation time supplied with the proficiency result.
 *   - Uses the latest dated result. Resolves ties conservatively.
 *   - Reads retention and proficiency only from the objective result.
 *
 * Returns one evidence record per unique objective ID, keyed by objectiveId
 * so the engine maps it to graph nodes.
 */
function buildEvidence(
  cards: readonly SrsCardState[],
  proficiencies: readonly ObjectiveProficiencyResult[],
  now: number,
): KnowledgeStateEvidence[] {
  const allObjectiveIds = new Set(cards.map((card) => card.objectiveId));
  const proficiencyByObjective = new Map<string, ObjectiveProficiencyResult>();
  for (const prof of proficiencies) {
    allObjectiveIds.add(prof.objectiveId);
    if (prof.practiceCoverage === 0 && !prof.hasScoredReview) continue;
    if (prof.observedAt !== undefined && !isObservationTime(prof.observedAt, now)) continue;
    const previous = proficiencyByObjective.get(prof.objectiveId);
    const time = prof.observedAt ?? -1;
    const prior = previous?.observedAt ?? -1;
    if (time < prior) continue;
    if (!previous || time > prior) {
      proficiencyByObjective.set(prof.objectiveId, prof);
    } else if (previous.isProficient !== prof.isProficient) {
      proficiencyByObjective.set(prof.objectiveId, {
        ...prof,
        isProficient: false,
        retentionStrength: 0,
      });
    } else {
      proficiencyByObjective.set(prof.objectiveId, {
        ...prof,
        retentionStrength: Math.min(previous.retentionStrength, prof.retentionStrength),
      });
    }
  }

  const evidence: KnowledgeStateEvidence[] = [];
  for (const sourceId of allObjectiveIds) {
    const prof = proficiencyByObjective.get(sourceId);
    const entry: KnowledgeStateEvidence = { sourceId };
    if (prof) {
      // SRS owns the aggregate. A card alone contains no scored result.
      entry.retention = prof.retentionStrength;
      entry.isProficient = prof.isProficient;
      if (prof.observedAt !== undefined) entry.observedAt = prof.observedAt;
    }
    evidence.push(entry);
  }

  return evidence;
}

// ---------------------------------------------------------------------------
// buildKstState — convenience export (bridge → engine → fringe)
// ---------------------------------------------------------------------------

/**
 * Convenience function: run the full SRS→KST pipeline.
 *
 *   cards + proficiencies → bridge → getKnowledgeState → getOuterFringe
 *
 * Returns the complete knowledge state map and outer fringe in a single call.
 *
 * @param cards - SRS card states
 * @param proficiencies - Objective proficiency results
 * @param graph - Knowledge space graph
 * @param now - Reference timestamp (epoch ms)
 * @param thresholds - Optional per-call override of mastery thresholds
 * @param previousState - Optional previous knowledge state for hysteresis
 */
export function buildKstState(
  cards: readonly SrsCardState[],
  proficiencies: readonly ObjectiveProficiencyResult[],
  graph: KnowledgeSpace,
  now: number,
  config?: Partial<MasteryConfig>,
  previousState?: Map<string, KnowledgeStateEntry> | null,
): {
  state: Map<string, KnowledgeStateEntry>;
  fringe: FringeEntry[];
  fringeV3: OuterFringeV3;
} {
  const normalizedConfig = normalizeMasteryConfig(config);
  const bridge = new DefaultSrsToKstBridge(normalizedConfig);
  const state = bridge.convert({ cards, proficiencies, graph, now, previousState });
  const fringe = getOuterFringe(state, graph, undefined, normalizedConfig);
  const fringeV3 = getOuterFringeV3(state, graph, normalizedConfig);
  return { state, fringe, fringeV3 };
}
