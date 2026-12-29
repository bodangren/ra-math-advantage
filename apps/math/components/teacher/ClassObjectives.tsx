import Link from "next/link";
import { labels, type ObjectiveRow } from "@/components/courses/ObjectiveStates";
import { rosterHref, type RosterFilter } from "./TeacherRosterFilter";

type StudentObjectives = { id: string; name: string; objectives: ObjectiveRow[] | null };

/** The states that need the teacher first. */
const order = [
  "difficulty",
  "not yet proficient",
  "review due",
  "not enough evidence",
  "not measured",
  "proficient",
  "mastered",
] as const;

/** A short heading where the label for the student is a sentence. */
const headings: Partial<Record<(typeof order)[number], string>> = {
  proficient: "Proficient",
  "review due": "Review due",
};

/** Each objective of the class with the students in each state. */
export function ClassObjectives({
  students,
  filter,
}: {
  students: StudentObjectives[];
  filter: RosterFilter;
}) {
  // Students of two classes can have different objectives.
  const rows = [
    ...new Map(
      students.flatMap(({ objectives }) => objectives ?? []).map((row) => [row.name, row]),
    ).values(),
  ];
  if (!rows.length) return <p>No students or objectives are assigned yet.</p>;
  return (
    <ul className="space-y-4" aria-label="Objectives">
      {rows.map(({ name, lessons }) => {
        const group = (state: (typeof order)[number]) =>
          students.filter((s) => s.objectives?.some((o) => o.name === name && o.state === state));
        return (
          <li key={name} className="card-workbook space-y-3 p-4">
            <div>
              <h3 className="font-semibold first-letter:uppercase">{name}</h3>
              <p className="text-sm text-muted-foreground">Lesson {lessons.join(", ")}</p>
            </div>
            <dl className="space-y-1 text-sm">
              {order.map((state) => {
                const members = group(state);
                if (!members.length) return null;
                return (
                  <div key={state} className="flex flex-wrap gap-x-3">
                    <dt className="font-semibold">
                      {headings[state] ?? labels[state]} ({members.length})
                    </dt>
                    <dd className="flex flex-wrap gap-x-3">
                      {members.map((student) => (
                        <Link
                          key={student.id}
                          prefetch={false}
                          className="text-primary underline underline-offset-4"
                          href={rosterHref(`/teacher/students?id=${student.id}`, filter)}
                        >
                          {student.name}
                        </Link>
                      ))}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </li>
        );
      })}
    </ul>
  );
}
