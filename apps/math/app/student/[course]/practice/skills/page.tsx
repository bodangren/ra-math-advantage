import { IM3_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im3";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { im3PracticeOrigin, type PracticeQuery } from "@/lib/courses/im3-practice";
import { coursePath } from "@/lib/courses/paths";
import { im3SkillSets, publicProblem } from "@/lib/practice/im3-skills";
import { Im3SkillPractice } from "@/components/student/Im3SkillPractice";

export const metadata = { title: "Practice a skill" };

export default async function PracticeSkillsPage({
  params,
  searchParams,
}: {
  params: CourseParams;
  searchParams?: Promise<PracticeQuery & { topics?: string | string[] }>;
}) {
  const query = (await searchParams) ?? {};
  const origin = im3PracticeOrigin(query);
  const topics = query.topics === "1";
  if (query.topics !== undefined && (!topics || origin)) notFound();
  const suffix = topics ? "?topics=1" : (origin?.query ?? "");
  const { courseKey, claims } = await requireCourse(
    "student",
    params,
    coursePath("student", "im3", "practice/skills") + suffix,
  );
  if (courseKey !== "im3") notFound();
  const question = origin && { id: origin.id, form: origin.form };
  const history = await fetchInternalQuery(internal.study.getIm3SkillAttempts, {
    userId: claims.sub,
    ...(question && { question }),
  });
  const forms = (id: string) => [0, 1, 2].map((form) => publicProblem(id, form)!);
  const sets = topics
    ? IM3_PROBLEM_FAMILIES.map(({ variantKey: id, displayName: title, metadata }) => ({
        id,
        title,
        lessons: ["Module " + metadata.module],
        forms: forms(id),
        earlier: forms("earlier:" + id),
      }))
    : im3SkillSets.map(({ id, title, lessons, prerequisiteTarget, prerequisiteSources }) => ({
        prerequisiteTarget,
        prerequisiteSources,
        id,
        title,
        lessons,
        forms: forms(id),
      }));
  return (
    <main className="mx-auto max-w-3xl space-y-5 p-4 sm:p-8">
      <Link
        className="inline-block py-2 underline"
        href={coursePath("student", courseKey, "practice")}
      >
        Back to daily practice
      </Link>
      <h1 className="text-3xl font-display font-bold">
        Integrated Math 3 {topics ? "topic" : "skill"} practice
      </h1>
      <p>
        {topics
          ? "Choose a topic. If you miss a step, check an earlier step and try the question again. Topic practice does not change your mastery."
          : "Choose a skill and try three questions. Your first answer to each question can count toward mastery. Corrections do not change that result."}
      </p>
      <Im3SkillPractice
        key={claims.sub + ":" + suffix}
        studentId={claims.sub}
        sets={sets}
        history={history}
        initial={question}
      />
    </main>
  );
}
