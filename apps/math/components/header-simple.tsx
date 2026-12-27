"use client";
import { coursePath } from "@/lib/courses/paths";

import { CourseHeader } from "@math-platform/app-shell/layout";

const navItems = [
  { href: "/curriculum/im3/preface", label: "Preface" },
  { href: "/curriculum", label: "Curriculum" },
];

/**
 * Renders the app header with IM3 branding, navigation, and user menu.
 *
 * @returns {JSX.Element} A styled header element.
 */
export function HeaderSimple() {
  return (
    <CourseHeader
      navItems={navItems}
      brandFull="Integrated Math 3"
      brandShort="IM3"
      brandIcon="∫"
      brandSubtitle="Interactive Textbook"
      accentColor="oklch(0.62 0.18 264)"
      bgClassName="bg-slate-dark [&_a_span.font-mono-num]:text-white/75"
      studentLink={{ href: coursePath("student", "im3", "study"), label: "Study" }}
    />
  );
}
