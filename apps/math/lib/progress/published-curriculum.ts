import { isSkippable, isValidPhaseType } from "@math-platform/activity-runtime/phase-types";

export interface LessonVersionLike {
  _id: string;
  lessonId: string;
  version: number;
  status: string;
}

export interface PhaseVersionLike {
  _id: string;
  lessonVersionId: string;
  phaseType: string;
  phaseNumber?: number;
  estimatedMinutes?: number;
}

export interface ProgressRowLike {
  phaseId: string;
  status: "not_started" | "in_progress" | "completed" | "skipped";
  updatedAt?: number | null;
}

export interface ProgressSnapshot {
  completedPhases: number;
  totalPhases: number;
  progressPercentage: number;
  lastActive: string | null;
}

export interface LessonLike {
  _id: string;
  unitNumber: number;
  orderIndex: number;
  title: string;
  slug: string;
  description?: string | null;
  metadata?: {
    unitContent?: {
      introduction?: {
        unitTitle?: string | null;
      } | null;
    } | null;
  } | null;
}

export interface UnitLessonProgressRow {
  id: string;
  unitNumber: number;
  title: string;
  slug: string;
  description: string | null;
  totalPhases: number;
  completedPhases: number;
  hasSavedWork: boolean;
  nextPhaseNumber?: number;
  progressPercentage: number;
  estimatedMinutes?: number;
}

export interface UnitProgressRow {
  unitNumber: number;
  unitTitle: string;
  lessons: UnitLessonProgressRow[];
}

export interface LessonPhaseLike {
  _id: string;
  phaseNumber: number;
  phaseType: string;
}

export interface LessonPhaseProgressRow extends ProgressRowLike {
  startedAt?: number | null;
  completedAt?: number | null;
  timeSpentSeconds?: number | null;
}

export interface LessonPhaseProgressStatusRow {
  phaseNumber: number;
  phaseId: string;
  phaseType: string;
  status: "completed" | "current" | "available" | "locked" | "skipped";
  savedSkip?: true;
  startedAt: string | null;
  completedAt: string | null;
  timeSpentSeconds: number | null;
}

/** Students must answer Independent work and checkpoints without lesson help. */
export function phaseAllowsHelp(phaseType: string) {
  return phaseType !== "independent_practice" && phaseType !== "assessment";
}

/** A skip can advance the lesson only for an optional phase. */
export function phaseAllowsProgress(
  phaseType: string,
  status: ProgressRowLike["status"] | undefined,
) {
  return (
    status === "completed" ||
    (status === "skipped" && isValidPhaseType(phaseType) && isSkippable(phaseType))
  );
}

/** Finds the latest published lesson version from an array of lesson versions. */
export function resolveLatestPublishedLessonVersion<T extends LessonVersionLike>(
  lessonVersions: readonly T[],
): T | null {
  let latestPublished: T | null = null;

  for (const version of lessonVersions) {
    if (version.status !== "published") {
      continue;
    }

    if (!latestPublished || version.version > latestPublished.version) {
      latestPublished = version;
    }
  }

  return latestPublished;
}

/** Builds a map from lesson ID to its latest published version, optionally filtered by allowed lesson IDs. */
export function buildLatestPublishedLessonVersionMap<T extends LessonVersionLike>(
  lessonVersions: readonly T[],
  lessonIds?: readonly string[],
): Map<string, T> {
  const allowedLessonIds = lessonIds ? new Set(lessonIds) : null;
  const versionsByLessonId = new Map<string, T>();

  for (const version of lessonVersions) {
    if (allowedLessonIds && !allowedLessonIds.has(version.lessonId)) {
      continue;
    }

    if (version.status !== "published") {
      continue;
    }

    const current = versionsByLessonId.get(version.lessonId);
    if (!current || version.version > current.version) {
      versionsByLessonId.set(version.lessonId, version);
    }
  }

  return versionsByLessonId;
}

/** Maps each lesson ID to its array of published phase version IDs. */
export function buildPublishedLessonPhaseIdsByLessonId<
  TLessonVersion extends LessonVersionLike,
  TPhaseVersion extends PhaseVersionLike,
>({
  lessonIds,
  lessonVersions,
  phaseVersions,
}: {
  lessonIds: readonly string[];
  lessonVersions: readonly TLessonVersion[];
  phaseVersions: readonly TPhaseVersion[];
}): Map<string, string[]> {
  const latestPublishedByLessonId = buildLatestPublishedLessonVersionMap(lessonVersions, lessonIds);
  const lessonIdByVersionId = new Map<string, string>();

  for (const [lessonId, version] of latestPublishedByLessonId.entries()) {
    lessonIdByVersionId.set(version._id, lessonId);
  }

  const phaseIdsByLessonId = new Map<string, string[]>();
  for (const lessonId of lessonIds) {
    phaseIdsByLessonId.set(lessonId, []);
  }

  for (const phase of phaseVersions) {
    const lessonId = lessonIdByVersionId.get(phase.lessonVersionId);
    if (!lessonId) {
      continue;
    }

    phaseIdsByLessonId.get(lessonId)?.push(phase._id);
  }

  return phaseIdsByLessonId;
}

/** Builds a flat set of all published phase IDs across the given lessons. */
export function buildPublishedPhaseIdSet<
  TLessonVersion extends LessonVersionLike,
  TPhaseVersion extends PhaseVersionLike,
>({
  lessonIds,
  lessonVersions,
  phaseVersions,
}: {
  lessonIds: readonly string[];
  lessonVersions: readonly TLessonVersion[];
  phaseVersions: readonly TPhaseVersion[];
}): Set<string> {
  const phaseIdsByLessonId = buildPublishedLessonPhaseIdsByLessonId({
    lessonIds,
    lessonVersions,
    phaseVersions,
  });

  return new Set([...phaseIdsByLessonId.values()].flat());
}

/** Computes a progress snapshot by counting completed phases against the active phase ID set. */
export function buildPublishedProgressSnapshot({
  activePhaseIds,
  progressRows,
}: {
  activePhaseIds: ReadonlySet<string>;
  progressRows: readonly ProgressRowLike[];
}): ProgressSnapshot {
  let completedPhases = 0;
  let latestActiveTimestamp: number | null = null;

  for (const row of progressRows) {
    if (!activePhaseIds.has(row.phaseId)) {
      continue;
    }

    if (row.status === "completed") {
      completedPhases += 1;
    }

    const updatedAt = row.updatedAt ?? null;
    if (
      typeof updatedAt === "number" &&
      (latestActiveTimestamp === null || updatedAt > latestActiveTimestamp)
    ) {
      latestActiveTimestamp = updatedAt;
    }
  }

  const totalPhases = activePhaseIds.size;

  return {
    completedPhases,
    totalPhases,
    progressPercentage:
      totalPhases > 0 ? Number(((completedPhases / totalPhases) * 100).toFixed(1)) : 0,
    lastActive:
      latestActiveTimestamp === null ? null : new Date(latestActiveTimestamp).toISOString(),
  };
}

/** Converts a millisecond timestamp to an ISO string, or null if not a valid number. */
function toIsoString(timestamp?: number | null): string | null {
  return typeof timestamp === "number" ? new Date(timestamp).toISOString() : null;
}

/** Builds unit-grouped progress rows from lessons, versions, and progress data. */
export function buildPublishedUnitProgressRows<
  TLesson extends LessonLike,
  TLessonVersion extends LessonVersionLike & {
    title?: string | null;
    description?: string | null;
  },
  TPhaseVersion extends PhaseVersionLike,
  TProgressRow extends ProgressRowLike,
>({
  lessons,
  lessonVersions,
  phaseVersions,
  progressRows,
}: {
  lessons: readonly TLesson[];
  lessonVersions: readonly TLessonVersion[];
  phaseVersions: readonly TPhaseVersion[];
  progressRows: readonly TProgressRow[];
}): UnitProgressRow[] {
  const sortedLessons = [...lessons].sort(
    (a, b) => a.unitNumber - b.unitNumber || a.orderIndex - b.orderIndex,
  );

  if (sortedLessons.length === 0) {
    return [];
  }

  const lessonIds = sortedLessons.map((lesson) => lesson._id);
  const latestVersionByLessonId = buildLatestPublishedLessonVersionMap(lessonVersions, lessonIds);
  const phaseIdsByLessonId = buildPublishedLessonPhaseIdsByLessonId({
    lessonIds,
    lessonVersions,
    phaseVersions,
  });
  const statusByPhaseId = new Map(progressRows.map((row) => [row.phaseId, row.status]));

  const units = new Map<number, UnitProgressRow>();
  const phaseVersionById = new Map(phaseVersions.map((pv) => [pv._id, pv]));

  for (const lesson of sortedLessons) {
    const versionedLesson = latestVersionByLessonId.get(lesson._id);
    const phaseIds = phaseIdsByLessonId.get(lesson._id) ?? [];
    const totalPhases = phaseIds.length;
    let completedPhases = 0;
    let hasSavedWork = false;
    let nextPhaseNumber: number | undefined;
    let estimatedMinutes: number | undefined;
    for (const phaseId of phaseIds) {
      const phaseVersion = phaseVersionById.get(phaseId);
      if (!phaseVersion) continue;
      const status = statusByPhaseId.get(phaseId);
      if (status === "completed" || status === "in_progress") hasSavedWork = true;
      if (phaseAllowsProgress(phaseVersion.phaseType, status)) {
        completedPhases++;
      } else if (
        phaseVersion.phaseNumber != null &&
        (nextPhaseNumber == null || phaseVersion.phaseNumber < nextPhaseNumber)
      ) {
        nextPhaseNumber = phaseVersion.phaseNumber;
      }
      if (phaseVersion.estimatedMinutes != null) {
        estimatedMinutes = (estimatedMinutes ?? 0) + phaseVersion.estimatedMinutes;
      }
    }
    const progressPercentage =
      totalPhases > 0 ? Math.round((completedPhases / totalPhases) * 100) : 0;

    const unit = units.get(lesson.unitNumber) ?? {
      unitNumber: lesson.unitNumber,
      unitTitle:
        lesson.metadata?.unitContent?.introduction?.unitTitle ?? `Unit ${lesson.unitNumber}`,
      lessons: [],
    };

    unit.lessons.push({
      id: lesson._id,
      unitNumber: lesson.unitNumber,
      title: versionedLesson?.title ?? lesson.title,
      slug: lesson.slug,
      description:
        typeof versionedLesson?.description === "string"
          ? versionedLesson.description
          : typeof lesson.description === "string"
            ? lesson.description
            : null,
      totalPhases,
      completedPhases,
      hasSavedWork,
      nextPhaseNumber,
      progressPercentage,
      estimatedMinutes,
    });

    units.set(lesson.unitNumber, unit);
  }

  return [...units.values()].sort((a, b) => a.unitNumber - b.unitNumber);
}

/** Builds per-phase progress status rows for a single lesson. */
export function buildLessonPhaseProgress<
  TPhase extends LessonPhaseLike,
  TProgressRow extends LessonPhaseProgressRow,
>({
  phases,
  progressRows,
}: {
  phases: readonly TPhase[];
  progressRows: readonly TProgressRow[];
}): LessonPhaseProgressStatusRow[] {
  const sortedPhases = [...phases].sort((a, b) => a.phaseNumber - b.phaseNumber);
  const progressByPhaseId = new Map(progressRows.map((row) => [row.phaseId, row]));

  let unlocked = true;
  return sortedPhases.map((phase) => {
    const progress = progressByPhaseId.get(phase._id);
    let status: LessonPhaseProgressStatusRow["status"] = "locked";

    const done = phaseAllowsProgress(phase.phaseType, progress?.status);
    if (progress?.status === "completed") {
      status = "completed";
    } else if (unlocked) {
      status = done ? "skipped" : progress?.status === "in_progress" ? "current" : "available";
    }
    unlocked = unlocked && done;

    return {
      phaseNumber: phase.phaseNumber,
      phaseId: phase._id,
      phaseType: phase.phaseType,
      status,
      // Keep a later optional skip behind the lock until the student closes the gap.
      ...(status === "locked" && done ? { savedSkip: true as const } : {}),
      startedAt: toIsoString(progress?.startedAt ?? null),
      completedAt: toIsoString(progress?.completedAt ?? null),
      timeSpentSeconds:
        typeof progress?.timeSpentSeconds === "number" ? progress.timeSpentSeconds : null,
    };
  });
}
