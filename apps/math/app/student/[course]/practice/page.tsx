import Link from "next/link";
import { redirect } from "next/navigation";
import { DailyPractice } from "@/components/student/DailyPractice";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { coursePath } from "@/lib/courses/paths";
import { getCourse, isCourseKey } from "@/lib/courses/registry";
import { loadDailyPractice } from "@/lib/mastery/load";
import { studentDashboardPath } from "@/lib/student/navigation";

export const metadata = { title: "Daily Practice" };

/** One question at a time. The server selects it from the graph and the saved answers. */
export default async function StudentPracticePage({ params }: { params: CourseParams }) {
  const { course } = await params;
  const { claims, courseKey, completed } = await requireCourse(
    "student",
    params,
    coursePath("student", isCourseKey(course) ? course : "im3", "practice"),
  );
  // A completed course is open for review only.
  if (completed) redirect(studentDashboardPath(courseKey));
  const daily = await loadDailyPractice(claims.sub, courseKey);
  const link = "inline-flex min-h-11 items-center text-primary underline underline-offset-4";
  return (
    <main className="mx-auto max-w-3xl space-y-5 px-4 py-6">
      <header className="space-y-1">
        <Link className={link} href={studentDashboardPath(courseKey)}>
          Back to dashboard
        </Link>
        <p className="text-muted-foreground">{getCourse(courseKey).title}</p>
        <h1 className="font-display text-3xl font-bold">Daily Practice</h1>
        {!daily?.question && !!daily?.today && <p>Questions answered today: {daily.today}</p>}
      </header>
      {daily?.question ? (
        <DailyPractice
          key={`${claims.sub} ${courseKey} ${daily.question.skillId} ${daily.question.version} ${daily.question.form} ${daily.today}`}
          courseKey={courseKey}
          studentId={claims.sub}
          today={daily.today}
          question={daily.question}
        />
      ) : (
        <p>
          {daily
            ? daily.usedUp.length
              ? "No new questions are available for this work. Ask your teacher for a question on paper."
              : "You finished the practice that is due now. Come back tomorrow, or continue your lessons."
            : "Ask your teacher to add you to a class."}
        </p>
      )}
      {!daily?.question && !!daily?.usedUp.length && (
        <ul className="list-disc pl-5">
          {daily.usedUp.map((title) => (
            <li key={title}>{title}</li>
          ))}
        </ul>
      )}
      <Link className={link} href={coursePath("student", courseKey, "knowledge-state")}>
        See your objectives
      </Link>
    </main>
  );
}
