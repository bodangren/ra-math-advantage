"use client";

import { HeaderSimple as SharedHeaderSimple } from "@math-platform/app-shell/layout";
import { UserMenu } from "@/components/user-menu";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/preface", label: "Preface" },
  { href: "/curriculum", label: "Curriculum" },
];

/**
 * Renders the app header with IM3 branding, navigation, and user menu.
 *
 * @returns {JSX.Element} A styled header element.
 */
export function HeaderSimple() {
  return (
    <SharedHeaderSimple
      navItems={navItems}
      brandFull="Integrated Math 3"
      brandShort="IM3"
      brandIcon="∫"
      brandSubtitle="Interactive Textbook"
      accentColor="oklch(0.62 0.18 264)"
      bgClassName="bg-slate-dark [&_a_span.font-mono-num]:text-white/75"
      userMenu={<UserMenu />}
    />
  );
}
