import { outcomeText } from "@/lib/practice/outcome";
import { quadraticGradeAdvice } from "@/lib/activities/lesson-review";
import type { LessonPracticeReceipt } from "@/lib/activities/submission";

export function AttemptComparison({
  comparison,
}: {
  comparison: NonNullable<LessonPracticeReceipt["comparison"]>;
}) {
  const { attempt, firstScore, currentScore, maxScore, parts } = comparison;
  const first = parts.filter((p) => !p.firstCorrect).map((p) => p.partId);
  const current = parts.filter((p) => !p.currentCorrect).map((p) => p.partId);
  function mark(partId: string, missed: string[]) {
    if (!missed.includes(partId)) return "Correct";
    return quadraticGradeAdvice(partId, missed) || "Not correct";
  }
  return (
    <div className="space-y-2 rounded-lg border p-3 text-sm [overflow-wrap:anywhere]">
      <table className="w-full table-fixed text-left">
        <caption className="pb-2 text-left font-semibold">Compare attempts</caption>
        <thead>
          <tr className="border-b">
            <th scope="col" className="pb-2">
              Part
            </th>
            <th scope="col" className="pb-2">
              Attempt 1 · {outcomeText(firstScore, maxScore)}
            </th>
            <th scope="col" className="pb-2">
              Attempt {attempt} · {outcomeText(currentScore, maxScore)}
            </th>
          </tr>
        </thead>
        <tbody>
          {parts.map((part) => (
            <tr key={part.partId} className="border-b align-top">
              <th scope="row" className="py-2 pr-2 font-medium">
                {part.label}
              </th>
              <td className="py-2 pr-2">
                <div className="font-medium">{mark(part.partId, first)}</div>
                <span className="font-mono-num">{part.firstAnswer}</span>
              </td>
              <td className="py-2">
                <div className="font-medium">{mark(part.partId, current)}</div>
                <span className="font-mono-num">{part.currentAnswer}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {(first.includes("inputs") || current.includes("inputs")) && (
        <p>
          The table outputs and plotted points require correct inputs. Their marks can change when
          you correct the inputs.
        </p>
      )}
      <p>A correction on the same problem does not prove mastery.</p>
    </div>
  );
}
