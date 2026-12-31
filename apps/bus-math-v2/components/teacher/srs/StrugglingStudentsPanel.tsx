"use client";

import { localDate } from "@/lib/local-date";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { needsPracticeSupport, type StudentStruggleMetrics } from "@/lib/srs/teacher-analytics";

export type { StudentStruggleMetrics };

interface StrugglingStudentsPanelProps {
  students: StudentStruggleMetrics[] | null;
  onResetCard?: (studentId: string, studentName: string) => void;
  isLoading?: boolean;
}

export function StrugglingStudentsPanel({
  students,
  onResetCard,
  isLoading,
}: StrugglingStudentsPanelProps) {
  const listed = students?.filter(needsPracticeSupport);
  return (
    <Card className="min-w-0">
      <CardHeader className="p-4">
        <h2 className="text-lg font-semibold">Students who need support</h2>
        <p className="text-sm text-muted-foreground">
          This list shows up to 10 students with at least 2 overdue reviews or at least 15% missed
          reviews.
        </p>
      </CardHeader>
      <CardContent className="p-4 pt-0">
        {isLoading ? (
          <p role="status">Loading students…</p>
        ) : !listed ? (
          <p>Student practice data is unavailable.</p>
        ) : listed.length === 0 ? (
          <p>No students meet these conditions.</p>
        ) : (
          <ul className="space-y-3">
            {listed.map((student) => {
              const displayName = student.displayName?.trim() || student.username;
              return (
                <li
                  key={student.studentId}
                  className="min-w-0 space-y-3 rounded-lg border p-3 [overflow-wrap:anywhere]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-semibold">
                        <Link
                          href={`/teacher/students/${student.studentId}`}
                          prefetch={false}
                          className="inline-flex min-h-11 items-center underline underline-offset-4 focus-visible:outline-2"
                        >
                          {displayName}
                        </Link>
                      </h3>
                      {displayName !== student.username && (
                        <p className="text-sm text-muted-foreground">@{student.username}</p>
                      )}
                    </div>
                    {onResetCard && (
                      <Button
                        type="button"
                        variant="outline"
                        className="h-auto min-h-11 max-w-full whitespace-normal"
                        aria-label={`Restart this topic for ${displayName}`}
                        onClick={() => onResetCard(student.studentId, displayName)}
                      >
                        Restart this topic
                      </Button>
                    )}
                  </div>
                  <dl className="grid grid-cols-2 gap-3 text-sm text-muted-foreground xl:grid-cols-4 [&_dd]:font-semibold [&_dd]:text-foreground [&_dd]:tabular-nums">
                    <div>
                      <dt>Overdue reviews</dt>
                      <dd>{student.overdueCards}</dd>
                    </div>
                    <div>
                      <dt>Assigned problems</dt>
                      <dd>{student.totalCards}</dd>
                    </div>
                    {student.totalReviews > 0 && (
                      <>
                        <div>
                          <dt>Missed</dt>
                          <dd>
                            {(student.againRate * 100).toLocaleString("en-US", {
                              maximumFractionDigits: 1,
                            })}
                            % of {student.totalReviews}
                          </dd>
                        </div>
                        <div>
                          <dt>Last review</dt>
                          <dd>
                            {student.lastActive === null
                              ? "Unknown"
                              : localDate(new Date(student.lastActive))}
                          </dd>
                        </div>
                      </>
                    )}
                  </dl>
                  {student.totalReviews === 0 && <p className="text-sm">No reviews yet.</p>}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
