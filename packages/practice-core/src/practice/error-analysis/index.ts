/**
 * Teacher Practice Error Analysis
 *
 * Provides deterministic and AI-assisted error summaries for teacher review
 * of practice submissions. Operates on stored practice.v1 envelopes and
 * misconception tags from the grading layer.
 */

import type { PracticeSubmissionEnvelope, PracticeSubmissionPart } from "../contract";

// ── Types ──────────────────────────────────────────────────────────────────

export interface MisconceptionSummary {
  tag: string;
  count: number;
  affectedParts: string[];
  affectedStudents: string[];
}

export interface PracticeSubmissionEvidence {
  contractVersion?: string;
  activityId?: string;
  mode?: string;
  status?: string;
  attemptNumber?: number;
  submittedAt?: string;
  answers?: Record<string, unknown>;
  parts?: Array<Record<string, unknown>>;
  artifact?: Record<string, unknown>;
  interactionHistory?: unknown[];
  analytics?: Record<string, unknown>;
  studentFeedback?: string;
  teacherSummary?: string;
}

export interface SubmissionEvidence {
  kind: "spreadsheet" | "practice";
  activityId: string;
  activityTitle: string;
  componentKey: string;
  submittedAt: string;
  spreadsheetData?: unknown;
  submissionData?: PracticeSubmissionEvidence | Record<string, unknown>;
  attemptNumber?: number;
  score?: number | null;
  maxScore?: number | null;
  feedback?: string | null;
}

export interface PartOutcomeSummary {
  partId: string;
  totalAttempts: number;
  correctCount: number;
  incorrectCount: number;
  accuracyRate: number;
  commonMisconceptions: MisconceptionSummary[];
}

export interface StudentErrorProfile {
  studentId: string;
  submissionId: string;
  activityId: string;
  totalParts: number;
  correctParts: number;
  incorrectParts: number;
  misconceptions: string[];
  submittedAt: string;
}

export interface LessonErrorSummary {
  lessonId: string;
  totalSubmissions: number;
  averageAccuracy: number;
  partOutcomes: PartOutcomeSummary[];
  topMisconceptions: MisconceptionSummary[];
  studentProfiles: StudentErrorProfile[];
}

export interface DeterministicErrorSummary {
  type: "deterministic";
  lessonId: string;
  generatedAt: number;
  partSummaries: PartOutcomeSummary[];
  topMisconceptions: MisconceptionSummary[];
  studentCount: number;
  averageAccuracy: number;
}

export interface AISummaryOutput {
  type: "ai-assisted";
  likelyMisunderstanding: string;
  evidenceObserved: string;
  suggestedIntervention: string;
  sourceSubmissionId: string;
  sourceEvidence: {
    partIds: string[];
    misconceptionTags: string[];
  };
  generatedAt: number;
}

export interface TeacherErrorView {
  submissionId: string;
  studentId: string;
  activityId: string;
  deterministicSummary: DeterministicErrorSummary;
  aiSummary: AISummaryOutput | null;
  rawParts: PracticeSubmissionPart[];
  rawAnswers: Record<string, unknown>;
  artifact?: unknown;
}

// ── Authorization ──────────────────────────────────────────────────────────

/**
 * Check whether a teacher can access a submission based on org and teacher ID.
 * @param {string} teacherOrgId - Organization ID of the teacher
 * @param {string} submissionOrgId - Organization ID of the submission
 * @param {string} teacherId - ID of the requesting teacher
 * @param {string} submissionTeacherId - Optional teacher ID assigned to the submission
 * @returns {boolean} - True if access is allowed
 */
export function canTeacherAccessSubmission(
  teacherOrgId: string,
  submissionOrgId: string,
  teacherId: string,
  submissionTeacherId?: string,
): boolean {
  if (teacherOrgId !== submissionOrgId) return false;
  if (submissionTeacherId && submissionTeacherId !== teacherId) return false;
  return true;
}

/**
 * Check whether a teacher can access a lesson summary based on org and teacher ID.
 * @param {string} teacherOrgId - Organization ID of the teacher
 * @param {string} lessonOrgId - Organization ID of the lesson
 * @param {string} teacherId - ID of the requesting teacher
 * @param {string} lessonTeacherId - Optional teacher ID assigned to the lesson
 * @returns {boolean} - True if access is allowed
 */
export function canTeacherAccessLessonSummary(
  teacherOrgId: string,
  lessonOrgId: string,
  teacherId: string,
  lessonTeacherId?: string,
): boolean {
  if (teacherOrgId !== lessonOrgId) return false;
  if (lessonTeacherId && lessonTeacherId !== teacherId) return false;
  return true;
}

// ── Deterministic Summary Assembly ─────────────────────────────────────────

type StudentParts = { studentId: string; parts: PracticeSubmissionPart[] };

function submissionParts(
  submissions: PracticeSubmissionEnvelope[],
  studentIdMap?: Map<string, string>,
): StudentParts[] {
  return submissions.map(({ activityId, parts }) => ({
    studentId: studentIdMap?.get(activityId) ?? activityId,
    parts,
  }));
}

/**
 * Aggregate misconception tags across submissions into sorted summaries.
 * @param {PracticeSubmissionEnvelope[]} submissions - Array of practice submission envelopes
 * @param {Map<string, string>} studentIdMap - Optional map from activityId to studentId
 * @returns {MisconceptionSummary[]} - Misconception summaries sorted by frequency descending
 */
export function aggregateMisconceptionTags(
  submissions: PracticeSubmissionEnvelope[],
  studentIdMap?: Map<string, string>,
): MisconceptionSummary[] {
  return collectTags(submissionParts(submissions, studentIdMap));
}

function collectTags(work: StudentParts[]): MisconceptionSummary[] {
  const tagMap = new Map<string, MisconceptionSummary>();

  for (const { studentId, parts } of work) {
    for (const part of parts) {
      for (const tag of part.misconceptionTags ?? []) {
        const existing = tagMap.get(tag);
        if (existing) {
          existing.count++;
          if (!existing.affectedParts.includes(part.partId)) {
            existing.affectedParts.push(part.partId);
          }
          if (!existing.affectedStudents.includes(studentId)) {
            existing.affectedStudents.push(studentId);
          }
        } else {
          tagMap.set(tag, {
            tag,
            count: 1,
            affectedParts: [part.partId],
            affectedStudents: [studentId],
          });
        }
      }
    }
  }

  return Array.from(tagMap.values()).sort((a, b) => b.count - a.count);
}

/**
 * Summarize per-part outcomes across submissions.
 * @param {PracticeSubmissionEnvelope[]} submissions - Array of practice submission envelopes
 * @param {Map<string, string>} studentIdMap - Optional map from activityId to studentId
 * @returns {PartOutcomeSummary[]} - Part outcome summaries with accuracy and misconception data
 */
export function summarizePartOutcomes(
  submissions: PracticeSubmissionEnvelope[],
  studentIdMap?: Map<string, string>,
): PartOutcomeSummary[] {
  return collectOutcomes(submissionParts(submissions, studentIdMap));
}

function collectOutcomes(work: StudentParts[]): PartOutcomeSummary[] {
  const partMap = new Map<string, PartOutcomeSummary>();

  for (const { studentId, parts } of work) {
    for (const part of parts) {
      const existing = partMap.get(part.partId);
      if (existing) {
        existing.totalAttempts++;
        if (part.isCorrect) {
          existing.correctCount++;
        } else {
          existing.incorrectCount++;
        }
        existing.accuracyRate = existing.correctCount / existing.totalAttempts;

        for (const tag of part.misconceptionTags ?? []) {
          const misExisting = existing.commonMisconceptions.find((m) => m.tag === tag);
          if (misExisting) {
            misExisting.count++;
            if (!misExisting.affectedParts.includes(part.partId)) {
              misExisting.affectedParts.push(part.partId);
            }
            if (!misExisting.affectedStudents.includes(studentId)) {
              misExisting.affectedStudents.push(studentId);
            }
          } else {
            existing.commonMisconceptions.push({
              tag,
              count: 1,
              affectedParts: [part.partId],
              affectedStudents: [studentId],
            });
          }
        }
      } else {
        partMap.set(part.partId, {
          partId: part.partId,
          totalAttempts: 1,
          correctCount: part.isCorrect ? 1 : 0,
          incorrectCount: part.isCorrect ? 0 : 1,
          accuracyRate: part.isCorrect ? 1 : 0,
          commonMisconceptions: (part.misconceptionTags ?? []).map((tag) => ({
            tag,
            count: 1,
            affectedParts: [part.partId],
            affectedStudents: [studentId],
          })),
        });
      }
    }
  }

  return Array.from(partMap.values());
}

/**
 * Build per-student error profiles from submissions.
 * @param {PracticeSubmissionEnvelope[]} submissions - Array of practice submission envelopes
 * @param {Map<string, string>} studentIdMap - Optional map from activityId to studentId
 * @returns {StudentErrorProfile[]} - Array of student error profiles
 */
export function buildStudentProfiles(
  submissions: PracticeSubmissionEnvelope[],
  studentIdMap?: Map<string, string>,
): StudentErrorProfile[] {
  return submissions.map((submission) => {
    const studentId = studentIdMap?.get(submission.activityId) ?? submission.activityId;
    const correctParts = submission.parts.filter((p) => p.isCorrect).length;
    const misconceptions = submission.parts.flatMap((p) => p.misconceptionTags ?? []);

    return {
      studentId,
      submissionId: `${submission.activityId}-${submission.attemptNumber}`,
      activityId: submission.activityId,
      totalParts: submission.parts.length,
      correctParts,
      incorrectParts: submission.parts.length - correctParts,
      misconceptions: Array.from(new Set(misconceptions)),
      submittedAt: submission.submittedAt,
    };
  });
}

/**
 * Build a deterministic error summary for a lesson from submissions.
 * @param {string} lessonId - Identifier for the lesson
 * @param {PracticeSubmissionEnvelope[]} submissions - Array of practice submission envelopes
 * @param {Map<string, string>} studentIdMap - Optional map from activityId to studentId
 * @returns {DeterministicErrorSummary} - Deterministic error summary with parts, misconceptions, and accuracy
 */
export function buildDeterministicSummary(
  lessonId: string,
  submissions: PracticeSubmissionEnvelope[],
  studentIdMap?: Map<string, string>,
): DeterministicErrorSummary {
  return summarizeStudentErrors(lessonId, submissionParts(submissions, studentIdMap));
}

/** Supply one row per student, with the scored parts from all selected activities. */
export function summarizeStudentErrors(
  lessonId: string,
  work: StudentParts[],
  generatedAt = Date.now(),
): DeterministicErrorSummary {
  const partSummaries = collectOutcomes(work);
  const topMisconceptions = collectTags(work);

  const totalParts = partSummaries.reduce((sum, p) => sum + p.totalAttempts, 0);
  const totalCorrect = partSummaries.reduce((sum, p) => sum + p.correctCount, 0);

  return {
    type: "deterministic",
    lessonId,
    generatedAt,
    partSummaries,
    topMisconceptions: topMisconceptions.slice(0, 10),
    studentCount: work.length,
    averageAccuracy: totalParts > 0 ? totalCorrect / totalParts : 0,
  };
}

// ── Teacher Error View Builder ─────────────────────────────────────────────

/**
 * Build a teacher error view from a submission and its summaries.
 * @param {PracticeSubmissionEnvelope} submission - Practice submission envelope
 * @param {DeterministicErrorSummary} deterministicSummary - Precomputed deterministic summary
 * @param {AISummaryOutput | null} aiSummary - Optional AI-assisted summary
 * @returns {TeacherErrorView} - Teacher error view combining all data sources
 */
export function buildTeacherErrorView(
  submission: PracticeSubmissionEnvelope,
  deterministicSummary: DeterministicErrorSummary,
  aiSummary: AISummaryOutput | null = null,
): TeacherErrorView {
  return {
    submissionId: `${submission.activityId}-${submission.attemptNumber}`,
    studentId: submission.activityId,
    activityId: submission.activityId,
    deterministicSummary,
    aiSummary,
    rawParts: submission.parts,
    rawAnswers: submission.answers,
    artifact: submission.artifact,
  };
}
