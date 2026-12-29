import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/precalc/activities/transfer/steps/route";
import { recoveryChecks } from "@/lib/precalc/practice/transfer-recovery";

const { claims, share } = vi.hoisted(() => ({ claims: vi.fn(), share: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireStudentRequestClaims: claims }));
vi.mock("@/lib/convex/server", () => ({
  fetchInternalQuery: async () => [{ courseKey: "precalc", status: "active" }],
  internal: {
    auth: { listCourseAccess: "access" },
    precalc: { course: { shareTransferSteps: "share" } },
  },
  fetchInternalMutation: share,
}));

const [check] = recoveryChecks(856, ["increasing"]);
const step = { prompt: check.step.prompt, choice: check.step.answer };
const retry = { prompt: check.retry.prompt, choice: check.retry.answer };
const target = { prompt: check.returnTask.prompt, choice: check.returnTask.answer };
const valid = {
  row: 856,
  attempt: 1,
  submissionId: "saved",
  title: check.title,
  responses: [step, target],
};

function send(
  body: object | string,
  type = "application/json; charset=utf-8",
  headers: Record<string, string> = { "x-lesson-user": "learner" },
) {
  return POST(
    new Request("http://localhost/api/precalc/activities/transfer/steps", {
      method: "POST",
      headers: { "Content-Type": type, ...headers },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  vi.resetAllMocks();
  claims.mockResolvedValue({ sub: "learner" });
});

it("checks student access before reading the answers", async () => {
  for (const status of [401, 403]) {
    claims.mockResolvedValueOnce(new Response(null, { status }));
    expect((await send("{")).status).toBe(status);
  }
  expect((await send(valid, "application/json", {})).status).toBe(401);
  expect(share).not.toHaveBeenCalled();
});

it("shares the original choices only when the original student signs in again", async () => {
  const retry = () => send(valid, "application/json", { "x-lesson-user": "learner" });
  claims
    .mockResolvedValueOnce(new Response(null, { status: 401 }))
    .mockResolvedValueOnce({ sub: "other" });
  share.mockResolvedValueOnce({ title: valid.title });
  expect((await retry()).status).toBe(401);
  expect((await retry()).status).toBe(401);
  expect(share).not.toHaveBeenCalled();
  expect((await retry()).status).toBe(200);
  expect(share).toHaveBeenCalledExactlyOnceWith("share", { learnerId: "learner", ...valid });
});

it("rejects invalid check data, learner IDs and client grades", async () => {
  expect((await send(valid, "text/plain")).status).toBe(400);
  expect((await send("{")).status).toBe(400);
  for (const fields of [
    { learnerId: "other" },
    { score: 1 },
    { row: 0 },
    { attempt: 1.5 },
    { submissionId: " " },
    { title: "" },
    { responses: [step] },
    { responses: [step, retry, retry, target] },
    { responses: [{ ...step, correct: true }, target] },
    { responses: [step, { ...target, stage: "returnTask" }] },
    { responses: [step, { ...target, choice: 2 }] },
    { responses: [step, { ...target, prompt: " " }] },
    { responses: [step, { ...target, choice: "x".repeat(129) }] },
    { responses: [step, { ...target, prompt: "x".repeat(513) }] },
  ])
    expect((await send({ ...valid, ...fields })).status).toBe(400);
  expect(share).not.toHaveBeenCalled();
});

it("passes the signed-in learner and the exact choices, with or without a retry", async () => {
  for (const responses of [
    valid.responses,
    [{ ...step, choice: check.step.choices[0] }, retry, target],
  ]) {
    const canonical = {
      title: check.title,
      earlierLesson: check.earlierLesson,
      responses: responses.map(({ prompt, choice }, index) => ({
        prompt,
        choice,
        stage: index === 0 ? "step" : index === responses.length - 1 ? "returnTask" : "retry",
        correct: index !== 0 || choice === check.step.answer,
      })),
    };
    share.mockResolvedValueOnce(canonical);
    const response = await send({ ...valid, responses });
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(canonical);
    expect(share).toHaveBeenLastCalledWith("share", { learnerId: "learner", ...valid, responses });
  }
});

it("distinguishes a changed attempt from an unavailable service", async () => {
  claims.mockRejectedValueOnce(new Error("unavailable"));
  expect((await send(valid)).status).toBe(503);
  expect(share).not.toHaveBeenCalled();
  share.mockResolvedValueOnce(null).mockRejectedValueOnce(new Error("offline"));
  for (const status of [409, 503]) {
    const response = await send(valid);
    expect(response.status).toBe(status);
    expect(await response.json()).toBeNull();
  }
});

it("passes a return and a second step with retries to the server for verification", async () => {
  const more = [
    step,
    retry,
    target,
    { prompt: "Next step", choice: "a" },
    { prompt: "Next retry", choice: "b" },
  ];
  share.mockResolvedValue({ title: valid.title });
  for (const responses of [more, more.slice(1)]) {
    expect((await send({ ...valid, responses })).status).toBe(200);
    expect(share).toHaveBeenLastCalledWith("share", { learnerId: "learner", ...valid, responses });
  }
  expect(
    (await send({ ...valid, responses: [...more, { prompt: "Too many", choice: "c" }] })).status,
  ).toBe(400);
  expect(share).toHaveBeenCalledTimes(2);
});
