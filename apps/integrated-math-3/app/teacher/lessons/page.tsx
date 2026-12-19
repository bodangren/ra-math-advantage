import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { TeacherNavigation } from "@/components/teacher/TeacherNavigation";
import { ClassSelector } from "./ClassSelector";
import type { Id } from "@/convex/_generated/dataModel";
import type { ClassWithLessons, LessonInfo } from "@/convex/teacher/lessonAssignment";

interface PageProps {
  searchParams: Promise<{ classId?: string }>;
}

/**
 * Teacher lessons page showing available lessons grouped by unit,
 * with per-class assignment toggles for each lesson.
 *
 * @param {Promise<{ classId?: string }>} searchParams - URL search params with optional classId filter.
 * @returns {JSX.Element} The rendered lessons page JSX.
 */
export default async function TeacherLessonsPage({ searchParams }: PageProps) {
  const claims = await requireTeacherSessionClaims("/auth/login");
  const params = await searchParams;

  const classes: ClassWithLessons[] = await fetchInternalQuery(
    internal.teacher.lessonAssignment.getTeacherClassesWithLessons,
    { userId: claims.sub as Id<"profiles"> },
  );

  const selectedClass =
    params.classId === undefined
      ? classes[0]
      : classes.find((cls) => cls.classId === params.classId);
  const assignedLessonIds = new Set(selectedClass?.assignedLessonIds ?? []);
  const allLessons: LessonInfo[] = selectedClass
    ? await fetchInternalQuery(internal.teacher.lessonAssignment.getAvailableLessons, {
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

  return (
    <div className="flex min-h-screen">
      <TeacherNavigation activeRoute="/teacher/lessons" />
      <main className="min-w-0 flex-1 p-4 md:ml-64 md:p-8">
        <div className="max-w-4xl mx-auto space-y-8" data-testid="teacher-lessons">
          <div className="space-y-1">
            <h1 className="text-3xl font-display font-bold text-foreground">Lesson Assignments</h1>
            <p className="text-sm text-muted-foreground">
              Assign lessons to your classes to control student access
            </p>
          </div>

          {classes.length === 0 ? (
            <div className="card-workbook p-8 text-center">
              <p className="text-muted-foreground">
                You don&apos;t have any classes yet. Create a class to start assigning lessons.
              </p>
            </div>
          ) : (
            <>
              <ClassSelector classes={classes} selectedClassId={selectedClass?.classId ?? null} />

              {!selectedClass ? (
                <p>Select an active class to view its lessons.</p>
              ) : (
                <div className="space-y-6">
                  {allLessons.length === 0 && <p>No published lessons are available.</p>}
                  {sortedUnits.map((unitNumber) => (
                    <section key={unitNumber} className="space-y-3">
                      <h2 className="text-lg font-semibold text-foreground">Unit {unitNumber}</h2>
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
                                  <p className="font-medium text-foreground">
                                    {lesson.orderIndex}. {lesson.title}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    /teacher/lesson/{lesson.slug}
                                  </p>
                                </div>
                                <LessonAssignmentToggle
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
                      <p className="min-w-0 break-words">Unavailable lesson ({lessonId})</p>
                      <LessonAssignmentToggle
                        classId={selectedClass.classId}
                        lessonId={lessonId}
                        isAssigned
                      />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

interface LessonAssignmentToggleProps {
  classId: string;
  lessonId: string;
  isAssigned: boolean;
}

/**
 * Renders a toggle button that assigns or unassigns a lesson from a class.
 * Uses a server action to persist the change and revalidates the page.
 *
 * @param {string} classId - The class ID to assign/unassign the lesson to/from.
 * @param {string} lessonId - The lesson ID to toggle.
 * @param {boolean} isAssigned - Whether the lesson is currently assigned.
 * @returns {JSX.Element} The toggle button JSX element.
 */
function LessonAssignmentToggle({ classId, lessonId, isAssigned }: LessonAssignmentToggleProps) {
  return (
    <form action={assignLessonToClassAction} className="flex items-center gap-2">
      <input type="hidden" name="classId" value={classId} />
      <input type="hidden" name="lessonId" value={lessonId} />
      <input type="hidden" name="isAssigned" value={String(isAssigned)} />
      <button
        type="submit"
        data-testid="teacher-assign-toggle"
        className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
          isAssigned
            ? "bg-red-100 text-red-700 hover:bg-red-200"
            : "bg-green-100 text-green-700 hover:bg-green-200"
        }`}
      >
        {isAssigned ? "Unassign" : "Assign"}
      </button>
    </form>
  );
}

/**
 * Server action that toggles a lesson assignment for a class.
 * Assigns or unassigns the lesson based on the current state and
 * revalidates the teacher lessons page.
 *
 * @param {FormData} formData - FormData containing classId, lessonId, and isAssigned fields.
 * @throws {Error} If the assignment mutation fails.
 */
async function assignLessonToClassAction(formData: FormData) {
  "use server";
  const { fetchInternalMutation } = await import("@/lib/convex/server");
  const { revalidatePath } = await import("next/cache");
  const classId = formData.get("classId") as string;
  const lessonId = formData.get("lessonId") as string;
  const isAssigned = formData.get("isAssigned") === "true";
  const claims = await requireTeacherSessionClaims("/auth/login");

  const mutation = isAssigned
    ? internal.teacher.lessonAssignment.unassignLessonFromClass
    : internal.teacher.lessonAssignment.assignLessonToClass;

  try {
    await fetchInternalMutation(mutation, {
      userId: claims.sub as Id<"profiles">,
      classId: classId as Id<"classes">,
      lessonId: lessonId as Id<"lessons">,
    });
    revalidatePath("/teacher/lessons");
  } catch (error) {
    console.error("[lesson-assignment] Failed to update assignment:", error);
    throw new Error(isAssigned ? "Failed to unassign lesson" : "Failed to assign lesson");
  }
}
