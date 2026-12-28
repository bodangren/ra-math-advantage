import { coursePageTitle } from "@/lib/student/page-title";
import Link from "next/link";
import { requirePublishedCourse, type CourseParams } from "@/lib/courses/access";
import { api, fetchQuery } from "@/lib/convex/server";

export const dynamic = "force-dynamic";

const overview = {
  im1: "Use equations and graphs to describe relationships. Study data, transformations and congruent triangles.",
  im2: "Use similarity and trigonometry to find missing lengths. Study probability, polynomials and quadratic functions.",
  im3: "Compare polynomial, exponential, logarithmic and trigonometric functions. Use statistics to draw conclusions from data.",
  precalc: "Use functions to model change. Units 1 to 3 cover AP Exam topics. Unit 4 covers additional course topics.",
};

type Unit = { unitNumber: number; lessons: { title: string }[] };

export async function generateMetadata({ params }: { params: CourseParams }) {
  return { title: coursePageTitle((await params).course, "Course guide") };
}

export default async function PrefacePage({ params }: { params: CourseParams }) {
  const { title, unitLabel, courseKey } = await requirePublishedCourse(params);
  const published: Unit[] = await fetchQuery(api.public.getCurriculum, { courseKey });
  const units = published.filter((u) => u.unitNumber > 0 && u.lessons.length > 0);
  const href = "/curriculum/" + courseKey;
  return (
    <div className="mx-auto max-w-3xl space-y-9 px-6 py-12">
      <header className="space-y-4">
        <p className="font-semibold text-primary">{title}</p>
        <h1 className="font-display text-4xl font-bold">Course guide</h1>
        <p className="text-lg">{overview[courseKey]}</p>
      </header>
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">How to use this course</h2>
        <p>Open the lesson your teacher assigned. Read the example. Try the next question on your own. Show your steps and explain your answer.</p>
        {courseKey === "precalc" && (
          <p>Your teacher reviews written answers. Complete the class introduction before you use Mastery Advantage. Check your dashboard for scheduled reviews.</p>
        )}
        {courseKey === "im3" && (
          <p>Reflect on your courage, adaptability and persistence. Which task was difficult? What did you change? What will you try next?</p>
        )}
        <p>If you miss a step, use the prerequisite practice when it is available. Review the worked example. Then return to the lesson. These checks do not change your grade or mastery.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-semibold">First lesson in each {unitLabel.toLowerCase()}</h2>
        {units.length === 0 && <p>No published lessons are available.</p>}
        <ol className="divide-y divide-border">
          {units.map(({ unitNumber, lessons }) => (
            <li key={unitNumber} className="grid gap-1 py-3 sm:grid-cols-[7rem_1fr]">
              <strong>{unitLabel} {unitNumber}</strong>
              <span>{lessons[0]!.title}</span>
            </li>
          ))}
        </ol>
      </section>
      <div className="flex flex-wrap gap-4">
        <Link href={href} className="inline-flex min-h-11 items-center rounded-md bg-primary px-5 font-semibold text-primary-foreground">View curriculum</Link>
        <Link href={"/auth/login?redirect=" + encodeURIComponent(href)} className="inline-flex min-h-11 items-center text-primary underline">Sign in</Link>
      </div>
    </div>
  );
}
