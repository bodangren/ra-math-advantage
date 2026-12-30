import { RESULTS_FOR_EACH_SKILL, type ObjectiveState, type SkillState } from "@/lib/mastery/state";
import { strand } from "@/lib/courses/ccss";

export type ObjectiveRow = {
  name: string;
  lessons: string[];
  state: ObjectiveState;
  results: number;
  needed: number;
  otherTypeNeeded?: number;
  /** Lessons that the class did not start and that teach a required skill. */
  waitsFor?: string[];
  provisionalLinks?: boolean;
  skills?: {
    title: string;
    results: number;
    lastCorrect?: boolean;
    /** Each step needs one of the listed methods. */
    prerequisites?: { title: string; state: SkillState }[][];
  }[];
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
export function ObjectiveStates({
  rows,
  lessonStandards,
  lessonPractices,
}: {
  rows: ObjectiveRow[] | null;
  lessonStandards?: Record<string, string[]>;
  lessonPractices?: Record<string, string>;
}) {
  if (!rows?.length) return <p>No objectives are assigned yet.</p>;
  return (
    <ul className="divide-y divide-border">
      {rows.map(
        (
          {
            name,
            lessons,
            state,
            results,
            needed,
            skills,
            provisionalLinks,
            otherTypeNeeded,
            waitsFor = [],
          },
          index,
        ) => (
          <li
            key={name}
            id={lessonStandards ? `objective-${index}` : undefined}
            className="flex scroll-mt-20 flex-wrap justify-between gap-x-6 gap-y-1 py-3"
          >
            <div className="min-w-0 flex-1 basis-64">
              <p className="font-medium first-letter:uppercase">{name}</p>
              <p className="text-sm text-muted-foreground">
                Lesson {lessons.join(", ")} · {results} independent{" "}
                {results === 1 ? "answer" : "answers"}
                {results < needed && ` of at least ${needed}`}
              </p>
              {waitsFor.length > 0 && (
                <p>
                  This objective also needs Lesson {waitsFor.join(", ")}. The class did not start it
                  yet.
                </p>
              )}
              {otherTypeNeeded && (
                <p>
                  Answer {otherTypeNeeded} more {otherTypeNeeded === 1 ? "question" : "questions"}{" "}
                  of a different type.
                </p>
              )}
            </div>
            <p className="basis-56 font-semibold">{labels[state]}</p>
            {skills && skills.length > 0 && (
              <details className="min-w-0 basis-full text-sm">
                <summary className="min-h-11 cursor-pointer py-3 font-medium text-primary underline">
                  Skills<span className="sr-only"> for {name}</span>
                </summary>
                <ul aria-label={`Skills for ${name}`} className="space-y-2 pl-4">
                  {skills.map(({ title, results: count, lastCorrect, prerequisites }) => (
                    <li key={title}>
                      <p className="font-medium">{title}</p>
                      <p>
                        {count} independent {count === 1 ? "answer" : "answers"}
                        {count < RESULTS_FOR_EACH_SKILL &&
                          ` · ${RESULTS_FOR_EACH_SKILL - count} more needed`}
                        {lastCorrect === false && " · Last answer needs correction"}
                      </p>
                      {prerequisites && prerequisites.length > 0 && (
                        <div className="mt-1 pl-4">
                          <p className="font-medium">
                            {provisionalLinks ? "Proposed prerequisites" : "Prerequisites"}
                          </p>
                          {prerequisites.map((methods) => (
                            <div key={methods[0].title}>
                              {methods.length > 1 && <p>One method is enough.</p>}
                              {methods.map((method) => (
                                <p
                                  key={method.title}
                                  className={methods.length > 1 ? "pl-4" : undefined}
                                >
                                  {method.title} · {method.state}
                                </p>
                              ))}
                            </div>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
                {lessonStandards &&
                  lessons.map((lesson) => (
                    <div key={lesson} className="mt-2">
                      <p className="font-medium">Lesson {lesson} · Common Core</p>
                      {lessonPractices?.[lesson] && (
                        <p>Mathematical practice {lessonPractices[lesson]}</p>
                      )}
                      {lessonStandards[lesson]?.map((code) => (
                        <p key={code}>
                          {strand(code)} · {code}
                        </p>
                      ))}
                      {!lessonStandards[lesson]?.length && !lessonPractices?.[lesson] && (
                        <p>No standard linked to this lesson.</p>
                      )}
                    </div>
                  ))}
              </details>
            )}
          </li>
        ),
      )}
    </ul>
  );
}
