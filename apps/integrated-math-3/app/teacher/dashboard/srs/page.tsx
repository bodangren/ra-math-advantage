import Link from "next/link";
import { ClassSelector } from "../../lessons/ClassSelector";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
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

/**
 * Renders the teacher SRS dashboard page, showing spaced-repetition system
 * health metrics, overdue cards, weak objectives, struggling students, and
 * misconception data for the selected class.
 *
 * @returns {JSX.Element} The rendered SrsDashboardPage JSX.
 */
export default async function SrsDashboardPage({ searchParams }: PageProps) {
  const claims = await requireTeacherSessionClaims("/auth/login");
  const { classId: selectedClassId } = await searchParams;

  const data: SrsDashboardData | null | undefined = await fetchInternalQuery(
    internal.teacher.getTeacherSrsDashboardData,
    { userId: claims.sub, classId: selectedClassId },
  ).catch(() => undefined);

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
        <h1 className="text-3xl font-display font-bold text-foreground">Practice review</h1>
        <p className="text-muted-foreground text-sm">
          Check overdue practice. Select a student to review their work.
        </p>
      </div>

      {data === undefined ? (
        <PracticeLoadError />
      ) : data && currentClass ? (
        <div className="space-y-6">
          <ClassSelector
            classes={data.classes.map(({ id, name }) => ({ classId: id, className: name }))}
            selectedClassId={currentClass.id}
          />
          {failed ? (
            <PracticeLoadError />
          ) : empty ? (
            <p>No practice data yet.</p>
          ) : (
            <>
              <SrsDashboardPanel
                classHealth={data.classHealth}
                overdueLoad={data.overdueLoad}
                streaks={data.streaks}
              />

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {(hasCards || data.weakObjectives?.length !== 0) && (
                  <WeakObjectivesPanel objectives={data.weakObjectives} />
                )}

                {(hasCards || data.strugglingStudents?.length !== 0) && (
                  <StrugglingStudentsPanel students={data.strugglingStudents} />
                )}
              </div>

              {(hasCards || data.misconceptions?.length !== 0) && (
                <MisconceptionPanel misconceptions={data.misconceptions} />
              )}
            </>
          )}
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
