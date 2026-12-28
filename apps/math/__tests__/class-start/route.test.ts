// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/teacher/class-start/route";

const { mutation, teacher } = vi.hoisted(() => ({ mutation: vi.fn(), teacher: vi.fn() }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalMutation: mutation,
  internal: { classStart: { setClassStart: "setClassStart" } },
}));
vi.mock("@/lib/auth/server", () => ({ requireTeacherRequestClaims: teacher }));

const body = { classId: "class", startUnit: 6 };
const send = (value: unknown, origin = "https://app.test") =>
  POST(
    new Request("https://app.test/api/teacher/class-start", {
      method: "POST",
      headers: { "Content-Type": "application/json", origin },
      body: JSON.stringify(value),
    }),
  );

beforeEach(() => {
  mutation.mockReset();
  teacher.mockReset().mockResolvedValue({ sub: "teacher" });
});

it("saves the start for the signed-in teacher", async () => {
  mutation.mockResolvedValue(true);
  expect((await send(body)).status).toBe(200);
  expect(mutation).toHaveBeenCalledWith("setClassStart", { teacherId: "teacher", ...body });
});

it("refuses another site, invalid data, another role and another teacher's class", async () => {
  expect((await send(body, "https://other.test")).status).toBe(403);
  expect((await send({ ...body, teacherId: "teacher-2" })).status).toBe(400);
  expect((await send({ ...body, startUnit: 1.5 })).status).toBe(400);
  teacher.mockResolvedValueOnce(new Response(null, { status: 403 }));
  expect((await send(body)).status).toBe(403);
  expect(mutation).not.toHaveBeenCalled();
  mutation.mockResolvedValueOnce(false);
  expect((await send(body)).status).toBe(403);
  mutation.mockRejectedValueOnce(Error("private detail"));
  const failed = await send(body);
  expect(failed.status).toBe(503);
  expect(await failed.text()).not.toContain("private detail");
});
