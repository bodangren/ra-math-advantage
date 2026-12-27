import { requireCourse, type CourseParams } from "@/lib/courses/access";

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
      <p className="mx-auto max-w-5xl px-6 py-4 text-sm text-muted-foreground">
        Common Core State Standards. © Copyright 2010. National Governors Association Center for
        Best Practices and Council of Chief State School Officers. All rights reserved.
      </p>
    </div>
  );
}
