"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { rosterFilter, rosterHref } from "./TeacherRosterFilter";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { coursePath } from "@/lib/courses/paths";
import type { CourseEntry } from "@/lib/courses/registry";

function pages(course?: CourseEntry) {
  const key = course?.courseKey;
  const destination = (rest: string) => (key ? coursePath("teacher", key, rest) : "");
  return [
    { href: "/teacher/dashboard", label: "Teacher dashboard" },
    { href: "/teacher/classes", label: "Classes" },
    { href: destination("class-start"), label: "Class start" },
    { href: key ? "/teacher/students" : "", label: "Students" },
    { href: key ? "/teacher/gradebook" : "", label: "Lesson progress" },
    { href: destination("competency"), label: "Scores by standard" },
    {
      href: key === "im1" || key === "im2" ? destination("checkpoints") : "",
      label: "Checkpoint results",
    },
    { href: destination("lessons"), label: "Lesson assignments" },
    {
      href:
        key === "precalc" ? destination("review") : key === "im3" ? "/teacher/dashboard/srs" : "",
      label: "Practice review",
    },
    {
      href: key === "im3" ? "/teacher/assessments" : destination("assessments"),
      label: "Tests and retakes",
    },
    { href: destination("units"), label: `${course?.unitLabel}s` },
    { href: "/settings", label: "Account settings" },
  ].filter(({ href }) => href);
}

export function TeacherNavigation({ courses }: { courses: readonly CourseEntry[] }) {
  const path = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const previousPath = useRef(path);
  // A link keeps this layout. Read the courses again because Classes can add or close a class.
  useEffect(() => {
    if (previousPath.current === "/teacher/classes" && path !== "/teacher/classes")
      router.refresh();
    previousPath.current = path;
  }, [path, router]);
  const course =
    courses.find((item) => path.startsWith(`/teacher/${item.courseKey}/`)) ??
    courses.find((item) => item.courseKey === params.get("course")) ??
    courses.find((item) => item.courseKey === "im3") ??
    courses[0];
  const destination = (rest: string) =>
    course ? coursePath("teacher", course.courseKey, rest) : "";
  const navItems = pages(course);

  const rosterPages = [
    "/teacher/dashboard",
    "/teacher/students",
    "/teacher/gradebook",
    destination("competency"),
    destination("checkpoints"),
    ...(course?.courseKey === "im1" || course?.courseKey === "im2" ? [destination("units")] : []),
  ];

  const classPages = [
    "/teacher/classes",
    destination("class-start"),
    destination("lessons"),
    "/teacher/dashboard/srs",
  ];

  const section =
    course && path.startsWith(destination("students/"))
      ? "/teacher/students"
      : course && path.startsWith(destination("lesson/"))
        ? destination("units")
        : course && path.startsWith(destination("review/"))
          ? destination("review")
          : path;
  const roster = rosterPages.includes(section);
  const classIds = params.getAll("classId");
  const filter = rosterFilter({
    classId:
      (roster || classPages.includes(section)) && classIds.length === 1 ? classIds[0] : undefined,
    q: roster ? (params.get("q") ?? undefined) : undefined,
  });
  filter.course = course?.courseKey;
  const current = navItems.find(({ href }) => href === section)?.label;
  // Open the same page in the other course. A class belongs to one course, so drop the filters.
  const courseHref = (item: CourseEntry) => {
    const href =
      pages(item).find(({ label }) => label === current)?.href ??
      coursePath("teacher", item.courseKey, "units");
    return /^\/teacher\/(dashboard|classes|students|gradebook)$/.test(href)
      ? `${href}?course=${item.courseKey}`
      : href;
  };
  return (
    <nav aria-label="Teacher navigation" className="border-b border-border py-2 print:hidden">
      {courses.length > 0 && (
        <ul aria-label="Courses" className="mx-auto flex max-w-6xl flex-wrap gap-1">
          {courses.map((item) => (
            <li key={item.courseKey}>
              <Link
                href={courseHref(item)}
                aria-current={item === course ? "true" : undefined}
                className={cn(
                  "flex min-h-11 items-center border-b-2 px-2 font-semibold",
                  item === course
                    ? "border-primary text-primary"
                    : "border-transparent text-foreground underline",
                )}
              >
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="teacher-pages"
        onClick={() => setOpen(!open)}
        className="mt-1 min-h-11 w-full rounded-md border border-muted-foreground px-3 text-left text-sm font-medium sm:hidden"
      >
        Menu{current && ` · ${current}`}
      </button>
      <ul
        id="teacher-pages"
        className={cn("mx-auto max-w-6xl flex-wrap gap-1 sm:flex", open ? "flex" : "hidden")}
      >
        {navItems.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={
                rosterPages.includes(href)
                  ? rosterHref(href, filter)
                  : classPages.includes(href)
                    ? rosterHref(href, { classId: filter.classId, course: filter.course })
                    : href
              }
              onClick={() => setOpen(false)}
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
