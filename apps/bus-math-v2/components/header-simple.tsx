"use client";

import { CourseHeader } from "@math-platform/app-shell/layout";
import { useAuth } from "@/components/auth/AuthProvider";

const navItems = [
  { href: "/preface", label: "Preface" },
  { href: "/curriculum", label: "Curriculum" },
  { href: "/capstone", label: "Capstone" },
  { href: "/backmatter/glossary", label: "Glossary" },
  { href: "/search", label: "Search" },
];

const teacherNavItems = [
  { href: "/teacher/workbooks", label: "Workbooks" },
  { href: "/teacher/gradebook", label: "Gradebook" },
  { href: "/teacher/skills", label: "Skills" },
  { href: "/teacher/srs", label: "Review practice" },
  { href: "/curriculum", label: "Curriculum" },
];

/**
 * Renders a simplified site header with navigation links and user menu.
 *
 * @returns The shared header component configured for this app
 */
export function HeaderSimple() {
  const { profile } = useAuth();
  const staff = profile?.role === "teacher" || profile?.role === "admin";
  return (
    <CourseHeader
      navItems={staff ? teacherNavItems : navItems}
      studentLink={{ href: "/student/study", label: "Study" }}
      brandFull="Math for Business Operations"
      brandShort="Math for Business"
      brandIcon="∑"
      brandSubtitle="Applied Accounting"
      accentColor="oklch(0.60 0.16 157)"
      bgClassName="bm-course-header bg-forest-dark"
    />
  );
}
