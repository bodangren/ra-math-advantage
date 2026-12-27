import {
  runRealT6Loop,
  type StudentMisconceptionLoopState,
} from "@math-platform/knowledge-space-practice";
import { buildPracticeSubmissionEnvelope } from "@math-platform/practice-core/contract";
import {
  progressCheck,
  recoveryChecks,
  stepInputs,
} from "../../lib/precalc/practice/transfer-recovery";
import { normalizeMathInput, numericAnswer } from "@math-platform/practice-core";
import type { Doc, Id } from "../_generated/dataModel";
import type { QueryCtx, MutationCtx } from "../_generated/server";
import { sameActivityJson } from "./activities";
import { changeTransfer } from "../../lib/precalc/practice/change-transfer";
import { polynomialsTransfer } from "../../lib/precalc/practice/polynomials-transfer";
import { tangentTransfer } from "../../lib/precalc/practice/tangent-transfer";
import { rationalTransfer } from "../../lib/precalc/practice/rational-transfer";
import { transformationsTransfer } from "../../lib/precalc/practice/transformations-transfer";
import { selectionTransfer } from "../../lib/precalc/practice/selection-transfer";
import { modelingTransfer } from "../../lib/precalc/practice/modeling-transfer";
import { graphsTransfer } from "../../lib/precalc/practice/graphs-transfer";
import { unmatchedZero, zerosTransfer } from "../../lib/precalc/practice/zeros-transfer";
import { tailsTransfer } from "../../lib/precalc/practice/tails-transfer";
import { sequencesTransfer } from "../../lib/precalc/practice/sequences-transfer";
import { exponentsTransfer } from "../../lib/precalc/practice/exponents-transfer";
import { fitTransfer } from "../../lib/precalc/practice/fit-transfer";
import { compositionTransfer } from "../../lib/precalc/practice/composition-transfer";
import { logarithmsTransfer } from "../../lib/precalc/practice/logarithms-transfer";
import { logsolveTransfer } from "../../lib/precalc/practice/logsolve-transfer";
import { semilogTransfer } from "../../lib/precalc/practice/semilog-transfer";
import { periodicTransfer } from "../../lib/precalc/practice/periodic-transfer";
import { circleTransfer } from "../../lib/precalc/practice/circle-transfer";
import { wavesTransfer } from "../../lib/precalc/practice/waves-transfer";
import { inverseTransfer } from "../../lib/precalc/practice/inverse-transfer";
import { identitiesTransfer } from "../../lib/precalc/practice/identities-transfer";
import { polarTransfer } from "../../lib/precalc/practice/polar-transfer";
import { motionTransfer } from "../../lib/precalc/practice/motion-transfer";
import { conicsTransfer } from "../../lib/precalc/practice/conics-transfer";
import { vectorsTransfer } from "../../lib/precalc/practice/vectors-transfer";
import { matricesTransfer } from "../../lib/precalc/practice/matrices-transfer";
import { representationsTransfer } from "../../lib/precalc/practice/representations-transfer";
import { ratesTransfer } from "../../lib/precalc/practice/rates-transfer";
import { stepProgressLimit } from "../../lib/precalc/practice/transfer-question";
import type {
  StepProgress,
  TransferQuestion,
  TransferTask,
  TransferResult,
  TransferReview,
} from "../../lib/precalc/practice/transfer-question";
import change from "../../curriculum/precalc/skill-checks/change.json";
import rates from "../../curriculum/precalc/skill-checks/rates.json";
import polynomials from "../../curriculum/precalc/skill-checks/polynomials.json";
import tangent from "../../curriculum/precalc/skill-checks/tangent.json";
import rational from "../../curriculum/precalc/skill-checks/rational.json";
import transformations from "../../curriculum/precalc/skill-checks/transformations.json";
import selection from "../../curriculum/precalc/skill-checks/selection.json";
import modeling from "../../curriculum/precalc/skill-checks/modeling.json";
import graphs from "../../curriculum/precalc/skill-checks/graphs.json";
import zeros from "../../curriculum/precalc/skill-checks/zeros.json";
import tails from "../../curriculum/precalc/skill-checks/tails.json";
import sequences from "../../curriculum/precalc/skill-checks/sequences.json";
import exponents from "../../curriculum/precalc/skill-checks/exponents.json";
import fit from "../../curriculum/precalc/skill-checks/fit.json";
import composition from "../../curriculum/precalc/skill-checks/composition.json";
import logarithms from "../../curriculum/precalc/skill-checks/logarithms.json";
import logsolve from "../../curriculum/precalc/skill-checks/logsolve.json";
import semilog from "../../curriculum/precalc/skill-checks/semilog.json";
import periodic from "../../curriculum/precalc/skill-checks/periodic.json";
import circle from "../../curriculum/precalc/skill-checks/circle.json";
import waves from "../../curriculum/precalc/skill-checks/waves.json";
import inverse from "../../curriculum/precalc/skill-checks/inverse.json";
import identities from "../../curriculum/precalc/skill-checks/identities.json";
import polar from "../../curriculum/precalc/skill-checks/polar.json";
import motion from "../../curriculum/precalc/skill-checks/motion.json";
import conics from "../../curriculum/precalc/skill-checks/conics.json";
import vectors from "../../curriculum/precalc/skill-checks/vectors.json";
import matrices from "../../curriculum/precalc/skill-checks/matrices.json";

// Reuse the written checks' exact node and lesson. No teacher content leaves the server.
const skills = Object.entries({
  ...change,
  ...rates,
  ...polynomials,
  ...tangent,
  ...rational,
  ...transformations,
  ...selection,
  ...modeling,
  ...graphs,
  ...zeros,
  ...tails,
  ...sequences,
  ...exponents,
  ...fit,
  ...composition,
  ...logarithms,
  ...logsolve,
  ...semilog,
  ...periodic,
  ...circle,
  ...waves,
  ...inverse,
  ...identities,
  ...polar,
  ...motion,
  ...conics,
  ...vectors,
  ...matrices,
}).map(([nodeId, { row, title, lesson }]) => ({
  nodeId,
  row,
  title,
  topic: lesson.slice(6),
}));
type Skill = (typeof skills)[number];
const stableId = (skill: Skill) => skill.nodeId + ".transfer.v1";
const componentKey = "precalculus-transfer";
function expected(skill: Skill) {
  return {
    stableActivityId: stableId(skill),
    componentKey,
    displayName: skill.title,
    props: { nodeId: skill.nodeId, row: skill.row, mode: "independent_practice" },
    gradingConfig: { generatorKey: stableId(skill) },
  };
}

async function activity(ctx: QueryCtx, skill: Skill) {
  const [row, duplicate] = await ctx.db
    .query("activities")
    .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stableId(skill)))
    .take(2);
  if (duplicate) return false;
  if (!row) return null;
  const fields = expected(skill);
  return row.componentKey === componentKey &&
    sameActivityJson(row.props, fields.props) &&
    sameActivityJson(row.gradingConfig, fields.gradingConfig)
    ? row
    : false;
}

export async function seedTransfer(ctx: MutationCtx) {
  let created = 0;
  for (const skill of skills) {
    const existing = await activity(ctx, skill);
    if (existing === false) throw new Error("Check the transfer activity for " + skill.title);
    if (existing) continue;
    const now = Date.now();
    await ctx.db.insert("activities", {
      ...expected(skill),
      approval: { status: "unreviewed" },
      createdAt: now,
      updatedAt: now,
    });
    created++;
  }
  return created;
}
async function available(ctx: QueryCtx, skill: Skill) {
  const item = await activity(ctx, skill);
  return item && item.approval?.status !== "rejected" && item.approval?.status !== "needs_changes"
    ? item
    : null;
}
export async function transferLinks(ctx: QueryCtx, topic: string) {
  const links = [];
  for (const skill of skills) {
    if (skill.topic === topic && (await available(ctx, skill)))
      links.push({ row: skill.row, title: skill.title });
  }
  return links.sort((a, b) => a.row - b.row);
}
export function transferTask(row: number, attempt: number, saved?: Doc<"activity_submissions">) {
  const seed = (attempt - 1) % 12;
  // Use each seed once per question type. Older 776 attempts always started with "real".
  // Only a stored attempt can select the old question. Never infer it from incoming answers.
  if (row === 776 && saved?.submissionData?.parts?.[0]?.partId !== "real") {
    const firstCycle = (attempt - 1) % 24 < 12;
    if ((attempt % 2 === 0) === firstCycle) return unmatchedZero(seed);
  }
  const task =
    changeTransfer(row, seed) ??
    ratesTransfer(row, seed) ??
    polynomialsTransfer(row, seed) ??
    rationalTransfer(row, seed) ??
    representationsTransfer(row, seed) ??
    transformationsTransfer(row, seed) ??
    selectionTransfer(row, seed) ??
    modelingTransfer(row, seed) ??
    graphsTransfer(row, seed) ??
    zerosTransfer(row, seed) ??
    tailsTransfer(row, seed) ??
    sequencesTransfer(row, seed) ??
    exponentsTransfer(row, seed) ??
    fitTransfer(row, seed) ??
    compositionTransfer(row, seed) ??
    logarithmsTransfer(row, seed) ??
    logsolveTransfer(row, seed) ??
    semilogTransfer(row, seed) ??
    periodicTransfer(row, seed) ??
    circleTransfer(row, seed) ??
    wavesTransfer(row, seed) ??
    inverseTransfer(row, seed) ??
    identitiesTransfer(row, seed) ??
    polarTransfer(row, seed) ??
    motionTransfer(row, seed) ??
    conicsTransfer(row, seed) ??
    vectorsTransfer(row, seed) ??
    matricesTransfer(row, seed) ??
    tangentTransfer(row, seed);
  if (!task) throw new Error("Unknown transfer question");
  return task;
}

function missedParts(parts: unknown): string[] {
  if (!Array.isArray(parts)) return [];
  return parts
    .filter((p) => p?.isCorrect === false && typeof p.partId === "string")
    .map((p) => p.partId);
}

function matchesQuestion(
  question: TransferQuestion,
  saved: unknown,
): saved is { rawAnswer: string; isCorrect: boolean; partId: string }[] {
  return (
    Array.isArray(saved) &&
    saved.length === question.parts.length &&
    question.parts.every(
      (p, i) =>
        saved[i]?.partId === p.id &&
        typeof saved[i].isCorrect === "boolean" &&
        typeof saved[i].rawAnswer === "string",
    )
  );
}

function result(
  saved: Pick<
    Doc<"activity_submissions">,
    | "_id"
    | "precalcSharedSteps"
    | "attemptOrdinal"
    | "score"
    | "maxScore"
    | "submissionData"
    | "feedback"
  >,
  question: TransferQuestion,
): TransferResult {
  const savedParts = saved.submissionData?.parts;
  const { prompt, points, semiLog, wave, parts } = question;
  const review = matchesQuestion(question, savedParts)
    ? {
        prompt,
        ...(points ? { points } : {}),
        ...(wave ? { wave } : {}),
        ...(semiLog ? { semiLog } : {}),
        parts: parts.map(({ id, label, feedback }, i) => ({
          id,
          label,
          rawAnswer: savedParts[i].rawAnswer,
          isCorrect: savedParts[i].isCorrect,
          explanation: feedback,
        })),
      }
    : undefined;
  return {
    ...(review ? { review } : {}),
    submissionId: saved._id,
    ...(saved.precalcSharedSteps ? { sharedSteps: saved.precalcSharedSteps } : {}),
    attempt: saved.attemptOrdinal!,
    score: saved.score!,
    maxScore: saved.maxScore!,
    missed: missedParts(saved.submissionData?.parts),
    feedback: saved.feedback!,
  };
}

export async function transferState(ctx: QueryCtx, learnerId: Id<"profiles">, row: number) {
  const skill = skills.find((s) => s.row === row);
  if (!skill) return null;
  const item = await available(ctx, skill);
  if (!item) return null;
  const last = await ctx.db
    .query("activity_submissions")
    .withIndex("by_user_activity_attempt_ordinal", (q) =>
      q.eq("userId", learnerId).eq("activityId", item._id),
    )
    .order("desc")
    .first();
  if (
    last &&
    (last.stableActivityId !== stableId(skill) ||
      !Number.isSafeInteger(last.attemptOrdinal) ||
      !(last.attemptOrdinal! > 0))
  )
    return null;
  const attempt = (last?.attemptOrdinal ?? 0) + 1;
  // Keep the next question in sequence even if the previous result cannot be verified.
  return { skill, item, last: last && checkedGrade(skill, last) ? last : null, attempt };
}
type State = NonNullable<Awaited<ReturnType<typeof transferState>>>;
export function transferReview(
  submission: Doc<"activity_submissions">,
): TransferReview | undefined {
  if (!submission.stableActivityId?.endsWith(".transfer.v1")) return;
  const skill = skills.find((s) => stableId(s) === submission.stableActivityId);
  if (!skill) return;
  const grade = checkedGrade(skill, submission);
  if (!grade) return;
  const { attemptNumber: attempt, parts: saved } = grade.submissionData;
  const question = transferTask(skill.row, attempt, submission);
  return {
    title: skill.title,
    row: skill.row,
    ...(question.wave ? { wave: question.wave } : {}),
    ...(question.semiLog ? { semiLog: question.semiLog } : {}),
    ...(question.curve ? { curve: question.curve } : {}),
    ...(submission.precalcSharedSteps ? { sharedSteps: submission.precalcSharedSteps } : {}),
    missed: missedParts(saved),
    attempt,
    prompt: question.prompt,
    ...(question.points ? { points: question.points } : {}),
    parts: question.parts.map(({ label }, i) => ({
      label,
      rawAnswer: saved[i].rawAnswer,
      isCorrect: saved[i].isCorrect,
    })),
  };
}

export function studentTask({ skill, attempt, last }: State): TransferTask {
  const { prompt, points, curve, semiLog, wave, parts } = transferTask(skill.row, attempt);
  const previous = last && transferTask(skill.row, last.attemptOrdinal!, last);
  return {
    ...skill,
    attempt,
    prompt,
    ...(points ? { points } : {}),
    ...(wave ? { wave } : {}),
    ...(semiLog ? { semiLog } : {}),
    ...(curve ? { curve } : {}),
    parts: parts.map(({ id, label, choices }) => ({ id, label, ...(choices ? { choices } : {}) })),
    ...(previous?.curve ? { previousCurve: previous.curve } : {}),
    last: last && previous ? result(last, previous) : null,
  };
}
// Inputs have already passed numericAnswer. Compare decimals before floating-point rounding.
function exactAmount(text: string, expected: number) {
  function decimal(raw: string) {
    const [whole, digits = ""] = raw.trim().split(".");
    return [BigInt(whole + digits), BigInt("1" + "0".repeat(digits.length))];
  }
  const [top, bottom = "1"] = normalizeMathInput(text).split("/");
  const [a, b] = decimal(top);
  const [c, d] = decimal(bottom);
  const [x, y] = decimal(String(expected));
  return a * d * y === b * c * x;
}

function gradeTransfer(
  skill: Skill,
  attempt: number,
  answers: Record<string, string>,
  now: number,
  saved?: Doc<"activity_submissions">,
) {
  const question = transferTask(skill.row, attempt, saved);
  const status: "submitted" | "graded" =
    saved?.submissionData?.status === "submitted" ? "submitted" : "graded";
  if (Object.keys(answers).length !== question.parts.length) return null;
  const parts = [];
  const missed: string[] = [];
  for (const part of question.parts) {
    const rawAnswer = answers[part.id];
    if (typeof rawAnswer !== "string" || rawAnswer.length > 240 || !rawAnswer.trim()) return null;
    const value = part.choices ? rawAnswer : numericAnswer(rawAnswer);
    if (value === undefined || (part.choices && !part.choices.includes(rawAnswer))) return null;
    const isCorrect =
      typeof part.answer === "number" ? exactAmount(rawAnswer, part.answer) : value === part.answer;
    if (!isCorrect) missed.push(part.label + " — " + part.feedback);
    // This form offers hints and worked steps only after the score is final.
    // Older submissions did not record assistance. Keep that evidence unknown.
    parts.push({
      partId: part.id,
      rawAnswer,
      isCorrect,
      score: Number(isCorrect),
      maxScore: 1,
      ...(status === "graded" ? { hintsUsed: 0, revealStepsSeen: 0 } : {}),
    });
  }
  const stableActivityId = stableId(skill);
  return {
    stableActivityId,
    maxScore: parts.length,
    score: parts.length - missed.length,
    feedback: missed.length ? missed.join("\n") : "All parts are correct.",
    submissionData: {
      contractVersion: "practice.v1" as const,
      activityId: stableActivityId,
      mode: "independent_practice" as const,
      status,
      attemptNumber: attempt,
      submittedAt: new Date(now).toISOString(),
      answers,
      parts,
    },
  };
}

function checkedGrade(skill: Skill, saved: Doc<"activity_submissions">) {
  const { attemptOrdinal: attempt, submittedAt, submissionData } = saved;
  const answers = submissionData?.answers;
  if (
    saved.stableActivityId !== stableId(skill) ||
    !attempt ||
    !Number.isSafeInteger(attempt) ||
    attempt < 1 ||
    !Number.isSafeInteger(submittedAt) ||
    submittedAt <= 0 ||
    !Number.isFinite(new Date(submittedAt).getTime()) ||
    saved.gradedAt !== submittedAt ||
    saved.createdAt !== submittedAt ||
    saved.updatedAt !== submittedAt ||
    saved.gradedBy !== undefined ||
    saved.alternate ||
    !answers ||
    typeof answers !== "object" ||
    Array.isArray(answers)
  )
    return null;
  const grade = gradeTransfer(skill, attempt, answers, submittedAt, saved);
  if (
    !grade ||
    grade.score !== saved.score ||
    grade.maxScore !== saved.maxScore ||
    !sameActivityJson(grade.submissionData, submissionData)
  )
    return null;
  return grade;
}

// Recheck the original question before exporting an attempt. Never export student answers.
export async function verifiedTransfer(ctx: QueryCtx, saved: Doc<"activity_submissions">) {
  const skill = skills.find((s) => stableId(s) === saved.stableActivityId);
  if (!skill || (await available(ctx, skill))?._id !== saved.activityId) return null;
  const grade = checkedGrade(skill, saved);
  if (!grade) return null;
  const { attemptNumber: attempt } = grade.submissionData;
  const { submittedAt } = saved;
  return {
    row: skill.row,
    title: skill.title,
    attempt,
    submittedAt,
    score: grade.score,
    maxScore: grade.maxScore,
    missed: missedParts(grade.submissionData.parts),
  };
}

// The dashboard already reads the student's newest submissions first. Never fall back
// to a previous miss when the latest attempt is correct or cannot be verified.
export async function recentTransferPractice(
  ctx: QueryCtx,
  recent: Doc<"activity_submissions">[],
  now: number,
  published: Set<string>,
  earlierChecks: { row: number; activityId: Id<"activities"> | null }[],
) {
  const seen = new Set<string>();
  const results = await Promise.all(
    recent.map(async (saved, index) => {
      const id = saved.stableActivityId;
      if (!id?.endsWith(".transfer.v1") || seen.has(id)) return null;
      seen.add(id);
      const { attemptOrdinal, submittedAt, score, maxScore } = saved;
      if (
        !attemptOrdinal ||
        submittedAt > now ||
        score === undefined ||
        maxScore === undefined ||
        score > maxScore
      )
        return null;
      const skill = skills.find((s) => stableId(s) === id);
      if (!skill || !published.has(skill.topic)) return null;
      // The time, insertion order and attempt number must agree for this skill.
      if (
        recent.some(
          (other, i) =>
            i !== index &&
            (other.activityId === saved.activityId || other.stableActivityId === id) &&
            (i < index ||
              !Number.isSafeInteger(other.submittedAt) ||
              other.submittedAt <= 0 ||
              other.submittedAt >= submittedAt ||
              !Number.isSafeInteger(other.attemptOrdinal) ||
              !other.attemptOrdinal ||
              other.attemptOrdinal >= attemptOrdinal),
        )
      )
        return null;
      if (score === maxScore) {
        // Reuse the dashboard window. A partial history cannot establish a practice goal.
        if (attemptOrdinal < 2 || attemptOrdinal >= stepProgressLimit(skill.row)) return null;
        const rows = recent
          .filter((s) => s.activityId === saved.activityId || s.stableActivityId === id)
          .reverse();
        if (
          rows.length !== attemptOrdinal ||
          rows.some(
            (s, i) =>
              s.activityId !== saved.activityId ||
              (i > 0 && s.submittedAt <= rows[i - 1].submittedAt),
          )
        )
          return null;
        const { stepProgress } = progressFromAttempts(skill, rows);
        const unfinished = stepProgress?.filter((step) => step.correct < 3);
        if (!unfinished?.length) return null;
        // A new form can change the operation for a part or use a different part for the same step.
        const next = attemptOrdinal + 1;
        const parts = transferTask(skill.row, next).parts.map((part) => part.id);
        const checks = recoveryChecks(skill.row, parts, next);
        const steps = unfinished.map(({ title, earlierLesson, correct }) => ({
          title,
          earlierLesson,
          correct,
          onNextQuestion: checks.some(
            (check) => progressCheck(skill.row, check, next).title === title,
          ),
        }));
        const earlier = earlierChecks.find((check) => check.row === skill.row);
        const activityId = earlier ? earlier.activityId : (await available(ctx, skill))?._id;
        if (saved.activityId !== activityId) return null;
        return { row: skill.row, topic: skill.topic, title: skill.title, steps };
      }
      const check = await verifiedTransfer(ctx, saved);
      if (!check) return null;
      return {
        row: check.row,
        topic: skill.topic,
        title: check.title,
        attempt: check.attempt,
        score,
        maxScore,
      };
    }),
  );
  return {
    transferMisses: results.filter((item) => item && !item.steps),
    transferSteps: results.filter((item) => item?.steps),
  };
}

// The student and teacher see the same practice history. Never update credit here.
export async function transferProgress(
  ctx: QueryCtx,
  learnerId: Id<"profiles">,
  activityId: Id<"activities">,
  row: number,
  attempt: number,
): Promise<{ stepProgress?: StepProgress[] }> {
  if (attempt < 2) return {};
  const skill = skills.find((s) => s.row === row);
  if (!skill) return {};
  // Each skill has 12 new questions, or 24 for the two conjugate forms.
  // Include one more row to detect a duplicate at the edge of the first cycle.
  const limit = stepProgressLimit(row);
  const rows = await ctx.db
    .query("activity_submissions")
    .withIndex("by_user_activity_attempt_ordinal", (q) =>
      q.eq("userId", learnerId).eq("activityId", activityId),
    )
    .take(limit + 1);
  if (rows.length !== Math.min(attempt, limit + 1)) return {};
  return progressFromAttempts(skill, rows);
}

function progressFromAttempts(
  skill: Skill,
  rows: Doc<"activity_submissions">[],
): { stepProgress?: StepProgress[] } {
  const { row } = skill;
  const limit = stepProgressLimit(row);
  const seen = new Set<string>();
  const steps = new Map<string, StepProgress>();
  let state: StudentMisconceptionLoopState = { active: [], cleanStreaks: {} };
  for (const [i, saved] of rows.entries()) {
    if (saved.attemptOrdinal !== i + 1 || (i && saved.submittedAt < rows[i - 1].submittedAt))
      return {};
    if (i === limit) break;
    const grade = checkedGrade(skill, saved);
    if (!grade) return {};
    const data = grade.submissionData;
    // Old conjugate attempts could use the same question twice.
    const question = data.parts[0].partId + ":" + (i % 12);
    if (seen.has(question)) continue;
    seen.add(question);
    const bindings = new Map<string, string[]>();
    const missed = missedParts(data.parts);
    // One step can use several answers, such as both quotient terms in long division.
    const dependent = data.parts
      .filter(({ partId }) => stepInputs(row, partId, i + 1).some((id) => missed.includes(id)))
      .map(({ partId }) => partId);
    const unconfirmed = recoveryChecks(row, dependent, i + 1);
    const parts = data.parts.map((part) => {
      const [check] = recoveryChecks(row, [part.partId], i + 1);
      if (!check) return part;
      const { title, earlierLesson } = progressCheck(row, check, i + 1);
      // Keep the point without advancing the step. A wrong answer still resets it.
      if (part.isCorrect && unconfirmed.some((step) => step.title === check.title)) return part;
      bindings.set(part.partId, [title]);
      if (part.isCorrect) return part;
      if (steps.get(title)?.missedAt !== i + 1)
        steps.set(title, {
          title,
          earlierLesson,
          partId: part.partId,
          missedAt: i + 1,
          correct: 0,
        });
      return { ...part, misconceptionTags: [title] };
    });
    if (!steps.size) continue;
    const result = runRealT6Loop({
      submission: buildPracticeSubmissionEnvelope({ ...data, parts }),
      state,
      resolutionThreshold: 3,
      affectedSkillsByMisconception: new Map([...steps.keys()].map((title) => [title, [title]])),
      verifiedSkillIdsByPart: bindings,
    });
    state = result.updatedState;
    for (const title of result.active) steps.get(title)!.correct = state.cleanStreaks[title];
    for (const title of result.resolved) steps.get(title)!.correct = 3;
  }
  return steps.size ? { stepProgress: [...steps.values()] } : {};
}

export async function saveTransfer(
  ctx: MutationCtx,
  state: State,
  learnerId: Id<"profiles">,
  attempt: number,
  answers: Record<string, string>,
) {
  const { skill, item, last } = state;
  if (attempt !== state.attempt) {
    return last &&
      attempt === last.attemptOrdinal &&
      sameActivityJson(answers, last.submissionData.answers)
      ? result(last, transferTask(skill.row, attempt, last))
      : null;
  }
  const now = Date.now();
  const grade = gradeTransfer(skill, attempt, answers, now);
  if (!grade) return null;
  const submissionId = await ctx.db.insert("activity_submissions", {
    courseKey: "precalc",
    userId: learnerId,
    activityId: item._id,
    attemptOrdinal: attempt,
    ...grade,
    submittedAt: now,
    gradedAt: now,
    createdAt: now,
    updatedAt: now,
  });
  return result(
    { _id: submissionId, attemptOrdinal: attempt, ...grade },
    transferTask(skill.row, attempt),
  );
}
