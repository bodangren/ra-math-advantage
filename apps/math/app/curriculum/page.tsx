import Link from "next/link";
import { publishedCourses } from "@/lib/courses/catalog";

export const dynamic = "force-dynamic";

export const metadata = { title: "Curriculum" };

export default async function CurriculumPage() {
  const courses = await publishedCourses();
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-6 py-12">
      <h1 className="font-display text-4xl font-bold">Curriculum</h1>
      {courses.length === 0 && <p>No course is available.</p>}
      <ul className="space-y-3">
        {courses.map(({ courseKey, title }) => (
          <li key={courseKey}>
            <Link className="block rounded-lg border border-border bg-card p-5 text-lg font-semibold text-primary underline" href={`/curriculum/${courseKey}`}>
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
