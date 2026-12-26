import { requireTeacherSessionClaims } from "@/lib/auth/server";

// Check enrollment and activity against the same time for every read on this page.
export async function teacherRosterScope(classId?: string) {
  const claims = await requireTeacherSessionClaims("/auth/login");
  return { userId: claims.sub, now: Date.now(), ...(classId && { classId }) };
}
