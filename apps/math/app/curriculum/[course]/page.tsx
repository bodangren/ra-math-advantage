import { coursePageTitle } from "@/lib/student/page-title";
import { requirePublishedCourse, type CourseParams } from "@/lib/courses/access";
import { getServerSessionClaims } from "@/lib/auth/server";
import { studentLessonPath } from "@/lib/student/navigation";
import Link from "next/link";
import { fetchQuery, api } from "@/lib/convex/server";
import { moduleTitle } from "@/lib/student/module-title";

// A new publication can change the public catalog without a Worker deployment.
export const dynamic = "force-dynamic";

interface CurriculumLesson {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  orderIndex: number;
}

interface CurriculumUnit {
  unitNumber: number;
  title: string;
  description: string;
  objectives: string[];
  lessons: CurriculumLesson[];
}

export async function generateMetadata({ params }: { params: CourseParams }) {
  return { title: coursePageTitle((await params).course, "Curriculum") };
}

/**
 * Renders the curriculum overview page, listing all units and lessons fetched from Convex.
 *
 * @returns {JSX.Element} The rendered curriculum page JSX.
 */
export default async function CurriculumPage({params}: {params: CourseParams}) {
  const { courseKey, unitLabel, title } = await requirePublishedCourse(params);
  const [published, claims] = await Promise.all([
    fetchQuery(api.public.getCurriculum, { courseKey }) as Promise<CurriculumUnit[]>,
    getServerSessionClaims(),
  ]);
  // Module 0 contains class assignments outside the course sequence.
  const units = published.filter((unit) => unit.unitNumber !== 0);

  return (
    <div className="min-h-screen bg-background">
      <div className="hero-gradient relative overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-32">
          <div className="max-w-3xl space-y-6">
            <span className="inline-flex items-center gap-2 font-mono-num text-xs font-medium tracking-widest text-white/70 uppercase">
              <span className="w-8 h-[1px] bg-white/40"></span>
              {title}
            </span>
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold tracking-tight leading-[0.95] text-white">
              Curriculum
            </h1>
            <p className="text-lg md:text-xl text-white/70 leading-relaxed">
              {units.length ? (
                <>
                  {units.length} {unitLabel.toLowerCase()}{units.length === 1 ? "" : "s"} in this course.
                </>
              ) : (
                "No published lessons are available."
              )}
            </p>
            <Link className="inline-flex min-h-11 items-center text-white underline underline-offset-4" href={`/curriculum/${courseKey}/preface`}>Course guide</Link>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <div className="max-w-7xl mx-auto px-6 py-16 lg:py-24">
        <div className="grid lg:grid-cols-2 gap-6 lg:gap-8">
          {units.map((unit) => (
            <article
              key={unit.unitNumber}
              aria-labelledby={`module-${unit.unitNumber}`}
              className="relative min-w-0 p-5 sm:p-8 bg-card text-card-foreground rounded-lg border border-border"
            >
              <div className="relative space-y-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono-num text-sm font-semibold text-primary">
                    {unitLabel} {unit.unitNumber}
                  </span>
                  <span className="w-8 h-[1px] bg-border" />
                </div>
                <h2
                  id={`module-${unit.unitNumber}`}
                  className="font-display text-2xl font-semibold"
                >
                  {moduleTitle(courseKey, unit.unitNumber, unit.title) ??
                    `${unitLabel} ${unit.unitNumber}`}
                </h2>
                {unit.description && (
                  <p className="text-card-foreground/90 leading-relaxed">{unit.description}</p>
                )}
                {unit.lessons.length > 0 && (
                  <div className="pt-4 border-t border-border">
                    <p className="font-mono-num text-xs text-card-foreground/90 uppercase tracking-wider mb-3">
                      {unit.lessons.length} lesson{unit.lessons.length !== 1 ? "s" : ""}
                    </p>
                    <ul>
                      {unit.lessons.map((lesson) => (
                        <li key={lesson.id}>
                          <Link
                            href={studentLessonPath(encodeURIComponent(lesson.slug), courseKey)}
                            prefetch={false}
                            className="flex min-h-11 items-center gap-3 py-2 text-sm text-card-foreground underline underline-offset-4 hover:text-primary"
                          >
                            <span className="font-mono-num text-xs shrink-0">
                              Lesson {unit.unitNumber}.{lesson.orderIndex}
                            </span>{" "}
                            <span className="min-w-0 [overflow-wrap:anywhere]">{lesson.title}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      {!claims && units.length > 0 && (
        <div className="border-t border-border">
          <div className="max-w-7xl mx-auto px-6 py-16">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div>
                <h3 className="font-display text-2xl font-semibold text-foreground mb-2">
                  Ready to begin?
                </h3>
                <p className="text-muted-foreground">Sign in to open published lessons.</p>
              </div>
              <Link
                href="/auth/login"
                className="group inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-medium rounded-sm transition-all hover:bg-primary/90 hover:translate-x-1 whitespace-nowrap"
              >
                Sign In
                <svg
                  className="w-4 h-4 transition-transform group-hover:translate-x-1"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                  />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
