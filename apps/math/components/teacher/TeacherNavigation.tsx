"use client";

import Link from "next/link";
import { rosterFilter, rosterHref } from "./TeacherRosterFilter";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/teacher/dashboard", label: "Teacher dashboard" },
  { href: "/teacher/classes", label: "Classes" },
  { href: "/teacher/students", label: "Students" },
  { href: "/teacher/gradebook", label: "Lesson progress" },
  { href: "/teacher/competency", label: "Scores by standard" },
  { href: "/teacher/lessons", label: "Lesson assignments" },
  { href: "/teacher/dashboard/srs", label: "Practice review" },
  { href: "/teacher/assessments", label: "Tests and retakes" },
  { href: "/teacher/units", label: "Modules" },
  { href: "/settings", label: "Account settings" },
];

const rosterPages = [
  "/teacher/dashboard",
  "/teacher/students",
  "/teacher/gradebook",
  "/teacher/competency",
];

const classPages = ["/teacher/classes", "/teacher/lessons", "/teacher/dashboard/srs"];

export function TeacherNavigation() {
  const path = usePathname();
  const section = path.startsWith("/teacher/students/")
    ? "/teacher/students"
    : path.startsWith("/teacher/lesson/")
      ? "/teacher/units"
      : path;
  const params = useSearchParams();
  const roster = rosterPages.includes(section);
  const classIds = params.getAll("classId");
  const filter = rosterFilter({
    classId:
      (roster || classPages.includes(section)) && classIds.length === 1 ? classIds[0] : undefined,
    q: roster ? (params.get("q") ?? undefined) : undefined,
  });
  return (
    <nav aria-label="Teacher navigation" className="border-b border-border print:hidden">
      <ul className="mx-auto flex max-w-6xl flex-wrap gap-1 py-2">
        {navItems.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={
                rosterPages.includes(href)
                  ? rosterHref(href, filter)
                  : classPages.includes(href)
                    ? rosterHref(href, { classId: filter.classId })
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
