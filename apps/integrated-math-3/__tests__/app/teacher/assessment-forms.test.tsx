import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import Page from "@/app/teacher/assessments/page";
import { getModuleConfig } from "@/lib/practice-tests/modules";
import checks from "@/curriculum/independent-skill-checks.json";
import items from "@/curriculum/assessment-forms.json";

const session = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: session }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw Error("not found");
  },
}));
const page = (params: { block?: string; form?: string; view?: string } = {}) =>
  Page({ searchParams: Promise.resolve(params) });
const sections = ["Fluency", "Conceptual reasoning", "Modeling and application"];
const days = [24, 18, 16, 21, 18, 20, 21, 18, 24];
it("requires a staff session for all assessment views", async () => {
  for (const params of [
    {},
    { block: "1", form: "initial" },
    { block: "9", form: "retake", view: "key" },
  ]) {
    session.mockRejectedValueOnce(Error("staff only"));
    await expect(page(params)).rejects.toThrow("staff only");
  }
  expect(session).toHaveBeenCalledWith("/auth/login", "/student/dashboard");
});
it("rejects invalid forms and module numbers", async () => {
  for (const p of [
    { block: "10", form: "initial" },
    { block: "01", form: "initial" },
    { block: "3", form: "answers" },
    { block: "1", form: "initial", view: "both" },
  ]) {
    await expect(page(p)).rejects.toThrow("not found");
  }
});
it("shows the nine module tests without the questions or keys", async () => {
  render(await page());
  expect(screen.getByRole("link", { name: "Teacher dashboard" })).toHaveAttribute(
    "href",
    "/teacher/dashboard",
  );
  expect(screen.getByRole("heading", { level: 1, name: "Tests and retakes" })).toBeVisible();
  expect(screen.getAllByRole("link", { name: /Retake for/ })).toHaveLength(9);
  expect(screen.getByText(/Review each draft before use/)).toBeVisible();
  const guidance = screen.getByText("Timing and scoring").closest("details")!;
  expect(guidance.open).toBe(false);
  expect(guidance).toHaveTextContent("85%");
  expect(guidance).toHaveTextContent("Record the two scores separately");
  expect(guidance).toHaveTextContent("Check individual skills before you report mastery");
  const first = screen.getByRole("heading", { name: /^Block 1 ·/ }).closest("section")!;
  expect(first.closest("details")).toBeNull();
  expect(first.querySelectorAll("a")).toHaveLength(2);
  expect(document.body.textContent).toMatch(/remediation/i);
  for (const pair of Object.values(items)) {
    for (const form of [pair.initial, pair.retake]) {
      expect(document.body.textContent).not.toContain(form.prompt);
      expect(document.body.textContent).not.toContain(form.solution);
    }
  }
});
it("covers all 105 primary and embedded objectives across practice and both written forms", () => {
  const scheduled = new Map<string, string>();
  const embedded = new Set<string>();
  const covered = new Set<string>();
  const prompts = new Set<string>();
  const testLessons = new Set<string>();
  for (const [i, day] of days.entries()) {
    const n = i + 1;
    const source = JSON.parse(
      readFileSync("curriculum/implementation/class-period-packages/module-" + n + ".json", "utf8"),
    );
    expect(source.periods[day - 1].dayType).toBe("test");
    for (const p of source.periods)
      if (p.dayType === "instruction") {
        const slug = "module-" + p.sourceLesson.replace("-", "-lesson-");
        if (scheduled.has(p.objectiveCode)) expect(scheduled.get(p.objectiveCode)).toBe(slug);
        scheduled.set(p.objectiveCode, slug);
        for (const code of p.embeddedObjectives) embedded.add(code);
      }
    for (const q of getModuleConfig(n)!.questions)
      for (const code of q.objectiveTags) covered.add(code);
  }
  for (const [slug, pair] of Object.entries(items)) {
    const lesson = slug.split("-").slice(0, 4).join("-");
    testLessons.add(lesson);
    expect(scheduled.get(pair.objective), slug).toBe(lesson);
    expect(sections).toContain(pair.section);
    covered.add(pair.objective);
    for (const form of [pair.initial, pair.retake]) {
      expect(form.criteria.match(/1 point for/gi)).toHaveLength(2);
      expect(form.solution.length).toBeGreaterThan(18);
      expect(form.prompt).not.toContain(form.solution);
      prompts.add(form.prompt);
    }
  }
  expect(scheduled.size).toBe(100);
  expect(testLessons.size).toBe(52);
  expect(covered).toEqual(new Set([...scheduled.keys(), ...embedded]));
  expect(covered.size).toBe(105);
  expect(prompts.size).toBe(134);
});
it.each(days.map((d, i) => [i + 1, d]))(
  "separates questions and worked keys for Module %i",
  async (n, d) => {
    const pairs = Object.entries(items).filter(([slug]) => slug.startsWith("module-" + n + "-"));
    for (const form of ["initial", "retake"] as const) {
      for (const view of ["questions", "key"]) {
        const { container, unmount } = render(await page({ block: String(n), form, view }));
        expect(screen.getByRole("link", { name: "Tests and retakes" })).toHaveAttribute(
          "href",
          "/teacher/assessments",
        );
        const article = container.querySelector("article")!;
        expect(article).toHaveTextContent("Module " + n + " · Day " + d);
        expect(article).toHaveTextContent(pairs.length * 2 + " points");
        expect([...article.querySelectorAll("h2")].map((h) => h.textContent)).toEqual(sections);
        expect(article.querySelectorAll("li")).toHaveLength(pairs.length);
        let next = 1;
        for (const list of article.querySelectorAll("ol")) {
          expect(list.start).toBe(next);
          next += list.children.length;
        }
        for (const [slug, pair] of pairs) {
          const problem = pair[form];
          const section = [...article.querySelectorAll("section")].find(
            (s) => s.querySelector("h2")?.textContent === pair.section,
          )!;
          const li = [...section.querySelectorAll("li")].find((el) =>
            el.textContent?.includes(problem.prompt),
          )!;
          if (view === "questions") expect(li.textContent).toBe(problem.prompt);
          else {
            expect(li.textContent).toContain("Lesson " + n + "." + slug.split("-")[3]);
            expect(li.textContent).toContain("Objective " + pair.objective);
            const check = checks[pair.objective as keyof typeof checks];
            const reference = slug.split("-").slice(0, 4).join("-");
            const link = li.querySelector("a")!;
            expect(link).toHaveAttribute(
              "href",
              check
                ? "/teacher/assessments?standard=" + pair.objective + "&view=key"
                : "/teacher/lesson/" + reference,
            );
            expect(link).toHaveTextContent(check ? check.title : "Preview Lesson");
            expect(link.closest(".print\\:hidden")).not.toBeNull();
            expect(li.textContent).toContain(problem.criteria);
            expect(li.textContent).toContain(problem.solution);
          }
          expect(article.textContent).not.toContain(
            pair[form === "initial" ? "retake" : "initial"].prompt,
          );
        }
        unmount();
      }
    }
  },
);

it("asks for the actual graph and factoring evidence on both forms", () => {
  for (const form of ["initial", "retake"] as const) {
    const graph = items["module-2-lesson-2"][form];
    expect(graph.prompt).toMatch(/graph.*estimate.*zero/i);
    expect(graph.criteria).toContain(form === "initial" ? "2.2" : "−2.8");
    expect(items["module-3-lesson-2"][form].prompt).toMatch(/factor/i);
    expect(items["module-5-lesson-2"][form].criteria).toMatch(/equivalent/);
    expect(items["module-9-lesson-5"][form].prompt).toMatch(/sketch/i);
    expect(items["module-9-lesson-5"][form].criteria).toContain("branches");
  }
});

it("distinguishes counts from measurements and requires a fresh margin on the retake", () => {
  for (const form of ["initial", "retake"] as const) {
    const classification = items["module-8-lesson-4-8f"][form];
    expect(classification.criteria).toMatch(/discrete.*continuous/);
    expect(items["module-8-lesson-1-8b"][form].criteria).toMatch(/causal/);
  }
  const { initial, retake } = items["module-8-lesson-5"];
  expect(initial.solution).toContain("0.0392");
  const margin = 1.96 * Math.sqrt((0.2 * 0.8) / 1600);
  expect(retake.solution).toContain(margin.toFixed(4));
  for (const value of [0.2 - margin, 0.2 + margin])
    expect(retake.solution).toContain((100 * value).toFixed(2) + "%");
});

it("keeps the exponential equation independent of the growth inequality", () => {
  for (const form of ["initial", "retake"] as const) {
    const equation = items["module-6-lesson-4"][form];
    const inequality = items["module-6-lesson-5-6i"][form];
    const [start, rate, end] = equation.prompt.match(/\d+(?:\.\d+)?/g)!.map(Number);
    const [area, percent, target] = inequality.prompt.match(/\d+(?:\.\d+)?/g)!.map(Number);
    expect(rate).not.toBe(percent / 100);
    expect(end / start).not.toBe(target / area);
    const ratio = form === "initial" ? "5/2" : "2";
    expect(end / start).toBe(form === "initial" ? 2.5 : 2);
    const answer = 1 / rate + " ln(" + ratio + ")";
    expect(equation.solution).toContain(answer);
    expect(equation.criteria).toContain(answer);
  }
});
