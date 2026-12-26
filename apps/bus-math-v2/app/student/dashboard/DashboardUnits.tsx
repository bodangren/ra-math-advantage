"use client";

import { useEffect, useRef, type ReactNode } from "react";

export function DashboardUnits({ children }: { children: ReactNode }) {
  const section = useRef<HTMLElement>(null);

  useEffect(() => {
    function openLinkedUnit() {
      const unit = document.getElementById(window.location.hash.slice(1));
      if (!(unit instanceof HTMLDetailsElement) || !section.current?.contains(unit)) return;
      for (const row of section.current.querySelectorAll("details")) row.open = row === unit;
      unit.querySelector("summary")?.focus({ preventScroll: true });
      unit.scrollIntoView?.({ block: "start" });
    }
    openLinkedUnit();
    window.addEventListener("hashchange", openLinkedUnit);
    return () => window.removeEventListener("hashchange", openLinkedUnit);
  }, []);

  return (
    <section aria-label="Unit progress" className="space-y-2" ref={section}>
      {children}
    </section>
  );
}
