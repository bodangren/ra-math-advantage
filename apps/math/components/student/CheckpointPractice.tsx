import Link from "next/link";
import { redirect } from "next/navigation";
import type { StudentCheckpoints } from "@/convex/integrated";
import { studentPrerequisitePath } from "@/lib/courses/prerequisites";
import { coursePath } from "@/lib/courses/paths";
import { getCourse } from "@/lib/courses/registry";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { studentDashboardPath } from "@/lib/student/navigation";

/** The lesson checkpoints of IM1 and IM2. Most of their skills have no Daily Practice questions yet. */
export async function CheckpointPractice({
  studentId,
  courseKey,
}: {
  studentId: string;
  courseKey: "im1" | "im2";
}) {
  const practice: StudentCheckpoints | null = await fetchInternalQuery(
    internal.integrated.studentCheckpoints,
    { profileId: studentId, courseKey },
  );
  if (!practice) redirect(studentDashboardPath(courseKey));
  const { canSave, lessons } = practice;
  const groups = [
    {
      title: canSave ? "Try again" : "Needs review",
      items: lessons.filter((row) => row.status === "open"),
    },
    { title: "Not started", items: lessons.filter((row) => row.status === "none") },
    {
      title: "Solved",
      items: lessons.filter((row) => row.status === "first" || row.status === "recovered"),
    },
  ];
  const score = {
    open: "Score 0 of 1",
    first: "Score 1 of 1 on the first try",
    recovered: "Score 1 of 1 after correction",
  };
  const linkStyle = "inline-flex min-h-11 items-center text-primary underline underline-offset-4";
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <header className="space-y-2">
        <Link className={linkStyle} href={studentDashboardPath(courseKey)}>
          Back to dashboard
        </Link>
        <p className="text-muted-foreground">{getCourse(courseKey).title}</p>
        <h1 className="font-display text-3xl font-bold">Practice checkpoints</h1>
        {!canSave ? (
          <p>You can review this course. You cannot save new answers.</p>
        ) : !lessons.length ? (
          <p>
            {courseKey === "im2"
              ? "Ask your teacher to assign a lesson."
              : "No checkpoints are available."}
          </p>
        ) : (
          groups[0].items.length > 0 && (
            <p>Open a missed checkpoint to continue from your last saved step.</p>
          )
        )}
      </header>
      {groups.map(
        ({ title, items }) =>
          items.length > 0 && (
            <section key={title} className="space-y-2">
              <h2 className="font-display text-xl font-semibold">
                {title} ({items.length})
              </h2>
              <ul className="divide-y divide-border">
                {items.map(({ slug, number, title: lessonTitle, status }) => {
                  const earlier = studentPrerequisitePath(courseKey, slug);
                  return (
                    <li key={slug} className="py-2">
                      <Link
                        className={`${linkStyle} font-semibold`}
                        prefetch={false}
                        href={coursePath("student", courseKey, `lesson/${slug}#checkpoint`)}
                      >
                        Lesson {number} · {lessonTitle}
                      </Link>
                      <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
                        {status !== "none" && <span>{score[status]}</span>}
                        {earlier && (
                          <Link href={earlier} prefetch={false} className={linkStyle}>
                            Practice earlier skills
                            <span className="sr-only"> for Lesson {number}</span>
                          </Link>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          ),
      )}
    </main>
  );
}
