import { requireCourse, type CourseParams } from "@/lib/courses/access";

export default async function CourseLayout({
  params,
  children,
}: {
  params: CourseParams;
  children: React.ReactNode;
}) {
  const { courseKey } = await requireCourse("student", params, "/student/dashboard");
  return <div data-course={courseKey}>{children}</div>;
}
