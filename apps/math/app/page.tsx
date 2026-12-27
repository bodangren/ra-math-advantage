import { publishedCourses } from "@/lib/courses/catalog";
import Link from "next/link";
import Image from "next/image";

/**
 * Renders the landing page with a hero section and course entry point.
 *
 * @returns {JSX.Element} The rendered landing page JSX.
 */
export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const courses = await publishedCourses();
  if (!courses.length)
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-6 py-12">
        <h1 className="font-display text-4xl font-bold">High school math</h1>
        <p>No course is available.</p>
        <Link href="/auth/login" className="text-primary underline">
          Sign in
        </Link>
      </div>
    );
  return (
    <div className="min-h-screen bg-background">
      <div className="hero-gradient relative overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-32">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="space-y-8">
              <div className="space-y-4 animate-fade-up">
                <span className="inline-flex items-center gap-2 font-mono-num text-xs font-medium tracking-widest text-white/70 uppercase">
                  <span className="w-8 h-[1px] bg-white/40"></span>
                  RA Math Advantage
                </span>
                <div className="space-y-2">
                  <h1 className="text-5xl md:text-6xl lg:text-7xl font-display font-bold tracking-tight leading-[0.95] text-white">
                    High school math
                  </h1>
                  <p className="text-2xl md:text-3xl font-display font-semibold text-white/90">
                    Choose a course
                  </p>
                </div>
              </div>

              <p className="text-lg md:text-xl text-white/70 leading-relaxed max-w-lg animate-fade-up-1">
                Master algebra, functions, modeling, and statistical reasoning through interactive
                lessons and real-world activities.
              </p>

              <div className="flex flex-wrap gap-4 animate-fade-up-2">
                <Link
                  href="/auth/login"
                  className="group inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground font-medium rounded-sm transition-all hover:bg-primary/90 hover:translate-x-1"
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
                {courses.map(({ courseKey, title }) => (
                  <Link
                    key={courseKey}
                    href={`/curriculum/${courseKey}`}
                    className="group inline-flex items-center gap-2 px-8 py-4 border-2 border-white/30 text-white font-medium rounded-sm transition-all hover:bg-white/10"
                  >
                    View {title} curriculum
                  </Link>
                ))}
              </div>
            </div>

            <div className="relative animate-fade-up-1">
              <div className="absolute -inset-4 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 rounded-2xl blur-3xl" />
              <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden">
                <Image
                  src="/im3-hero.png"
                  alt=""
                  width={600}
                  height={600}
                  className="w-full h-auto"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-accent/20 rounded-full blur-2xl" />
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="font-display text-2xl font-bold">Course outlines</h2>
        <p className="mt-2">See the lessons in each course. Sign in to open your assignments.</p>
        <Link
          className="inline-flex min-h-11 items-center text-primary underline"
          href="/curriculum"
        >
          Browse all courses
        </Link>
      </section>
    </div>
  );
}
