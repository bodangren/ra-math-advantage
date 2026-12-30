import { CourseFooter } from "@math-platform/app-shell/layout";

const sections = [
  {
    title: "Quick Links",
    links: [
      { href: "/curriculum", label: "Curriculum" },
      { href: "/preface", label: "Getting Started" },
      { href: "/backmatter/glossary", label: "Glossary" },
      { href: "/search", label: "Search" },
      { href: "/capstone", label: "Capstone" },
    ],
  },
  {
    title: "Teacher Resources",
    links: [
      { href: "/teacher/course-overview/pbl-methodology", label: "PBL Methodology" },
      { href: "/teacher/course-overview/backward-design", label: "Backward Design" },
      { href: "/teacher/dashboard", label: "Teacher Dashboard" },
    ],
  },
];

/**
 * Renders the site footer with quick links, teacher resources, and branding.
 *
 * @returns The shared footer component configured for this app
 */
export function Footer() {
  return (
    <CourseFooter
      brandName="Math for Business Operations"
      brandIcon="∑"
      copyright="© 2025 Daniel Bodanske"
      bgClassName="bg-forest-dark"
      sections={sections}
    />
  );
}
