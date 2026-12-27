import { CourseFooter } from "@math-platform/app-shell/layout";

const sections = [
  {
    title: "Quick Links",
    links: [
      { href: "/curriculum/im3/preface", label: "Preface" },
      { href: "/curriculum", label: "Curriculum" },
      { href: "/glossary", label: "Glossary" },
    ],
  },
  {
    title: "Teacher Resources",
    links: [
      { href: "/teacher/dashboard", label: "Teacher dashboard" },
      { href: "/teacher/gradebook", label: "Lesson progress" },
    ],
  },
];

/**
 * Renders the app footer with shared branding, copyright, and quick links.
 *
 * @returns {JSX.Element} A styled footer element.
 */
export function Footer() {
  return (
    <CourseFooter
      brandName="RA Math Advantage"
      brandIcon="∫"
      copyright="© 2025 Daniel Bodanske"
      bgClassName="bg-slate-dark"
      sections={sections}
    />
  );
}
