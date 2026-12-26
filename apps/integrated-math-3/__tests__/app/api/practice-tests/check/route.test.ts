import { beforeEach, describe, expect, it, vi } from "vitest";
import { getModuleConfig, getRegisteredModules } from "@/lib/practice-tests/modules";
import { POST } from "@/app/api/practice-tests/check/route";

const requireStudent = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ requireStudentRequestClaims: requireStudent }));
const submit = (body: unknown) =>
  POST(
    new Request("http://localhost/api/practice-tests/check", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
const response = { moduleNumber: 1, questionId: "m1-l1-q1", answer: "(3, 2)" };

describe("Practice test feedback", () => {
  beforeEach(() => requireStudent.mockResolvedValue({ role: "student" }));

  it.each([401, 403])("requires an active student session (%i)", async (status) => {
    requireStudent.mockResolvedValueOnce(new Response(null, { status }));
    expect((await submit(response)).status).toBe(status);
  });

  it.each([
    undefined,
    {},
    { ...response, moduleNumber: 1.5 },
    { ...response, moduleNumber: "1" },
    { ...response, moduleNumber: 2 },
    { ...response, questionId: "m1-l1-q999" },
    { ...response, answer: "" },
    { ...response, answer: "made up" },
  ])("rejects invalid submissions without giving feedback for %j", async (body) => {
    const res = await submit(body);
    expect(res.status).toBe(400);
    expect(await res.text()).not.toMatch(/correctAnswer|explanation|vertex/);
  });

  it.each([
    ["(3, 2)", true],
    ["(-3, 2)", false],
  ] as const)(
    "checks only the submitted option %s against its own module",
    async (answer, correct) => {
      const res = await submit({ ...response, answer });
      expect(res.status).toBe(200);
      expect(await res.json()).toEqual({
        correct,
        correctAnswer: "(3, 2)",
        explanation: expect.stringContaining("vertex"),
        ...(correct
          ? {}
          : {
              review: {
                skill: "Horizontal shift",
                prompt: "Which value makes $x + 5$ zero?",
                choices: expect.arrayContaining(["−5", "5"]),
              },
            }),
      });
    },
  );
});

it("offers a separate check for every missed problem and checks only those options", async () => {
  const prompts = new Set();
  for (const moduleNumber of getRegisteredModules()) {
    for (const item of getModuleConfig(moduleNumber)!.questions) {
      const body = { moduleNumber, questionId: item.id, answer: item.distractors[0] };
      const result = await (await submit(body)).json();
      expect(result.correct).toBe(false);
      const { review } = result;
      expect(Object.keys(review).sort()).toEqual(["choices", "prompt", "skill"]);
      expect(review.skill.length).toBeGreaterThan(3);
      expect(review.prompt).not.toBe(item.prompt);
      expect(review.choices.length).toBe(2);
      expect(new Set(review.choices).size).toBe(2);
      prompts.add(review.prompt);
      const answers = await Promise.all(
        review.choices.map(async (reviewAnswer: string) => {
          const r = await submit({ ...body, reviewAnswer });
          expect(r.status).toBe(200);
          const checked = await r.json();
          expect(Object.keys(checked).sort()).toEqual(["correct", "explanation"]);
          expect(checked.explanation.length).toBeGreaterThan(15);
          return checked.correct;
        }),
      );
      expect(answers.sort()).toEqual([false, true]);
    }
  }
  expect(prompts.size).toBe(208);
});

it("checks the common ratio on fresh data after a model choice error", async () => {
  const body = { moduleNumber: 5, questionId: "m5-l5-q1", answer: "Linear model" };
  const { review } = await (await submit(body)).json();
  expect(review.prompt).toMatch(/equal time intervals.*8, 10 and 12\.5/);
  expect(review.choices).toEqual(expect.arrayContaining([String(10 / 8), String(10 - 8)]));
  const ratio = await submit({ ...body, reviewAnswer: String(12.5 / 10) });
  expect(await ratio.json()).toMatchObject({
    correct: true,
    explanation: expect.stringContaining("1.25"),
  });
  const difference = await submit({ ...body, reviewAnswer: "2" });
  expect(await difference.json()).toMatchObject({ correct: false });
});

it("rejects checks for successful responses or choices from a different step", async () => {
  for (const body of [
    { ...response, reviewAnswer: "−5" },
    { ...response, answer: "(-3, 2)", reviewAnswer: "unrelated" },
  ]) {
    expect((await submit(body)).status).toBe(400);
  }
  const missed = { ...response, answer: "(-3, 2)" };
  expect(await (await submit({ ...missed, reviewAnswer: "5" })).json()).toMatchObject({
    correct: false,
    explanation: expect.stringContaining("subtracting"),
  });
  expect(await (await submit({ ...missed, reviewAnswer: "−5" })).json()).toMatchObject({
    correct: true,
  });
});
