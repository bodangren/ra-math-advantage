import { BaseReviewSession } from "./BaseReviewSession";
export function FlashcardPlayer({ unit }: { unit?: number }) {
  return <BaseReviewSession key={unit} unit={unit} activityType="flashcards" />;
}
