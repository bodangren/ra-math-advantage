import { expect, it, vi } from "vitest";
import { POST } from "@/app/api/precalc/activities/transfer/submissions/route";
const { claims, save } = vi.hoisted(() => ({ claims: vi.fn(), save: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentRequestClaims: claims }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: async () => [{ courseKey: "precalc", status: "active" }],
  internal: {
    auth: { listCourseAccess: "access" },
    precalc: { course: { submitTransferPractice: "save" } },
  },
  fetchInternalMutation: save,
}));
it("uses the signed-in account and rejects browser scores, bad answers and changed attempts", async () => {
  const send = (body: object, headers: HeadersInit = { "x-lesson-user": "learner" }) =>
    POST(new Request("http://localhost", { method: "POST", headers, body: JSON.stringify(body) }));
  const valid = { row: 856, version: 1, attempt: 1, answers: { rate: "-3" } };
  claims
    .mockResolvedValueOnce(new Response(null, { status: 403 }))
    .mockResolvedValue({ sub: "learner" });
  expect((await send(valid)).status).toBe(403);
  expect((await send(valid, {})).status).toBe(401);
  for (const wrong of [
    { learnerId: "other" },
    { attempt: 0 },
    { seed: 1 },
    { version: 0 },
    { score: 1 },
    { answers: { rate: 2 } },
    { answers: {} },
    { answers: { rate: " " } },
  ]) {
    expect((await send({ ...valid, ...wrong })).status).toBe(400);
  }
  expect(save).not.toHaveBeenCalled();
  save
    .mockResolvedValueOnce(null)
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce({ score: 1, maxScore: 1, attempt: 1, feedback: "Correct." });
  expect((await send(valid)).status).toBe(409);
  expect((await send(valid)).status).toBe(503);
  expect((await send(valid)).status).toBe(200);
  expect(save).toHaveBeenLastCalledWith("save", { learnerId: "learner", ...valid });
});

it("refuses a different student and lets the original student retry the same attempt", async () => {
  save.mockReset().mockResolvedValue({ score: 1, maxScore: 1, attempt: 1 });
  const body = { row: 856, attempt: 1, answers: { rate: "-3" } };
  const retry = () =>
    POST(
      new Request("http://localhost", {
        method: "POST",
        headers: { "x-lesson-user": "learner" },
        body: JSON.stringify(body),
      }),
    );
  claims
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce({ sub: "other" })
    .mockResolvedValueOnce({ sub: "learner" });
  expect((await retry()).status).toBe(401);
  expect((await retry()).status).toBe(401);
  expect(save).not.toHaveBeenCalled();
  expect((await retry()).status).toBe(200);
  expect(save).toHaveBeenCalledExactlyOnceWith("save", { learnerId: "learner", ...body });
});
