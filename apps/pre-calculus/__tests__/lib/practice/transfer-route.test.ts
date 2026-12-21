import { expect, it, vi } from "vitest";
import { POST } from "@/app/api/activities/transfer/submissions/route";
const { claims, save } = vi.hoisted(() => ({ claims: vi.fn(), save: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentRequestClaims: claims }));
vi.mock("@/lib/convex/server", () => ({
  internal: { course: { submitTransferPractice: "save" } },
  fetchInternalMutation: save,
}));
it("uses the signed-in account and rejects browser scores, bad answers and changed attempts", async () => {
  const send = (body: object) =>
    POST(new Request("http://localhost", { method: "POST", body: JSON.stringify(body) }));
  const valid = { row: 856, attempt: 1, answers: { rate: "-3" } };
  claims
    .mockResolvedValueOnce(new Response(null, { status: 403 }))
    .mockResolvedValue({ sub: "learner" });
  expect((await send(valid)).status).toBe(403);
  for (const wrong of [
    { learnerId: "other" },
    { attempt: 0 },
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
