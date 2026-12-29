import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Skills from "@/app/student/[course]/practice/skills/page";
import { checkProblem, im3SkillSets } from "@/lib/practice/im3-skills";

const { history } = vi.hoisted(() => ({ history: vi.fn() }));
vi.mock("@/lib/courses/access", () => ({
  requireCourse: async () => ({ courseKey: "im3", claims: { sub: student } }),
}));
vi.mock("@/lib/convex/server", () => ({
  internal: { study: { getIm3SkillAttempts: "history" } },
  fetchInternalQuery: history,
}));

let student = "first";
afterEach(() => {
  student = "first";
  vi.unstubAllGlobals();
});
const page = (skill: string, form: number) =>
  Skills({
    params: Promise.resolve({ course: "im3" }),
    searchParams: Promise.resolve({ skill, form: String(form) }),
  });

it.each([
  [786, [0], "681-786"],
  [786, [1], "681-786"],
  [786, [0, 1], "681-786"],
  [786, [2], ""],
  [786, [1, 2], ""],
  [825, [0], "347-825"],
  [825, [1], "347-825"],
  [825, [0, 1], "347-825"],
  [825, [2], "345-825"],
  [825, [0, 2], ""],
  [735, [0], ""],
  [913, [1], ""],
  [913, [2], ""],
  [913, [3], ""],
  [913, [0, 1], ""],
] as const)(
  "links saved target %i misses %j to the supported pair %s",
  async (target, missed, pair) => {
    const set = im3SkillSets.find((s) => s.prerequisiteTarget === target)!;
    const id = set.id;
    const forms = [0, 1, 2];
    history.mockResolvedValueOnce(
      forms.map((form) => {
        const answers = set
          .make(form)
          .fields.map(([, key, options], index) =>
            missed.some((i) => i === index)
              ? (options?.find((v) => v !== key) ?? "999")
              : String(key),
          );
        const { correct } = checkProblem(id, form, answers)!;
        return { id, form, answers, correct, attemptId: String(form), submittedAt: form };
      }),
    );
    const { container } = render(await page(id, 0));
    expect(
      Array.from(container.querySelectorAll("details a"), (a) => a.getAttribute("href")),
    ).toEqual(
      forms.map(
        (form) =>
          `/student/im3/prerequisites?skill=${id}&form=${form}${pair ? "&pair=" + pair : ""}`,
      ),
    );
  },
);

it.each([
  [0, ["30", "1/2", "-1/2", "-1"]],
  [1, ["30", "-1/2", "-1/2", "1"]],
  [2, ["30", "-1/2", "1/2", "-1"]],
] as const)(
  "offers only reference angle practice for the isolated miss on form %i",
  async (form, values) => {
    const id = im3SkillSets.find((s) => s.prerequisiteTarget === 913)!.id;
    const answers = [...values];
    const result = checkProblem(id, form, answers)!;
    expect(result.correct).toEqual([false, true, true, true]);
    const attempt = {
      id,
      form,
      answers,
      correct: result.correct,
      attemptId: "saved",
      submittedAt: 1,
    };
    vi.stubGlobal("fetch", async () => Response.json({ ...result, submittedAt: 1 }));
    for (const restored of [false, true]) {
      history.mockResolvedValueOnce(restored ? [attempt] : []);
      const view = render(await page(id, form));
      const question = within(view.container.querySelector("form")!);
      const fields = question.getAllByRole("textbox");
      if (!restored) {
        expect(question.queryByRole("link")).toBeNull();
        answers.forEach((value, i) => fireEvent.change(fields[i], { target: { value } }));
        fireEvent.click(question.getByRole("button", { name: "Check answers" }));
      }
      await question.findByText(/Partly correct/);
      fireEvent.click(view.container.querySelector("details summary")!);
      const links = screen.getAllByRole("link", { name: /reference angle.*new tab/i });
      expect(links).toHaveLength(2);
      for (const link of links) {
        expect(link).toHaveAttribute(
          "href",
          `/student/im3/practice/skills?skill=math.us-hs.skill.find-a-reference-angle&form=${form}`,
        );
        expect(link).toHaveAttribute("target", "_blank");
        expect(link).toHaveAttribute("rel", "noopener noreferrer");
      }
      expect(question.getByText(/return to the original tab/i)).toBeVisible();
      expect(view.container.querySelector('a[href*="prerequisites"]')).toBeNull();
      expect(fields[0]).toHaveValue("30");
      fireEvent.change(fields[0], { target: { value: "60" } });
      expect(question.queryByRole("link")).toBeNull();
      view.unmount();
    }
  },
);

it("targets a live wording error and clears the current link on edit", async () => {
  const id = im3SkillSets.find((s) => s.prerequisiteTarget === 825)!.id;
  history.mockResolvedValue([]);
  vi.stubGlobal("fetch", async () =>
    Response.json({
      ...checkProblem(id, 0, ["Convenience", "Nonmembers may be missed", "Yes"]),
      submittedAt: 1,
    }),
  );
  const view = render(await page(id, 0));
  const form = within(view.container.querySelector("form")!);
  fireEvent.click(form.getByRole("radio", { name: "Convenience" }));
  fireEvent.click(form.getByRole("radio", { name: "Nonmembers may be missed" }));
  const neutral = form.getByRole("combobox", { name: /neutral/ });
  fireEvent.change(neutral, { target: { value: "Yes" } });
  fireEvent.click(form.getByRole("button", { name: "Check answers" }));
  expect(await form.findByRole("link")).toHaveAttribute(
    "href",
    `/student/im3/prerequisites?skill=${id}&form=0&pair=345-825`,
  );
  fireEvent.change(neutral, { target: { value: "No" } });
  expect(form.queryByRole("link")).toBeNull();
  expect(screen.getByText("Recent practice")).toBeDefined();
});

it("starts a new practice view when the learner or question changes", async () => {
  const id = im3SkillSets.find((s) => s.prerequisiteTarget === 825)!.id;
  history
    .mockResolvedValueOnce([
      {
        id,
        form: 0,
        answers: ["Convenience", "Nonmembers may be missed", "Yes"],
        correct: [true, true, false],
        attemptId: "first",
        submittedAt: 1,
      },
    ])
    .mockResolvedValue([]);
  const view = render(await page(id, 0));
  expect(screen.getByText("Recent practice")).toBeDefined();
  const method = screen.getByRole("group", { name: "Sampling method" });
  fireEvent.click(within(method).getByRole("radio", { name: "Convenience" }));
  expect(within(method).getByRole("radio", { name: "Convenience" })).toBeChecked();
  student = "second";
  view.rerender(await page(id, 0));
  expect(screen.queryByText("Recent practice")).toBeNull();
  const fresh = screen.getByRole("group", { name: "Sampling method" });
  expect(within(fresh).queryByRole("radio", { checked: true })).toBeNull();
  view.rerender(await page(id, 2));
  expect(history).toHaveBeenLastCalledWith("history", {
    userId: "second",
    question: { id, form: 2 },
  });
  expect(screen.getByRole("button", { name: "Question 3" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});
