import Link from "next/link";
import { ClassSelector } from "@/app/teacher/[course]/lessons/ClassSelector";
import { teacherRosterScope } from "@/app/teacher/roster";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import {
  type SrsDashboardPanelProps,
  type MisconceptionView,
  type StrugglingStudentView,
  type WeakObjectiveView,
  MisconceptionPanel,
  SrsDashboardPanel,
  WeakObjectivesPanel,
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
  weakObjectives: WeakObjectiveView[] | null;
  strugglingStudents: StrugglingStudentView[] | null;
  misconceptions: MisconceptionView[] | null;
}

interface PageProps {
  searchParams: Promise<{ classId?: string }>;
}

type Objective = WeakObjectiveView & { evidenceCount: number; studentCount: number };
interface PracticeGroup extends SrsDashboardData {
  reportStudentIds?: string[];
  nextStart: number | null;
  weakObjectives: Objective[] | null;
}

function weakObjectives(rows: Objective[], studentCount: number) {
  const totals = new Map<string, Objective>();
  for (const row of rows) {
    if (!row.evidenceCount) continue;
    const total = totals.get(row.objectiveId);
    const evidenceCount = (total?.evidenceCount ?? 0) + row.evidenceCount;
    const strugglingStudentCount =
      (total?.strugglingStudentCount ?? 0) + row.strugglingStudentCount;
    const retention = total ? total.avgRetention * total.evidenceCount : 0;
    totals.set(row.objectiveId, {
      ...row,
      studentCount,
      evidenceCount,
      strugglingStudentCount,
      avgRetention: (retention + row.avgRetention * row.evidenceCount) / evidenceCount,
      proficientPercent: (100 * (evidenceCount - strugglingStudentCount)) / evidenceCount,
    });
  }
  const priority = { essential: 0, supporting: 1, extension: 2, triaged: 3 };
  return [...totals.values()]
    .filter((row) => row.proficientPercent < 50)
    .sort(
      (a, b) =>
        priority[a.priority] - priority[b.priority] || a.proficientPercent - b.proficientPercent,
    );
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

function summarize(groups: PracticeGroup[], studentCount: number): SrsDashboardData {
  const health = groups.map((group) => group.classHealth);
  const overdue = groups.map((group) => group.overdueLoad);
  const objectives = combine(groups.map((group) => group.weakObjectives));
  const errors = combine(groups.map((group) => group.misconceptions));
  const students = combine(groups.map((group) => group.strugglingStudents));
  const streaks = combine(groups.map((group) => group.streaks));
  let classHealth = null;
  if (health.every((row) => row !== null)) {
    const totalCards = health.reduce((sum, row) => sum + row.totalCards, 0);
    const stability = health.reduce((sum, row) => sum + row.avgStabilityDays * row.totalCards, 0);
    classHealth = {
      totalCards,
      avgStabilityDays: totalCards ? stability / totalCards : 0,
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
    weakObjectives: objectives && weakObjectives(objectives, studentCount),
    misconceptions: errors && misconceptions(errors),
    strugglingStudents:
      students
        ?.sort((a, b) => b.overdueCount - a.overdueCount || a.avgStabilityDays - b.avgStabilityDays)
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
    const objectives = group.weakObjectives ?? [];
    const valid = (rows: { studentId: string }[] | null) =>
      rows === null ||
      (rows.every((row) => ids.has(row.studentId)) &&
        new Set(rows.map((row) => row.studentId)).size === rows.length);
    if (
      !valid(group.streaks) ||
      !valid(group.strugglingStudents) ||
      (group.overdueLoad &&
        (group.overdueLoad.perStudent.length !== ids.size ||
          !valid(group.overdueLoad.perStudent))) ||
      new Set(objectives.map((row) => row.objectiveId)).size !== objectives.length ||
      objectives.some(
        ({ studentCount, evidenceCount, strugglingStudentCount }) =>
          studentCount !== ids.size ||
          !Number.isSafeInteger(evidenceCount) ||
          evidenceCount > studentCount ||
          !Number.isSafeInteger(strugglingStudentCount) ||
          strugglingStudentCount < 0 ||
          strugglingStudentCount > evidenceCount,
      )
    )
      return;
    groups.push(group);
    if (next === null) return summarize(groups, roster.length);
    start = next;
    group = await read(start, currentClassId);
  }
}

/**
 * Renders the teacher SRS dashboard page, showing spaced-repetition system
 * health metrics, overdue cards, weak objectives, struggling students, and
 * misconception data for the selected class.
 *
 * @returns {JSX.Element} The rendered SrsDashboardPage JSX.
 */
export default async function SrsDashboardPage({ searchParams }: PageProps) {
  const { classId: selectedClassId } = await searchParams;
  const scope = await teacherRosterScope(selectedClassId);
  const data = await practiceReport(scope).catch(() => undefined);

  const hasCards = (data?.classHealth?.totalCards ?? 0) > 0;
  const panels = data && [
    data.streaks,
    data.weakObjectives,
    data.strugglingStudents,
    data.misconceptions,
  ];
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
          Check overdue practice. Select a student to review their work. A card is one skill that a
          student practices again on a planned date. A card is overdue after that date. Memory
          strength estimates how long a student remembers a skill.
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

                <div className="grid grid-cols-1 gap-6">
                  {(hasCards || data.weakObjectives?.length !== 0) && (
                    <WeakObjectivesPanel objectives={data.weakObjectives} />
                  )}

                  {(hasCards || data.strugglingStudents?.length !== 0) && (
                    <StrugglingStudentsPanel
                      students={data.strugglingStudents}
                      classId={currentClass.id}
                    />
                  )}
                </div>

                {(hasCards || data.misconceptions?.length !== 0) && (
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
