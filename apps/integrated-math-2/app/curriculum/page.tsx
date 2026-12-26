import Link from "next/link";
import { getServerSessionClaims } from "@/lib/auth/server";
import { assignedLessons, lessonPath } from "@/lib/assigned-lessons";
import type { Id } from "@/convex/_generated/dataModel";
import sourceLessons from "@/curriculum/lessons.json";
import sourceUnits from "@/curriculum/units.json";
const units = sourceUnits.map((unit) => ({
  ...unit,
  lessons: sourceLessons.filter((lesson) => lesson.unitNumber === unit.number),
}));

export const dynamic = "force-dynamic";

export default async function CurriculumPage() {
  const claims = await getServerSessionClaims();
  const assignments =
    claims?.role === "student"
      ? await assignedLessons(claims.sub as Id<"profiles">).catch(() => null)
      : [];
  return (
    <div className="max-w-content mx-auto px-6 py-16">
      <div className="mb-12">
        <span className="section-label mb-4 inline-block">Curriculum</span>
        <h1
          className="text-primary-text mb-4 font-display"
          style={{
            fontSize: "clamp(28px, 4vw, 44px)",
            fontWeight: 700,
            lineHeight: 1.1,
            letterSpacing: "-1px",
          }}
        >
          Integrated Math 2 Curriculum
        </h1>
        <p className="text-secondary-text text-lg max-w-2xl">
          {units.length} units, {sourceLessons.length} lessons covering geometry, algebra,
          trigonometry, and probability.
        </p>
        {assignments === null ? (
          <p className="mt-2 text-sm" role="alert">
            Could not load your assigned lessons. Reload this page to try again.
          </p>
        ) : claims?.role === "student" && !assignments.length ? (
          <p className="mt-2 text-sm">You have no assigned lessons to open.</p>
        ) : (
          <p className="mt-2 text-sm">
            Only assigned lessons have links for students.
            {!claims && (
              <>
                {" "}
                <Link
                  className="underline underline-offset-4"
                  href="/auth/login?redirect=/curriculum"
                >
                  Sign in to see assigned lessons
                </Link>
              </>
            )}
          </p>
        )}
      </div>

      <div className="space-y-8">
        {units.map((unit) => (
          <div key={unit.number} className="card-surface p-6">
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span
                className="flex items-center justify-center w-8 h-8 rounded-md text-sm font-bold text-white shrink-0"
                style={{ backgroundColor: "#B14C00" }}
              >
                {unit.number}
              </span>
              <h2
                className="text-primary-text font-display"
                style={{ fontSize: "20px", fontWeight: 600 }}
              >
                {unit.title}
              </h2>
              <span className="text-muted-text text-sm font-mono-num ml-auto">
                {unit.lessons.length} lessons
              </span>
            </div>
            <p className="text-secondary-text text-sm mb-4 leading-relaxed">{unit.description}</p>
            <div className="grid gap-1 sm:grid-cols-2 lg:grid-cols-3">
              {unit.lessons.map((lesson) => {
                const title = `${lesson.unitNumber}.${lesson.orderIndex} ${lesson.title}`;
                const matches = assignments?.filter((row) => row.slug === lesson.slug);
                return matches?.length ? (
                  <div key={lesson.slug} className="min-w-0">
                    {matches.map((row) => (
                      <Link
                        key={row.assignmentId}
                        href={lessonPath(row)}
                        prefetch={false}
                        className="block rounded-md text-sm text-primary-text py-3 px-2 underline underline-offset-4 hover:bg-surface-light [overflow-wrap:anywhere]"
                      >
                        {title} · {row.className}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div key={lesson.slug} className="text-sm text-secondary-text py-3 px-2">
                    {title}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
