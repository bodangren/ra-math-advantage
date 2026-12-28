import { coursePath } from "@/lib/courses/paths";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { MatchingPageClient } from "./MatchingPageClient";
import { getAllGlossaryModules, GLOSSARY } from "@/lib/study/glossary";

export const metadata = { title: "Matching" };

export default async function MatchingPage({ params }: { params: CourseParams }) {
  const { claims } = await requireCourse(
    "student",
    params,
    coursePath("student", "im3", "study/matching"),
  );

  return (
    <MatchingPageClient
      key={claims.sub}
      userId={claims.sub}
      allTerms={GLOSSARY}
      moduleNumbers={getAllGlossaryModules()}
    />
  );
}
