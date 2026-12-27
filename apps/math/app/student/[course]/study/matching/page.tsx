import { coursePath } from "@/lib/courses/paths";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { MatchingPageClient } from "./MatchingPageClient";
import { getAllGlossaryModules, GLOSSARY } from "@/lib/study/glossary";

export default async function MatchingPage({ params }: { params: CourseParams }) {
  await requireCourse("student", params, coursePath("student", "im3", "study/matching"));

  return <MatchingPageClient allTerms={GLOSSARY} moduleNumbers={getAllGlossaryModules()} />;
}
