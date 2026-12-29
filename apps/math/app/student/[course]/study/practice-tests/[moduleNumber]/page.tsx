import { coursePath } from "@/lib/courses/paths";
import { requireCourse } from "@/lib/courses/access";
import { PracticeTestPageClient } from "@/components/student/PracticeTestPageClient";
import { getModuleConfig } from "@/lib/practice-tests/modules";
import { shuffleAnswers } from "@/lib/practice-tests/question-banks";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";

interface PracticeTestModulePageProps {
  params: Promise<{ course: string; moduleNumber: string }>;
}

export const metadata = { title: "Practice test" };

/**
 * Renders a practice test for a specific module, validating the module
 * number parameter and fetching the corresponding test configuration.
 *
 * @returns {JSX.Element} The rendered PracticeTestModulePage JSX.
 */
export default async function PracticeTestModulePage({ params }: PracticeTestModulePageProps) {
  const { moduleNumber } = await params;
  const validModule = /^[1-9]$/.test(moduleNumber);
  const { claims } = await requireCourse(
    "student",
    params,
    validModule
      ? coursePath("student", "im3", `study/practice-tests/${moduleNumber}`)
      : coursePath("student", "im3", "study/practice-tests"),
  );
  if (!validModule) notFound();

  const config = getModuleConfig(Number(moduleNumber));
  if (!config) notFound();

  const questions = config.questions.map((question) => ({
    id: question.id,
    lessonId: question.lessonId,
    prompt: question.prompt,
    choices: shuffleAnswers(question).choices,
  }));
  const draftKey = `im3-practice-test:${claims.sub}:${moduleNumber}`;
  return (
    <PracticeTestPageClient
      key={draftKey}
      draftKey={draftKey}
      moduleConfig={{ ...config, questions }}
    />
  );
}
