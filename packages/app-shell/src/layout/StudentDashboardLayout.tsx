import type { ReactNode } from "react";

export function StudentDashboardLayout({
  nextWork,
  practice,
  children,
}: {
  nextWork: ReactNode;
  practice: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="max-w-4xl mx-auto space-y-6 px-4 py-6 sm:px-6 [overflow-wrap:anywhere]">
      <h1 className="text-3xl font-display font-bold" data-testid="student-dashboard-heading">
        Dashboard
      </h1>
      {nextWork}
      {practice}
      {children}
    </div>
  );
}
