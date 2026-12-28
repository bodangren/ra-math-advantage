import { coursePath } from "@/lib/courses/paths";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { SpeedRoundPageClient } from "./SpeedRoundPageClient";
import { getAllGlossaryModules, GLOSSARY } from "@/lib/study/glossary";

export const metadata = { title: "Speed Round" };

export default async function SpeedRoundPage({ params }: { params: CourseParams }) {
  const { claims } = await requireCourse(
    "student",
    params,
    coursePath("student", "im3", "study/speed-round"),
  );

  return (
    <SpeedRoundPageClient
      key={claims.sub}
      userId={claims.sub}
      allTerms={GLOSSARY}
      moduleNumbers={getAllGlossaryModules()}
    />
  );
}
