import { BaseReviewSession } from "./BaseReviewSession";
export function ReviewSession({ unit }: { unit?: number }) {
  return <BaseReviewSession key={unit} unit={unit} activityType="srs_review" />;
}
