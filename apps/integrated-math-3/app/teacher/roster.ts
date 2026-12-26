import { requireTeacherSessionClaims } from "@/lib/auth/server";

// Check enrollment and activity against the same time for every read on this page.
export async function teacherRosterScope(classId?: string) {
  const claims = await requireTeacherSessionClaims("/auth/login");
  return { userId: claims.sub, now: Date.now(), ...(classId && { classId }) };
}

// Each read checks the teacher's current access. Do not display a partial or mixed class.
export async function readProgressReport<
  K extends "students" | "rows",
  T extends Record<K, unknown[]> & { reportStudentIds?: string[]; reportVersionIds?: string[] },
>(key: K, read: (reportStart: number) => Promise<T | null>): Promise<T | null> {
  const first = await read(0);
  if (!first?.reportStudentIds) return first;
  const rows = [...first[key]];
  const same = (a: string[] | undefined, b: string[] | undefined) =>
    a && b && a.length === b.length && a.every((value, i) => value === b[i]);
  while (rows.length < first.reportStudentIds.length) {
    const next = await read(rows.length);
    if (
      !next ||
      !next[key].length ||
      !same(first.reportStudentIds, next.reportStudentIds) ||
      !same(first.reportVersionIds, next.reportVersionIds)
    )
      return null;
    rows.push(...next[key]);
  }
  return { ...first, [key]: rows };
}
