import type { LessonPracticeReceipt } from "@/lib/activities/submission";
import { teacherReview } from "@/lib/activities/lesson-review";

export function OtherReviewSteps({ steps }: { steps: LessonPracticeReceipt["otherReviews"] }) {
  if (!steps?.length) return null;
  return (
    <details className="mt-2 space-y-2 text-sm">
      <summary className="cursor-pointer font-medium text-primary">Other steps to check</summary>
      <p>One error can affect later answers. Check these steps only if the difficulty continues.</p>
      {steps.map((step) => (
        <p key={step}>{teacherReview(step)}</p>
      ))}
    </details>
  );
}
