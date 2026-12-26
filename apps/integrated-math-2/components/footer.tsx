import { CourseFooter } from "@math-platform/app-shell/layout";

const sections = [
  {
    title: "Quick Links",
    links: [
      { href: "/preface", label: "Preface" },
      { href: "/curriculum", label: "Curriculum" },
    ],
  },
  {
    title: "Teacher Resources",
    links: [
      { href: "/teacher/dashboard", label: "Teacher Dashboard" },
      { href: "/teacher/gradebook", label: "Gradebook" },
    ],
  },
];

export function Footer() {
  return (
    <CourseFooter
      brandName="Integrated Math 2"
      brandIcon="2"
      sections={sections}
      copyright="© 2026 Daniel Bodanske"
      bgClassName="bg-[#242220]"
    />
  );
}
