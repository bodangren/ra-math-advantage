import Link from "next/link";
import type { StudentVisualizationV1 } from "@math-platform/knowledge-space-practice";
import { requireStudentSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { buildStudentDashboardViewModel, type StudentDashboardUnit } from "@/lib/student/dashboard";
import { resolveStudentSkills, type ReadySkill } from "@/lib/student/skill-lessons.server";
import { RecommendedNextPanel, SkillTitle } from "@/components/student/RecommendedNextPanel";

function SkillList({ title, items, empty }: { title: string; items: ReadySkill[]; empty: string }) {
  const heading = (
    <h2 className="inline font-display text-lg font-semibold">
      {title} ({items.length})
    </h2>
  );
  const list =
    items.length === 0 ? (
      <p className="mt-2 text-sm text-muted-foreground">{empty}</p>
    ) : (
      <ul className="mt-2 divide-y divide-border text-sm">
        {items.map((item) => (
          <li key={item.nodeId} className="py-2">
            <SkillTitle skill={item} />
          </li>
        ))}
      </ul>
    );
  if (items.length > 5) {
    return (
      <details>
        <summary className="cursor-pointer py-2">{heading}</summary>
        {list}
      </details>
    );
  }
  return (
    <section>
      {heading}
      {list}
    </section>
  );
}

export default async function StudentKnowledgeStatePage() {
  const claims = await requireStudentSessionClaims("/student/knowledge-state");
  const progress: StudentVisualizationV1 | null = await fetchInternalQuery(
    "student/knowledge_state:getStudentKnowledgeState",
    { studentId: claims.sub },
  ).catch(() => null);

  const back = (
    <Link
      href="/student/dashboard"
      className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4"
    >
      Back to Dashboard
    </Link>
  );
  if (!progress) {
    return (
      <section role="alert" className="max-w-4xl mx-auto space-y-4 px-4 sm:px-6 py-8">
        {back}
        <h1 className="text-2xl font-display font-bold">Progress is unavailable</h1>
        <p>We could not load your progress. Try again.</p>
        <Link
          className="inline-flex min-h-11 items-center text-primary underline"
          href="/student/knowledge-state"
        >
          Retry
        </Link>
      </section>
    );
  }

  // If the lesson lookup fails, keep the student's progress visible without lesson links.
  const units: StudentDashboardUnit[] = progress.ready.length
    ? await fetchInternalQuery(internal.student.getDashboardData, { userId: claims.sub }).catch(
        () => [],
      )
    : [];
  const { recommendedNext, ready } = resolveStudentSkills(
    progress,
    buildStudentDashboardViewModel(units ?? []).units,
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6 py-6">
      <div>
        {back}
        <h1 className="text-3xl font-display font-bold text-foreground">My skills</h1>
      </div>
      <RecommendedNextPanel recommendedNext={recommendedNext} />
      <SkillList title="Ready to learn" items={ready} empty="No skills are ready to learn yet." />
      <SkillList
        title="Review due"
        items={progress.reviewDue}
        empty="No skills need review today."
      />
      <SkillList
        title="Mastered skills"
        items={progress.mastered}
        empty="No skills are marked as mastered yet."
      />
    </div>
  );
}
