import { coursePath } from "@/lib/courses/paths";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { FlashcardsPageClient } from "./FlashcardsPageClient";
import { GLOSSARY, getAllGlossaryModules } from "@/lib/study/glossary";

export const metadata = { title: "Flashcards" };

export default async function FlashcardsPage({ params }: { params: CourseParams }) {
  const { claims } = await requireCourse(
    "student",
    params,
    coursePath("student", "im3", "study/flashcards"),
  );

  return (
    <FlashcardsPageClient
      key={claims.sub}
      userId={claims.sub}
      allTerms={GLOSSARY}
      moduleNumbers={getAllGlossaryModules()}
    />
  );
}
