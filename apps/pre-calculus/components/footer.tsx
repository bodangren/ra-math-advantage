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
      brandName="AP Precalculus"
      brandIcon="∫"
      sections={sections}
      copyright="© 2026 Daniel Bodanske"
    />
  );
}
