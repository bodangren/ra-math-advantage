import { Footer as FooterBase } from "@math-platform/app-shell/layout";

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
    <FooterBase
      bgClassName="bg-text-primary text-white"
      brandName="Integrated Math 1"
      brandDescription="An interactive course platform for Integrated Math 1."
      brandIcon="1"
      sections={sections}
      copyright="© 2026 Daniel Bodanske"
      accentColor="oklch(0.55 0.19 40)"
    />
  );
}
