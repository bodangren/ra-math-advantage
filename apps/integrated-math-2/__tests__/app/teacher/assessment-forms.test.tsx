import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Page from "@/app/teacher/assessments/page";
import lessons from "../../../curriculum/lessons.json";
import calendar from "../../../curriculum/calendar.json";
import items from "../../../curriculum/assessment-forms.json";
import standardReview from "../../../curriculum/standard-review.json";
import paper from "../../../curriculum/independent-paper.json";
import review from "../../../curriculum/checkpoint-review.json";
import questions from "../../../curriculum/questions.json";
import standardChecks from "../../../curriculum/standard-checks.json";

const session = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: session }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw Error("not found");
  },
}));
const page = (
  params: {
    checkpoint?: string;
    standard?: string;
    block?: string;
    form?: string;
    view?: string;
  } = {},
) => Page({ searchParams: Promise.resolve(params) });
beforeEach(() => {
  vi.resetAllMocks();
  session.mockResolvedValue({ role: "teacher" });
});
const tests = calendar.periods.filter((day) => day.dayType === "test");
type Key = keyof typeof questions;
it("protects every form and key before selecting content", async () => {
  for (const view of ["questions", "key"]) {
    session.mockRejectedValueOnce(Error("teacher required"));
    await expect(page({ block: "1", form: "initial", view })).rejects.toThrow("teacher required");
  }
  expect(session).toHaveBeenCalledWith("/teacher/assessments");
});
it("shows exactly two separate draft forms per test day without rendering questions or keys", async () => {
  render(await page());
  expect(screen.getByRole("link", { name: "My classes" })).toHaveAttribute(
    "href",
    "/teacher/dashboard",
  );
  expect(screen.getByRole("heading", { level: 1, name: "Tests and retakes" })).toBeVisible();
  expect(screen.getAllByRole("heading", { level: 2, name: /^Block / })).toHaveLength(9);
  expect(screen.getAllByRole("link", { name: /Initial test for Block/ })).toHaveLength(9);
  expect(screen.getAllByRole("link", { name: /Retake for Block/ })).toHaveLength(9);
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
  for (const item of Object.values(items))
    for (const form of Object.values(item))
      expect(document.body.textContent).not.toContain(form.prompt);
});
it.each([
  { block: "10" },
  { block: "0" },
  { block: "01" },
  { block: "2", form: "__proto__" },
  { block: "2", view: "answers" },
  { form: "initial" },
])("refuses an unknown form %j", async (params) => {
  await expect(page(params)).rejects.toThrow("not found");
});
const separateChecks: Partial<Record<Key, Record<"initial" | "retake", string[]>>> = {
  "module-2-lesson-2": {
    initial: ["parallelogram EFGH", "4x − 3 = 2x + 9", "2(21 + 7) = 56 cm"],
    retake: ["parallelogram PQRS", "5n + 1 = 2n + 13", "2(21 + 10) = 62 cm"],
  },
  "module-2-lesson-3": {
    initial: ["E(−4, 3)", "6 right and 2 down", "EF and HG are parallel and equal"],
    retake: ["J(−5, −3)", "3 right and 4 up", "JK and ML are parallel and equal"],
  },
  "module-2-lesson-4": {
    initial: ["rectangle EFGH", "side-angle-side", "EG = FH"],
    retake: ["rectangle PQRS", "side-angle-side", "PR = QS"],
  },
  "module-2-lesson-5": {
    initial: ["rhombus EFGH", "EG bisects", "180° − 64° = 116°"],
    retake: ["rhombus JKLM", "JL bisects", "180° − 114° = 66°"],
  },
  "module-2-lesson-6": {
    initial: ["kite EFGH", "side-side-side", "(360° − 98° − 108°)/2 = 77°"],
    retake: ["kite JKLM", "side-side-side", "(360° − 80° − 104°)/2 = 88°"],
  },
  "module-4-lesson-3": {
    initial: ["E(−5, 2, −1)", "(3, −2, 4)", "F = (1, −2, 7)"],
    retake: ["Q(6, −2, 5)", "(−5, −1, −4)", "P = (−4, −4, −3)"],
  },
  "module-4-lesson-5": {
    initial: ["tan E = 7/24", "FG/48 = 7/24", "FG = 14 cm"],
    retake: ["tan L = 12/5", "JK/15 = 12/5", "JK = 36 cm"],
  },
  "module-4-lesson-6": {
    initial: ["10 m and 14 m", "10 × 14 × sin 30°", "35 m²"],
    retake: ["16 m and 11 m", "16 × 11 × sin 45°", "44√2 m²"],
  },
  "module-5-lesson-2": {
    initial: ["9π cm", "9π/12 = 3π/4", "135°"],
    retake: ["8π m", "8π/12 = 2π/3", "120°"],
  },
  "module-5-lesson-3": {
    initial: ["chords EF and GH", "5t − 4 = 3t + 8", "EF = GH = 26 cm"],
    retake: ["chords JK and LM", "2t + 9 = 5t − 6", "JK = LM = 19 cm"],
  },
  "module-5-lesson-5": {
    initial: ["∠EVF = 63°", "perpendicular", "180° − 63° = 117°"],
    retake: ["∠JWK = 84°", "perpendicular", "180° − 84° = 96°"],
  },
  "module-5-lesson-6": {
    initial: ["∠EXF = 64°", "2 × 64 = 52 + x", "arc GH measures 76°"],
    retake: ["∠PYQ = 74°", "2 × 74 = 56 + x", "arc RS measures 92°"],
  },
  "module-6-lesson-1": {
    initial: ["rhombus has area 84 cm²", "84 = 14d/2", "d = 12 cm"],
    retake: ["rhombus has area 120 cm²", "120 = 12d/2", "d = 20 cm"],
  },
  "module-6-lesson-4": {
    initial: ["slant height 9 cm", "36π cm²", "52π cm²"],
    retake: ["slant height 10 cm", "60π cm²", "96π cm²"],
  },
  "module-6-lesson-7": {
    initial: ["radius 9 m", "486π m³", "810π m³"],
    retake: ["height 10 m", "18π m³", "108π m³"],
  },
  "module-8-lesson-2": {
    initial: ["3x³ − 2x", "p(−x) = −3x³ + 2x = −p(x)", "rotation about the origin"],
    retake: ["x⁴ + 2x²", "q(−x) = x⁴ + 2x² = q(x)", "reflection across the y-axis"],
  },
  "module-8-lesson-4": {
    initial: ["minute 3", "(3, 11)", "(3, 14)", "4 L per minute"],
    retake: ["minute 6", "(6, 34)", "(6, 28)", "5 L per minute"],
  },
  "module-8-lesson-6": {
    initial: ["2x + 1", "open point at (−1, −1)", "closed point at (−1, 4)", "p(−1) = 4"],
    retake: ["6 − x", "open point at (3, 3)", "closed point at (3, −2)", "q(3) = −2"],
  },
  "module-10-lesson-6": {
    initial: ["√12 cm", "√36 + √24", "6 + 2√6"],
    retake: ["√44 cm", "√484 + √132", "22 + 2√33"],
  },
  "module-11-lesson-7": {
    initial: ["25x² − 20x + 4", "−2(5x)(2) = −20x", "(5x − 2)²"],
    retake: ["4t² − 28t + 49", "−2(2t)(7) = −28t", "(2t − 7)²"],
  },
  "module-12-lesson-8": {
    initial: ["7, 14, 28 and 56", "ratio is 2", "7 × 2⁴ = 112"],
    retake: ["4, 12, 36 and 108", "ratio is 3", "4 × 3⁴ = 324"],
  },
};
it("checks one earlier operation with a distinct question and answer on each of 42 keys", () => {
  const answers: Partial<Record<Key, [string, string]>> = {
    "module-2-lesson-2": ["RS = 13 cm", "KL = 17 cm"],
    "module-2-lesson-3": ["3 − (−6) = 9", "−7 − 2 = −9"],
    "module-2-lesson-4": ["side-angle-side", "TU = UT"],
    "module-2-lesson-5": ["2 × 24° = 48°", "2 × 43° = 86°"],
    "module-2-lesson-6": ["148°/2 = 74°", "194°/2 = 97°"],
    "module-4-lesson-3": ["2 × 4 − (−3) = 11", "2 × (−4) − 3 = −11"],
    "module-4-lesson-5": ["tan A = 9/40", "tan B = 20/21"],
    "module-4-lesson-6": ["18 sin 30° = 9 m", "22 sin 60° = 11√3 m"],
    "module-5-lesson-2": ["4π/10 = 2π/5", "π/6 × 180°/π = 30°"],
    "module-5-lesson-3": ["UV = 18 cm", "AB = 22 cm"],
    "module-5-lesson-5": ["∠OTR = 90°", "∠OHS = 90°"],
    "module-5-lesson-6": ["2 × 47° = 94°", "2 × 59° = 118°"],
    "module-6-lesson-1": ["8 × 18/2 = 72 cm²", "2 × 63 = 126 cm²"],
    "module-6-lesson-4": ["π × 8² = 64π cm²", "π × 3² = 9π cm²"],
    "module-6-lesson-7": ["54π/2 = 27π m³", "250π/2 = 125π m³"],
    "module-8-lesson-2": ["(−5)³ = −125", "(−6)² = 36"],
    "module-8-lesson-4": ["(23 − 8)/5 = 3 L", "(39 − 11)/7 = 4 L"],
    "module-8-lesson-6": ["5 < 5 is false", "−3 ≥ −3 is true"],
    "module-10-lesson-6": ["√8 × √5 = √40", "√72 = √36 × √2 = 6√2"],
    "module-11-lesson-7": ["−2(6x)(5) = −60x", "−2(3t)(8) = −48t"],
    "module-12-lesson-8": ["30/6 = 150/30 = 5", "12/2 = 72/12 = 6"],
  };
  const diagnostics = new Set<string>();
  for (const id of Object.keys(items) as Key[]) {
    for (const form of ["initial", "retake"] as const) {
      const task = items[id][form];
      if (!("check" in task)) continue;
      const expected = answers[id]?.[form === "initial" ? 0 : 1];
      const { earlier } = task.check;
      expect(earlier, id).toMatch(/^If .+\? .+/);
      const [question, reason] = earlier.split("? ");
      expect(reason, id).toContain(expected);
      diagnostics.add(question.slice(question.indexOf(". ") + 2));
    }
  }
  expect(diagnostics.size).toBe(42);
});
it("covers all 96 lessons once per form and separates every key from the printed questions", async () => {
  expect(tests).toHaveLength(9);
  const slugs = tests.flatMap((day) => day.sourceLessons ?? []) as Key[];
  expect(slugs).toHaveLength(96);
  expect(Object.keys(items)).toEqual(slugs);
  expect(Object.keys(items).sort()).toEqual(Object.keys(questions).sort());
  const known = new Set(
    slugs.flatMap((s) => [
      questions[s].prompt,
      paper[s].prompt,
      review[s].step.prompt,
      review[s].retry.prompt,
    ]),
  );
  for (const [index, day] of tests.entries()) {
    const block = String(index + 1);
    const ids = day.sourceLessons as Key[];
    expect(ids).toEqual(
      lessons.filter((l) => day.assessmentModules?.includes(l.unitNumber)).map((l) => l.slug),
    );
    for (const form of ["initial", "retake"] as const) {
      for (const view of ["questions", "key"]) {
        const result = render(await page({ block, form, view }));
        if (view === "key") {
          const scoring = screen.getByText(/meets both checks/);
          expect(scoring).toHaveTextContent("Record each item");
          expect(scoring).toHaveTextContent("Use a check only if it tests the missed step.");
          expect(scoring.querySelector("span")).toHaveTextContent("Draft");
          expect(scoring.querySelector("span")).toHaveClass("hidden", "print:inline");
        } else expect(screen.queryByText(/meets both checks/)).toBeNull();
        const list = within(screen.getByRole("list"));
        const rows = list.getAllByRole("listitem");
        expect(rows).toHaveLength(ids.length);
        expect(screen.getByText(new RegExp(ids.length + " questions"))).toBeVisible();
        expect(
          screen.getByText(new RegExp(view === "key" ? "Teacher key" : "Student copy")),
        ).toBeVisible();
        for (const [n, id] of ids.entries()) {
          const task = items[id][form];
          const row = rows[n].textContent!;
          const links = rows[n].querySelectorAll("a[href*='?standard=']");
          const matches = Object.entries(standardReview).filter(
            ([, ref]) =>
              view === "key" &&
              ref.source === form &&
              "module-" + ref.lesson.replace(".", "-lesson-") === id,
          );
          expect(links, id + " " + form + " " + view).toHaveLength(matches.length);
          for (const [i, [code]] of matches.entries()) {
            expect(links[i]).toHaveAttribute(
              "href",
              "/teacher/assessments?standard=" + code + "&form=review&view=key",
            );
            expect(links[i]).toHaveTextContent("Review " + code);
            expect(links[i]).toHaveClass("print:hidden");
          }
          const check = rows[n].querySelector("a[href*='?checkpoint=']");
          const separate = separateChecks[id]?.[form];
          if (separate && "check" in task) {
            expect(check).toBeNull();
            const { earlier, prompt, solution } = task.check;
            for (const part of [
              "Check separately",
              "Check the earlier step",
              earlier,
              "Return to the method",
              prompt,
              solution,
            ]) {
              if (view === "key") expect(row).toContain(part);
              else expect(document.body.textContent).not.toContain(part);
            }
            for (const part of separate) {
              if (view === "key") expect(row).toContain(part);
              else expect(row).not.toContain(part);
            }
            if (view === "key") expect(row.indexOf(earlier)).toBeLessThan(row.indexOf(prompt));
          } else if (view === "questions") expect(check).toBeNull();
          else {
            expect(check).toHaveAttribute(
              "href",
              "/teacher/assessments?checkpoint=" + id + "&view=key",
            );
            expect(check).toHaveTextContent(
              "Compare the Lesson " + id.split("-")[1] + "." + id.split("-")[3] + " checkpoint",
            );
            expect(check).toHaveClass("print:hidden");
          }
          expect(row).toContain(task.prompt);
          expect(row).not.toContain(items[id][form === "initial" ? "retake" : "initial"].prompt);
          if (view === "questions") {
            expect(known.has(task.prompt), id).toBe(false);
            known.add(task.prompt);
            expect(document.body.textContent).not.toContain(task.solution);
            expect(document.body.textContent).not.toContain(
              task.criteria.replace(/1 point for /gi, "Check for "),
            );
          } else {
            expect(row).toContain(id.split("-")[1] + "." + id.split("-")[3]);
            expect(row).toContain(task.solution);
            expect(row).toContain(task.criteria.replace(/1 point for /gi, "Check for "));
            expect(task.solution.trim().length).toBeGreaterThan(15);
            expect(task.criteria.match(/1 point/gi), id).toHaveLength(2);
          }
        }
        result.unmount();
      }
    }
  }
}, 20000);
it("links the assessment index from the teacher dashboard and reserves teacher control", () => {
  const file = readFileSync(resolve(__dirname, "../../../app/teacher/dashboard/page.tsx"), "utf8");
  expect(file).toContain('href="/teacher/assessments"');
  for (const day of tests) expect(day.task).toContain("teacher");
});

it.each(["initial", "retake"] as const)(
  "includes applications in the polygon and trigonometry tests for %s",
  (form) => {
    expect(items["module-2-lesson-1"][form].prompt).toMatch(/path/i);
    expect(items["module-13-lesson-5"][form].prompt).toMatch(/sensor/i);
    expect(items["module-10-lesson-5"][form].criteria).toMatch(/greater than 1/);
  },
);

it("protects teacher references and refuses mixed or invalid standard links", async () => {
  const standard = "A-SSE.A.1b";
  for (const link of [
    { standard, form: "review", view: "key" },
    { standard, form: "confirmation" },
    { standard, view: "key" },
  ]) {
    session.mockRejectedValueOnce(Error("teacher required"));
    await expect(page(link)).rejects.toThrow("teacher required");
  }

  for (const link of [
    { standard: "constructor" },
    { standard: "" },
    { standard, form: "review" },
    { standard, form: "review", view: "questions" },
    { standard, form: "review", view: "key", block: "1" },
    { standard, form: "initial" },
    { standard, block: "1" },
  ])
    await expect(page(link)).rejects.toThrow("not found");
});

it("shows each course reference on its own teacher page with the original question and limits", async () => {
  const data = JSON.parse(
    readFileSync("../../outputs/hs-curriculum-review.html", "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  ) as { map: Record<string, string>[]; skills: Record<string, string>[] };
  const core = data.map.filter((r) => r.Course === "IM2" && r.Scope === "Core");
  expect(core).toHaveLength(62);
  const index = render(await page());
  const section = screen.getByRole("heading", { name: "Common Core checks" }).closest("section")!;
  expect(section.textContent).not.toContain("Where a lesson has no exact skill match");
  expect(section.querySelector("details[open]")).toBeNull();
  expect(section.querySelector("a")!.closest("details")).not.toBeNull();
  expect(section).toHaveTextContent("do not change placement");
  expect(document.querySelector("#checkpoints select")!.closest("details")).toBeNull();
  expect(document.querySelector("#checkpoints details")).toHaveTextContent("another day");
  const links = new Map(
    Array.from(section.querySelectorAll("a"), (a) => [a.getAttribute("href"), a.textContent]),
  );
  const review = JSON.parse(readFileSync("curriculum/standard-review.json", "utf8")) as Record<
    string,
    { lesson: string; source: "paper" | "initial" | "retake"; note: string }
  >;
  expect(Object.keys(review).sort()).toEqual(core.map((r) => r["Common Core"]).sort());
  for (const row of core.filter((r) => r["Course decision"] === "Check objective match")) {
    const code = row["Common Core"];
    const ids = row["Direct skill rows"].split(" | ");
    const objectives = data.skills
      .filter((skill) => ids.includes(String(skill["Review row"])))
      .flatMap((skill) => skill.Objectives.split(" | "))
      .filter((id) => id.startsWith(row.Course + "-"));
    if (objectives.length) {
      expect(
        objectives.some((id) => review[code].note.includes(id)),
        code,
      ).toBe(true);
    } else {
      expect(review[code].note, code).toContain("no school objective");
    }
  }
  for (const [code, ref] of Object.entries(review)) {
    const href = "/teacher/assessments?standard=" + code + "&form=review&view=key";
    expect(links.get(href)).toContain(
      { initial: "Initial test", retake: "Retake", paper: "Independent work" }[ref.source],
    );
    expect(links.get(href)).toContain("Extra checks");
    expect(section.textContent).not.toContain(ref.note);
  }
  index.unmount();
  for (const [standard, ref] of Object.entries(review)) {
    expect(["initial", "retake", "paper"]).toContain(ref.source);
    const slug = ("module-" + ref.lesson.replace(".", "-lesson-")) as Key;
    const task = ref.source === "paper" ? paper[slug] : items[slug][ref.source];
    expect(task, standard).toBeTruthy();
    const copy = render(await page({ standard, form: "review", view: "key" }));
    const text = copy.container.querySelector("article")!.textContent!;
    for (const part of [
      standard,
      ref.lesson,
      task.prompt,
      task.solution,
      task.criteria.replace(/1 point for /gi, "Check for "),
      ref.note,
      "Teacher review",
    ])
      expect(text, standard).toContain(part);
    expect(ref.note.length).toBeGreaterThan(40);
    copy.unmount();
  }
}, 20000);

it("keeps three independent questions and separate keys for all core standards", async () => {
  const report = JSON.parse(
    readFileSync("../../outputs/hs-curriculum-review.html", "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  ) as { map: Record<string, string>[]; skills: Record<string, string>[] };
  const codes = report.map
    .filter((r) => r.Course === "IM2" && r.Scope === "Core")
    .map((r) => r["Common Core"]);
  const stages = ["entry", "return", "confirmation"] as const;
  const bank = JSON.parse(readFileSync("curriculum/standard-checks.json", "utf8")) as Record<
    string,
    { lesson: string; row: number; criteria: string; check: string; help: string } & Record<
      (typeof stages)[number],
      { prompt: string; solution: string }
    >
  >;
  expect(Object.keys(bank).sort()).toEqual(codes.sort());
  expect(codes).toHaveLength(62);
  const used = new Set(
    Object.values(items)
      .flatMap((x) => [x.initial.prompt, x.retake.prompt])
      .concat(Object.values(paper).map((x) => x.prompt)),
  );
  for (const [standard, item] of Object.entries(bank)) {
    const row = report.skills.find((s) => Number(s["Review row"]) === item.row)!;
    expect(
      row["All lessons and evidence status"].split(" | ").map((x) => x.split(" ")[0]),
    ).toContain(item.lesson.replace(" ", "."));
    const ref = render(await page({ standard, form: "review", view: "key" }));
    expect(screen.getByRole("link", { name: "Direct entry" })).toHaveAttribute(
      "href",
      "/teacher/assessments?standard=" + standard,
    );
    ref.unmount();
    for (const form of stages) {
      expect(used.has(item[form].prompt), standard + " " + form).toBe(false);
      expect(item[form].prompt.trim().length).toBeGreaterThan(40);
      expect(item[form].prompt).not.toContain(item[form].solution);
      used.add(item[form].prompt);
      for (const view of ["key", "questions"]) {
        const copy = render(await page({ standard, form, view }));
        const text = copy.container.querySelector("article")!.textContent!;
        expect(text).toContain("Integrated Math 2");
        expect(text).toContain(item[form].prompt);
        for (const other of stages)
          if (other !== form) expect(text).not.toContain(item[other].prompt);
        for (const field of [
          item[form].solution,
          item.check,
          item.help,
          item.criteria.replace(/1 point for /gi, "Check for "),
        ]) {
          expect(field.length).toBeGreaterThan(15);
          expect(text.includes(field), standard).toBe(view === "key");
        }
        copy.unmount();
      }
    }
  }
}, 20000);

it("separates Lesson 11.1 scores from evidence for interpreting terms and units", async () => {
  const standard = "A-SSE.A.1a";
  render(await page({ standard, form: "review", view: "key" }));
  const note = screen.getByRole("heading", {
    name: "What to check before recording mastery",
  }).nextElementSibling;
  expect(note).toHaveTextContent(/initial test and retake.*subtraction and classification/i);
  expect(note).toHaveTextContent("Neither form defines x");
  expect(note).toHaveTextContent(/do not use either score.*mastery/i);
  expect(note).toHaveTextContent(/terms, factors, signed coefficients and units/);
  for (const [name, topic] of [
    ["Direct entry", "square signs"],
    ["Return after help", "fruit trays"],
    ["Independent confirmation", "tank"],
  ]) {
    expect(screen.getByRole("link", { name })).toBeVisible();
    expect(note).toHaveTextContent(new RegExp(name + "[^.]*" + topic));
  }
});

it("distinguishes the dilation by 3/2 from the identity in the line check", async () => {
  const standard = "G-SRT.A.1a";
  const teacher = render(await page({ standard, form: "review", view: "key" }));
  expect(screen.getByText(/The grid task/)).toHaveTextContent(/factor of 3\/2/);
  teacher.unmount();
  const form = "confirmation";
  const student = render(await page({ standard, form }));
  expect(student.container).toHaveTextContent(/scale factor of 1\?/);
  expect(student.container).not.toHaveTextContent(/both lines stay unchanged/i);
  student.unmount();
  const key = render(await page({ standard, form, view: "key" }));
  expect(key.container).toHaveTextContent("Its image has equation y = −1.");
  expect(key.container).toHaveTextContent(/both lines stay unchanged/i);
  expect(key.container).toHaveTextContent(/every point stays fixed/i);
});

it("keeps complex number teaching material on the Direct entry key only", async () => {
  for (const standard of ["N-CN.A.1", "N-CN.A.2", "N-CN.C.7"] as const) {
    const { teaching } = standardChecks[standard];
    expect(teaching, standard).toBeDefined();
    for (const form of ["entry", "return", "confirmation", "review"]) {
      for (const view of form === "review" ? ["key"] : ["key", "questions"]) {
        const copy = render(await page({ standard, form, view }));
        const visible = form === "entry" && view === "key";
        for (const part of Object.values(teaching)) {
          expect(copy.container.textContent?.includes(part), [standard, form, view].join(" ")).toBe(
            visible,
          );
        }
        copy.unmount();
      }
    }
  }
});
it("keeps the type of quadratic roots out of the student heading", async () => {
  const standard = "N-CN.C.7";
  for (const form of ["entry", "return", "confirmation"]) {
    const student = render(await page({ standard, form }));
    const title = screen.getByRole("heading", { level: 1 });
    expect(title).not.toHaveTextContent(/real|imaginary|complex|conjugate/i);
    expect(title).toHaveTextContent(/quadratic/i);
    student.unmount();
  }
  const key = render(await page({ standard, form: "entry", view: "key" }));
  expect(key.container).toHaveTextContent("4 ± √5 i");
});

it("plots the rate estimates on labeled axes and keeps exact rates separate", async () => {
  const standard = "F-IF.B.6";
  for (const [form, start, end, rate, exact, unit] of [
    ["entry", 1, 4, 8, 10, "m/s"],
    ["return", 2, 6, -7, -8, "L/min"],
    ["confirmation", 1, 5, -4, 3, "cm/h"],
  ] as const) {
    const { unmount } = render(await page({ standard, form }));
    const chart = screen.getByRole("img", { name: /plotted against Time/ });
    const marks = Array.from(chart.querySelectorAll("circle"));
    expect(marks).toHaveLength(7);
    const heights = marks.map((point, i) => {
      expect(Number(point.getAttribute("cx"))).toBe(40 + 52 * i);
      const value = (232 - Number(point.getAttribute("cy"))) / 3.4;
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(60);
      return value;
    });
    expect((heights[end] - heights[start]) / (end - start)).toBeCloseTo(rate);
    unmount();
    const key = render(await page({ standard, form, view: "key" }));
    for (const value of [rate, exact])
      expect(key.container.textContent).toContain(
        "= " + String(value).replace("-", "−") + " " + unit,
      );
    key.unmount();
  }
});

it("checks the same bisector implication and accepts equivalent algebra on both forms", () => {
  const repeat = items["module-1-lesson-1"].retake;
  expect(repeat.prompt).toMatch(/perpendicular bisector.*every point/i);
  expect(repeat.solution).toContain("PC = PD");
  expect(repeat.solution).not.toContain("converse");
  for (const form of ["initial", "retake"] as const) {
    expect(items["module-7-lesson-4"][form].prompt).toContain("exactly");
    expect(items["module-9-lesson-2"][form].criteria).toMatch(/distance greater than 5/);
    expect(items["module-12-lesson-6"][form].criteria).toMatch(/rescal/);
  }
});

it("protects checkpoint questions and keys and rejects mixed page requests", async () => {
  const checkpoint = "module-1-lesson-1";
  for (const view of ["questions", "key"]) {
    session.mockRejectedValueOnce(Error("teacher required"));
    await expect(page({ checkpoint, view })).rejects.toThrow("teacher required");
  }
  for (const params of [
    { checkpoint: "constructor" },
    { checkpoint: "__proto__" },
    { checkpoint: "" },
    { checkpoint: "module-1-lesson-99" },
    { checkpoint, standard: "A-CED.A.1" },
    { checkpoint, block: "1", form: "initial" },
    { checkpoint, form: "return" },
    { checkpoint, view: "answers" },
    { checkpoint: [checkpoint] as unknown as string },
  ])
    await expect(page(params)).rejects.toThrow("not found");
});
it.each([
  "module-1-lesson-1",
  "module-4-lesson-2",
  "module-5-lesson-5",
  "module-9-lesson-5",
  "module-7-lesson-6",
  "module-12-lesson-9",
  "module-12-lesson-3",
  "module-12-lesson-4",
] as const)("keeps the additional check on the teacher key only for %s", async (checkpoint) => {
  const guide = review[checkpoint];
  const extra =
    "equation" in guide
      ? guide.equation
      : "product" in guide
        ? guide.product
        : "outer" in guide
          ? guide.outer
          : guide.root;
  const copy = render(await page({ checkpoint }));
  expect(copy.container.textContent).not.toContain(extra.prompt);
  copy.rerender(await page({ checkpoint, view: "key" }));
  for (const line of [extra.title, extra.teacher, extra.prompt, extra.explanation])
    expect(copy.container.textContent).toContain(line);
});

it("offers an independent checkpoint question for every lesson and keeps both earlier checks on the teacher key", async () => {
  const index = render(await page());
  const selector = screen.getByLabelText("Checkpoint lesson") as HTMLSelectElement;
  const slugs = Object.keys(questions) as Key[];
  expect(Array.from(selector.options, (option) => option.value)).toEqual(slugs);
  expect(selector.name).toBe("checkpoint");
  expect(selector.form).toHaveAttribute("action", "/teacher/assessments");
  index.unmount();
  const bank = JSON.parse(
    readFileSync(resolve(__dirname, "../../../curriculum/checkpoint-confirmations.json"), "utf8"),
  );
  expect(Object.keys(bank)).toEqual(slugs);
  for (const checkpoint of slugs) {
    const { prompt, solution } = bank[checkpoint];
    const guide = review[checkpoint];
    const url = "/teacher/assessments?checkpoint=" + checkpoint;
    const copy = render(await page({ checkpoint }));
    const text = copy.container.textContent;
    const original = questions[checkpoint].prompt;
    expect(text).not.toContain(original);
    expect(text).toContain(prompt);
    for (const hidden of [
      solution,
      guide.step.prompt,
      guide.specific.prompt,
      guide.teacher,
      guide.specific.teacher,
    ])
      expect(text).not.toContain(hidden);
    expect(copy.container.querySelector("a[href$='view=key']")).toHaveAttribute(
      "href",
      url + "&view=key",
    );
    copy.unmount();
    const key = render(await page({ checkpoint, view: "key" }));
    const article = key.container.querySelector("article");
    expect(article?.querySelector("section")?.textContent).toContain("Original checkpoint only");
    expect(article?.querySelector("section")?.textContent).toContain(original);
    for (const expected of [
      prompt,
      solution,
      guide.step.prompt,
      guide.specific.prompt,
      guide.step.explanation,
      guide.specific.explanation,
      guide.teacher,
      guide.specific.teacher,
    ])
      expect(article?.textContent, checkpoint).toContain(expected);
    expect(article?.querySelector("a[href*='?checkpoint=']")).toHaveAttribute("href", url);
    key.unmount();
  }
});

it("keeps both checks when they have the same title", async () => {
  const checkpoint = "module-6-lesson-6";
  expect(review[checkpoint].specific.title).toBe(review[checkpoint].title);
  const errors = vi.spyOn(console, "error");
  try {
    render(await page({ checkpoint, view: "key" }));
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
    expect(errors).not.toHaveBeenCalled();
  } finally {
    errors.mockRestore();
  }
});

it("distinguishes both from neither on each Lesson 7.6 form", () => {
  for (const { prompt, solution, criteria } of Object.values(items["module-7-lesson-6"])) {
    const [total, a, b, either] = prompt.match(/\d+/g)!.map(Number);
    const both = a + b - either;
    expect(both).not.toBe(total - either);
    expect(solution).toContain(`${either} = ${a} + ${b} − x to get x = ${both}`);
    expect(criteria).toContain(`double count. 1 point for ${both} `);
  }
});

it("requires new solutions after the Lesson 9.5 checkpoint and retry", () => {
  const slug = "module-9-lesson-5";
  const prior = [questions[slug].answer, review[slug].retry.answer];
  for (const form of ["initial", "retake"] as const) {
    const { prompt, solution, criteria } = items[slug][form];
    const [a, b, first, c, d, second] = prompt
      .replace("and x", "and 1x")
      .match(/\d+/g)!
      .map(Number);
    expect(b).toBe(d);
    const x = (first - second) / (a - c);
    const y = (second - c * x) / d;
    expect(prior).not.toContain(x);
    prior.push(x);
    expect(solution).toContain(`${a - c}x = ${first - second}`);
    expect(solution).toContain(`solution is (${x}, ${y})`);
    expect(criteria).toContain(`ordered pair (${x}, ${y})`);
  }
});

it("credits the isosceles proof and checks the plotted vertex on both forms", () => {
  for (const form of ["initial", "retake"] as const) {
    const angle = form === "initial" ? 37 : 51;
    const proof = items["module-2-lesson-5"][form].criteria;
    expect(proof).toContain("isosceles triangle");
    expect(proof).toContain(String(180 - 2 * angle) + "°");
    const graph = items["module-12-lesson-1"][form].criteria;
    const time = form === "initial" ? 3 : 4;
    expect(graph).toMatch(/parabola.*both endpoints/);
    expect(graph).toContain("vertex (" + time + ", " + time ** 2 + ")");
  }
});

it("requires the included angle on the retake instead of halving both products", () => {
  const { initial, retake } = items["module-4-lesson-6"];
  expect(initial.prompt).toContain("30°");
  expect(retake.prompt).toMatch(/8 m and 15 m.*60°.*exact area/);
  expect(retake.solution).toContain("sin 60° = √3/2");
  expect(retake.criteria).toContain(`${(8 * 15) / 4}√3 m²`);
  expect(retake.check.earlier).toContain("rises at 60°");
  expect(retake.check.prompt).toContain("meet at 45°");
});

it("changes the solid and checks the axial section on the retake", () => {
  const { initial, retake } = items["module-6-lesson-5"];
  expect(initial.criteria).toContain("ball");
  expect(retake.prompt).toMatch(/right triangle.*12 cm.*8 cm.*about the 12 cm leg.*axis/);
  expect(retake.solution).toMatch(/cone.*radius 8 cm.*height 12 cm/);
  expect(retake.criteria).toContain("cone");
  expect(retake.criteria).toContain(`isosceles triangle with base ${2 * 8} cm and height 12 cm`);
});

it("distinguishes the two shop totals from the sold column on the retake", () => {
  const { prompt, solution, criteria } = items["module-7-lesson-8"].retake;
  const [soldA, unsoldA, soldB, unsoldB] = prompt.match(/\d+/g)!.map(Number);
  const row = soldA + unsoldA;
  const column = soldA + soldB;
  expect(new Set([row, soldB + unsoldB, column]).size).toBe(3);
  expect(solution).toContain(`${soldA}/${row} = 5/9`);
  expect(solution).toContain(`${soldA}/${column} = 5/12`);
  expect(soldA * 9).toBe(row * 5);
  expect(soldA * 12).toBe(column * 5);
  expect(criteria).toMatch(/5\/9 using the row total.*5\/12 using the column total/);
});

it("checks opposite end behavior and the matching extremum on the two forms", () => {
  const { initial, retake } = items["module-8-lesson-3"];
  expect(initial.criteria).toContain("both ends falling");
  expect(retake.prompt).toContain("8 + (x − 4)²");
  expect(retake.solution).toMatch(/minimum is \(4, 8\).*tends to \+∞ at both ends/);
  expect(retake.criteria).toMatch(/\(4, 8\).*both ends rising/);
});

it("requires a new root index and power calculation on the retake", () => {
  const { initial, retake } = items["module-10-lesson-4"];
  expect(initial.solution).toContain("fourth root");
  expect(retake.prompt).toContain(`${2 ** 5}^(3/5)`);
  expect(retake.solution).toContain(`(⁵√32)³ = 2³ = ${2 ** 3}`);
  expect(retake.criteria).toMatch(/fifth root.*exact value 8/);
});

it("requires classification after cancellation of the quadratic terms", () => {
  const { initial, retake } = items["module-11-lesson-1"];
  expect(initial.criteria).toContain("quadratic trinomial");
  expect(retake.prompt).toMatch(/7x² \+ 9x.*7x² − 2x \+ 5/);
  expect(retake.solution).toContain("7x² + 9x − 7x² + 2x − 5 = 11x − 5");
  expect(retake.criteria).toMatch(/11x − 5.*linear binomial/);
});

it("checks fresh lengths after help and a shifted center for dilation confirmation", () => {
  const task = standardChecks["G-SRT.A.1b"];
  expect(task.check).toContain("P(−2, 1) and Q(0, 5)");
  expect(task.help).toContain("√(2² + 4²) = √20 = 2√5");
  expect(task.confirmation.prompt).toMatch(/O\(1, −1\).*P\(−1, 5\).*Q\(4, −7\).*1\/2 and 3\/2/);
  const key = task.confirmation.solution;
  expect(key).toContain("√(5² + 12²) = 13");
  expect(key).toMatch(/\(0, 2\) and \(2.5, −4\).*6\.5/);
  expect(key).toMatch(/\(−2, 8\) and \(5.5, −10\).*19\.5/);
  expect(key).toMatch(/6\.5\/13 = 1\/2.*19\.5\/13 = 3\/2.*1\/4 and 9\/4/);
});

it("requires a new comparison of conditional and overall rates after the independent parcel example", () => {
  const task = standardChecks["S-CP.A.5"];
  expect(task.return.solution).toContain("independent");
  expect(task.confirmation.prompt).toMatch(
    /100 students.*30 play piano.*20 play violin.*9 play both/,
  );
  expect(task.confirmation.solution).toMatch(/30%.*45%.*20%/);
  expect(task.confirmation.solution).toContain("The events are dependent.");
  expect(task.confirmation.solution).toMatch(/different conditional.*do not prove dependence/i);
});

it("requires fresh zeros and a noninteger time for the minimum after the ticket example", () => {
  const { confirmation } = standardChecks["F-IF.C.8a"];
  expect(confirmation.prompt).toMatch(/t² − 7t \+ 6.*[Ff]actor and complete the square/);
  expect(confirmation.solution).toMatch(/\(t − 1\)\(t − 6\).*hours 1 and 6/);
  expect(confirmation.solution).toContain("(t − 3.5)² − 6.25");
  expect(confirmation.solution).toMatch(/minimum is −6\.25 °C at hour 3\.5.*hours 2 and 5.*−4 °C/);
});
