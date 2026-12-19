// @vitest-environment node
import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/lesson-practice/route";
import items from "../../curriculum/lesson-practice.json";
const mocks = vi.hoisted(() => ({ session: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/auth/server", () => ({ requireRequestSessionClaims: mocks.session }));
vi.mock("@/lib/convex/server", () => ({
  internal: { student: { getPublishedLesson: "read" } },
  fetchInternalQuery: mocks.query,
}));
type Key = keyof typeof items;
function submit(slug: Key, stage: "checkpoint" | "step" | "retry", answer: string, extra = {}) {
  const item = items[slug];
  const prompt = (stage === "checkpoint" ? item.checkpoint : item.review[stage]).prompt;
  return POST(
    new Request("http://localhost/api/lesson-practice", {
      method: "POST",
      body: JSON.stringify({ slug, stage, answer, prompt, ...extra }),
    }),
  );
}
const slug = "module-3-lesson-1";
beforeEach(() => {
  vi.resetAllMocks();
  mocks.session.mockResolvedValue({ sub: "student", role: "student" });
  mocks.query.mockImplementation((_, a: { slug: Key }) => ({
    title: items[a.slug].title,
    version: 1,
  }));
});
it("checks all 93 lessons without returning answer keys, creating scores or changing placement", async () => {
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
    expect(mocks.query).toHaveBeenLastCalledWith("read", { userId: "student", slug });
  }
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
