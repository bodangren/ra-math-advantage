import Link from "next/link";
import type { PublicQuestion } from "@/lib/practice/skill-questions";
import { rosterHref, type RosterFilter } from "./TeacherRosterFilter";

export type StudentPractice = {
  today: number;
  lastAt: number | null;
  /** Skills with a review that is due now. */
  reviews: number;
  /** Skills with several misses, or with evidence to give and no new question. */
  help: string[];
  /** Skills without a new question, and the results of paper questions that the teacher recorded. */
  usedUp: {
    skillId: string;
    title: string;
    recorded: number;
    paperTask?: "first" | "second";
    exampleForm?: number;
    example?: PublicQuestion | null;
  }[];
};

const day = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Bangkok",
});

/** Daily Practice of the class. The numbers come from the answers that select the next question. */
export function ClassPractice({
  students,
  filter,
}: {
  students: { id: string; name: string; practice: StudentPractice | null }[];
  filter: RosterFilter;
}) {
  const rows = students.flatMap(({ practice, ...student }) =>
    practice ? [{ ...student, ...practice }] : [],
  );
  if (!rows.length) return null;
  // Students who need help come first.
  rows.sort((a, b) => b.help.length - a.help.length || a.today - b.today);
  const cell = "border-b border-border px-3 py-2 text-left align-top";
  return (
    <section className="space-y-2">
      <h2 className="text-xl font-semibold">Daily Practice</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">Daily Practice of each student</caption>
          <thead>
            <tr>
              {["Student", "Answers today", "Last answer", "Reviews due", "Needs help with"].map(
                (label) => (
                  <th key={label} scope="col" className={cell}>
                    {label}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ id, name, today, lastAt, reviews, help }) => (
              <tr key={id}>
                <th scope="row" className={cell}>
                  <Link
                    prefetch={false}
                    className="text-primary underline underline-offset-4"
                    href={rosterHref(`/teacher/students?id=${id}`, filter)}
                  >
                    {name}
                  </Link>
                </th>
                <td className={cell}>{today}</td>
                <td className={cell}>{lastAt ? day.format(lastAt) : "None"}</td>
                <td className={cell}>{reviews}</td>
                <td className={cell}>
                  {help.length ? (
                    <ul className="list-disc space-y-1 pl-4">
                      {help.map((title) => (
                        <li key={title}>{title}</li>
                      ))}
                    </ul>
                  ) : (
                    "None"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
