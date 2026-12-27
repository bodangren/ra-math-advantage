import { coursePath } from "@/lib/courses/paths";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { SpeedRoundPageClient } from "./SpeedRoundPageClient";
import { getAllGlossaryModules, GLOSSARY } from "@/lib/study/glossary";

export default async function SpeedRoundPage({ params }: { params: CourseParams }) {
  await requireCourse("student", params, coursePath("student", "im3", "study/speed-round"));

  return <SpeedRoundPageClient allTerms={GLOSSARY} moduleNumbers={getAllGlossaryModules()} />;
}
