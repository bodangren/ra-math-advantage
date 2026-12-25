"use client";

import { CourseHeader } from "@math-platform/app-shell/layout";

const navItems = [{ href: "/curriculum", label: "Curriculum" }];

export function HeaderSimple() {
  return (
    <CourseHeader
      navItems={navItems}
      brandFull="AP Precalculus"
      brandShort="APPC"
      brandIcon="∫"
      brandSubtitle="Interactive Course"
      accentColor="oklch(0.55 0.20 275)"
      bgClassName="bg-panel"
      studentLink={{ href: "/student/lessons", label: "Lessons" }}
    />
  );
}
