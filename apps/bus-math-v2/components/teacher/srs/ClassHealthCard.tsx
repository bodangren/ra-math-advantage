"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { ClassHealthSummary as PracticeSummary } from "@/lib/srs/teacher-analytics";

export interface ClassHealthSummary extends PracticeSummary {
  classId: string;
}

interface ClassHealthCardProps {
  health: ClassHealthSummary | null;
}

export function ClassHealthCard({ health }: ClassHealthCardProps) {
  return (
    <Card className="min-w-0">
      <CardHeader className="p-4">
        <h2 className="text-lg font-semibold">Class practice</h2>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {!health ? (
          <p role="status">Loading class practice…</p>
        ) : health.totalCards === 0 ? (
          <p>
            No practice yet. This class has {health.totalStudents}{" "}
            {health.totalStudents === 1 ? "student" : "students"}.
          </p>
        ) : (
          <>
            <dl className="grid grid-cols-2 gap-4 text-sm text-muted-foreground sm:grid-cols-3 lg:grid-cols-5 [&_dd]:text-xl [&_dd]:font-semibold [&_dd]:text-foreground [&_dd]:tabular-nums">
              <div>
                <dt>Students with assigned practice</dt>
                <dd>
                  {health.studentsWithCards} of {health.totalStudents}
                </dd>
              </div>
              <div>
                <dt>Assigned problems</dt>
                <dd>{health.totalCards}</dd>
              </div>
              <div>
                <dt>Problems practiced at least once</dt>
                <dd>{health.averageRetentionRate.toFixed(1)}%</dd>
              </div>
              <div>
                <dt>Overdue reviews</dt>
                <dd>{health.overdueCardCount}</dd>
              </div>
              <div>
                <dt>Due today</dt>
                <dd>{health.cardsDueToday}</dd>
              </div>
            </dl>
            <p className="mt-4 text-sm text-muted-foreground">
              Reviews become overdue at midnight after the due date. This report uses Coordinated
              Universal Time (UTC).
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
