import { coursePath } from "@/lib/courses/paths";
import { CurriculumReviewDownload } from "@/components/teacher/CurriculumReviewDownload";
import {
  TeacherRosterFilter,
  rosterHref,
  type RosterFilter,
} from "@/components/teacher/TeacherRosterFilter";
import { FirstSteps } from "@/components/teacher/FirstSteps";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { enrolledCourses } from "@/lib/courses/catalog";
import Link from "next/link";
import { readProgressReport, teacherReportScope } from "@/app/teacher/roster";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { formatSchoolDate, TeacherPriorities } from "@math-platform/app-shell/components";
import {
  AssignmentStatus,
  unfinishedWork,
  type AssignedWork,
} from "@/components/teacher/AssignmentStatus";

interface StudentRow extends AssignedWork {
  id: string;
  username: string;
  displayName: string | null;
  progressPercentage: number;
  lastActive: string | null;
  currentLesson: string | null;
  inactive: boolean;
  reviewLessons: { id: string; title: string }[];
}

interface TeacherDashboardData {
  classes: { id: string; name: string }[];
  teacher: {
    username: string;
    organizationName: string;
    organizationId: string;
  };
  students: StudentRow[];
}

function PriorityLink({
  filter,
  student,
  reason,
  target = "",
}: {
  filter: RosterFilter;
  student: StudentRow;
  reason: string;
  target?: string;
}) {
  return (
    <Link
      className="block min-h-11 text-foreground hover:text-primary"
      href={rosterHref(`/teacher/students?id=${student.id}${target}`, filter)}
    >
      <span className="font-medium underline">{student.displayName ?? student.username}</span>
      <span className="block text-muted-foreground">{reason}</span>
    </Link>
  );
}

function getActiveTodayCount(students: StudentRow[], now: number): number {
  return students.filter((s) => {
    if (!s.lastActive) return false;
    const diff = now - new Date(s.lastActive).getTime();
    return diff >= 0 && diff < 86400000;
  }).length;
}

export default async function TeacherDashboardPage({
  searchParams,
}: { searchParams?: Promise<RosterFilter> } = {}) {
  const claims = await requireTeacherSessionClaims("/auth/login");
  if (!(await enrolledCourses(claims.sub)).length)
    return (
      <div className="max-w-5xl mx-auto space-y-4 py-4 sm:space-y-6 sm:py-6">
        <h1 className="text-3xl font-display font-bold text-foreground">Teacher dashboard</h1>
        <FirstSteps />
      </div>
    );
  const { filter, scope, query, course } = await teacherReportScope(await searchParams);
  const empty =
    filter.q || filter.classId ? "No students match these filters." : "No students enrolled.";

  const [data, candidates]: [
    TeacherDashboardData | null,
    { studentId: string; classId: string }[] | null | undefined,
  ] = await Promise.all([
    readProgressReport("students", (reportStart) =>
      fetchInternalQuery(internal.teacher.getTeacherDashboardData, {
        ...scope,
        ...query,
        reportStart,
      }),
    ),
    course.courseKey === "im3"
      ? fetchInternalQuery(internal.learningEvidence.getIm3GraphTeacherExposureCandidates, {
          teacherId: scope.userId,
        }).catch(() => undefined)
      : [],
  ]);
  if (!data) return <p role="alert">Teacher dashboard is unavailable. Reload the page.</p>;
  const { students } = data;
  const orgName = data.teacher.organizationName;
  const graphStudents = new Set(
    candidates
      ?.filter((c) => !filter.classId || c.classId === filter.classId)
      .map((candidate) => candidate.studentId),
  );
  const review = students.flatMap((student) => {
    const links = student.reviewLessons.map((lesson) => (
      <PriorityLink
        filter={filter}
        key={student.id + ":" + lesson.id}
        student={student}
        reason={`Answer without a score in ${lesson.title}`}
        target={`&reviewLesson=${lesson.id}#lesson-responses`}
      />
    ));
    if (graphStudents.has(student.id))
      links.push(
        <PriorityLink
          filter={filter}
          key={student.id}
          student={student}
          reason="Confirm graph instruction for Lesson 1.1"
          target="#graph-confirmation"
        />,
      );
    return links;
  });
  // Show inactive students first. Then show the students with the most unfinished lessons.
  const unfinished = (student: StudentRow) =>
    student.assignedLessons - student.completedAssignments;
  const checkIn = [...students]
    .sort((a, b) => Number(b.inactive) - Number(a.inactive) || unfinished(b) - unfinished(a))
    .flatMap((student) => {
      const reason = [
        student.inactive ? "No recorded work for at least 7 days" : null,
        unfinishedWork(student),
      ]
        .filter(Boolean)
        .join(" · ");
      return reason
        ? [<PriorityLink filter={filter} key={student.id} student={student} reason={reason} />]
        : [];
    });
  const totalProgress = students.reduce((sum, student) => sum + student.progressPercentage, 0);
  const avgProgress = students.length
    ? `${Math.round((totalProgress * 10) / students.length) / 10}%`
    : "—";

  const activeToday = getActiveTodayCount(students, scope.now);

  return (
    <div className="max-w-5xl mx-auto space-y-4 py-4 sm:space-y-6 sm:py-6">
      <div className="space-y-1">
        <p className="text-sm text-muted-foreground font-mono-num">{orgName}</p>
        <p>{course.title}</p>
        <h1 className="text-3xl font-display font-bold text-foreground">Teacher dashboard</h1>
      </div>

      {!filter.q && students.every((student) => !student.assignedLessons) && (
        <FirstSteps
          course={course}
          filter={filter}
          hasClass={!!data.classes?.length}
          hasStudents={students.length > 0}
        />
      )}
      <TeacherRosterFilter filter={filter} page="/teacher/dashboard" classes={data.classes} />
      <TeacherPriorities
        review={
          !students.length ? (
            empty
          ) : (
            <>
              {review}
              {candidates === undefined ? (
                <p>Could not check graph confirmations. Reload the page to try again.</p>
              ) : (
                !review.length && (
                  <p>
                    {course.courseKey === "im3" && candidates
                      ? "No answers or confirmations need review."
                      : "No answers need review."}
                  </p>
                )
              )}
            </>
          )
        }
        checkIn={
          !students.length ? empty : checkIn.length ? checkIn : "No students need a check-in."
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: "Students", value: students.length },
          { label: "Average course progress", value: avgProgress },
          { label: "Active in the last 24 hours", value: activeToday },
        ].map((stat) => (
          <div key={stat.label} className="card-workbook p-4 space-y-1 text-center">
            <p className="font-mono-num text-2xl font-bold text-primary">{stat.value}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">{stat.label}</p>
          </div>
        ))}
      </div>

      <p className="text-sm text-muted-foreground">
        Course progress counts every lesson from the class start to the end of the course. Assigned
        work counts only the lessons that you assigned.
      </p>

      {course.courseKey === "im3" ? (
        <Link
          href="/teacher/assessments#standards"
          className="inline-flex min-h-11 items-center rounded-md border border-border px-4 text-sm font-medium text-foreground hover:bg-muted"
        >
          Common Core checks
        </Link>
      ) : course.courseKey === "precalc" ? (
        <Link
          href="/teacher/precalc/review"
          className="inline-flex min-h-11 items-center underline"
        >
          Review AP Precalculus work
        </Link>
      ) : (
        <Link
          href={rosterHref(coursePath("teacher", course.courseKey, "checkpoints"), filter)}
          className="inline-flex min-h-11 items-center underline"
        >
          View checkpoint results
        </Link>
      )}

      <details className="rounded-xl border border-border px-4">
        <summary className="cursor-pointer py-3 font-medium">Standards and MAP Growth</summary>
        <div className="space-y-2 pb-3 text-sm">
          <p>
            Open the file in a browser. Use Student progress to review mastery by standard and
            strand. Use Score comparison to match dated decisions with Integrated Math 1, 2 or 3
            test results.
          </p>
          <p>
            Use anonymous student codes. The file does not import your class records automatically.
          </p>
          <CurriculumReviewDownload />
        </div>
      </details>

      {/* Student table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <table className="w-full text-sm [overflow-wrap:anywhere] [&_td]:max-sm:px-2 [&_th]:max-sm:px-2">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Student</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden md:table-cell">
                Course progress
              </th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden lg:table-cell">
                Current lesson
              </th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground">
                Assigned work
              </th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">
                Last active
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {students.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  {empty}
                </td>
              </tr>
            ) : (
              students.map((student) => (
                <tr key={student.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <Link
                      href={rosterHref(`/teacher/students?id=${student.id}`, filter)}
                      className="font-medium text-foreground hover:text-primary transition-colors"
                    >
                      {student.displayName ?? student.username}
                    </Link>
                    <p className="text-xs text-muted-foreground">{student.username}</p>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${student.progressPercentage}%` }}
                        />
                      </div>
                      <span className="font-mono-num text-xs text-muted-foreground w-10 text-right">
                        {student.progressPercentage}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    {student.currentLesson ? (
                      <span className="text-xs text-foreground">{student.currentLesson}</span>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <AssignmentStatus work={student} />
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-muted-foreground hidden sm:table-cell">
                    {student.lastActive ? formatSchoolDate(student.lastActive) : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
