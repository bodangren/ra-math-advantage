import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import Page from "@/app/teacher/assessments/page";
import { getModuleConfig } from "@/lib/practice-tests/modules";
import checks from "@/curriculum/im3/independent-skill-checks.json";
import items from "@/curriculum/im3/assessment-forms.json";
import methodChecks from "@/curriculum/im3/assessment-methods.json";

const session = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: session }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw Error("not found");
  },
}));
const page = (params: { block?: string; form?: string; view?: string; standard?: string } = {}) =>
  Page({ searchParams: Promise.resolve(params) });
const related: Record<string, string> = {
  "1b": "F-IF.B.6",
  "1f": "1.3-6",
  "1m": "1.5-9",
  "1o": "1.6-5",
  "2b": "A-APR.B.3",
  "2f": "2.3-7",
  "3d": "A-APR.C.4",
  "3f": "A-APR.B.2",
  "4l": "A-REI.A.2",
  "5b": "F-IF.C.7e",
  "5g": "A-SSE.B.4",
  "6h": "F-LE.A.4",
  "7c": "7.2-2",
  "7e": "7.3-1",
  "8b": "S-IC.B.3",
  "8i": "8.5-1",
  "8j": "8.5-4",
  "9i": "F-TF.B.5",
};
const sections = ["Fluency", "Conceptual reasoning", "Modeling and application"];
const returnChecks: Record<string, Record<"initial" | "retake", [string, string]>> = {
  "2f": {
    initial: ["IM2 11.3", "2x³ + x² − 15x"],
    retake: ["IM2 11.3", "3x³ + 2x² − 8x"],
  },
  "4l": {
    initial: ["√49 = 7", "√25 = 5"],
    retake: ["√81 = 9", "√16 = 4"],
  },
  "5e": {
    initial: ["IM2 10.1", "8x − 4 − (5x − 6) = 3x + 2"],
    retake: ["IM2 10.2", "9x − 6 − (4x − 9) = 5x + 3"],
  },
  "6h": {
    initial: ["ln(7)", "4 ln(3)"],
    retake: ["ln(11)", "5 ln(5/2)"],
  },
  "7e": {
    initial: ["10/(−1)", "quadrants I and III"],
    retake: ["−12/(−2)", "quadrants II and IV"],
  },
  "7j": {
    initial: ["half the time", "16 minutes"],
    retake: ["three times", "11 minutes"],
  },
  "8c": {
    initial: ["successful spins", "10 percentage points lower"],
    retake: ["total spins", "12 percentage points lower"],
  },
  "8i": {
    initial: ["standard error", "45.53 to 48.47 mL"],
    retake: ["standard error", "128.08 to 135.92 g"],
  },
  "8j": {
    initial: ["sample proportion", "45.1% to 54.9%"],
    retake: ["sample proportion", "60.864% to 67.136%"],
  },
  "9b": {
    initial: ["IM2 5.2", "24(5π/12) = 10π cm"],
    retake: ["IM2 5.2", "27(8π/9) = 24π cm"],
  },
};
const days = [24, 18, 16, 21, 18, 20, 21, 18, 24];
it("requires a staff session for all assessment views", async () => {
  for (const params of [
    {},
    { block: "1", form: "initial" },
    { block: "9", form: "retake", view: "key" },
    { standard: "1h", view: "key" },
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
  const guidance = screen.getByText("Timing and checking").closest("details")!;
  expect(guidance.open).toBe(false);
  expect(guidance).toHaveTextContent("The test gives no grade");
  expect(guidance).toHaveTextContent(
    "Record each item as correct, partly correct or not correct yet",
  );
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
it("opens a student question by module and objective without opening a test key", async () => {
  const { container } = render(await page());
  const index = container.querySelector("#method-checks")!;
  expect(index).toBeInTheDocument();
  expect(index.querySelectorAll("details")).toHaveLength(9);
  expect(index.querySelectorAll("a")).toHaveLength(67);
  expect(index.querySelector("a[href*='view=key']")).toBeNull();
  for (const [slug, pair] of Object.entries(items)) {
    const code = pair.objective;
    const link = index.querySelector(
      'a[href="/teacher/assessments?standard=' + (related[code] ?? code) + '"]',
    )!;
    expect(link).toHaveTextContent("Objective " + code + " ·");
    const group = link.closest("details")!;
    expect(group.open).toBe(false);
    expect(group.querySelector("summary")).toHaveTextContent("Module " + slug.split("-")[1]);
    expect(index.textContent).not.toContain(pair.initial.solution);
    expect(index.textContent).not.toContain(pair.retake.solution);
    if ("followUp" in pair) expect(link.closest("li")).toHaveTextContent(pair.followUp.focus);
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
      readFileSync(
        "curriculum/im3/implementation/class-period-packages/module-" + n + ".json",
        "utf8",
      ),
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
        expect(article).toHaveTextContent(pairs.length + " questions");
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
          const expected = returnChecks[pair.objective]?.[form];
          if (expected) {
            if (!("check" in problem)) throw Error("Missing earlier step for " + pair.objective);
            const { earlier, prompt, solution } = problem.check;
            expect(earlier).toContain(expected[0]);
            expect(solution).toContain(expected[1]);
            expect(prompt).not.toBe(problem.prompt);
            for (const text of [
              "Check the earlier step",
              earlier,
              "Return to the method",
              prompt,
              "Expected reasoning",
              solution,
            ]) {
              if (view === "key") expect(li.textContent).toContain(text);
              else expect(article.textContent).not.toContain(text);
            }
            const other = pair[form === "initial" ? "retake" : "initial"];
            if ("check" in other) expect(article.textContent).not.toContain(other.check.prompt);
          }
          if (view === "questions") expect(li.textContent).toBe(problem.prompt);
          else {
            expect(li.textContent).toContain("Lesson " + n + "." + slug.split("-")[3]);
            expect(li.textContent).toContain("Objective " + pair.objective);
            const check = checks[pair.objective as keyof typeof checks];
            const reference = slug.split("-").slice(0, 4).join("-");
            const link = li.querySelector("a")!;
            expect(link).toHaveAttribute(
              "href",
              "/teacher/assessments?standard=" +
                (related[pair.objective] ?? pair.objective) +
                "&view=key",
            );
            expect(link).toHaveTextContent(check ? check.title : "Check");
            if (related[pair.objective]) expect(link).toHaveTextContent("Check one step");
            if (!check)
              expect(
                li.querySelector('a[href="/teacher/im3/lesson/' + reference + '"]'),
              ).toHaveTextContent("Preview Lesson");
            expect(link.closest(".print\\:hidden")).not.toBeNull();
            expect(li.textContent).toContain(
              problem.criteria.replace(/1 point for /gi, "Check for "),
            );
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

it("requires the product and bottom rows before accepting a synthetic calculation", () => {
  for (const [slug, form, products, bottom] of [
    ["module-2-lesson-4", "initial", "6, 18, 33", "2, 6, 11, 37"],
    ["module-2-lesson-4", "retake", "−6, 12, −14", "3, −6, 7, −12"],
    ["module-3-lesson-4-3e", "initial", "3, −9, 15", "−1, 3, −5, 8"],
    ["module-3-lesson-4-3e", "retake", "4, −8, 6", "−2, 4, −3, 12"],
  ] as const) {
    const question = items[slug][form];
    expect(question.prompt).toMatch(/coefficient.*product.*bottom/);
    expect(question.criteria).toMatch(/product.*bottom/);
    expect(question.solution).toContain(products);
    expect(question.solution).toContain(bottom);
  }
  for (const method of [methodChecks["2h"], methodChecks["3e"]]) {
    expect(method.criteria).toMatch(/product.*bottom/);
    for (const { prompt } of [method.entry, method.return, method.confirmation]) {
      expect(prompt).toMatch(/coefficient.*product.*bottom/);
    }
  }
});

it("asks for the polynomial and rational methods that the key requires", () => {
  expect(methodChecks["1t"].criteria).toContain("either order");
  expect(methodChecks["3c"].return.prompt).toMatch(/factor.*quadratic/i);
  const division = items["module-7-lesson-1"];
  const method = methodChecks["7b"];
  for (const task of [
    division.initial,
    division.retake,
    method.entry,
    method.return,
    method.confirmation,
  ]) {
    expect(task.prompt).toMatch(/multiply.*reciprocal/i);
  }
  const reduction = methodChecks["7d"].return;
  expect(reduction.prompt).toMatch(/original.*t = 0/);
  expect(reduction.prompt).toMatch(/clear.*denominators/);
  expect(reduction.solution).toContain("−9/2");
  expect(reduction.solution).toContain("Exclude both 0 and −2/3");
});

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

it("provides a private earlier check and three new questions for each uncovered method", async () => {
  const existing = new Set<string>();
  for (const pair of Object.values(items)) {
    existing.add(pair.initial.prompt);
    existing.add(pair.retake.prompt);
  }
  const methods = JSON.parse(readFileSync("curriculum/im3/assessment-methods.json", "utf8"));
  const missing = Object.entries(items).filter(
    ([, { objective }]) => !Object.hasOwn(related, objective) && !Object.hasOwn(checks, objective),
  );
  expect(Object.keys(methods).sort()).toEqual(missing.map(([, pair]) => pair.objective).sort());
  expect(missing).toHaveLength(41);
  for (const [slug, { objective }] of missing) {
    const method = methods[objective];
    const [, unit, , lesson] = slug.split("-");
    expect(method.lesson, objective).toEqual("IM3 " + unit + "." + lesson);
    expect(method.row).toBeUndefined();
    for (const text of [method.check, method.help, method.criteria])
      expect(text.trim().length, objective).toBeGreaterThan(14);
    expect(existing.has(method.check), objective).toBe(false);
    existing.add(method.check);
    for (const form of ["entry", "return", "confirmation"]) {
      const { prompt, solution } = method[form];
      expect(existing.has(prompt), objective).toBe(false);
      existing.add(prompt);
      expect(prompt.length, objective).toBeGreaterThan(20);
      expect(solution.length, objective).toBeGreaterThan(14);
      const copy = render(await page({ standard: objective, form }));
      expect(copy.container.textContent).toContain(prompt);
      for (const secret of [
        solution,
        method.check,
        method.help,
        method.criteria.replace(/1 point for /gi, "Check for "),
      ])
        expect(copy.container.textContent, objective).not.toContain(secret);
      copy.unmount();
      const key = render(await page({ standard: objective, form, view: "key" }));
      for (const text of [
        prompt,
        solution,
        method.criteria.replace(/1 point for /gi, "Check for "),
        method.check,
        method.help,
      ])
        expect(key.container.textContent, objective).toContain(text);
      expect(key.container.textContent).not.toMatch(/withdrawal|on hold/i);
      if (form === "confirmation")
        expect(key.container.textContent).toMatch(/no automatic credit/i);
      key.unmount();
    }
  }
}, 20000);

it("opens the selected part of an existing check without changing its credit limits", async () => {
  for (const standard of new Set(Object.values(related))) {
    for (const form of ["entry", "return", "confirmation"]) {
      const key = render(await page({ standard, form, view: "key" }));
      expect(key.container.textContent).toContain("Check one step");
      if (standard.includes("-") && /^\d/.test(standard))
        expect(key.container.textContent).toContain("This written check is for practice only.");
      key.unmount();
    }
  }
});

it("requires the discriminant to distinguish rational and irrational roots", () => {
  const pair = items["module-1-lesson-6"];
  for (const form of ["initial", "retake"] as const) {
    const { prompt, solution, criteria } = pair[form];
    const [a, b, c] = prompt.match(/\d+/g)!.map(Number);
    const d = b * b - 4 * a * c;
    expect(d).toBeGreaterThan(0);
    expect(Number.isInteger(Math.sqrt(d))).toBe(form === "retake");
    const roots = form === "initial" ? "irrational real roots" : "rational real roots";
    expect(solution).toContain("= " + d + ".");
    expect(solution).toContain("distinct " + roots);
    expect(criteria).toContain("two " + roots);
  }
});

it.each(["initial", "retake"] as const)("requires the population mean on the %s form", (form) => {
  const task = items["module-8-lesson-3"][form];
  const data = task.prompt.match(/\d+/g)!.map(Number);
  expect(data).toHaveLength(4);
  const [a, b, c, d] = [...data].sort((x, y) => x - y);
  const mean = (a + b + c + d) / 4;
  expect(mean).not.toBe((b + c) / 2);
  expect(mean).not.toBe((a + d) / 2);
  const squares = data.map((value) => (value - mean) ** 2);
  const sum = squares.reduce((total, x) => total + x, 0);
  expect(task.solution).toContain(mean * 4 + "/4 = " + mean + " cm");
  expect(task.solution).toContain(squares.join(", "));
  expect(task.solution).toContain("√(" + sum + "/4) = " + Math.sqrt(sum / 4) + " cm");
  expect(task.criteria).toContain("dividing by 4");
});

it.each(["initial", "retake"] as const)(
  "distinguishes a full cycle from half a cycle on the %s form",
  (form) => {
    const task = items["module-9-lesson-3"][form];
    const [midline, amplitude, scale, time] = task.prompt.match(/\d+/g)!.map(Number);
    const period = 2 * scale;
    const wave = task.prompt.includes("cos") ? Math.cos : Math.sin;
    const value = (t: number) => midline + amplitude * wave((Math.PI * t) / scale);
    const answer = Math.round(value(time) * 100) / 100;
    expect(value(time % scale)).not.toBeCloseTo(answer);
    expect(time % period).not.toBeCloseTo(answer);
    expect(value(time % period)).toBeCloseTo(answer);
    expect(task.solution).toContain("= " + period + " seconds");
    expect(task.solution).toContain("= " + answer + " units");
    expect(task.criteria).toContain("reducing to " + (time % period) + " seconds");
  },
);

it.each(["initial", "retake"] as const)("requires tangent periodicity on the %s form", (form) => {
  const task = items["module-9-lesson-7"][form];
  const [n, d] = task.prompt.match(/\d+/g)!.map(Number);
  const angle = (Math.PI * n) / d;
  const principal = Math.atan(Math.tan(angle));
  expect(Math.abs(principal)).toBeLessThan(Math.PI / 2);
  expect(angle - principal).toBeCloseTo(Math.PI);
  const answer = (principal < 0 ? "−" : "") + "π/" + d;
  expect(Math.abs(principal)).toBeCloseTo(Math.PI / d);
  expect(task.solution).toContain("Subtract π to get " + answer);
  expect(task.criteria).toContain(answer);
});

it("requires a maximum on the quadratic retake and a new maximum after help", () => {
  expect(items["module-1-lesson-1"].initial.criteria).toContain("y ≥ −4");
  for (const [question, axis, radius] of [
    [items["module-1-lesson-1"].retake, -4, 3],
    [methodChecks["1a"].return, -5, 4],
  ] as const) {
    const show = (n: number) => String(n).replace("-", "−");
    expect(question.prompt).toContain("−x² − " + -2 * axis + "x − " + (axis ** 2 - radius ** 2));
    expect(question.solution).toContain("(" + show(axis - radius) + ", 0)");
    expect(question.solution).toContain("(" + show(axis + radius) + ", 0)");
    expect(question.solution).toContain("(" + show(axis) + ", " + radius ** 2 + ")");
    expect(question.solution).toContain("y ≤ " + radius ** 2);
  }
  expect(items["module-1-lesson-1"].retake.criteria).toMatch(/maximum.*y ≤ 9/);
  expect(methodChecks["1a"].criteria).toMatch(/minimum.*maximum/);
});

it("checks the other inverse branch and both domains on the retake", () => {
  const { retake } = items["module-4-lesson-2"];
  expect(retake.prompt).toContain("(x − 3)² + 2 for x ≤ 3");
  expect(retake.prompt).toContain("3 − √(x − 2) for x ≥ 2");
  expect(retake.solution).toContain("3 − |x − 3|");
  expect(retake.criteria).toMatch(/x ≥ 2.*x ≤ 3/);
});

it.each([
  ["initial", 32, 2, -7, 4],
  ["retake", 19, -1, -3, 6],
] as const)(
  "requires new candidate roots for the %s radical follow-up",
  (form, k, b, bad, good) => {
    const { check, solution } = items["module-4-lesson-6"][form];
    expect(check.prompt).toContain("√(x + " + k + ") = x " + (b > 0 ? "+ " : "− ") + Math.abs(b));
    for (const x of [bad, good]) {
      expect(x + k).toBe((x + b) ** 2);
      expect(Math.sqrt(x + k) === x + b).toBe(x === good);
    }
    expect(check.solution).toContain("At −" + Math.abs(bad));
    expect(check.solution).toContain("Only " + good + " works");
    expect(solution).not.toContain("Only " + good + " works");
  },
);

it("requires model selection across all three families at equal input steps", () => {
  const pair = items["module-5-lesson-5"];
  expect(pair.initial.solution).toContain("quadratic model");
  expect(pair.retake.prompt).toContain("3, 6, 12, 24 and 48");
  expect(pair.retake.criteria).toMatch(/exponential.*ratio.*96/);
  expect(methodChecks["5h"].return.solution).toMatch(/linear.*49 millimeters/);
  expect(methodChecks["5h"].confirmation.solution).toMatch(/exponential.*8 grams/);
  expect(methodChecks["5h"].criteria).toContain("ratios");
});

it("separates the selection method from incomplete population coverage", () => {
  const pair = items["module-8-lesson-1"];
  expect(pair.initial.criteria).toContain("convenience");
  expect(pair.retake.prompt).toMatch(/random.*registered/);
  expect(pair.retake.criteria).toMatch(/random.*unregistered/);
});

it("requires a different direction and gap on the spinner follow-up", () => {
  const { check } = items["module-8-lesson-2"].initial;
  expect(check.prompt).toContain("36 times in 120");
  expect(check.solution).toContain("36/120 = 30%");
  expect(check.solution).toContain(
    Math.round(100 * (4 / 10 - 36 / 120)) + " percentage points lower",
  );
});

it("requires the two unequal normal areas and a fresh distribution on the retake", () => {
  const band = items["module-8-lesson-4"].retake;
  expect(band.prompt).toContain("820 and 865");
  const percent = (95 + 68) / 2;
  expect(band.solution).toContain(percent + "%");
  expect(band.criteria).toContain(String(percent * 8) + " parcels");
  const count = items["module-8-lesson-4-8f"].retake;
  expect(count.prompt).toMatch(/0, 1, 2 or 4.*0.40, 0.30, 0.20 and 0.10/);
  expect(count.solution).toContain("four possible values");
  expect(count.criteria).toContain((1 * 0.3 + 2 * 0.2 + 4 * 0.1).toFixed(1));
});
