// @vitest-environment node
import { expect, it, vi } from "vitest";
import { POST } from "@/app/api/practice/prerequisites/route";
const save = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({
  requireStudentRequestClaims: async () => ({ sub: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  internal: { study: { savePrerequisite: "save" } },
  fetchInternalMutation: save,
}));
const body = { pair: "1012>630", courseKey: "im2", stage: "check", attemptId: "a", answers: ["2"] };
function send(data: unknown, student = "student") {
  return POST(
    new Request("http://localhost/api/practice/prerequisites", {
      method: "POST",
      headers: { "x-lesson-user": student },
      body: JSON.stringify(data),
    }),
  );
}
it("accepts only the current student and server result for the selected pair", async () => {
  expect((await send(body, "other")).status).toBe(401);
  for (const entry of [
    { stage: "test" },
    { pair: "bad" },
    { courseKey: "unknown" },
    { answers: [] },
    { answers: [" "] },
    { userId: "other" },
    { correct: [true] },
  ])
    expect((await send({ ...body, ...entry })).status).toBe(400);
  expect(save).not.toHaveBeenCalled();
  save.mockResolvedValueOnce(null);
  expect((await send(body)).status).toBe(400);
  const result = { correct: [false], submittedAt: 42 };
  save.mockResolvedValueOnce(result);
  expect(await (await send(body)).json()).toEqual(result);
  expect(save).toHaveBeenCalledWith("save", { ...body, userId: "student" });
});
