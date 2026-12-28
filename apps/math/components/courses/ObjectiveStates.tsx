import type { ObjectiveState } from "@/lib/mastery/state";

export type ObjectiveRow = {
  name: string;
  lessons: string[];
  state: ObjectiveState;
  results: number;
  needed: number;
};

export const labels: Record<ObjectiveState, string> = {
  "not measured": "Not measured yet",
  "not enough evidence": "Not enough evidence",
  difficulty: "Needs help",
  "not yet proficient": "Not yet proficient",
  proficient: "Proficient. Answer correctly on another day to master it.",
  mastered: "Mastered",
  "review due": "Proficient. A review is due.",
};

/** The student, the parent and the teacher see the same state and the same amount of evidence. */
export function ObjectiveStates({ rows }: { rows: ObjectiveRow[] | null }) {
  if (!rows?.length) return <p>No objectives are assigned yet.</p>;
  return (
    <ul className="divide-y divide-border">
      {rows.map(({ name, lessons, state, results, needed }) => (
        <li key={name} className="flex flex-wrap justify-between gap-x-6 gap-y-1 py-3">
          <div className="min-w-0 flex-1 basis-64">
            <p className="font-medium first-letter:uppercase">{name}</p>
            <p className="text-sm text-muted-foreground">
              Lesson {lessons.join(", ")} · {results} independent{" "}
              {results === 1 ? "answer" : "answers"}
              {results < needed && ` of at least ${needed}`}
            </p>
          </div>
          <p className="basis-56 font-semibold">{labels[state]}</p>
        </li>
      ))}
    </ul>
  );
}
