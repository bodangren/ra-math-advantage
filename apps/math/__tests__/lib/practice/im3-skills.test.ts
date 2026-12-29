// @vitest-environment node
import { expect, it, vi } from "vitest";
import { im3SkillSets, publicProblem, checkProblem } from "@/lib/practice/im3-skills";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";
import { fetchInternalMutation } from "@/lib/convex/server";
import { POST } from "@/app/api/practice/im3-skills/route";
import { enrolledCourses } from "@/lib/courses/catalog";
vi.mock("@/lib/convex/server", () => ({
  internal: { study: { saveIm3SkillAttempt: "save" } },
  fetchInternalMutation: vi.fn(async (_ref, args) =>
    checkProblem(args.id, args.form, args.answers),
  ),
}));
vi.mock("@/lib/auth/server", () => ({
  requireStudentRequestClaims: async () => ({ sub: "learner" }),
}));
vi.mock("@/lib/courses/catalog", () => ({
  enrolledCourses: vi.fn(async () => [{ courseKey: "im3" }]),
}));

it("adds three distinct questions for each of the 105 skills without a scored Independent exercise", () => {
  const ids = new Set(Object.values(credit.assigned));
  expect(ids.size).toBe(126);
  expect(im3SkillSets).toHaveLength(105);
  for (const set of im3SkillSets) {
    expect(ids.has(set.id), set.id).toBe(false);
    ids.add(set.id);
    expect(set.id).toMatch(/^math\.us-hs\.skill\.[a-z0-9-]+$/);
    expect(set.lessons.length).toBeGreaterThan(0);
    const prompts = new Set<string>();
    const keys = new Set<string>();
    for (const form of [0, 1, 2]) {
      const q = set.make(form);
      prompts.add(q.prompt);
      keys.add(JSON.stringify(q.fields.map(([, answer]) => answer)));
      expect(q.prompt, set.id).not.toMatch(/undefined|NaN|Infinity/);
      expect(q.fields.length, set.id).toBeGreaterThan(1);
      const visible = publicProblem(set.id, form)!;
      expect(visible.version).toBeGreaterThan(0);
      expect(visible).not.toHaveProperty("hint");
      expect(visible.fields.every((field) => !("answer" in field))).toBe(true);
      const responses = q.fields.map(([, value]) => String(value));
      for (const [, value, options] of q.fields) {
        if (typeof value === "number") expect(Number.isFinite(value)).toBe(true);
        if (options) {
          expect(options).toContain(value);
          expect(new Set(options).size).toBe(options.length);
        }
      }
      expect(checkProblem(set.id, form, responses)?.correct.every(Boolean), set.id).toBe(true);
      for (let i = 0; i < responses.length; i++) {
        const changed = responses.slice();
        changed[i] = q.fields[i][2]?.find((x) => x !== changed[i]) ?? "123456789";
        expect(checkProblem(set.id, form, changed)?.correct, set.id).toEqual(
          changed.map((_, index) => index !== i),
        );
      }
      expect(checkProblem(set.id, form, responses.slice(1))).toBeNull();
      expect(checkProblem(set.id, form, [...responses, "extra"])).toBeNull();
    }
    expect(prompts.size, set.id).toBe(3);
    expect(keys.size, set.id).toBe(3);
  }
  expect(ids.size).toBe(231);
});

it("checks exact rates, polynomial products, exclusions, signed standard scores and periods independently", () => {
  const examples: [string, string[]][] = [
    ["build-and-simplify-a-quadratic-profit-model-from-context", ["-1", "10", "200"]],
    ["divide-a-polynomial-by-a-monomial", ["3", "2", "-5", "1", "2", "0"]],
    ["calculate-a-signed-z-score", ["-12", "-3/2", "Below"]],
    ["find-amplitude-and-period-from-a-sinusoidal-rule", ["3", "180", "2"]],
  ];
  for (const [skill, answers] of examples)
    expect(checkProblem("math.us-hs.skill." + skill, 0, answers)?.correct, skill).toEqual(
      answers.map(() => true),
    );
});
it("validates identities and attempts at the server boundary", async () => {
  const request = (body: unknown, headers: HeadersInit = { "x-lesson-user": "learner" }) =>
    POST(
      new Request("http://localhost/api/practice/im3-skills", {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      }),
    );
  const id = im3SkillSets[0].id;
  const version = publicProblem(id, 0)!.version;
  const body = { id, attemptId: "request-1", form: 0, version, answers: ["-1", "10", "200"] };
  expect((await request(body, {})).status).toBe(401);
  expect((await request(body, { "x-lesson-user": "other" })).status).toBe(401);
  expect((await request({ ...body, version: undefined })).status).toBe(400);
  expect((await request({ ...body, version: version + 1 })).status).toBe(409);
  expect(fetchInternalMutation).not.toHaveBeenCalled();
  for (const invalid of [
    { ...body, id: "foreign" },
    { ...body, userId: "other" },
    { ...body, form: 3 },
    { ...body, answers: [] },
    { ...body, score: 3 },
    { ...body, answers: ["1", "2", " "] },
  ])
    expect((await request(invalid)).status).toBe(400);
  expect(await (await request(body)).json()).toMatchObject({ correct: [true, true, true] });
  expect(fetchInternalMutation).toHaveBeenLastCalledWith("save", { ...body, userId: "learner" });
  vi.mocked(enrolledCourses).mockResolvedValueOnce([]);
  expect((await request(body)).status).toBe(403);
});
