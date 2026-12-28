import { coursePath } from "@/lib/courses/paths";
export interface StudentDashboardLesson {
  id: string;
  unitNumber: number;
  title: string;
  slug: string;
  description?: string | null;
  completedPhases: number;
  isAssigned?: boolean;
  hasSavedWork?: boolean;
  nextPhaseNumber?: number;
  totalPhases: number;
  progressPercentage: number;
  estimatedMinutes?: number;
  isLocked: boolean;
  lessonNumber?: string;
  lockedBy?: string;
}

export interface StudentDashboardUnit {
  unitNumber: number;
  unitTitle: string;
  /** The class started after this unit. It stays open for review and does not count. */
  beforeStart?: boolean;
  lessons: StudentDashboardLesson[];
}

export type LessonStatus = "not_started" | "in_progress" | "completed";
type UnitStatus = LessonStatus;

export interface DashboardLessonAction extends StudentDashboardLesson {
  status: LessonStatus;
  actionLabel: "Start Lesson" | "Resume Lesson";
}

export interface StudentDashboardSummary {
  totalUnits: number;
  completedUnits: number;
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  progressPercentage: number;
}

export interface StudentDashboardUnitView extends StudentDashboardUnit {
  completedLessons: number;
  progressPercentage: number;
  status: UnitStatus;
  nextLesson: DashboardLessonAction | null;
}

export interface StudentDashboardViewModel {
  summary: StudentDashboardSummary;
  nextLesson: DashboardLessonAction | null;
  units: StudentDashboardUnitView[];
  continueUrl: string | null;
  allLessonsComplete: boolean;
}

/** Clamps a numeric value to the 0–100 integer percentage range. */
function clampPercentage(value: number) {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/** Derives the lesson status from its phase completion counts. */
function getLessonStatus(lesson: StudentDashboardLesson): LessonStatus {
  if (lesson.totalPhases > 0 && lesson.completedPhases >= lesson.totalPhases) {
    return "completed";
  }

  if (lesson.hasSavedWork || lesson.completedPhases > 0 || lesson.progressPercentage > 0) {
    return "in_progress";
  }

  return "not_started";
}

/** Converts a lesson to a dashboard action link, or null if completed. */
function toLessonAction(lesson: StudentDashboardLesson): DashboardLessonAction | null {
  const status = getLessonStatus(lesson);

  if (lesson.isLocked || status === "completed") {
    return null;
  }

  return {
    ...lesson,
    status,
    actionLabel: status === "in_progress" ? "Resume Lesson" : "Start Lesson",
  };
}

/** Derives the unit status from its lessons and the next actionable lesson. */
function getUnitStatus(
  lessons: StudentDashboardLesson[],
  completedLessons: number,
  nextLesson: DashboardLessonAction | null,
): UnitStatus {
  if (lessons.length > 0 && completedLessons === lessons.length) {
    return "completed";
  }

  if (nextLesson && nextLesson.status === "in_progress") {
    return "in_progress";
  }

  if (completedLessons > 0) {
    return "in_progress";
  }

  return "not_started";
}

/** Builds the full student dashboard view model with summary stats, unit views, and continue URL. */
export function buildStudentDashboardViewModel(
  units: StudentDashboardUnit[],
  courseKey = "im3",
): StudentDashboardViewModel {
  let completedPhases = 0;
  let totalPhases = 0;
  let completedLessons = 0;
  let inProgressLessons = 0;

  let previousIncompleteLesson: string | undefined;
  const unitViews = units.flatMap<StudentDashboardUnitView>((unit) => {
    const lessonsWithLock: StudentDashboardLesson[] = [];
    for (const lesson of unit.lessons) {
      if (courseKey === "im2" && !lesson.isAssigned) continue;
      // Unit 0 contains teacher assignments outside the course sequence.
      if (lesson.totalPhases <= 0 || (lesson.unitNumber === 0 && !lesson.isAssigned)) continue;
      const started = lesson.hasSavedWork ?? lesson.completedPhases > 0;
      // Published rows can have gaps. The course slug keeps the original lesson number.
      const match = /^module-([1-9]\d*)-lesson-([1-9]\d*)$/.exec(lesson.slug);
      const lessonNumber =
        match && Number(match[1]) === lesson.unitNumber ? `${match[1]}.${match[2]}` : undefined;
      const lockedBy =
        lesson.isAssigned || started || unit.beforeStart ? undefined : previousIncompleteLesson;
      lessonsWithLock.push({
        ...lesson,
        lessonNumber,
        isLocked: lockedBy !== undefined,
        lockedBy,
      });
      // IM1 students can open any published course lesson directly.
      if (courseKey !== "im1" && lesson.unitNumber !== 0 && !unit.beforeStart) {
        previousIncompleteLesson =
          lesson.completedPhases >= lesson.totalPhases
            ? undefined
            : lessonNumber
              ? `lesson ${lessonNumber}`
              : `“${lesson.title}”`;
      }
    }
    if (lessonsWithLock.length === 0) return [];

    const classLessons = unit.beforeStart ? [] : lessonsWithLock;
    for (const lesson of classLessons) {
      completedPhases += lesson.completedPhases;
      totalPhases += lesson.totalPhases;

      const status = getLessonStatus(lesson);
      if (status === "completed") completedLessons += 1;
      if (status === "in_progress") inProgressLessons += 1;
    }

    const nextLesson =
      classLessons
        .map(toLessonAction)
        .find((lesson): lesson is DashboardLessonAction => lesson?.status === "in_progress") ??
      classLessons
        .map(toLessonAction)
        .find((lesson): lesson is DashboardLessonAction => lesson?.status === "not_started") ??
      null;

    const unitCompletedLessons = lessonsWithLock.filter(
      (lesson) => getLessonStatus(lesson) === "completed",
    ).length;
    const unitCompletedPhases = lessonsWithLock.reduce(
      (sum, lesson) => sum + lesson.completedPhases,
      0,
    );
    const unitTotalPhases = lessonsWithLock.reduce((sum, lesson) => sum + lesson.totalPhases, 0);
    const unitProgress =
      unitTotalPhases === 0 ? 0 : clampPercentage((unitCompletedPhases / unitTotalPhases) * 100);

    return {
      ...unit,
      lessons: lessonsWithLock,
      completedLessons: unitCompletedLessons,
      progressPercentage: unitProgress,
      status: getUnitStatus(lessonsWithLock, unitCompletedLessons, nextLesson),
      nextLesson,
    };
  });

  const actions = unitViews.map((unit) => unit.nextLesson);
  const nextLesson =
    actions.find((lesson) => lesson?.status === "in_progress") ??
    actions.find((lesson) => lesson && lesson.unitNumber !== 0) ??
    actions.find((lesson) => lesson) ??
    null;

  const classUnits = unitViews.filter((unit) => !unit.beforeStart);
  const totalLessons = classUnits.reduce((sum, unit) => sum + unit.lessons.length, 0);
  let continueUrl: string | null = null;
  if (nextLesson) {
    const nextPhase = nextLesson.nextPhaseNumber ?? nextLesson.completedPhases + 1;
    continueUrl = coursePath(
      "student",
      courseKey,
      `lesson/${nextLesson.slug}` + (courseKey === "im3" ? `?phase=${nextPhase}` : ""),
    );
  }

  return {
    summary: {
      totalUnits: classUnits.length,
      completedUnits: classUnits.filter((unit) => unit.status === "completed").length,
      totalLessons,
      completedLessons,
      inProgressLessons,
      progressPercentage:
        totalPhases === 0 ? 0 : clampPercentage((completedPhases / totalPhases) * 100),
    },
    nextLesson,
    units: unitViews,
    continueUrl,
    allLessonsComplete:
      completedLessons === totalLessons && classUnits.some((unit) => unit.unitNumber !== 0),
  };
}
