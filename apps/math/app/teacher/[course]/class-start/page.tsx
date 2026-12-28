import Link from "next/link";
import { notFound } from "next/navigation";
import { ClassStart } from "@/components/teacher/ClassStart";
import type { ClassStartView } from "@/convex/classStart";
import { fetchInternalQuery, internal } from "@/lib/convex/server";
import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { coursePath } from "@/lib/courses/paths";
import { getCourse, isCourseKey } from "@/lib/courses/registry";

export const metadata = { title: "Class start" };

export default async function ClassStartPage({
  params,
  searchParams,
}: {
  params: CourseParams;
  searchParams: Promise<{ classId?: string | string[] }>;
}) {
  const { course } = await params;
  if (!isCourseKey(course)) notFound();
  const path = coursePath("teacher", course, "class-start");
  const { claims, courseKey, unitLabel } = await requireCourse("teacher", params, path);
  const { classId } = await searchParams;
  const view: ClassStartView | null = await fetchInternalQuery(internal.classStart.getClassStarts, {
    teacherId: claims.sub,
    courseKey,
  }).catch(() => null);
  const classes =
    view?.classes.filter((item) => typeof classId !== "string" || item.classId === classId) ?? [];

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8">
      <header className="space-y-2">
        <Link href="/teacher/classes" className="inline-flex min-h-11 items-center underline">
          Classes
        </Link>
        <p>{getCourse(courseKey).title}</p>
        <h1 className="font-display text-3xl font-bold">Class start</h1>
        <p>
          Lessons and progress start here. Earlier {unitLabel.toLowerCase()}s stay open for review.
          They do not count as missing work.
        </p>
      </header>
      {!view ? (
        <p role="alert">We could not load this page. Reload it to try again.</p>
      ) : !classes.length ? (
        <p>{view.classes.length ? "Select one of your classes." : "Create a class first."}</p>
      ) : (
        classes.map((item) => (
          <section key={item.classId} className="space-y-3">
            <h2 className="font-display text-xl font-semibold">{item.name}</h2>
            <ClassStart
              classId={item.classId}
              startUnit={item.startUnit}
              units={view.units}
              unitLabel={unitLabel}
            />
          </section>
        ))
      )}
    </div>
  );
}
