"use client";
import { coursePath } from "@/lib/courses/paths";

import { useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LessonComposer } from "@/components/teacher/content-authoring/LessonComposer";
import {
  AuthoredLessonPreview,
  type AuthoredDraft,
} from "@/components/teacher/content-authoring/AuthoredLessonPreview";
import type { TeacherFacingStatus } from "@/convex/teacher/content_authoring";

export interface ComposerSeed {
  lessonId: string;
  lessonVersionId: string;
  teacherFacingStatus: TeacherFacingStatus;
  rejectionComment?: string;
  draft: unknown;
  teacherId: string;
}

interface ClientComposerProps {
  seed: ComposerSeed;
  preview: boolean;
}

const NOOP = async () => ({
  success: true,
  lessonId: "noop",
  lessonVersionId: "noop",
  activityIds: [],
  idempotencyKey: "noop",
});

export function ClientComposer({ seed, preview }: ClientComposerProps) {
  const router = useRouter();

  const handlePreview = useCallback(() => {
    router.push(coursePath("teacher", "im3", "content-authoring?preview=1"));
  }, [router]);

  if (preview) {
    return (
      <div className="space-y-4" data-testid="authored-lesson-preview-shell">
        <div className="flex items-center justify-between gap-2">
          <span className="section-label">Preview mode</span>
          <Link
            href={coursePath("teacher", "im3", "content-authoring")}
            className="px-3 py-2 rounded-md border border-border text-sm hover:bg-muted/50 transition-colors"
            aria-label="Back to editing"
          >
            Back to editing
          </Link>
        </div>
        <AuthoredLessonPreview draft={seedDraft(seed)} lessonId={seed.lessonId} />
      </div>
    );
  }
  return (
    <LessonComposer
      initialDraft={seedDraft(seed)}
      teacherId={seed.teacherId}
      client={{
        saveTeacherDraft: NOOP,
        submitDraftForReview: NOOP,
        editRejectedDraft: NOOP,
      }}
      initialStatus={{
        teacherFacingStatus: seed.teacherFacingStatus,
        rejectionComment: seed.rejectionComment,
        lessonId: seed.lessonId,
        lessonVersionId: seed.lessonVersionId,
      }}
      onPreview={handlePreview}
    />
  );
}

function seedDraft(seed: ComposerSeed): AuthoredDraft {
  if (seed.draft && typeof seed.draft === "object") {
    return seed.draft as AuthoredDraft;
  }
  return {
    title: "Empty lesson",
    phases: [],
  };
}
