"use client";

import Link from "next/link";
import { useAuth } from "../auth";
import type { FooterProps } from "./Footer";

export function CourseFooter({
  brandName,
  brandIcon,
  copyright,
  bgClassName = "bg-slate-dark",
  sections = [],
}: FooterProps) {
  const { profile } = useAuth();
  const staff = profile?.role === "teacher" || profile?.role === "admin";
  return (
    <footer className={`${bgClassName} mt-auto text-white`}>
      <div className="container mx-auto flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-5 py-5">
        <div className="space-y-1">
          <h2 className="font-display text-sm font-semibold">
            <span aria-hidden="true" className="mr-2">
              {brandIcon}
            </span>
            {brandName}
          </h2>
          <p className="text-xs text-white/80">{copyright}</p>
        </div>
        {sections.map(({ title, links }) => {
          const visible = staff
            ? links
            : links.filter((link) => !link.href.startsWith("/teacher/"));
          if (!visible.length) return null;
          return (
            <nav
              key={title}
              aria-label={title}
              className="flex flex-wrap items-center gap-x-5 text-sm"
            >
              {visible.map(({ href, label }) => (
                <Link
                  key={href}
                  className="inline-flex min-h-11 items-center underline underline-offset-4"
                  href={href}
                >
                  {label}
                </Link>
              ))}
            </nav>
          );
        })}
      </div>
    </footer>
  );
}
