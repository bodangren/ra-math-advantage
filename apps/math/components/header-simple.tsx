"use client";

import { CourseHeader } from "@math-platform/app-shell/layout";

const navItems = [
  { href: "/curriculum/im3/preface", label: "Preface" },
  { href: "/curriculum", label: "Curriculum" },
  { href: "/glossary", label: "Glossary" },
];

/**
 * Renders the app header with shared branding, navigation, and user menu.
 *
 * @returns {JSX.Element} A styled header element.
 */
export function HeaderSimple() {
  return (
    <CourseHeader
      navItems={navItems}
      brandFull="RA Math Advantage"
      brandShort="Math"
      brandIcon="∫"
      brandSubtitle="Interactive Textbook"
      accentColor="oklch(0.62 0.18 264)"
      bgClassName="bg-slate-dark [&_a_span.font-mono-num]:text-white/75"
      studentLink={{ href: "/student/dashboard", label: "My courses" }}
    />
  );
}
