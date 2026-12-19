import { beforeEach, expect, it, vi } from "vitest";
import TeacherStudentCompetencyPage from "@/app/teacher/students/[studentId]/competency/page";

const query = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({
  requireTeacherSessionClaims: async () => ({ sub: "teacher" }),
}));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: query,
  internal: { teacher: { getTeacherStudentCompetencyDetail: "detail" } },
}));

function page(cursor: string | string[]) {
  return TeacherStudentCompetencyPage({
    params: Promise.resolve({ studentId: "learner" }),
    searchParams: Promise.resolve({ cursor }),
  });
}
beforeEach(() => query.mockReset().mockResolvedValue({ history: [], competencies: [] }));
const student = { userId: "teacher", studentId: "learner" };
it("uses the authenticated teacher and an opaque cursor", async () => {
  await page("next+page=");
  expect(query).toHaveBeenCalledWith("detail", { ...student, cursor: "next+page=" });
});
it("discards ambiguous cursors", async () => {
  await page(["first", "second"]);
  expect(query).toHaveBeenCalledWith("detail", student);
});
it("recovers from a stale page and preserves other errors", async () => {
  query.mockRejectedValueOnce(new Error("InvalidCursor"));
  await page("old");
  expect(query).toHaveBeenCalledTimes(2);
  expect(query).toHaveBeenLastCalledWith("detail", student);
  query.mockRejectedValueOnce(new Error("unavailable"));
  await expect(page("old")).rejects.toThrow("unavailable");
});
