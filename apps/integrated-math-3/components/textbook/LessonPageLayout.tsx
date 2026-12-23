"use client";

import Link from "next/link";
import { studentDashboardPath } from "@/lib/student/navigation";
import { useState } from "react";
import { Menu, X, CheckCircle2, Circle, SkipForward } from "lucide-react";
import type { PhaseType } from "@math-platform/activity-runtime/phase-types";

export interface PhaseNavItem {
  phaseNumber?: number;
  disabled?: boolean;
  phaseType: PhaseType;
  label: string;
  completed: boolean;
  skipped?: boolean;
  isCurrent: boolean;
}

export interface LessonPageLayoutProps {
  lessonTitle: string;
  moduleLabel: string;
  lessonNumber: number;
  goals?: string;
  phases: PhaseNavItem[];
  children: React.ReactNode;
  showTeacherPreviewBadge?: boolean;
  onPhaseSelect?: (phaseNumber: number) => void;
}

/**
 * Renders the full lesson page layout with sticky progress bar, header, phase sidebar, and content area.
 *
 * @param {LessonPageLayoutProps} props - Lesson page layout configuration.
 * @returns {JSX.Element} A responsive lesson page with sidebar navigation.
 */
export function LessonPageLayout({
  lessonTitle,
  moduleLabel,
  lessonNumber,
  goals,
  phases,
  children,
  showTeacherPreviewBadge = false,
  onPhaseSelect,
}: LessonPageLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const completedCount = phases.filter((p) => p.completed || p.skipped).length;
  const progressPct = phases.length > 0 ? Math.round((completedCount / phases.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-background flex flex-col" data-testid="lesson-renderer">
      {/* Skip link for lesson content */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        Skip to main content
      </a>

      {/* Sticky progress bar */}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progressPct}
        aria-label="Lesson progress"
        className="sticky top-0 z-50 h-1 bg-muted"
      >
        <div
          className="h-full bg-primary transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Header */}
      <header className="border-b bg-card px-4 py-3">
        <div className="mx-auto max-w-7xl flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground mb-0.5">
              {!showTeacherPreviewBadge && (
                <Link
                  href={studentDashboardPath()}
                  className="font-medium text-primary underline underline-offset-4"
                >
                  Dashboard
                </Link>
              )}
              <span>{moduleLabel}</span>
              <span>·</span>
              <span>Lesson {lessonNumber}</span>
            </div>
            <h1
              className="font-display text-xl font-semibold text-foreground truncate"
              data-testid="lesson-title"
            >
              {lessonTitle}
            </h1>
            {showTeacherPreviewBadge && (
              <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-medium">
                Teacher Preview
              </span>
            )}
            {goals && <p className="mt-0.5 text-sm text-muted-foreground">{goals}</p>}
          </div>

          {/* Mobile sidebar toggle */}
          <button
            type="button"
            aria-label="Toggle phases navigation"
            onClick={() => setSidebarOpen((o) => !o)}
            className="flex-shrink-0 p-2 rounded-md hover:bg-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 lg:hidden"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="mx-auto w-full max-w-7xl flex flex-1 gap-0 lg:gap-6 px-4 py-6">
        {/* Sidebar */}
        <nav
          aria-label="Lesson outline"
          data-sidebar
          data-sidebar-open={sidebarOpen}
          className={[
            "flex-shrink-0 w-56 space-y-1",
            // Mobile: absolute overlay toggled by sidebarOpen
            sidebarOpen
              ? "fixed inset-y-0 left-0 z-40 bg-card border-r p-4 pt-20 w-64"
              : "hidden lg:block",
          ].join(" ")}
        >
          {phases.map((phase, idx) => (
            <button
              key={`${phase.phaseType}-${idx}`}
              type="button"
              disabled={phase.disabled}
              onClick={() => {
                onPhaseSelect?.(phase.phaseNumber ?? idx + 1);
                setSidebarOpen(false);
              }}
              data-current={phase.isCurrent ? "true" : undefined}
              data-completed={phase.completed ? "true" : undefined}
              aria-current={phase.isCurrent ? "step" : undefined}
              aria-label={`Phase ${idx + 1}: ${phase.label}${phase.isCurrent ? " (current)" : ""}${phase.completed ? " (completed)" : phase.skipped ? " (skipped)" : ""}`}
              className={[
                "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50",
                phase.isCurrent
                  ? "bg-primary/10 text-foreground font-medium"
                  : phase.completed
                    ? "text-muted-foreground"
                    : "text-foreground/70",
              ].join(" ")}
            >
              {phase.completed ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-primary" aria-hidden />
              ) : phase.skipped ? (
                <SkipForward className="w-4 h-4 flex-shrink-0" aria-hidden />
              ) : (
                <Circle className="w-4 h-4 flex-shrink-0" aria-hidden />
              )}
              <span>{phase.label}</span>
            </button>
          ))}
        </nav>

        {/* Mobile overlay backdrop */}
        {sidebarOpen && (
          <div
            aria-hidden
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main content */}
        <section
          id="main"
          aria-label="Lesson content"
          className="flex-1 min-w-0 max-w-3xl"
          tabIndex={-1}
        >
          {children}
        </section>
      </div>
    </div>
  );
}
