import { RESULTS_FOR_EACH_SKILL, type ObjectiveState } from "@/lib/mastery/state";

export type ObjectiveRow = {
  name: string;
  lessons: string[];
  state: ObjectiveState;
  results: number;
  needed: number;
  skills?: { title: string; results: number; lastCorrect?: boolean }[];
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
      {rows.map(({ name, lessons, state, results, needed, skills }) => (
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
          {skills && skills.length > 0 && (
            <details className="min-w-0 basis-full text-sm">
              <summary className="min-h-11 cursor-pointer py-3 font-medium text-primary underline">
                Skills<span className="sr-only"> for {name}</span>
              </summary>
              <ul aria-label={`Skills for ${name}`} className="space-y-2 pl-4">
                {skills.map(({ title, results: count, lastCorrect }) => (
                  <li key={title}>
                    <p className="font-medium">{title}</p>
                    <p>
                      {count} independent {count === 1 ? "answer" : "answers"}
                      {count < RESULTS_FOR_EACH_SKILL &&
                        ` · ${RESULTS_FOR_EACH_SKILL - count} more needed`}
                      {lastCorrect === false && " · Last answer needs correction"}
                    </p>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
