import Link from "next/link";
import { requireTeacherSessionClaims } from "@/lib/auth/server";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
export default async function Gradebook({
  searchParams,
}: {
  searchParams: Promise<{ classId?: string; unit?: string; cursor?: string | string[] }>;
}) {
  const query = await searchParams;
  const claims = await requireTeacherSessionClaims("/teacher/gradebook");
  const teacherId = claims.sub as Id<"profiles">;
  const { classes } = await fetchInternalQuery(internal.teacher.getTeacherDashboardData, {
    teacherId,
  });
  const classId = query.classId ?? classes[0]?.id;
  const unit = Number(query.unit ?? 1);
  const cursors = Array.isArray(query.cursor) ? query.cursor : query.cursor ? [query.cursor] : [];
  function studentsPage(pages: string[]) {
    const params = new URLSearchParams({ classId: classId ?? "", unit: String(unit) });
    for (const cursor of pages) params.append("cursor", cursor);
    return "/teacher/gradebook?" + params;
  }
  const book = classId
    ? await fetchInternalQuery(internal.teacher.getGradebook, {
        teacherId,
        classId: classId as Id<"classes">,
        unitNumber: unit,
        cursor: cursors.at(-1),
      })
    : null;
  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-display mb-6">Gradebook</h1>
      {!book ? (
        <p>Create a class first.</p>
      ) : (
        <>
          <form className="flex flex-wrap gap-4 mb-8">
            <label className="min-w-0 max-w-full">
              Class{" "}
              <select name="classId" defaultValue={classId} className="input-field">
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Unit{" "}
              <select name="unit" defaultValue={unit} className="input-field">
                {Array.from({ length: 13 }, (_, i) => (
                  <option key={i + 1}>{i + 1}</option>
                ))}
              </select>
            </label>
            <button className="btn-primary">Show progress</button>
          </form>
          <p className="mb-4">
            Cells show completed phases and total phases. Open a student name to review saved
            answers.
          </p>
          <div className="overflow-x-auto" role="region" aria-label="Lesson progress" tabIndex={0}>
            <table className="w-full text-left">
              <caption className="text-xl mb-4">
                {book.className} — Unit {unit}
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="sticky left-0 bg-card p-2 text-left">
                    Student
                  </th>
                  {book.lessons.map((l) => (
                    <th scope="col" key={l.id} className="min-w-36 p-2">
                      {l.title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {book.students.map((s) => (
                  <tr key={s.id}>
                    <th
                      scope="row"
                      className="sticky left-0 min-w-32 max-w-40 bg-card p-2 [overflow-wrap:anywhere]"
                    >
                      <Link
                        className="underline"
                        href={`/teacher/students/${s.id}?classId=${classId}`}
                      >
                        {s.name}
                      </Link>
                      {s.signInUnavailable && (
                        <span className="block text-sm font-normal">Sign-in unavailable</span>
                      )}
                    </th>
                    {s.completed.map((count, i) => (
                      <td key={book.lessons[i].id} className="p-2">
                        {count === 0 ? (
                          <span className="block rounded bg-muted/30 p-1">Not Started</span>
                        ) : count === book.lessons[i].total ? (
                          <span className="block rounded bg-green-100 p-1 text-green-800">
                            Completed
                          </span>
                        ) : (
                          <span className="block rounded bg-yellow-100 p-1 text-yellow-800">
                            In Progress
                          </span>
                        )}
                        <span>
                          {count} / {book.lessons[i].total}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(cursors.length > 0 || book.nextCursor) && (
            <nav aria-label="Students" className="mt-4 flex flex-wrap gap-4">
              {cursors.length > 0 && (
                <Link className="underline" href={studentsPage(cursors.slice(0, -1))}>
                  Previous students
                </Link>
              )}
              {book.nextCursor && (
                <Link className="underline" href={studentsPage([...cursors, book.nextCursor])}>
                  Next students
                </Link>
              )}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
