import Link from "next/link";
import { ClassSelector } from "@/app/teacher/[course]/lessons/ClassSelector";
import { teacherRosterScope } from "@/app/teacher/roster";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import {
  type SrsDashboardPanelProps,
  type MisconceptionView,
  type StrugglingStudentView,
  MisconceptionPanel,
  SrsDashboardPanel,
  StrugglingStudentsPanel,
} from "@/components/teacher/srs";
import { PracticeLoadError } from "@/components/teacher/srs/SrsDashboardPanel";

interface ClassOption {
  id: string;
  name: string;
}

interface SrsDashboardData extends SrsDashboardPanelProps {
  classes: ClassOption[];
  currentClassId: string | null;
  strugglingStudents: StrugglingStudentView[] | null;
  misconceptions: MisconceptionView[] | null;
}

interface PageProps {
  searchParams: Promise<{ classId?: string }>;
}

interface PracticeGroup extends SrsDashboardData {
  reportStudentIds?: string[];
  nextStart: number | null;
}

function misconceptions(rows: MisconceptionView[]) {
  const totals = new Map<string, MisconceptionView>();
  for (const row of rows) {
    const prior = totals.get(row.tag);
    totals.set(row.tag, {
      tag: row.tag,
      count: (prior?.count ?? 0) + row.count,
      affectedObjectives: [
        ...new Set([...(prior?.affectedObjectives ?? []), ...row.affectedObjectives]),
      ],
    });
  }
  return [...totals.values()].sort((a, b) => b.count - a.count);
}

// A failed panel in one group makes the class total for that panel unavailable.
function combine<T>(lists: (T[] | null)[]) {
  return lists.every((list) => list !== null) ? lists.flat() : null;
}

function summarize(groups: PracticeGroup[]): SrsDashboardData {
  const health = groups.map((group) => group.classHealth);
  const overdue = groups.map((group) => group.overdueLoad);
  const errors = combine(groups.map((group) => group.misconceptions));
  const students = combine(groups.map((group) => group.strugglingStudents));
  const streaks = combine(groups.map((group) => group.streaks));
  let classHealth = null;
  if (health.every((row) => row !== null)) {
    classHealth = {
      totalCards: health.reduce((sum, row) => sum + row.totalCards, 0),
      totalActiveStudents: health.reduce((sum, row) => sum + row.totalActiveStudents, 0),
      practicedToday: health.some((row) => row.practicedToday === null)
        ? null
        : health.reduce((sum, row) => sum + (row.practicedToday ?? 0), 0),
    };
  }
  return {
    classes: groups[0].classes,
    currentClassId: groups[0].currentClassId,
    classHealth,
    overdueLoad: overdue.every((row) => row !== null)
      ? {
          totalOverdue: overdue.reduce((sum, row) => sum + row.totalOverdue, 0),
          perStudent: overdue.flatMap((row) => row.perStudent),
        }
      : null,
    streaks: streaks?.sort((a, b) => b.streak - a.streak).slice(0, 5) ?? null,
    misconceptions: errors && misconceptions(errors),
    strugglingStudents:
      students
        ?.sort(
          (a, b) => b.overdueCount - a.overdueCount || a.displayName.localeCompare(b.displayName),
        )
        .slice(0, 10) ?? null,
  };
}

async function practiceReport(scope: Awaited<ReturnType<typeof teacherRosterScope>>) {
  const read = (reportStart: number, classId?: string): Promise<PracticeGroup | null> =>
    fetchInternalQuery(internal.teacher.getTeacherSrsDashboardData, {
      ...scope,
      classId,
      reportStart,
    });
  const first = await read(0, scope.classId);
  if (!first || first.reportStudentIds === undefined)
    return first?.nextStart == null ? first : undefined;
  const { currentClassId, reportStudentIds: roster } = first;
  if (!currentClassId && !first.classes.length && !roster.length) return first;
  if (
    !currentClassId ||
    (scope.classId && currentClassId !== scope.classId) ||
    new Set(roster).size !== roster.length ||
    roster.some((id) => typeof id !== "string" || !id)
  )
    return;

  const groups: PracticeGroup[] = [];
  let group: PracticeGroup | null = first;
  let start = 0;
  while (group) {
    if (
      group.currentClassId !== currentClassId ||
      !group.classes.some((c) => c.id === currentClassId) ||
      group.reportStudentIds?.length !== roster.length ||
      group.reportStudentIds.some((id, index) => roster[index] !== id)
    )
      return;
    const next: number | null = group.nextStart;
    if (next !== null && (!Number.isSafeInteger(next) || next <= start || next >= roster.length))
      return;
    const ids = new Set(roster.slice(start, next ?? roster.length));
    const valid = (rows: { studentId: string }[] | null) =>
      rows === null ||
      (rows.every((row) => ids.has(row.studentId)) &&
        new Set(rows.map((row) => row.studentId)).size === rows.length);
    if (
      !valid(group.streaks) ||
      !valid(group.strugglingStudents) ||
      (group.overdueLoad &&
        (group.overdueLoad.perStudent.length !== ids.size || !valid(group.overdueLoad.perStudent)))
    )
      return;
    groups.push(group);
    if (next === null) return summarize(groups);
    start = next;
    group = await read(start, currentClassId);
  }
}

/**
 * Renders the teacher practice review: planned practice, days of practice and
 * recorded errors for the selected class. It makes no statement about mastery.
 *
 * @returns {JSX.Element} The rendered SrsDashboardPage JSX.
 */
export default async function SrsDashboardPage({ searchParams }: PageProps) {
  const { classId: selectedClassId } = await searchParams;
  const scope = await teacherRosterScope(selectedClassId);
  const data = await practiceReport(scope).catch(() => undefined);

  const hasCards = (data?.classHealth?.totalCards ?? 0) > 0;
  const panels = data && [data.streaks, data.strugglingStudents, data.misconceptions];
  const failed =
    !data?.classHealth && !data?.overdueLoad && panels?.every((panel) => panel === null);
  const empty =
    data?.overdueLoad &&
    data.classHealth?.totalCards === 0 &&
    data.classHealth.practicedToday === 0 &&
    panels?.every((panel) => panel?.length === 0);
  const currentClass = data?.classes.find((c) => c.id === data.currentClassId);
  return (
    <div className="max-w-6xl mx-auto space-y-8 py-8">
      <div className="space-y-1">
        <p>Integrated Math 3</p>
        <h1 className="text-3xl font-display font-bold text-foreground">Practice review</h1>
        <p className="text-muted-foreground text-sm">
          This page shows planned practice, days of practice and types of error. Select a student to
          review their work. A card is one type of practice question for one skill. Each card has a
          planned date and time. This page counts the cards with a planned time before now. The
          counts do not show if a student knows a skill.
        </p>
      </div>

      {data === undefined ? (
        <PracticeLoadError />
      ) : data && currentClass ? (
        <div className="space-y-6">
          <ClassSelector
            key={currentClass.id}
            classes={data.classes.map(({ id, name }) => ({ classId: id, className: name }))}
            selectedClassId={currentClass.id}
          >
            {failed ? (
              <PracticeLoadError />
            ) : empty ? (
              <>
                <p>No practice data yet.</p>
                <p>Results appear after students in this class complete practice.</p>
              </>
            ) : (
              <>
                <SrsDashboardPanel
                  classHealth={data.classHealth}
                  overdueLoad={data.overdueLoad}
                  streaks={data.streaks}
                />

                {(hasCards || data.strugglingStudents?.length !== 0) && (
                  <StrugglingStudentsPanel
                    students={data.strugglingStudents}
                    classId={currentClass.id}
                  />
                )}

                {/* Most wrong answers have no error type, so an empty list proves nothing. */}
                {data.misconceptions?.length !== 0 && (
                  <MisconceptionPanel misconceptions={data.misconceptions} />
                )}
              </>
            )}
          </ClassSelector>
        </div>
      ) : data?.classes.length === 0 ? (
        <p>
          You have no classes yet.{" "}
          <Link href="/teacher/classes" className="underline">
            Create a class
          </Link>{" "}
          to review practice.
        </p>
      ) : (
        <p>
          This class is unavailable.{" "}
          <Link href="/teacher/dashboard/srs" className="underline">
            Show my classes
          </Link>
        </p>
      )}
    </div>
  );
}
