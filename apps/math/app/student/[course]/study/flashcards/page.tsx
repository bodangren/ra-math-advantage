import { coursePath } from "@/lib/courses/paths";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { FlashcardsPageClient } from "./FlashcardsPageClient";
import { GLOSSARY, getAllGlossaryModules } from "@/lib/study/glossary";

export default async function FlashcardsPage({ params }: { params: CourseParams }) {
  await requireCourse("student", params, coursePath("student", "im3", "study/flashcards"));

  return <FlashcardsPageClient allTerms={GLOSSARY} moduleNumbers={getAllGlossaryModules()} />;
}
