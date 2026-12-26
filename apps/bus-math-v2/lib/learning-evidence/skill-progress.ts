import { computeObjectiveProficiency, stabilityToRetention } from "@math-platform/srs-engine";
import { nodes } from "../../curriculum/skill-graph/nodes.json";
import { edges } from "../../curriculum/skill-graph/edges.json";
import { createCard, reviewCard } from "../srs/scheduler";

export const businessSkills = nodes.filter(
  (node) => node.kind === "skill" && node.reviewStatus === "reviewed",
);
type Skill = (typeof businessSkills)[number];
export interface SkillProgress {
  nodeId: string;
  title: string;
  lessonSlug: string;
  lesson: number;
  taughtAt?: number;
  teachingVersion?: string;
  pendingAttemptId?: string;
  status:
    | "awaiting_instruction"
    | "unseen"
    | "pending"
    | "unscored"
    | "revise"
    | "introduced"
    | "practicing"
    | "mastered"
    | "due";
  gaps: string[];
  criteria: { description: string; points: number; maxPoints: number; missing: boolean }[];
  dueAt: number | null;
  retention: number | null;
  remediation?: string;
  missedCheck?: { prompt: string; selectedAnswer: string };
  history: { at: number; correct: boolean }[];
  question?: { ordinal: number; prompt: string; choices: string[] };
}
interface Grade {
  status: string;
  score?: number;
  maxScore?: number;
  gradedBy?: string;
  gradedAt?: number;
  explained?: boolean;
  rubric?: { id: string; description: string; points: number }[];
  finalCriteria?: { id: string; points: number; missingEvidence: boolean }[];
}
export interface Classwork {
  status: "awaiting_instruction" | "unseen" | "pending" | "unscored" | "revise" | "introduced";
  at: number;
  criteria: SkillProgress["criteria"];
}

/** A completed classroom task can introduce a skill. Retention requires later evidence. */
export function assessClasswork(skill: Skill, grade?: Grade): Classwork {
  if (!grade || grade.status === "draft") return { status: "unseen", at: 0, criteria: [] };
  const pending: Classwork = { status: "pending", at: 0, criteria: [] };
  const at = grade.gradedAt;
  if (grade.status === "returned") return { status: "revise", at: at ?? 0, criteria: [] };
  if (
    grade.status !== "graded" ||
    !at ||
    !grade.maxScore ||
    grade.maxScore <= 0 ||
    grade.score === undefined
  )
    return pending;
  if (skill.metadata.lessonSlug === "unit-1-lesson-2") {
    return { status: grade.score === grade.maxScore ? "introduced" : "revise", at, criteria: [] };
  }
  if (!grade.gradedBy) return pending;
  if (skill.metadata.lessonSlug === "unit-1-lesson-1") {
    return {
      status: grade.explained && grade.score === grade.maxScore ? "introduced" : "revise",
      at,
      criteria: [],
    };
  }
  const { rubric, finalCriteria } = grade;
  if (!finalCriteria) return { status: "unscored", at, criteria: [] };
  if (!rubric?.length || finalCriteria?.length !== rubric.length) return pending;
  const criteria: SkillProgress["criteria"] = [];
  const remaining = new Map(finalCriteria.map((item) => [item.id, item]));
  for (const rule of rubric) {
    const item = remaining.get(rule.id);
    if (!item || item.points < 0 || item.points > rule.points) return pending;
    remaining.delete(rule.id);
    criteria.push({
      description: rule.description,
      points: item.points,
      maxPoints: rule.points,
      missing: item.missingEvidence,
    });
  }
  return {
    status: criteria.every((c) => !c.missing && c.points === c.maxPoints) ? "introduced" : "revise",
    at,
    criteria,
  };
}

/** Recompute from the current teacher decision. Older checks cannot validate a corrected grade. */
export function skillProgress(
  skill: Skill,
  source: Classwork,
  attempts: SkillProgress["history"],
  now: number,
): SkillProgress {
  const history =
    source.status === "introduced" ? attempts.filter((e) => e.at > source.at && e.at <= now) : [];
  const row: SkillProgress = {
    nodeId: skill.id,
    title: skill.title,
    lessonSlug: skill.metadata.lessonSlug,
    lesson: Number(skill.metadata.lesson),
    status: source.status,
    criteria: source.criteria,
    dueAt: null,
    retention: null,
    history,
    gaps: [],
  };
  if (history.length === 0) return row;
  let card = createCard({
    studentId: "review",
    objectiveId: skill.id,
    problemFamilyId: skill.id,
    now: new Date(source.at).toISOString(),
  });
  for (const attempt of history) {
    card = reviewCard(card, attempt.correct ? "Good" : "Again", new Date(attempt.at).toISOString());
  }
  const latest = history[history.length - 1];
  const retention = stabilityToRetention(card.stability, (now - latest.at) / 86_400_000);
  const proficiency = computeObjectiveProficiency({
    objectiveId: skill.id,
    priority: "essential",
    variantEvidences: history.slice(-3).map((item) => ({
      variantKey: String(item.at),
      retentionStrength: retention,
      practiceCoverage: item.correct ? 1 : 0,
      fluencyConfidence: "none",
      timingReliable: false,
      baselineSampleCount: 0,
    })),
  });
  // A failed check schedules another review. It does not confirm recall.
  row.retention = latest.correct ? retention : null;
  row.dueAt = Date.parse(card.dueDate);
  row.status =
    row.dueAt <= now
      ? "due"
      : latest.correct && proficiency.isProficient
        ? "mastered"
        : "practicing";
  return row;
}

/** The graph has five required links. Project order does not block entry. */
export function applyPrerequisites(rows: SkillProgress[]) {
  return rows.map((row) => ({
    ...row,
    gaps: edges
      .filter((e) => e.to === row.nodeId)
      .filter((e) => {
        // One successful independent check permits the next exercise while review continues.
        const prior = rows.find((r) => r.nodeId === e.from);
        return (
          !prior ||
          !(
            prior.status === "mastered" ||
            ((prior.status === "practicing" || prior.status === "due") &&
              prior.history.at(-1)?.correct)
          )
        );
      })
      .map((e) => businessSkills.find((n) => n.id === e.from)!.title),
  }));
}
