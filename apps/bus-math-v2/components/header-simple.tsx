"use client";

import { HeaderSimple as SharedHeaderSimple } from "@math-platform/app-shell/layout";
import { useAuth } from "@/components/auth/AuthProvider";
import { UserMenu } from "@/components/user-menu";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/preface", label: "Preface" },
  { href: "/curriculum", label: "Curriculum" },
  { href: "/capstone", label: "Capstone" },
  { href: "/backmatter/glossary", label: "Glossary" },
  { href: "/search", label: "Search" },
];

const studentNavItems = [
  ...navItems,
  { href: "/student/dashboard", label: "Dashboard" },
  { href: "/student/study", label: "Study" },
];

/**
 * Renders a simplified site header with navigation links and user menu.
 *
 * @returns The shared header component configured for this app
 */
export function HeaderSimple() {
  const { profile } = useAuth();
  const student = profile?.role === "student";
  const dashboard = student ? "/student/dashboard" : profile ? "/teacher/dashboard" : undefined;
  return (
    <SharedHeaderSimple
      courseHome="/"
      navItems={student ? studentNavItems : navItems}
      brandFull="Math for Business Operations"
      brandShort="Math for Business"
      brandIcon="∑"
      brandSubtitle="Applied Accounting"
      accentColor="oklch(0.60 0.16 157)"
      bgClassName="bm-course-header bg-forest-dark text-white"
      userMenu={<UserMenu dashboardHref={dashboard} />}
    />
  );
}
