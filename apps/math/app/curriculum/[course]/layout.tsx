import { requirePublishedCourse, type CourseParams } from "@/lib/courses/access";

export default async function CourseLayout({ params, children }: {
  params: CourseParams;
  children: React.ReactNode;
}) {
  const { courseKey } = await requirePublishedCourse(params);
  return <div data-course={courseKey}>{children}</div>;
}
