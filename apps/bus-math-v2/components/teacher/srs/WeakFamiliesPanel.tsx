"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DAILY_PRACTICE_TOPICS } from "@/lib/srs/contract";

export interface FamilyPerformance {
  problemFamilyId: string;
  displayName: string;
  againCount: number;
  hardCount: number;
  goodCount: number;
  easyCount: number;
  totalReviews: number;
  againRate: number;
  averageRating: number;
}

interface WeakFamiliesPanelProps {
  families: FamilyPerformance[] | null;
  onBumpPriority?: (problemFamilyId: string) => void;
  isLoading?: boolean;
}

export function WeakFamiliesPanel({ families, onBumpPriority, isLoading }: WeakFamiliesPanelProps) {
  const [expanded, setExpanded] = useState<string | null>(null);
  return (
    <Card className="min-w-0">
      <CardHeader className="p-4">
        <h2 className="text-lg font-semibold">Topics to reteach</h2>
        <p className="text-sm text-muted-foreground">
          Select a topic to see how students answered.
        </p>
      </CardHeader>
      <CardContent className="space-y-3 p-4 pt-0">
        {isLoading ? (
          <p role="status">Loading topics…</p>
        ) : !families?.length ? (
          <p>No practice results yet.</p>
        ) : (
          families.map((family) => {
            const id = family.problemFamilyId;
            const topic = DAILY_PRACTICE_TOPICS.find((t) => t.problemFamilyId === id);
            const open = expanded === id;
            const Icon = open ? ChevronDown : ChevronRight;
            return (
              <div key={id} className="rounded-md border">
                <div className="flex flex-wrap items-center justify-between gap-3 p-3">
                  <button
                    type="button"
                    className="flex min-h-11 min-w-0 items-center gap-2 rounded text-left hover:underline focus-visible:outline-2"
                    aria-expanded={open}
                    onClick={() => setExpanded(open ? null : id)}
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0" />
                    <span className="min-w-0 break-words">
                      <span className="block font-medium">
                        {topic?.displayName ?? family.displayName}
                      </span>
                      <span className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                        <span>
                          {family.totalReviews} {family.totalReviews === 1 ? "review" : "reviews"}
                        </span>
                        <span>{(100 * family.againRate).toFixed(0)}% missed</span>
                      </span>
                    </span>
                  </button>
                  {onBumpPriority && topic && (
                    <Button
                      type="button"
                      variant="outline"
                      className="min-h-11"
                      onClick={() => onBumpPriority(id)}
                    >
                      Make due now
                    </Button>
                  )}
                </div>
                {open && (
                  <dl className="grid grid-cols-2 gap-2 bg-muted/40 p-3 text-center text-sm sm:grid-cols-4">
                    <div>
                      <dt>Missed</dt>
                      <dd>{family.againCount}</dd>
                    </div>
                    <div>
                      <dt>Hard</dt>
                      <dd>{family.hardCount}</dd>
                    </div>
                    <div>
                      <dt>Good</dt>
                      <dd>{family.goodCount}</dd>
                    </div>
                    <div>
                      <dt>Easy</dt>
                      <dd>{family.easyCount}</dd>
                    </div>
                  </dl>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
