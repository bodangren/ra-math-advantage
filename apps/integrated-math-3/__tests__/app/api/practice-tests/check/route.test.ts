import { beforeEach, describe, expect, it, vi } from "vitest";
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
      });
    },
  );
});
