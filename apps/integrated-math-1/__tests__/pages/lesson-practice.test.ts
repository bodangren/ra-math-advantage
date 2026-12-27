// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { ConvexError } from "convex/values";
import { POST } from "@/app/api/lesson-practice/route";
import items from "../../curriculum/lesson-practice.json";
const mocks = vi.hoisted(() => ({ session: vi.fn(), query: vi.fn(), save: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireRequestSessionClaims: mocks.session }));
vi.mock("@/lib/convex/server", () => ({
  internal: { student: { getPublishedLesson: "read", submitLessonPractice: "save" } },
  fetchInternalQuery: mocks.query,
  fetchInternalMutation: mocks.save,
}));
type Key = keyof typeof items;
function submit(
  slug: Key,
  stage: "checkpoint" | "step" | "retry",
  answer: string,
  extra = {},
  headers?: HeadersInit,
) {
  const item = items[slug];
  const prompt = (stage === "checkpoint" ? item.checkpoint : item.review[stage]).prompt;
  return POST(
    new Request("http://localhost/api/lesson-practice", {
      method: "POST",
      headers,
      body: JSON.stringify({ slug, stage, answer, prompt, ...extra }),
    }),
  );
}
const slug = "module-3-lesson-1";
beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({ sub: "staff", role: "teacher" });
  mocks.query.mockImplementation((_, a: { slug: Key }) => ({
    title: items[a.slug].title,
    version: 1,
    staff: true,
  }));
});
it("previews all 93 lessons as staff without returning answer keys, creating scores or changing placement", async () => {
  for (const slug of Object.keys(items) as Key[]) {
    const { checkpoint, review } = items[slug];
    const miss = await (await submit(slug, "checkpoint", "9999999")).json();
    expect(miss).toEqual({
      correct: false,
      feedback: review.title,
      next: { stage: "step", prompt: review.step.prompt, source: expect.any(String) },
    });
    expect(miss.next.source).toBe(review.source);
    for (const stage of ["step", "retry"] as const) {
      const task = review[stage];
      expect(await (await submit(slug, stage, "9999999")).json()).toEqual({
        correct: false,
        feedback: task.hint,
      });
      const result = await (await submit(slug, stage, String(task.answer))).json();
      expect(result).toEqual({
        correct: true,
        feedback: task.explanation,
        ...(stage === "step" ? { next: { stage: "retry", prompt: review.retry.prompt } } : {}),
      });
    }
    expect(await (await submit(slug, "checkpoint", String(checkpoint.answer))).json()).toEqual({
      correct: true,
      feedback: checkpoint.explanation,
    });
    expect(mocks.query).toHaveBeenLastCalledWith("read", { userId: "staff", slug });
  }
});
it.each([
  ["module-1-lesson-6", "2/5", "0.4"],
  ["module-8-lesson-4", "27/25", "1.08"],
] as const)(
  "checks the requested decimal form for the %s step in preview",
  async (slug, fraction, decimal) => {
    expect(await (await submit(slug, "step", fraction)).json()).toMatchObject({ correct: false });
    expect(await (await submit(slug, "step", decimal)).json()).toMatchObject({ correct: true });
    const { specific } = items[slug].review;
    expect(
      await (
        await submit(slug, "step", specific.answer + "/1", { prompt: specific.prompt })
      ).json(),
    ).toMatchObject({ correct: true });
  },
);

it("checks the written precision of measured areas in the preview, but keeps equivalent counts", async () => {
  const area = "module-11-lesson-8";
  for (const [stage, answer, correct] of [
    ["checkpoint", "8.90", false],
    ["checkpoint", "89/10", false],
    ["checkpoint", "  +008.9 ", true],
    ["retry", "16.0", false],
    ["retry", "32/2", false],
    ["retry", "16.", true],
    ["step", "3.0", true],
  ] as const) {
    expect(await (await submit(area, stage, answer)).json(), answer).toMatchObject({ correct });
  }
  expect(await (await submit("module-11-lesson-7", "checkpoint", "0.050")).json()).toMatchObject({
    correct: true,
  });
});

it("requires a session and current content on every check", async () => {
  mocks.session.mockResolvedValueOnce(new Response(null, { status: 401 }));
  expect((await submit(slug, "checkpoint", "2")).status).toBe(401);
  expect(mocks.query).not.toHaveBeenCalled();
  for (const lesson of [
    null,
    { title: items[slug].title, version: 2 },
    { title: "New lesson", version: 1 },
  ]) {
    mocks.query.mockResolvedValueOnce(lesson);
    expect((await submit(slug, "step", "3")).status).toBe(404);
  }
  expect((await submit(slug, "step", "3", { prompt: "old" })).status).toBe(409);
  for (const answer of [" ", "1/0", "3x", "1/3/5", "2".repeat(129)])
    expect((await submit(slug, "checkpoint", answer)).status).toBe(400);
  expect((await submit(slug, "step", "1", { stage: "__proto__" })).status).toBe(400);
  expect((await submit(slug, "checkpoint", "6/2")).status).toBe(200);
});

it("works through a missed practice problem without giving the checkpoint answer", async () => {
  const { review } = items[slug];
  const worked = { usedHint: true };
  expect((await submit(slug, "checkpoint", "77", worked)).status).toBe(400);
  expect((await submit(slug, "step", "1/0", worked)).status).toBe(400);
  expect(await (await submit(slug, "step", "999999", worked)).json()).toEqual({
    correct: false,
    feedback: review.step.explanation,
    next: { stage: "retry", prompt: review.retry.prompt },
  });
  expect(await (await submit(slug, "retry", "999999", worked)).json()).toEqual({
    correct: false,
    feedback: review.retry.explanation,
  });
  expect((await submit(slug, "retry", "777", { ...worked, prompt: "stale" })).status).toBe(409);
});

it("keeps the original operation and supplies all the facts for each retry", () => {
  const retry = (slug: Key) => items[slug].review.retry;
  expect(items["module-1-lesson-3"].review.step.answer).toBe(0);
  expect(retry("module-1-lesson-3").explanation).toMatch(/additive inverse/i);
  expect(retry("module-9-lesson-7").prompt).toMatch(/either blue or white/);
  expect(retry("module-14-lesson-3").prompt).toMatch(/side-angle-side/);
  expect(retry("module-14-lesson-5").prompt).toMatch(/hypotenuse-leg/);
});

it.each(["checkpoint", "step"] as const)(
  "saves a %s only after the original student signs in again",
  async (stage) => {
    const data = { attemptNumber: 1, position: 1 };
    const headers = { "x-lesson-user": "learner" };
    mocks.session
      .mockResolvedValueOnce({ sub: "other", role: "student" })
      .mockResolvedValueOnce({ sub: "learner", role: "student" });
    expect((await submit(slug, stage, "3", data, headers)).status).toBe(401);
    expect(mocks.save).not.toHaveBeenCalled();
    expect((await submit(slug, stage, "3", data, headers)).status).toBe(200);
    expect(mocks.save).toHaveBeenCalledExactlyOnceWith(
      "save",
      expect.objectContaining({ userId: "learner", stage, answer: "3" }),
    );
  },
);

it("saves class and private work as the current student and takes the hint state only from the server", async () => {
  mocks.session.mockResolvedValue({ sub: "learner", role: "student" });
  const data = { attemptNumber: 2, position: 1, assignment: "assigned" };
  const practice = { stage: "retry", prompt: "Try again." };
  mocks.save.mockResolvedValue(practice);
  expect(await (await submit(slug, "step", "3/2", data)).json()).toEqual({ practice });
  expect(mocks.save).toHaveBeenCalledWith("save", {
    ...data,
    userId: "learner",
    slug,
    stage: "step",
    answer: "3/2",
    prompt: items[slug].review.step.prompt,
  });
  const start = { attemptNumber: 0, position: 0 };
  expect((await submit(slug, "checkpoint", "1", start)).status).toBe(200);
  expect(mocks.query).not.toHaveBeenCalled();
  for (const bad of [
    {},
    { ...data, usedHint: true },
    { ...data, usedHint: false },
    { ...data, position: 6 },
    { ...data, attemptNumber: -1 },
    { ...data, assignment: "" },
    { ...data, correct: true },
    { ...data, userId: "other" },
  ])
    expect((await submit(slug, "step", "2", bad)).status).toBe(400);
  expect(mocks.save).toHaveBeenCalledTimes(2);
  for (const [code, status] of [
    ["stale", 409],
    ["unavailable", 404],
    ["invalid", 400],
  ] as const) {
    mocks.save.mockRejectedValueOnce(new ConvexError(code));
    expect((await submit(slug, "checkpoint", "3", data)).status).toBe(status);
  }
  mocks.save.mockRejectedValueOnce(Error("internal"));
  expect((await submit(slug, "checkpoint", "3", data)).status).toBe(503);
});

it("requires current staff access for an unsaved preview", async () => {
  mocks.query.mockResolvedValueOnce({ title: items[slug].title, version: 1, staff: false });
  expect((await submit(slug, "step", "4", { usedHint: true })).status).toBe(404);
  expect((await submit(slug, "step", "4", { attemptNumber: 0, position: 0 })).status).toBe(400);
  expect(mocks.save).not.toHaveBeenCalled();
});

it("previews the specific error check and its hint before returning to a fresh problem", async () => {
  for (const key of Object.keys(items) as Key[]) {
    const { specific, retry } = items[key].review;
    expect(specific, key).toBeDefined();
    const miss = await submit(key, "checkpoint", String(specific.wrong));
    expect(await miss.json()).toEqual({
      correct: false,
      feedback: specific.title,
      next: {
        stage: "step",
        prompt: specific.prompt,
        source: "source" in specific ? specific.source : "This lesson",
      },
    });
    const task = { prompt: specific.prompt };
    expect(await (await submit(key, "step", "999999", task)).json()).toEqual({
      correct: false,
      feedback: specific.hint,
    });
    expect(await (await submit(key, "step", String(specific.answer), task)).json()).toEqual({
      correct: true,
      feedback: specific.explanation,
      next: { stage: "retry", prompt: retry.prompt },
    });
  }
});

it("rejects reversed endpoint counts at both checkpoints and on return", async () => {
  for (const [slug, first, last, right, wrong, retry, reversed] of [
    ["module-6-lesson-3", "−7 < 2x + 1 ≤ 6", "1 ≤ 3n − 2 < 9", "6", "7", "3", "2"],
    ["module-7-lesson-5", "2x + y ≤ 9.5", "x + y < 9.5", "4", "5", "6", "5"],
  ] as const) {
    const { checkpoint, review } = items[slug];
    expect(checkpoint.prompt).toContain(first);
    expect(review.retry.prompt).toContain(last);
    expect(await (await submit(slug, "checkpoint", wrong)).json()).toMatchObject({
      correct: false,
      next: { prompt: review.specific.prompt },
    });
    expect(await (await submit(slug, "retry", reversed)).json()).toMatchObject({ correct: false });
    expect(await (await submit(slug, "retry", retry)).json()).toMatchObject({ correct: true });
    expect(await (await submit(slug, "checkpoint", right)).json()).toMatchObject({ correct: true });
  }
});

it("checks the exact endpoint before assigning a particular IM1 6.1 step", async () => {
  const id = "module-6-lesson-1";
  const { review } = items[id];
  for (const answer of [
    "7.0000000001",
    "6.99999999999999999999",
    "6.0000000001",
    "60000000000000000001/10000000000000000000",
  ]) {
    expect(await (await submit(id, "checkpoint", answer)).json(), answer).toMatchObject({
      correct: false,
      next: { prompt: review.step.prompt },
    });
  }
  for (const answer of ["７．０", ".7/0.1", "−14 / -2"]) {
    expect(await (await submit(id, "checkpoint", answer)).json(), answer).toMatchObject({
      correct: true,
    });
  }
  expect(await (await submit(id, "checkpoint", ".6 / .1")).json()).toMatchObject({
    correct: false,
    next: { prompt: review.specific.prompt },
  });
});

it("distinguishes all four endpoint rules throughout the Lesson 9.2 histogram check", async () => {
  const slug = "module-9-lesson-2";
  const { checkpoint, review } = items[slug];
  const miss = await (await submit(slug, "checkpoint", "4")).json();
  expect(miss.next.prompt).toBe(review.specific.prompt);
  for (const [stage, task, data, low, high] of [
    ["checkpoint", checkpoint, [5, 7, 8, 8, 9, 10, 11, 12], 8, 12],
    ["step", review.specific, [3, 4, 4, 7, 8, 9], 4, 7],
    ["retry", review.retry, [0.9, 1, 1.2, 1.2, 1.8, 2.5, 2.5], 1, 2.5],
  ] as const) {
    expect(task.prompt.match(/\d+(?:\.\d+)?/g)?.map(Number)).toEqual([...data, low, high]);
    expect(task.prompt).toMatch(/≤ [mxL] </);
    const counts = [
      data.filter((x) => low <= x && x < high).length,
      data.filter((x) => low < x && x <= high).length,
      data.filter((x) => low < x && x < high).length,
      data.filter((x) => low <= x && x <= high).length,
    ];
    expect(new Set(counts).size).toBe(4);
    for (const count of counts) {
      const response = await submit(slug, stage, String(count), { prompt: task.prompt });
      expect((await response.json()).correct).toBe(count === counts[0]);
    }
  }
});
