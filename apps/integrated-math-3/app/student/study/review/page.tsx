import { requireStudentSessionClaims } from "@/lib/auth/server";
import { ReviewPageClient } from "./ReviewPageClient";

export default async function ReviewPage() {
  await requireStudentSessionClaims("/auth/login");

  return <ReviewPageClient />;
}
