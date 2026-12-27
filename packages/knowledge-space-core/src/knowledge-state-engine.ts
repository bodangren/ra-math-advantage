// Knowledge state engine — Phase 2 hysteresis implementation (kst-srs.v2 §3).
//
// Implements the hysteresis enter/exit algorithm (§3.3), retention decay
// (§3.3), and the four-way state machine (§3.2). The misconception-lifecycle
// pinning (§3.7) is deferred to later phases.
//
// Domain-neutral boundary: no app, convex, curriculum, or srs-engine imports.

import type { KnowledgeSpace } from "./types";
import type { KnowledgeStateEntry, MasteryThresholds, MasteryState } from "./mastery-state";
import { MASTERY_THRESHOLDS_DEFAULT } from "./mastery-state";
import { stabilityToRetention as canonicalStabilityToRetention } from "@math-platform/srs-engine";

/**
 * Minimal student shape consumed by the engine. The structural `{ id: string }`
 * requirement lets callers pass either a domain-specific `StudentId` or a
 * richer student envelope — see kst-srs.v2 §3.5.
 */
export interface KnowledgeStateStudentRef {
  id: string;
}

/**
 * Generic evidence record. Carries per-skill SRS card state, proficiency
 * evidence, and optional pre-computed mastery/retention so the SRS→KST bridge
 * (Phase 3) and the engine itself can coexist on the same contract surface.
 *
 * Phase 2 adds `stability` and `lastReviewedAt` so `stabilityToRetention`
 * can compute retention from the FSRS-style per-card stability.
 */
export type KnowledgeStateEvidence = {
  /** Source identifier (objective id, card id, or external probe id). */
  sourceId: string;
  /** Optional observation timestamp (epoch ms). */
  observedAt?: number;
  /** Optional mastery contribution in [0, 1]. */
  mastery?: number;
  /** Optional pre-computed retention in [0, 1]. */
  retention?: number;
  /** Optional proficiency flag. */
  isProficient?: boolean;
  /** Optional FSRS-style card stability in days. */
  stability?: number;
  /** Optional timestamp of the last review (epoch ms). */
  lastReviewedAt?: number;
};

/** A learner observation must have occurred by the supplied calculation time. */
export function isObservationTime(time: number | undefined, now: number): time is number {
  return (
    typeof time === "number" &&
    Number.isSafeInteger(time) &&
    time >= 0 &&
    Number.isSafeInteger(now) &&
    time <= now
  );
}

// ---------------------------------------------------------------------------
// Retention compatibility (kst-srs.v3.2 §13.5)
// ---------------------------------------------------------------------------

/**
 * Compatibility alias for the canonical SRS-owned retention implementation.
 * New KST callers should pass pre-aggregated objective evidence instead.
 *
 * @param stability - FSRS-style stability in days (> 0)
 * @param deltaDays - Elapsed time in days since last review (≥ 0)
 * @returns retention ∈ [0, 1]
 * @deprecated Import from `@math-platform/srs-engine` and pass aggregated
 * objective retention across the SRS→KST adapter boundary.
 */
export function stabilityToRetention(stability: number, deltaDays: number): number {
  return canonicalStabilityToRetention(stability, deltaDays);
}

// ---------------------------------------------------------------------------
// State determination helper (hysteresis)
// ---------------------------------------------------------------------------

/**
 * Determine the four-way mastery state given proficiency, retention,
 * previous state, and thresholds.
 *
 * The hysteresis rules (kst-srs.v2 §3.3):
 *   1. `isProficient && retention ≥ masteryEnter` → `mastered`
 *   2. Previously `mastered` + `retention < masteryExit` → `decaying`
 *   3. Previously `decaying` + `retention ≥ masteryEnter` + `isProficient` → `mastered`
 *   4. Previously `decaying` + `retention < masteryExit * 0.5` → `inProgress` (deep decay)
 *   5. No evidence → `untouched`
 *   6. Has evidence but not proficient → `inProgress`
 *
 * The function is pure and exported for testability of the state machine
 * in isolation from the graph/evidence iteration.
 */
export function determineState(
  isProficient: boolean,
  retention: number,
  prevState: MasteryState | undefined,
  thresholds: MasteryThresholds,
): MasteryState {
  // Re-enter / enter mastered on proficiency + high retention
  if (isProficient && retention >= thresholds.masteryEnter) {
    return "mastered";
  }

  // Not proficient → inProgress if there's any evidence
  if (!isProficient) {
    return "inProgress";
  }

  // Proficient but retention is below masteryEnter
  if (prevState === "mastered") {
    if (retention < thresholds.masteryExit) {
      return "decaying";
    }
    // Between exit and enter: hysteresis keeps us in mastered
    return "mastered";
  }

  if (prevState === "decaying") {
    if (retention < thresholds.masteryExit * 0.5) {
      // Deep decay: fall to inProgress
      return "inProgress";
    }
    // Still decaying
    return "decaying";
  }

  // No meaningful previous state or previous was inProgress/untouched
  return "inProgress";
}

// Keep each score with its own observation time. A review without a result
// can show that practice started, but cannot erase a score or supply credit.
function latestResults(evidence: readonly KnowledgeStateEvidence[], now: number) {
  const results = new Map<
    string,
    { retention: number; isProficient?: boolean; observedAt?: number }
  >();
  for (const ev of evidence) {
    const { sourceId, lastReviewedAt, isProficient } = ev;
    if (typeof isProficient !== "boolean") {
      if (!results.has(sourceId)) results.set(sourceId, { retention: 0 });
      continue;
    }
    const time = ev.observedAt === undefined ? lastReviewedAt : ev.observedAt;
    if (time !== undefined && !isObservationTime(time, now)) continue;
    let retention = ev.retention ?? 0;
    if (
      ev.retention === undefined &&
      ev.stability !== undefined &&
      isObservationTime(lastReviewedAt, now)
    ) {
      retention = stabilityToRetention(ev.stability, (now - lastReviewedAt) / 86400000);
    }
    // A bad retention estimate cannot erase a known failure.
    if (!Number.isFinite(retention) || retention < 0 || retention > 1) {
      if (isProficient) continue;
      retention = 0;
    }

    // Dated scores take precedence over legacy aggregates. Conflicting
    // results at the same time cannot establish credit in either order.
    const previous = results.get(sourceId);
    if (previous?.isProficient !== undefined) {
      if ((time ?? -1) < (previous.observedAt ?? -1)) continue;
      if (time === previous.observedAt) {
        if (isProficient !== previous.isProficient) {
          results.set(sourceId, { retention: 0, isProficient: false, observedAt: time });
          continue;
        }
        retention = Math.min(retention, previous.retention);
      }
    }
    results.set(sourceId, { retention, isProficient, observedAt: time });
  }
  return results;
}

// ---------------------------------------------------------------------------
// getKnowledgeState — main entry point
// ---------------------------------------------------------------------------

/**
 * Compute the knowledge state for a student over a knowledge space graph.
 *
 * Pure, deterministic, time-aware. The `now` timestamp is injected by the
 * caller (never `Date.now()`). The optional `previousState` parameter
 * enables hysteresis: the caller passes the result of the previous
 * computation, and the engine uses it to decide whether to downgrade a
 * previously-mastered skill to `decaying` or to allow re-entry to
 * `mastered` on recovery.
 *
 * @param student - Student reference (structural `{ id: string }`)
 * @param evidence - Read-only evidence list with per-skill SRS state
 * @param graph - Knowledge space graph whose nodes define the output keys
 * @param now - Reference timestamp (epoch ms)
 * @param thresholds - Optional per-call override of mastery thresholds
 * @param previousState - Optional previous knowledge state for hysteresis
 * @returns Map<NodeId, KnowledgeStateEntry> — one entry per graph node
 */
export function getKnowledgeState(
  _student: KnowledgeStateStudentRef,
  evidence: readonly KnowledgeStateEvidence[],
  graph: KnowledgeSpace,
  now: number,
  thresholds?: Partial<MasteryThresholds>,
  previousState?: Map<string, KnowledgeStateEntry> | null,
): Map<string, KnowledgeStateEntry> {
  const t: MasteryThresholds = { ...MASTERY_THRESHOLDS_DEFAULT, ...thresholds };

  const evidenceByNode = latestResults(evidence, now);

  const result = new Map<string, KnowledgeStateEntry>();

  for (const node of graph.nodes) {
    const ev = evidenceByNode.get(node.id);
    const prev = previousState?.get(node.id);

    if (!ev) {
      // No evidence at all → untouched
      result.set(node.id, {
        nodeId: node.id,
        mastery: 0,
        retention: 0,
        isProficient: false,
        state: "untouched",
      });
      continue;
    }

    const { retention, isProficient = false, observedAt } = ev;

    /**
     * Mastery is a monotonic mapping from retention weighted by proficiency.
     *
     * JSDoc per Phase 2 plan: `mastery = retention * (isProficient ? 1.0 : 0.6)`.
     * Track 3 (calibration) may tune this formula; the contract is that mastery
     * is always in [0, 1] and is monotonic in retention.
     */
    const proficiencyFactor = isProficient ? 1.0 : 0.6;
    const mastery = Math.max(0, Math.min(1, retention * proficiencyFactor));

    const state = determineState(isProficient, retention, prev?.state, t);
    result.set(node.id, {
      nodeId: node.id,
      mastery,
      retention,
      isProficient,
      state,
      ...(ev.isProficient === undefined ? { unscored: true } : {}),
      lastUpdated: now,
      // Retain an explicit negative result even when its date is unknown.
      // An estimate or an unused card cannot establish a failed observation.
      ...(observedAt !== undefined
        ? { evidence: [{ sourceId: node.id, observedAt }] }
        : ev.isProficient === false
          ? { evidence: [{ sourceId: node.id }] }
          : {}),
    });
  }

  return result;
}
