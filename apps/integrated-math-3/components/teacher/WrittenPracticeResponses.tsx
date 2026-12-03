import type { SubmissionEvidence } from "@math-platform/practice-core/error-analysis";
import { LESSON11_COMPONENT } from "@/lib/activities/lesson-1-1-practice";

export function WrittenPracticeResponses({ evidence }: { evidence: SubmissionEvidence }) {
  if (evidence.kind !== "practice" || evidence.componentKey !== LESSON11_COMPONENT) return null;
  const { answers, parts } = (evidence.submissionData ?? {}) as {
    answers?: Record<string, unknown>;
    parts?: { partId: string }[];
  };
  const gradedIds = new Set(parts?.map(({ partId }) => partId));
  const responses = Object.entries(answers ?? {}).filter(
    ([id, value]) => !gradedIds.has(id) && typeof value === "string" && value.trim(),
  );
  if (!responses.length) return null;

  return (
    <section className="space-y-2" aria-label="Written responses">
      <h5 className="text-sm font-medium text-foreground">Written responses</h5>
      {responses.map(([id, value]) => (
        <div key={id} className="rounded-lg border p-3">
          <p className="text-sm font-medium">
            {id.replace(/^(guided|independent)-(\d+)-/, "Exercise $2 · ").replaceAll("-", " ")}
          </p>
          <p className="mt-1 whitespace-pre-wrap text-sm">{String(value)}</p>
        </div>
      ))}
    </section>
  );
}
