// @vitest-environment node
import { it, expect, vi, beforeEach } from "vitest";
import { ConvexError } from "convex/values";
import { createClass } from "@/app/teacher/actions";
const mocks = vi.hoisted(() => ({
  guard: vi.fn(),
  mutate: vi.fn(),
  revalidate: vi.fn(),
}));
vi.mock("../../lib/auth/server", () => ({
  requireStudentSessionClaims: mocks.guard,
  requireTeacherSessionClaims: mocks.guard,
}));
vi.mock("../../lib/convex/server", () => ({
  fetchInternalMutation: mocks.mutate,
  internal: { classes: { joinClass: "join", createClass: "create" } },
}));
vi.mock("next/navigation", () => ({
  redirect: (path: string) => {
    throw Error(`redirect:${path}`);
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: mocks.revalidate }));
import { joinClass } from "../../app/student/dashboard/actions";
beforeEach(() => {
  vi.resetAllMocks();
});
it("uses the authenticated student identity and refreshes the dashboard", async () => {
  mocks.guard.mockResolvedValue({ sub: "trusted-student" });
  mocks.mutate.mockResolvedValue(null);
  const form = new FormData();
  form.set("classCode", "class-code-12345");
  form.set("studentId", "forged-student");
  await expect(joinClass(form)).rejects.toThrow("?join=joined");
  expect(mocks.mutate).toHaveBeenCalledWith("join", {
    studentId: "trusted-student",
    classCode: "class-code-12345",
  });
  expect(mocks.revalidate).toHaveBeenCalledWith("/student/dashboard");
});
it("performs no enrollment if the student guard rejects access", async () => {
  mocks.guard.mockRejectedValue(Error("not_allowed"));
  await expect(joinClass(new FormData())).rejects.toThrow("not_allowed");
  expect(mocks.mutate).not.toHaveBeenCalled();
});
it("shows a controlled error after a backend outage", async () => {
  mocks.guard.mockResolvedValue({ sub: "trusted-student" });
  mocks.mutate.mockRejectedValue(Error("private backend details"));
  const form = new FormData();
  form.set("classCode", "class-code-12345");
  await expect(joinClass(form)).rejects.toThrow("?join=unavailable");
  expect(mocks.revalidate).not.toHaveBeenCalled();
});

it("uses a new eight-character code after a class code collision", async () => {
  mocks.guard.mockResolvedValue({ sub: "teacher" });
  const f = new FormData();
  f.set("name", "Class");
  mocks.mutate.mockRejectedValueOnce(new ConvexError("code_in_use")).mockResolvedValueOnce("room");
  await expect(createClass(f)).rejects.toThrow("/teacher/classes/room");
  expect(mocks.mutate).toHaveBeenCalledTimes(2);
  for (const [, args] of mocks.mutate.mock.calls)
    expect(args.joinCode).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ3479]{8}$/);
  expect(mocks.mutate.mock.calls[0][1].joinCode).not.toBe(mocks.mutate.mock.calls[1][1].joinCode);
  mocks.mutate.mockRejectedValueOnce(Error("offline"));
  await expect(createClass(f)).rejects.toThrow();
  expect(mocks.mutate).toHaveBeenCalledTimes(3);
});
it.each(["limited", "enrollment_closed", "invalid_class"])(
  "shows %s after a rejected short code",
  async (error) => {
    mocks.guard.mockResolvedValue({ sub: "student" });
    const f = new FormData();
    f.set("classCode", " abcd3479 ");
    mocks.mutate.mockResolvedValueOnce({ error });
    await expect(joinClass(f)).rejects.toThrow("?join=" + error);
    expect(mocks.mutate).toHaveBeenCalledWith("join", {
      studentId: "student",
      classCode: "ABCD3479",
    });
    expect(mocks.revalidate).not.toHaveBeenCalled();
  },
);
