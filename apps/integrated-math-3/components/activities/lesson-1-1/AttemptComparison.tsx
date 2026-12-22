import type { LessonPracticeReceipt } from "@/lib/activities/submission";

export function AttemptComparison({
  comparison,
}: {
  comparison: NonNullable<LessonPracticeReceipt["comparison"]>;
}) {
  const { attempt, firstScore, currentScore, maxScore, parts } = comparison;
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
              Attempt 1 · {firstScore}/{maxScore}
            </th>
            <th scope="col" className="pb-2">
              Attempt {attempt} · {currentScore}/{maxScore}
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
                <div className="font-medium">{part.firstCorrect ? "Correct" : "Incorrect"}</div>
                <span className="font-mono-num">{part.firstAnswer}</span>
              </td>
              <td className="py-2">
                <div className="font-medium">{part.currentCorrect ? "Correct" : "Incorrect"}</div>
                <span className="font-mono-num">{part.currentAnswer}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        These parts had an error on one or both attempts. A correction on the same problem does not
        prove mastery.
      </p>
    </div>
  );
}
