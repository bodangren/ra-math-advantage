import { CourseFooter } from "@math-platform/app-shell/layout";

const sections = [
  {
    title: "Quick Links",
    links: [
      { href: "/curriculum/im3/preface", label: "Preface" },
      { href: "/curriculum", label: "Curriculum" },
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
 * Renders the app footer with IM3 branding, copyright, and quick links.
 *
 * @returns {JSX.Element} A styled footer element.
 */
export function Footer() {
  return (
    <CourseFooter
      brandName="Integrated Math 3"
      brandIcon="∫"
      copyright="© 2025 Daniel Bodanske"
      bgClassName="bg-slate-dark"
      sections={sections}
    />
  );
}
