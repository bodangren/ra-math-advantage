import { CourseFooter } from "@math-platform/app-shell/layout";

const sections = [
  {
    title: "Quick Links",
    links: [{ href: "/curriculum", label: "Curriculum" }],
  },
  {
    title: "Teacher Resources",
    links: [{ href: "/teacher/dashboard", label: "Teacher Dashboard" }],
  },
];

export function Footer() {
  return (
    <CourseFooter
      bgClassName="bg-text-primary text-white"
      brandName="Integrated Math 1"
      brandIcon="1"
      sections={sections}
      copyright="© 2026 Daniel Bodanske"
    />
  );
}
