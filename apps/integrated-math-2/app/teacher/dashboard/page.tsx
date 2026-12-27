import Link from "next/link";
import type { ReactNode } from "react";
import { formatSchoolDate, TeacherPriorities } from "@math-platform/app-shell/components";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { createClass } from "../actions";
async function priorities(
  teacherId: Id<"profiles">,
  classes: { id: Id<"classes">; name: string }[],
) {
  const now = Date.now();
  const review: ReactNode[] = [];
  const checkIn: ReactNode[] = [];
  const missed: ReactNode[] = [];
  const unfinished: ReactNode[] = [];
  for (const classroom of classes) {
    let cursor: string | undefined;
    do {
      const page = await fetchInternalQuery(internal.teacher.getClassPriorities, {
        teacherId,
        classId: classroom.id,
        now,
        cursor,
      });
      for (const student of page.students) {
        const item = (reason: string) => (
          <p key={classroom.id + "-" + student.id}>
            <Link
              className="font-medium underline"
              href={`/teacher/students/${student.id}?classId=${classroom.id}`}
            >
              {student.name}
            </Link>
            {" · "}
            {classroom.name}
            {" · "}
            {reason}
          </p>
        );
        if (student.limited) {
          const note = item("History is incomplete. Check saved answers and the gradebook.");
          review.push(note);
          checkIn.push(note);
          continue;
        }
        const checks = [];
        if (student.review === "ungraded") checks.push("Ungraded answer.");
        if (student.missedCheckpoint) {
          const { lessonSlug, attemptNumber } = student.missedCheckpoint;
          const lesson = lessonSlug.replace("module-", "").replace("-lesson-", ".");
          checks.push(`Lesson ${lesson} · Attempt ${attemptNumber}. Check the missed checkpoint.`);
        } else if (student.review === "missed") checks.push("Check the missed checkpoint.");
        if (student.practiceFollowUp) {
          const { lessonSlug, attemptNumber } = student.practiceFollowUp;
          const lesson = lessonSlug.replace("module-", "").replace("-lesson-", ".");
          checks.push(
            `Lesson ${lesson} · Attempt ${attemptNumber}. Review the worked step with the student. Ask the student to solve a new problem without help. Record the outcome under Independent paper result.`,
          );
        }
        if (student.paperFollowUp) {
          const { lessonSlug, attemptNumber } = student.paperFollowUp;
          const lesson = lessonSlug.replace("module-", "").replace("-lesson-", ".");
          checks.push(
            `Lesson ${lesson} · Attempt ${attemptNumber}. Ask the student to show the method on paper without help.`,
          );
        }
        if (checks.length) {
          const list = student.review === "ungraded" ? review : missed;
          list.push(item(checks.join(" ")));
        }
        const reasons = [];
        if (student.inactiveSince !== undefined) {
          const date = formatSchoolDate(student.inactiveSince);
          reasons.push(
            student.noWork
              ? `No saved class work for at least 7 days. Enrolled on ${date}.`
              : `No class activity for at least 7 days. Last saved work on ${date}.`,
          );
        }
        if (student.unfinished)
          reasons.push(
            `${student.unfinished} unfinished assigned lesson${student.unfinished === 1 ? "" : "s"}`,
          );
        if (reasons.length) {
          const list = student.inactiveSince !== undefined ? checkIn : unfinished;
          list.push(item(reasons.join(" ")));
        }
      }
      cursor = page.nextCursor ?? undefined;
    } while (cursor);
  }
  return { review: [...review, ...missed], checkIn: [...checkIn, ...unfinished] };
}

export default async function TeacherDashboard() {
  const claims = await requireTeacherSessionClaims("/teacher/dashboard");
  const data = await fetchInternalQuery(internal.teacher.getTeacherDashboardData, {
    teacherId: claims.sub as Id<"profiles">,
  });
  const { review, checkIn } = await priorities(claims.sub as Id<"profiles">, data.classes);
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-display mb-6">My classes</h1>
      <TeacherPriorities
        review={review.length ? review : <p>No assigned answers to review.</p>}
        checkIn={checkIn.length ? checkIn : <p>No check-ins for assigned lessons.</p>}
      />
      <p className="my-6 flex flex-wrap gap-4">
        <Link href="/teacher/gradebook" className="underline">
          Gradebook
        </Link>
        <Link href="/teacher/assessments" className="underline">
          Tests and retakes
        </Link>
        <Link href="/teacher/assessments#standards" className="underline">
          Common Core checks
        </Link>
      </p>
      {claims.role === "admin" && (
        <p className="mb-6">
          <Link className="underline" href="/admin/curriculum">
            Review curriculum drafts
          </Link>
        </p>
      )}
      <form action={createClass} className="card-surface p-6 space-y-4 mb-8">
        <label htmlFor="class-name">New class name</label>
        <input
          id="class-name"
          name="name"
          required
          maxLength={100}
          className="input-field w-full"
        />
        <button className="btn-primary">Create class</button>
      </form>
      {data.classes.length === 0 ? (
        <p>Create a class to enroll students.</p>
      ) : (
        <ul className="space-y-4">
          {data.classes.map((classroom) => (
            <li key={classroom.id}>
              <Link
                href={`/teacher/classes/${classroom.id}`}
                className="card-surface flex items-center justify-between gap-3 p-5 underline underline-offset-4"
              >
                <span className="min-w-0 [overflow-wrap:anywhere]">{classroom.name}</span>
                <span aria-hidden="true" className="shrink-0">
                  Open
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
