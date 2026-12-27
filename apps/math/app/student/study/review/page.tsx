import { requireStudentSessionClaims } from "@/lib/auth/server";
import { ReviewPageClient } from "./ReviewPageClient";

export default async function ReviewPage() {
  await requireStudentSessionClaims("/student/study/review");

  return <ReviewPageClient />;
}
