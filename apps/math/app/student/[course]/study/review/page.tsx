import { coursePath } from "@/lib/courses/paths";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { ReviewPageClient } from "./ReviewPageClient";

export const metadata = { title: "Review" };

export default async function ReviewPage({ params }: { params: CourseParams }) {
  const { claims } = await requireCourse(
    "student",
    params,
    coursePath("student", "im3", "study/review"),
  );

  return <ReviewPageClient key={claims.sub} userId={claims.sub} />;
}
