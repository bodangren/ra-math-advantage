"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import PracticeTestEngine from "@/components/student/PracticeTestEngine";
import type { PracticeTestUnitConfig } from "@/lib/practice-tests/types";
import { useSavePracticeTestResult } from "@/hooks/useStudy";
import { useRef } from "react";

export function PracticeTestPage({ unitConfig }: { unitConfig: PracticeTestUnitConfig }) {
  const saveResult = useSavePracticeTestResult();
  const startedAt = useRef(0);
  return (
    <div className="min-h-screen bg-muted/20 py-6">
      <div className="container mx-auto px-4 mb-6">
        <Button variant="secondary" asChild>
          <Link href="/student/study/practice-tests">Back to Practice Tests</Link>
        </Button>
      </div>
      <PracticeTestEngine
        unitConfig={unitConfig}
        onStart={() => {
          startedAt.current = performance.now();
        }}
        onComplete={async (result) => {
          const durationSeconds = Math.floor((performance.now() - startedAt.current) / 1000);
          await saveResult({ ...result, durationSeconds });
        }}
      />
    </div>
  );
}
