"use client";

import { CourseHeader } from "@math-platform/app-shell/layout";

const navItems = [{ href: "/curriculum", label: "Curriculum" }];

export function HeaderSimple() {
  return (
    <CourseHeader
      navItems={navItems}
      brandFull="Integrated Math 2"
      brandShort="IM2"
      brandIcon="2"
      brandSubtitle="Interactive Course"
      bgClassName="bg-[#242220]"
      accentColor="oklch(0.55 0.19 40)"
    />
  );
}
