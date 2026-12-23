import Link from "next/link";
import { ClassSelector } from "../../lessons/ClassSelector";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import {
  MisconceptionPanel,
  SrsDashboardPanel,
  WeakObjectivesPanel,
  StrugglingStudentsPanel,
} from "@/components/teacher/srs";

interface ClassOption {
  id: string;
  name: string;
}

interface SrsDashboardData {
  classes: ClassOption[];
  currentClassId: string | null;
  classHealth: {
    totalActiveStudents: number;
    practicedToday: number;
    avgRetention: number;
    totalCards: number;
  } | null;
  overdueLoad: {
    totalOverdue: number;
    perStudent: Array<{ studentId: string; overdueCount: number }>;
  } | null;
  streaks: Array<{ studentId: string; displayName: string; streak: number }>;
  weakObjectives: Array<{
    objectiveId: string;
    standardCode: string;
    standardDescription: string;
    proficientPercent: number;
    avgRetention: number;
    strugglingStudentCount: number;
    priority: "essential" | "supporting" | "extension" | "triaged";
  }>;
  strugglingStudents: Array<{
    studentId: string;
    displayName: string;
    overdueCount: number;
    avgRetention: number;
    weakestObjective: string;
  }>;
  misconceptions: Array<{
    tag: string;
    count: number;
    affectedObjectives: string[];
  }>;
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

  const data: SrsDashboardData | null = await fetchInternalQuery(
    internal.teacher.getTeacherSrsDashboardData,
    { userId: claims.sub, classId: selectedClassId },
  );

  const currentClass = data?.classes.find((c) => c.id === data.currentClassId);
  return (
    <div className="max-w-6xl mx-auto space-y-8 py-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-display font-bold text-foreground">Practice review</h1>
        <p className="text-muted-foreground text-sm">
          Check overdue practice. Select a student to review their work.
        </p>
      </div>

      {data && currentClass ? (
        <div className="space-y-6">
          <ClassSelector
            classes={data.classes.map(({ id, name }) => ({ classId: id, className: name }))}
            selectedClassId={currentClass.id}
          />
          <SrsDashboardPanel
            classHealth={data.classHealth}
            overdueLoad={data.overdueLoad}
            streaks={data.streaks}
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WeakObjectivesPanel objectives={data.weakObjectives} />

            <StrugglingStudentsPanel students={data.strugglingStudents} />
          </div>

          <MisconceptionPanel misconceptions={data.misconceptions} />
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
