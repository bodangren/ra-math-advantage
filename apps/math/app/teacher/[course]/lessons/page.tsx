import { rosterHref } from "@/components/teacher/TeacherRosterFilter";
import { coursePath } from "@/lib/courses/paths";
import { getCourse } from "@/lib/courses/registry";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import Link from "next/link";
import { LessonAssignmentToggle, ModuleAssignment } from "./LessonAssignmentToggle";
import { ClassSelector } from "./ClassSelector";
import type { Id } from "@/convex/_generated/dataModel";
import type { ClassWithLessons, LessonInfo } from "@/convex/teacher/lessonAssignment";

// Each course gives a different effect to an assignment. Keep this text equal to the access rules.
const assignmentRules = {
  im1: "Students can open every published lesson in this course. An assignment adds the lesson to the assigned work in your reports.",
  im2: "Students can open only the lessons that you assign.",
  im3: "Students can open an assigned lesson at any time. On the student dashboard, other lessons open in order. An assignment also adds the lesson to the assigned work in your reports.",
  precalc:
    "Students can open every published lesson in this course. An assignment adds the lesson to the assigned work on the student dashboard and in your reports.",
};

interface PageProps {
  params: CourseParams;
  searchParams: Promise<{ classId?: string }>;
}

/**
 * Teacher lessons page showing available lessons grouped by unit,
 * with per-class assignment toggles for each lesson.
 *
 * @param {Promise<{ classId?: string }>} searchParams - URL search params with optional classId filter.
 * @returns {JSX.Element} The rendered lessons page JSX.
 */
export default async function TeacherLessonsPage({ params: route, searchParams }: PageProps) {
  const { claims, courseKey, unitLabel } = await requireCourse("teacher", route, "/auth/login");
  const params = await searchParams;

  const classes: ClassWithLessons[] = await fetchInternalQuery(
    internal.teacher.lessonAssignment.getTeacherClassesWithLessons,
    { courseKey, userId: claims.sub as Id<"profiles">, titlesForClassId: params.classId ?? null },
  );

  const selectedClass =
    params.classId === undefined
      ? classes[0]
      : classes.find((cls) => cls.classId === params.classId);
  const assignedLessonIds = new Set(selectedClass?.assignedLessonIds ?? []);
  const allLessons: LessonInfo[] = selectedClass
    ? await fetchInternalQuery(internal.teacher.lessonAssignment.getAvailableLessons, {
        courseKey,
        userId: claims.sub as Id<"profiles">,
      })
    : [];
  const unavailableIds = [...assignedLessonIds].filter(
    (id) => !allLessons.some((lesson) => lesson.lessonId === id),
  );

  const lessonsByUnit = allLessons.reduce<Record<number, LessonInfo[]>>((acc, lesson) => {
    if (!acc[lesson.unitNumber]) {
      acc[lesson.unitNumber] = [];
    }
    acc[lesson.unitNumber].push(lesson);
    return acc;
  }, {});

  const sortedUnits = Object.keys(lessonsByUnit)
    .map(Number)
    .sort((a, b) => a - b);

  const unitName = (number: number) =>
    number === 0 ? "Teacher lessons" : `${unitLabel} ${number}`;
  const unassigned = (number: number) =>
    lessonsByUnit[number].filter(({ lessonId }) => !assignedLessonIds.has(lessonId)).length;

  return (
    <div className="max-w-4xl mx-auto space-y-8 py-8" data-testid="teacher-lessons">
      <div className="space-y-1">
        <p>{getCourse(courseKey).title}</p>
        <h1 className="text-3xl font-display font-bold text-foreground">Lesson assignments</h1>
        {(courseKey === "im1" || courseKey === "im2") && (
          <Link
            className="inline-flex min-h-11 items-center underline"
            href={
              coursePath("teacher", courseKey, "checkpoints") +
              (selectedClass ? "?classId=" + encodeURIComponent(selectedClass.classId) : "")
            }
          >
            View checkpoint results
          </Link>
        )}
        {courseKey === "precalc" && (
          <Link className="underline" href="/teacher/precalc/review">
            Review AP Precalculus work
          </Link>
        )}
        <p className="text-sm text-muted-foreground">
          Assign a whole {unitLabel.toLowerCase()} or one lesson. {assignmentRules[courseKey]}
        </p>
      </div>

      {classes.length === 0 ? (
        <div className="card-workbook p-8 text-center">
          <p className="text-muted-foreground">
            You have no classes yet.{" "}
            <Link href="/teacher/classes" className="underline">
              Create a class
            </Link>{" "}
            to assign lessons.
          </p>
        </div>
      ) : (
        <ClassSelector
          key={selectedClass?.classId}
          classes={classes.map(({ classId, className }) => ({ classId, className }))}
          selectedClassId={selectedClass?.classId ?? null}
        >
          {!selectedClass ? (
            <p>Select an active class to view its lessons.</p>
          ) : (
            <div className="space-y-6">
              {allLessons.length === 0 && <p>No published lessons are available.</p>}
              {sortedUnits.length > 1 && (
                <nav aria-label={`${unitLabel}s`} className="flex flex-wrap items-center gap-1">
                  <span className="mr-1 text-sm">Go to {unitLabel.toLowerCase()}</span>
                  {sortedUnits.map((number) => (
                    <a
                      key={number}
                      href={`#module-${number}`}
                      aria-label={`Go to ${unitName(number)}`}
                      className="inline-flex min-h-11 min-w-11 items-center justify-center rounded border px-2"
                    >
                      {number || "Teacher lessons"}
                    </a>
                  ))}
                </nav>
              )}
              {sortedUnits.map((unitNumber) => (
                <section
                  key={unitNumber}
                  id={`module-${unitNumber}`}
                  tabIndex={-1}
                  className="scroll-mt-24 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-foreground">
                        {unitName(unitNumber)}
                        {unitNumber === selectedClass.startUnit && " · Class start"}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {lessonsByUnit[unitNumber].length - unassigned(unitNumber)} of{" "}
                        {lessonsByUnit[unitNumber].length} assigned
                      </p>
                      {unitNumber > 0 && (
                        <Link
                          href={rosterHref(`/teacher/gradebook?unit=${unitNumber}`, {
                            classId: selectedClass.classId,
                            course: courseKey,
                          })}
                          prefetch={false}
                          aria-label={`Lesson progress for ${unitName(unitNumber)}`}
                          className="text-sm font-medium text-primary underline"
                        >
                          Lesson progress
                        </Link>
                      )}
                    </div>
                    <ModuleAssignment
                      key={selectedClass.classId}
                      action={assignModuleToClassAction.bind(null, courseKey)}
                      classId={selectedClass.classId}
                      unitNumber={unitNumber}
                      label={unitName(unitNumber)}
                      remaining={unassigned(unitNumber)}
                    />
                  </div>
                  <div className="space-y-2">
                    {lessonsByUnit[unitNumber]
                      .sort((a, b) => a.orderIndex - b.orderIndex)
                      .map((lesson) => {
                        const isAssigned = assignedLessonIds.has(lesson.lessonId);
                        return (
                          <div
                            key={lesson.lessonId}
                            className="card-workbook flex flex-wrap items-center justify-between gap-3 p-4"
                          >
                            <div className="min-w-0 space-y-0.5 break-words">
                              <p
                                id={`lesson-${lesson.lessonId}`}
                                className="font-medium text-foreground"
                              >
                                {unitNumber}.{lesson.orderIndex} {lesson.title}
                              </p>
                              <Link
                                href={rosterHref(
                                  coursePath(
                                    "teacher",
                                    courseKey,
                                    `lesson/${encodeURIComponent(lesson.slug)}`,
                                  ),
                                  {
                                    classId:
                                      courseKey === "im1" || courseKey === "im2"
                                        ? selectedClass.classId
                                        : undefined,
                                  },
                                )}
                                className="text-sm font-medium text-primary underline"
                              >
                                Preview
                              </Link>
                            </div>
                            <LessonAssignmentToggle
                              key={selectedClass.classId}
                              titleId={`lesson-${lesson.lessonId}`}
                              action={assignLessonToClassAction.bind(null, courseKey)}
                              classId={selectedClass.classId}
                              lessonId={lesson.lessonId}
                              isAssigned={isAssigned}
                            />
                          </div>
                        );
                      })}
                  </div>
                </section>
              ))}
              {unavailableIds.map((lessonId) => (
                <div
                  key={lessonId}
                  className="card-workbook flex flex-wrap items-center justify-between gap-3 p-4"
                >
                  <div className="min-w-0 break-words">
                    <p className="font-medium">{selectedClass.assignedLessonTitles?.[lessonId]}</p>
                    <p className="text-sm text-muted-foreground">Unavailable lesson</p>
                  </div>
                  <LessonAssignmentToggle
                    key={selectedClass.classId}
                    action={assignLessonToClassAction.bind(null, courseKey)}
                    classId={selectedClass.classId}
                    lessonId={lessonId}
                    isAssigned
                  />
                </div>
              ))}
            </div>
          )}
        </ClassSelector>
      )}
    </div>
  );
}

async function assignLessonToClassAction(
  course: string,
  _previous: string | null,
  formData: FormData,
) {
  "use server";
  const { fetchInternalMutation } = await import("@/lib/convex/server");
  const { revalidatePath } = await import("next/cache");
  const { claims } = await requireCourse("teacher", Promise.resolve({ course }), "/auth/login");
  const classId = formData.get("classId");
  const lessonId = formData.get("lessonId");
  const state = formData.get("isAssigned");
  if (
    typeof classId !== "string" ||
    !classId ||
    typeof lessonId !== "string" ||
    !lessonId ||
    (state !== "true" && state !== "false")
  ) {
    return "Reload this page and try again.";
  }
  const isAssigned = state === "true";
  const mutation = isAssigned
    ? internal.teacher.lessonAssignment.unassignLessonFromClass
    : internal.teacher.lessonAssignment.assignLessonToClass;
  const failure = isAssigned
    ? "Could not unassign this lesson. Try again."
    : "Could not assign this lesson. Try again.";

  try {
    const result = await fetchInternalMutation(mutation, {
      userId: claims.sub as Id<"profiles">,
      courseKey: course,
      classId: classId as Id<"classes">,
      lessonId: lessonId as Id<"lessons">,
    });
    if (!result?.success) return failure;
  } catch {
    return failure;
  }
  revalidatePath(coursePath("teacher", course, "lessons"));
  return null;
}

async function assignModuleToClassAction(
  course: string,
  _previous: string | null,
  formData: FormData,
) {
  "use server";
  const { fetchInternalMutation } = await import("@/lib/convex/server");
  const { revalidatePath } = await import("next/cache");
  const { claims } = await requireCourse("teacher", Promise.resolve({ course }), "/auth/login");
  const classId = formData.get("classId");
  const unit = formData.get("unitNumber");
  if (typeof classId !== "string" || !classId || typeof unit !== "string" || !/^\d+$/.test(unit))
    return "Reload this page and try again.";
  try {
    await fetchInternalMutation(internal.teacher.lessonAssignment.assignModuleToClass, {
      userId: claims.sub as Id<"profiles">,
      courseKey: course,
      classId: classId as Id<"classes">,
      unitNumber: Number(unit),
    });
  } catch {
    return `Could not assign this ${course === "precalc" ? "unit" : "module"}. Try again.`;
  }
  revalidatePath(coursePath("teacher", course, "lessons"));
  return null;
}
