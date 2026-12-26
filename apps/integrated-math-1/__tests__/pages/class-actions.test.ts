// @vitest-environment node
import { beforeEach, it, expect, vi } from "vitest";
import { createClass, assignLesson } from "@/app/teacher/dashboard/actions";
import { joinClass } from "@/app/student/dashboard/actions";
import { ConvexError } from "convex/values";

const { teacher, student, mutate } = vi.hoisted(() => ({
  teacher: vi.fn(),
  student: vi.fn(),
  mutate: vi.fn(),
}));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: student,
  requireTeacherSessionClaims: teacher,
}));
vi.mock("@/lib/convex/server", () => ({
  internal: { teacher: { createClass: "create", assignLesson: "assign", joinClass: "join" } },
  fetchInternalMutation: mutate,
}));
vi.mock("next/navigation", () => ({
  redirect: (href: string) => {
    throw Error(href);
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
beforeEach(() => {
  vi.resetAllMocks();
  teacher.mockResolvedValue({ sub: "teacher" });
  student.mockResolvedValue({ sub: "student" });
});
it("uses the signed-in teacher and new class code, then returns to the selected class", async () => {
  const f = new FormData();
  f.set("name", "  Period 3 ");
  f.set("teacherId", "other");
  f.set("joinCode", "not the generated code");
  mutate.mockResolvedValueOnce("class");
  await expect(createClass(f)).rejects.toThrow("/teacher/dashboard?classId=class");
  expect(mutate).toHaveBeenCalledWith("create", {
    teacherId: "teacher",
    name: "Period 3",
    joinCode: expect.stringMatching(/^[ABCDEFGHJKMNPQRSTUVWXYZ3479]{8}$/),
  });
  f.set("classId", "class");
  f.set("slug", "module-2-lesson-1");
  await expect(assignLesson(f)).rejects.toThrow("/teacher/dashboard?classId=class");
  expect(mutate).toHaveBeenCalledWith("assign", {
    teacherId: "teacher",
    classId: "class",
    slug: "module-2-lesson-1",
  });
});
it("rejects invalid forms and sign-in failures without saving work", async () => {
  const f = new FormData();
  await expect(createClass(f)).rejects.toThrow("error=");
  await expect(assignLesson(f)).rejects.toThrow("error=");
  await expect(joinClass(f)).rejects.toThrow("join=invalid");
  teacher.mockRejectedValueOnce(Error("login"));
  await expect(createClass(f)).rejects.toThrow("login");
  expect(mutate).not.toHaveBeenCalled();
});
it("reports a failed assignment without treating it as assigned", async () => {
  const f = new FormData();
  f.set("classId", "class");
  f.set("slug", "module-2-lesson-1");
  f.set("name", "Period 3");
  mutate.mockRejectedValue(Error("offline"));
  await expect(createClass(f)).rejects.toThrow("error=");
  await expect(assignLesson(f)).rejects.toThrow("error=");
});
it("uses the student session for enrollment and keeps the join code out of redirects", async () => {
  const f = new FormData();
  f.set("classCode", " test-class-code ");
  f.set("studentId", "other");
  await expect(joinClass(f)).rejects.toThrow("/student/dashboard?join=joined");
  expect(mutate).toHaveBeenCalledWith("join", {
    studentId: "student",
    classCode: "test-class-code",
  });
  mutate.mockRejectedValueOnce(new ConvexError("enrollment_closed"));
  await expect(joinClass(f)).rejects.toThrow("join=closed");
  mutate.mockRejectedValueOnce(new ConvexError("invalid_class"));
  await expect(joinClass(f)).rejects.toThrow("join=invalid");
  mutate.mockRejectedValueOnce(Error("offline"));
  await expect(joinClass(f)).rejects.toThrow("join=unavailable");
});

it("retries only a class code collision", async () => {
  const f = new FormData();
  f.set("name", "Class");
  mutate.mockRejectedValueOnce(new ConvexError("code_in_use")).mockResolvedValueOnce("class");
  await expect(createClass(f)).rejects.toThrow("?classId=class");
  expect(mutate).toHaveBeenCalledTimes(2);
  expect(mutate.mock.calls[0][1].joinCode).not.toBe(mutate.mock.calls[1][1].joinCode);
  mutate.mockRejectedValue(new ConvexError("code_in_use"));
  await expect(createClass(f)).rejects.toThrow("?error=create");
  expect(mutate).toHaveBeenCalledTimes(5);
});
it.each([
  ["limited", "limited"],
  ["invalid_class", "invalid"],
  ["enrollment_closed", "closed"],
])("handles %s without putting the short code in the URL", async (error, reason) => {
  const f = new FormData();
  f.set("classCode", " abcd3479 ");
  mutate.mockResolvedValueOnce({ error });
  await expect(joinClass(f)).rejects.toThrow("/student/dashboard?join=" + reason);
  expect(mutate).toHaveBeenCalledWith("join", { studentId: "student", classCode: "ABCD3479" });
});
