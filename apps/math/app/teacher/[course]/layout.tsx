import { requireCourse, type CourseParams } from "@/lib/courses/access";
import { CCSS_NOTICE } from "@/lib/courses/ccss";

export default async function CourseLayout({
  params,
  children,
}: {
  params: CourseParams;
  children: React.ReactNode;
}) {
  const { courseKey } = await requireCourse("teacher", params, "/teacher/dashboard");
  return (
    <div data-course={courseKey}>
      {children}
      <p className="mx-auto max-w-5xl px-6 py-4 text-sm text-muted-foreground">{CCSS_NOTICE}</p>
    </div>
  );
}
