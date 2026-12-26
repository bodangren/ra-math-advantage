"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { PhaseRenderer } from "@/components/lesson/PhaseRenderer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type {
  TeacherPublishedLesson,
  TeacherPublishedPhase,
} from "@/lib/teacher/lesson-monitoring";
import { studentLessonPhasePath } from "@/lib/student/navigation";
import { formatCurriculumSegmentLabel } from "@/lib/curriculum/segment-labels";

interface TeacherLessonPlanProps {
  lesson: TeacherPublishedLesson;
  phases?: TeacherPublishedPhase[];
  lessonNumber: number;
  onNavigate?: (direction: "prev" | "next") => void;
  onLessonChange?: (lessonNumber: number) => void;
  availableLessons?: Array<{ number: number; title: string }>;
}

export function TeacherLessonPlan({
  lesson,
  phases = [],
  lessonNumber,
  onNavigate,
  onLessonChange,
  availableLessons = [],
}: TeacherLessonPlanProps) {
  // An early selection can change the displayed number without loading the lesson.
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const current = availableLessons.findIndex((item) => item.number === lessonNumber);
  const minutes =
    phases.length && phases.every((phase) => phase.estimatedMinutes != null)
      ? phases.reduce((sum, phase) => sum + (phase.estimatedMinutes ?? 0), 0)
      : null;
  const concepts = lesson.metadata?.tags
    ?.filter((tag) => tag.trim() && tag.trim().toLowerCase() !== "curriculum")
    .map((tag) => tag.replace(/[-_]+/g, " ").replace(/^./, (first) => first.toUpperCase()));
  const segment = formatCurriculumSegmentLabel(lesson.unitNumber);
  return (
    <div className="min-w-0 space-y-6 [overflow-wrap:anywhere]">
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {segment}, Lesson {lessonNumber}: {lesson.title}
        </h1>
        <div className="flex flex-col gap-3 md:flex-row md:items-end">
          {availableLessons.length > 1 && onLessonChange && (
            <label className="grid min-w-0 flex-1 gap-1 text-sm font-medium print:hidden">
              Go to lesson
              <select
                disabled={!ready}
                value={lessonNumber}
                onChange={(event) => onLessonChange(Number(event.target.value))}
                className="min-h-11 w-full min-w-0 truncate rounded-md border bg-background px-3 focus-visible:ring-2 focus-visible:ring-ring"
              >
                {availableLessons.map((item) => (
                  <option key={item.number} value={item.number}>
                    Lesson {item.number}: {item.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div className="flex items-center justify-between gap-3">
            {minutes != null && (
              <span className="flex items-center gap-2 text-sm">
                <Clock className="size-4" aria-hidden="true" />
                {lesson.unitNumber === 9 && minutes === 200
                  ? "5 periods of 40 minutes"
                  : minutes + " minutes"}
              </span>
            )}
            {onNavigate && (
              <div className="flex gap-2 print:hidden">
                <Button
                  variant="outline"
                  className="size-11"
                  aria-label="Previous lesson"
                  disabled={!ready || current <= 0}
                  onClick={() => onNavigate("prev")}
                >
                  <ChevronLeft aria-hidden="true" />
                </Button>
                <Button
                  variant="outline"
                  className="size-11"
                  aria-label="Next lesson"
                  disabled={!ready || current < 0 || current >= availableLessons.length - 1}
                  onClick={() => onNavigate("next")}
                >
                  <ChevronRight aria-hidden="true" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      {!phases.length && <p>This lesson has no content to show.</p>}
      {lesson.description && <p>{lesson.description}</p>}
      {lesson.unitNumber === 9 && lessonNumber === 13 && (
        <section className="space-y-2 rounded-md border p-4">
          <h2 className="text-lg font-semibold">Presentation schedule</h2>
          <p>
            Assign each team a time after all members submit their plans. Start as teams finish.
            Allow up to 14 minutes for the pitch and model tour. Add time for each student to answer
            a question. Allow time for peer critique and the next team to set up.
          </p>
          <p>
            Schedule more periods if the teams need them. Reserve 40 minutes after each defense for
            the presentation record and final reflection. Use Day 5 for writing. Assign a later
            writing period to students who present on Day 5 or later.
          </p>
        </section>
      )}
      {Boolean(lesson.learningObjectives?.length) && (
        <section>
          <h2 className="text-lg font-semibold">Learning objectives</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {lesson.learningObjectives?.map((objective) => (
              <li key={objective}>{objective}</li>
            ))}
          </ul>
        </section>
      )}
      {Boolean(concepts?.length) && (
        <section>
          <h2 className="text-lg font-semibold">Key concepts</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {concepts?.map((concept) => (
              <li className="rounded-md bg-muted px-2 py-1 text-sm" key={concept}>
                {concept}
              </li>
            ))}
          </ul>
        </section>
      )}
      {phases.map((phase) => (
        <Card key={phase.id} className="min-w-0 gap-4">
          <CardHeader className="flex flex-wrap items-start justify-between gap-2 border-b pb-4 print:break-after-avoid">
            <h2 className="text-lg font-semibold">
              Phase {phase.phaseNumber}: {phase.title}
            </h2>
            {phase.estimatedMinutes != null && (
              <span className="text-sm font-medium">
                {lesson.unitNumber === 9 && phase.estimatedMinutes === 80
                  ? "2 × 40"
                  : phase.estimatedMinutes}{" "}
                min
              </span>
            )}
          </CardHeader>
          <CardContent className="min-w-0 space-y-4">
            {phase.contentBlocks.map((block) => {
              if (block.type !== "activity") {
                return (
                  <PhaseRenderer
                    key={block.id}
                    contentBlocks={[block]}
                    lessonId={lesson.id}
                    phaseNumber={phase.phaseNumber}
                    preview
                  />
                );
              }
              if (!block.activityTitle) return <p key={block.id}>This activity is unavailable.</p>;
              return (
                <div
                  key={block.id}
                  className="flex flex-col gap-2 rounded-lg bg-muted p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm text-muted-foreground">
                      {block.required ? "Required activity" : "Optional activity"}
                    </p>
                    <h3 className="font-semibold">{block.activityTitle}</h3>
                  </div>
                  <Link
                    className="inline-flex min-h-11 shrink-0 items-center font-medium text-primary underline underline-offset-4 print:hidden"
                    href={studentLessonPhasePath(lesson.slug, phase.phaseNumber)}
                  >
                    Preview as student<span className="sr-only"> · {block.activityTitle}</span>
                  </Link>
                </div>
              );
            })}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
