import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, it, expect, vi } from "vitest";
import { IM3_PROBLEM_FAMILIES } from "@math-platform/math-content/problem-families/im3";
import { checkProblem, publicProblem } from "@/lib/practice/im3-skills";
import Skills from "@/app/student/[course]/practice/skills/page";
import { POST } from "@/app/api/practice/im3-skills/route";

const history = vi.hoisted(() => vi.fn(() => []));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: async () => ({ sub: "student" }),
  requireStudentRequestClaims: async () => ({ sub: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  internal: {
    auth: { listCourseAccess: "courses" },
    study: { getIm3SkillAttempts: "history", saveIm3SkillAttempt: "save" },
  },
  fetchInternalQuery: async (ref: string) =>
    ref === "history" ? history() : [{ courseKey: "im3", status: "active" }],
  fetchInternalMutation: async (
    _ref: string,
    args: { id: string; form: number; answers: string[] },
  ) => checkProblem(args.id, args.form, args.answers),
}));
afterEach(() => vi.unstubAllGlobals());

it("delivers three graded tasks and prerequisite checks for each exact topic, including similar families", () => {
  expect(new Set(IM3_PROBLEM_FAMILIES.map((f) => f.variantKey)).size).toBe(87);
  const prompts = new Set<string>();
  for (const { variantKey: id, componentKey } of IM3_PROBLEM_FAMILIES) {
    for (const form of [0, 1, 2]) {
      const task = publicProblem(id, form);
      const earlier = publicProblem("earlier:" + id, form);
      expect(task, id).toBeTruthy();
      expect(earlier, id).toBeTruthy();
      expect(task!.fields.length).toBeGreaterThanOrEqual(2);
      expect(earlier!.prompt).not.toBe(task!.prompt);
      if (componentKey === "graphing-explorer") expect(task!.chart, id).toBeTruthy();
      prompts.add(task!.prompt);
      for (const question of [task!, earlier!]) {
        expect(question).not.toHaveProperty("hint");
        expect(question.fields.every((f) => !("answer" in f))).toBe(true);
        expect(question.prompt.replace("makes the quotient undefined.", "")).not.toMatch(
          /NaN|undefined|Infinity/,
        );
        expect(question.fields.length).toBeGreaterThan(0);
        expect(question.fields.length).toBeLessThanOrEqual(16);
        if (question.chart?.inputStart !== undefined)
          expect(question.chart.points.every(([, y]) => y === 0)).toBe(true);
      }
    }
  }
  expect(prompts.size).toBe(261);
  for (const id of [
    "__proto__",
    "toString",
    "earlier:constructor",
    "earlier:earlier:" + IM3_PROBLEM_FAMILIES[0].variantKey,
    "step-by-step-solver",
  ]) {
    expect(publicProblem(id, 0)).toBeNull();
    expect(checkProblem(id, 0, ["1"])).toBeNull();
  }
});

it("explains which skill answers can count toward mastery", async () => {
  render(await Skills({ params: Promise.resolve({ course: "im3" }) }));
  expect(screen.getByRole("main")).toHaveTextContent(
    "Your first answer to each question can count toward mastery. Corrections do not change that result.",
  );
  expect(screen.getByRole("main")).not.toHaveTextContent(
    "This practice does not change your mastery.",
  );
});

it("keeps the student's answers while checking an earlier step and returning to the same form", async () => {
  const send = vi.fn(async (_path: string, init: RequestInit) => {
    const { id, answers } = JSON.parse(String(init.body));
    return Response.json({
      submittedAt: 42,
      correct: answers.map(() => id.startsWith("earlier:")),
      hint: id.startsWith("earlier:") ? undefined : "Review the inputs.",
    });
  });
  vi.stubGlobal("fetch", send);
  const params = Promise.resolve({ course: "im3" });
  const query = { topics: "1" };
  render(await Skills({ params, searchParams: Promise.resolve(query) }));
  expect(screen.getByRole("main")).toHaveTextContent(
    "Topic practice does not change your mastery.",
  );
  const menu = screen.getByRole("combobox", { name: "Topic" });
  expect(within(menu).getAllByRole("option")).toHaveLength(87);
  fireEvent.click(screen.getByRole("button", { name: "Question 3" }));
  function submit() {
    const form = within(screen.getByRole("button", { name: "Check answers" }).closest("form")!);
    form
      .queryAllByRole("textbox")
      .forEach((f) => fireEvent.change(f, { target: { value: "712" } }));
    form
      .queryAllByRole("combobox")
      .forEach((f) =>
        fireEvent.change(f, { target: { value: (f as HTMLSelectElement).options[1].value } }),
      );
    fireEvent.click(form.getByRole("button", { name: "Check answers" }));
  }
  submit();
  fireEvent.click(await screen.findByRole("button", { name: "Check an earlier step" }));
  submit();
  expect(await screen.findByText(/All steps are correct/)).toBeDefined();
  fireEvent.click(screen.getByRole("button", { name: "Return to question 3" }));
  expect(screen.getByRole("button", { name: "Question 3" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getAllByRole("textbox")[0]).toHaveValue("712");
  for (const [, init] of send.mock.calls)
    expect(new Headers(init.headers).get("x-lesson-user")).toBe("student");
  const [a, b] = send.mock.calls.map(([, init]) => JSON.parse(String(init.body)));
  expect(a.version).toBeGreaterThan(0);
  expect(b.version).toBe(publicProblem(b.id, 2)!.version);
  expect(a).toMatchObject({ id: IM3_PROBLEM_FAMILIES[0].variantKey, form: 2 });
  expect(b).toMatchObject({ id: "earlier:" + a.id, form: 2 });
  expect(a.attemptId).not.toBe(b.attemptId);
});

it("accepts a one-field prerequisite check only when it matches the server task", async () => {
  const ids = IM3_PROBLEM_FAMILIES.map((f) => "earlier:" + f.variantKey);
  const id = ids.find((key) => publicProblem(key, 0)?.fields.length === 1);
  expect(id).toBeDefined();
  const post = (key: string) =>
    POST(
      new Request("http://localhost/api/practice/im3-skills", {
        method: "POST",
        headers: { "x-lesson-user": "student" },
        body: JSON.stringify({
          id: key,
          version: publicProblem(key, 0)!.version,
          answers: ["12"],
          form: 0,
          attemptId: "one",
        }),
      }),
    );
  expect((await post(id!)).status).toBe(200);
  expect((await post(id!.slice(8))).status).toBe(400);
});

it("refuses a practice answer after another account signs in", async () => {
  const res = await POST(
    new Request("http://localhost/api/practice/im3-skills", {
      method: "POST",
      headers: { "x-lesson-user": "old-student" },
      body: JSON.stringify({
        id: IM3_PROBLEM_FAMILIES[0].variantKey,
        form: 0,
        answers: ["4", "1", "0", "1", "4", "1"],
        attemptId: "stale",
      }),
    }),
  );
  expect(res.status).toBe(401);
});
