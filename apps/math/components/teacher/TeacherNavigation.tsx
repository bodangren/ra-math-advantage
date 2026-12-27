"use client";

import Link from "next/link";
import { rosterFilter, rosterHref } from "./TeacherRosterFilter";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { coursePath } from "@/lib/courses/paths";
import type { CourseEntry } from "@/lib/courses/registry";

export function TeacherNavigation({ courses }: { courses: readonly CourseEntry[] }) {
  const path = usePathname();
  const params = useSearchParams();
  const course =
    courses.find((item) => path.startsWith(`/teacher/${item.courseKey}/`)) ??
    courses.find((item) => item.courseKey === params.get("course")) ??
    courses.find((item) => item.courseKey === "im3") ??
    courses[0];
  const destination = (rest: string) =>
    course ? coursePath("teacher", course.courseKey, rest) : "";
  const navItems = [
    { href: "/teacher/dashboard", label: "Teacher dashboard" },
    { href: "/teacher/classes", label: "Classes" },
    { href: "/teacher/students", label: "Students" },
    { href: "/teacher/gradebook", label: "Lesson progress" },
    { href: destination("competency"), label: "Scores by standard" },
    {
      href:
        course?.courseKey === "im1" || course?.courseKey === "im2"
          ? destination("checkpoints")
          : "",
      label: "Checkpoint results",
    },
    { href: destination("lessons"), label: "Lesson assignments" },
    {
      href:
        course?.courseKey === "precalc"
          ? destination("review")
          : course?.courseKey === "im3"
            ? "/teacher/dashboard/srs"
            : "",
      label: "Practice review",
    },
    {
      href: course?.courseKey === "im3" ? "/teacher/assessments" : destination("assessments"),
      label: "Tests and retakes",
    },
    { href: destination("units"), label: `${course?.unitLabel}s` },
    { href: "/settings", label: "Account settings" },
  ];

  const rosterPages = [
    "/teacher/dashboard",
    "/teacher/students",
    "/teacher/gradebook",
    destination("competency"),
    destination("checkpoints"),
    ...(course?.courseKey === "im1" || course?.courseKey === "im2" ? [destination("units")] : []),
  ];

  const classPages = ["/teacher/classes", destination("lessons"), "/teacher/dashboard/srs"];

  const section =
    course && path.startsWith(destination("students/"))
      ? "/teacher/students"
      : course && path.startsWith(destination("lesson/"))
        ? destination("units")
        : path;
  const roster = rosterPages.includes(section);
  const classIds = params.getAll("classId");
  const filter = rosterFilter({
    classId:
      (roster || classPages.includes(section)) && classIds.length === 1 ? classIds[0] : undefined,
    q: roster ? (params.get("q") ?? undefined) : undefined,
  });
  filter.course = course?.courseKey;
  return (
    <nav aria-label="Teacher navigation" className="border-b border-border print:hidden">
      <ul className="mx-auto flex max-w-6xl flex-wrap gap-1 py-2">
        {courses.map(({ courseKey, title }) => (
          <li key={courseKey}>
            <Link
              href={coursePath("teacher", courseKey, "units")}
              className="flex min-h-11 items-center px-2 font-semibold text-primary underline"
            >
              {title}
            </Link>
          </li>
        ))}
        {navItems
          .filter(({ href }) => href)
          .map(({ href, label }) => (
            <li key={href}>
              <Link
                href={
                  rosterPages.includes(href)
                    ? rosterHref(href, filter)
                    : classPages.includes(href)
                      ? rosterHref(href, { classId: filter.classId, course: filter.course })
                      : href
                }
                aria-current={section === href ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center rounded-md px-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-3",
                  section === href
                    ? "bg-foreground font-semibold text-background"
                    : "text-foreground hover:bg-muted",
                )}
              >
                {label}
              </Link>
            </li>
          ))}
      </ul>
    </nav>
  );
}
