import { recordPaperResult } from "@math-platform/lesson-renderer/components";
import type { Id } from "@/convex/_generated/dataModel";
import { requireTeacherRequestClaims } from "@/lib/auth/server";
import { fetchInternalMutation, internal } from "@/lib/convex/server";

export async function POST(request: Request) {
  const claims = await requireTeacherRequestClaims(request);
  if (claims instanceof Response) return claims;
  return recordPaperResult(request, ({ classId, submissionId, ...result }) =>
    fetchInternalMutation(internal.student.reviewCheckpointPaper, {
      teacherId: claims.sub as Id<"profiles">,
      classId: classId as Id<"classes">,
      submissionId: submissionId as Id<"activity_submissions">,
      ...result,
    }),
  );
}
