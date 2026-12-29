import { outcomeText } from "@/lib/practice/outcome";
import { formatSchoolTime } from "@math-platform/app-shell/components";
import { EvidenceRows } from "@math-platform/lesson-renderer/components";
import { CurriculumReviewDownload } from "@/components/teacher/CurriculumReviewDownload";
import type { CheckpointAttempt, CheckpointReport } from "@/convex/integrated";
import type { IndependentScore } from "@/convex/lib/independent_work";
import { teacherCheckpointReview, type IntegratedKey } from "@/lib/courses/checkpoints";
import { coursePath } from "@/lib/courses/paths";
import { links } from "@/curriculum/prerequisite-practice.json";

type Answers = CheckpointAttempt["step"];

function outcome(answers: Answers) {
  if (!answers.length) return "none";
  if (answers.length === 1) return answers[0].correct ? "correct" : "hint";
  return answers[1].correct ? "assisted" : "solution";
}

const iso = (at: number) => new Date(at).toISOString();
const dates = (answers: Answers) => answers.map(({ at }) => iso(at)).join(",") || "-";

function submitted(at: number) {
  return <time dateTime={iso(at)}>{formatSchoolTime(at)}</time>;
}

function reviewStep(course: IntegratedKey, unit: number, number: number, result: string) {
  const slug = `module-${unit}-lesson-${number}`;
  const review = teacherCheckpointReview(course, slug, result);
  if (!review) return null;
  const { focus, step, retry } = review;
  const pair = step.practicePair;
  const earlier =
    pair &&
    links.find(
      (row) =>
        row.target === `${course.toUpperCase()}.${unit}.${number}` &&
        `${row.from}-${row.to}` === pair,
    );
  return (
    <details className="rounded-lg border p-3">
      <summary className="min-h-11 cursor-pointer py-2 font-semibold">
        Step to check · {focus.title}
      </summary>
      <div className="space-y-2">
        <p>{focus.source ?? "This lesson"}</p>
        <p>{focus.teacher}</p>
        <h4 className="font-semibold">Guided step</h4>
        <p>{step.prompt}</p>
        <p>{step.explanation}</p>
        {earlier && (
          <a
            className="inline-flex min-h-11 items-center text-primary underline"
            href={coursePath(
              "teacher",
              course,
              `assessments?prerequisites=${slug}#prerequisite-${pair}-check`,
            )}
          >
            Teacher key · {earlier.title}
          </a>
        )}
        <h4 className="font-semibold">Guided retry</h4>
        <p>{retry.prompt}</p>
        <p>{retry.explanation}</p>
      </div>
    </details>
  );
}

export function IndependentWork({ score }: { score?: IndependentScore }) {
  return (
    <span className="block">
      Independent work ·{" "}
      {score
        ? `First try ${outcomeText(score.first, score.maxScore)} · Latest try ${outcomeText(score.latest, score.maxScore)}`
        : "No answers"}
    </span>
  );
}

export function CheckpointHistory({
  course,
  unit,
  lessons,
  student,
}: {
  course: "im1" | "im2";
  unit: number;
  lessons: CheckpointReport["lessons"];
  student: CheckpointReport["rows"][number];
}) {
  const history = student.history ?? [];
  const incomplete = history.length !== lessons.length || history.includes(null);
  const im1 = course === "im1";
  // The offline report counts checkpoints separately for each lesson. Guided answers stay on that row.
  const rows = incomplete
    ? []
    : lessons.flatMap(({ number }, i) =>
        history[i]!.map(({ at, result, step, retry }, j) => {
          const cells = [course.toUpperCase(), iso(at), `module-${unit}-lesson-${number}`, j + 1];
          if (!im1) cells.push(result === "correct" ? 1 : 0);
          if (im1 || result !== "correct") cells.push(result, outcome(step), outcome(retry));
          if (step.length) cells.push(dates(step), dates(retry));
          return cells.join("\t");
        }),
      );
  return (
    <section className="space-y-4 [overflow-wrap:anywhere]" aria-labelledby="checkpoint-history">
      <h2 id="checkpoint-history" className="text-xl font-semibold">
        Checkpoint history · {student.displayName} ({student.username})
      </h2>
      <p>
        This history shows course-wide work for this module. Attempts do not identify the class.
      </p>
      {incomplete && <p role="alert">This history is incomplete. You cannot export this module.</p>}
      {lessons.map((lesson, i) => {
        const attempts = history[i];
        return (
          <section key={lesson.id} className="space-y-2 rounded-xl border p-4">
            <h3 className="font-semibold">
              {unit}.{lesson.number} {lesson.title}
            </h3>
            {!!lesson.standards.length && <p>Lesson standards · {lesson.standards.join(", ")}</p>}
            <IndependentWork score={student.independent?.[i]} />
            {!attempts ? (
              <p>History unavailable.</p>
            ) : !attempts.length ? (
              <p>No attempts.</p>
            ) : (
              <ol className="divide-y">
                {attempts.map(({ at, result, step, retry }, j) => (
                  <li key={j} className="space-y-1 py-2">
                    <p>
                      Checkpoint {j + 1} ·{" "}
                      {result !== "correct"
                        ? `Incorrect · ${result} check`
                        : j === 0
                          ? "Correct on first try"
                          : "Correct after review"}{" "}
                      · {submitted(at)}
                    </p>
                    {[step, retry].map((answers, stage) =>
                      answers.map((answer, index) => (
                        <p key={stage + "-" + index} className="pl-4 text-sm">
                          {stage === 0 ? "Guided step" : "Guided retry"} ·{" "}
                          {answer.correct ? "Correct" : "Incorrect"}
                          {index === 1 && " after a hint"} · {submitted(answer.at)}
                        </p>
                      )),
                    )}
                    {j === attempts.length - 1 &&
                      result !== "correct" &&
                      reviewStep(course, unit, lesson.number, result)}
                  </li>
                ))}
              </ol>
            )}
          </section>
        );
      })}
      {rows.length > 0 && (
        <details className="space-y-3 rounded-xl border p-4">
          <summary className="cursor-pointer py-2 font-semibold">Export this module</summary>
          <CurriculumReviewDownload
            section={im1 ? "Review IM1 practice" : "Review IM2 checkpoints"}
          />
          <EvidenceRows
            label={im1 ? "IM1 practice rows" : "IM2 checkpoint rows"}
            value={rows.join("\n")}
            rows={5}
            copy
            className="block w-full select-all rounded-md border border-muted-foreground bg-card p-2 font-mono text-sm"
          />
        </details>
      )}
    </section>
  );
}
