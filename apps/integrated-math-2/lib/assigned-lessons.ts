import type { Id } from "@/convex/_generated/dataModel";
import { fetchInternalQuery, internal } from "@/lib/convex/server";

export function assignedLessons(userId: Id<"profiles">) {
  return fetchInternalQuery(internal.student.getDashboardData, { userId, now: Date.now() });
}

export function lessonPath({ slug, assignmentId }: { slug: string; assignmentId: string }) {
  return `/student/lessons/${encodeURIComponent(slug)}?assignmentId=${encodeURIComponent(assignmentId)}`;
}
