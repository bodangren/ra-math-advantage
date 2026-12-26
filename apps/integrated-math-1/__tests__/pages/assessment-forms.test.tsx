import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Page from "@/app/teacher/assessments/page";
import items from "../../curriculum/assessment-forms.json";
import practice from "../../curriculum/lesson-practice.json";

const { session, query } = vi.hoisted(() => ({ session: vi.fn(), query: vi.fn() }));
vi.mock("@/lib/convex/server", () => ({
  internal: { teacher: { canReviewAssessments: "active-staff" } },
  fetchInternalQuery: query,
}));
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
  session.mockResolvedValue({
    role: "teacher",
    sub: "staff",
    username: "reader",
    organizationId: "school",
  });
  query.mockResolvedValue(true);
});
type Key = keyof typeof practice;
const calendar = readFileSync(resolve(__dirname, "../../curriculum/calendar.md"), "utf8");
const days = calendar
  .split("\n")
  .filter((line) => /^\| \d+–/.test(line))
  .flatMap((line) => line.split(" | ").slice(1));
const tests = days.flatMap((day, i) => {
  const match = /^T([\d–]+) /.exec(day);
  if (!match) return [];
  const modules = match[1].split("–").map(Number);
  return [
    {
      number: i + 1,
      sourceLessons: Object.keys(practice).filter((key) =>
        modules.includes(Number(key.split("-")[1])),
      ),
    },
  ];
});

it("requires current staff credentials for both the questions and the key", async () => {
  query.mockResolvedValue(false);
  for (const view of ["questions", "key"]) {
    await expect(page({ block: "1", form: "initial", view })).rejects.toThrow("not found");
    expect(query).toHaveBeenCalledWith("active-staff", {
      userId: "staff",
      role: "teacher",
      username: "reader",
      organizationId: "school",
    });
  }
  session.mockResolvedValue({ sub: "staff", username: "reader", role: "teacher" });
  query.mockResolvedValue(true);
  await expect(page({ block: "1", form: "initial" })).rejects.toThrow("not found");
});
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
  const guidance = screen.getByText("Timing and scoring").closest("details")!;
  expect(guidance.open).toBe(false);
  expect(guidance).toHaveTextContent("85%");
  expect(guidance).toHaveTextContent("Record the two scores separately");
  expect(guidance).toHaveTextContent("Check individual skills before you report mastery");
  const first = screen.getByRole("heading", { name: /^Block 1 ·/ }).closest("section")!;
  expect(first.closest("details")).toBeNull();
  expect(first.querySelectorAll("a")).toHaveLength(2);
  for (const day of tests)
    expect(
      screen.getByText(
        new RegExp("Day " + day.number + " · " + day.sourceLessons.length + " questions"),
      ),
    ).toBeVisible();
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
it("covers all 93 lessons once per form and separates every key from the printed questions", async () => {
  expect(tests).toHaveLength(9);
  const slugs = tests.flatMap((day) => day.sourceLessons ?? []) as Key[];
  expect(slugs).toHaveLength(93);
  expect(Object.keys(items)).toEqual(slugs);
  expect(Object.keys(items).sort()).toEqual(Object.keys(practice).sort());
  const known = new Set(
    Object.values(practice).flatMap((t) => [
      t.paper.prompt,
      t.checkpoint.prompt,
      t.review.step.prompt,
      t.review.retry.prompt,
    ]),
  );
  for (const [index, day] of tests.entries()) {
    const block = String(index + 1);
    const ids = day.sourceLessons as Key[];
    for (const form of ["initial", "retake"] as const) {
      for (const view of ["questions", "key"]) {
        const result = render(await page({ block, form, view }));
        if (view === "key") {
          const scoring = screen.getByText(/85%/);
          expect(scoring).toHaveTextContent("Record both raw scores");
          expect(scoring.querySelector("span")).toHaveTextContent("Draft");
          expect(scoring.querySelector("span")).toHaveClass("hidden", "print:inline");
        } else expect(screen.queryByText(/85%/)).toBeNull();
        const list = within(screen.getByRole("list"));
        const rows = list.getAllByRole("listitem");
        expect(rows).toHaveLength(ids.length);
        expect(screen.getByText(new RegExp(2 * ids.length + " points"))).toBeVisible();
        expect(
          screen.getByText(new RegExp(view === "key" ? "Teacher key" : "Student copy")),
        ).toBeVisible();
        for (const [n, id] of ids.entries()) {
          const task = items[id][form];
          const row = rows[n].textContent!;
          const check = rows[n].querySelector("a");
          if (view === "questions") expect(check).toBeNull();
          else {
            expect(check).toHaveAttribute(
              "href",
              "/teacher/assessments?checkpoint=" + id + "&view=key",
            );
            expect(check).toHaveTextContent(
              "Check the method in Lesson " + id.split("-")[1] + "." + id.split("-")[3],
            );
            expect(check).toHaveClass("print:hidden");
          }
          expect(row).toContain(task.prompt);
          expect(row).not.toContain(items[id][form === "initial" ? "retake" : "initial"].prompt);
          if (view === "questions") {
            expect(known.has(task.prompt), id).toBe(false);
            known.add(task.prompt);
            expect(document.body.textContent).not.toContain(task.solution);
            expect(document.body.textContent).not.toContain(task.criteria);
          } else {
            expect(row).toContain(id.split("-")[1] + "." + id.split("-")[3]);
            expect(row).toContain(task.solution);
            expect(row).toContain(task.criteria);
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
  const file = readFileSync(resolve(__dirname, "../../app/teacher/dashboard/page.tsx"), "utf8");
  expect(file).toContain('href="/teacher/assessments"');
});

it.each(["initial", "retake"] as const)(
  "accepts equivalent models and specifies proof conditions in %s",
  (form) => {
    expect(items["module-7-lesson-5"][form].criteria).toContain("same feasible region");
    expect(items["module-8-lesson-3"][form].criteria).toContain("equivalent annual");
    expect(items["module-8-lesson-5"][form].criteria).toContain("equivalent");
    expect(items["module-12-lesson-6"][form].prompt).toContain("two-column proof");
    expect(items["module-13-lesson-5"][form].prompt).toContain("share one full edge");
    expect(items["module-14-lesson-5"][form].prompt).toContain("right triangle congruence");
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
  query.mockResolvedValueOnce(false);
  await expect(page({ standard, form: "review", view: "key" })).rejects.toThrow("not found");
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

it("separates a supplied camera model assumption from recognizing a constant percent in IM1 8.3", async () => {
  const { prompt, solution, criteria } = practice["module-8-lesson-3"].paper;
  expect(prompt).toContain("Assume a constant positive yearly factor.");
  expect(solution).toContain("V(4) = 360 × 0.75 = 270 dollars");
  expect(prompt).toContain("days 0, 2 and 4");
  expect(prompt).toContain("200, 180 and 162");
  expect(prompt).toContain("200, 180 and 160");
  expect(prompt).not.toMatch(/10%|11\.1%/);
  expect(solution).toContain("20/200 = 18/180 = 10%");
  expect(solution).toContain("20/180 ≈ 11.1%");
  expect(criteria).toContain("both two-day intervals");
  const key = render(await page({ standard: "F-LE.A.1c", form: "review", view: "key" }));
  const text = key.container.querySelector("article")!.textContent;
  expect(text).toContain("The camera task assumes a fixed yearly factor.");
  expect(text).toContain("Use the tank comparison");
});

it("separates the barrel rate decision from the optional percent loss comparison", async () => {
  const review = render(await page({ standard: "F-LE.A.1b", form: "review", view: "key" }));
  const article = screen.getByRole("article");
  expect(article).toHaveTextContent("−5 L/min");
  expect(article).toHaveTextContent(/two rolls in F-LE\.A\.1c, Return after help/);
  expect(article).toHaveTextContent("Keep the two decisions separate.");
  review.unmount();

  render(await page({ standard: "F-LE.A.1c", form: "return", view: "key" }));
  const comparison = screen.getByRole("article");
  expect(comparison).toHaveTextContent("one roll has 200, 160 and 128 m");
  expect(comparison).toHaveTextContent("32/160 = 20%");
  expect(comparison).toHaveTextContent("40 m each week");
});

it("allows a ruler only for compass setup when the circle sizes are specified", async () => {
  for (const form of ["entry", "return", "confirmation"]) {
    const copy = render(await page({ standard: "G-CO.D.13", form }));
    const article = screen.getByRole("article");
    if (form === "confirmation") expect(article).not.toHaveTextContent(/ruler/);
    else {
      expect(article).toHaveTextContent(form === "entry" ? "radii 3 cm" : "diameters 8 cm");
      expect(article).toHaveTextContent("Use a ruler only to set the compass");
    }
    expect(article).toHaveTextContent("compass and an unmarked straightedge");
    expect(article).toHaveTextContent(/arcs/);
    copy.unmount();
  }
});

it("shows each course reference on its own teacher page with the original question and limits", async () => {
  const data = JSON.parse(
    readFileSync("../../outputs/hs-curriculum-review.html", "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  ) as { map: Record<string, string>[]; skills: Record<string, string>[] };
  const core = data.map.filter((r) => r.Course === "IM1" && r.Scope === "Core");
  expect(core).toHaveLength(58);
  const index = render(await page());
  const section = screen.getByRole("heading", { name: "Common Core checks" }).closest("section")!;
  expect(section.textContent).not.toContain("Where a lesson has no exact skill match");
  expect(section.querySelector("details[open]")).toBeNull();
  expect(section.querySelector("a")!.closest("details")).not.toBeNull();
  expect(section).toHaveTextContent("do not change grades or placement");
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
    const task = ref.source === "paper" ? practice[slug].paper : items[slug][ref.source];
    expect(task, standard).toBeTruthy();
    const copy = render(await page({ standard, form: "review", view: "key" }));
    const text = copy.container.querySelector("article")!.textContent!;
    for (const part of [
      standard,
      ref.lesson,
      task.prompt,
      task.solution,
      task.criteria,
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
    .filter((r) => r.Course === "IM1" && r.Scope === "Core")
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
  expect(codes).toHaveLength(58);
  const used = new Set(
    Object.values(items)
      .flatMap((x) => [x.initial.prompt, x.retake.prompt])
      .concat(Object.values(practice).map((x) => x.paper.prompt)),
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
        expect(text).toContain("Integrated Math 1");
        expect(text).toContain(item[form].prompt);
        for (const other of stages)
          if (other !== form) expect(text).not.toContain(item[other].prompt);
        for (const field of [item[form].solution, item.check, item.help, item.criteria]) {
          expect(field.length).toBeGreaterThan(15);
          expect(text.includes(field), standard).toBe(view === "key");
        }
        copy.unmount();
      }
    }
  }
}, 20000);

it("plots the rate estimates on labeled axes and keeps exact rates separate", async () => {
  const standard = "F-IF.B.6";
  for (const [form, start, end, rate, exact, unit] of [
    ["entry", 1, 5, 7, 9, "m/min"],
    ["return", 1, 4, -8, -6, "L/h"],
    ["confirmation", 2, 6, -5, 4, "cm/s"],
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

it("includes the shared assessment print layout in the IM1 stylesheet", () => {
  const css = readFileSync(resolve(__dirname, "../../app/globals.css"), "utf8");
  expect(css).toMatch(
    /@source "\.\.\/\.\.\/\.\.\/packages\/app-shell\/src(?:\/components(?:\/StandardCheck\.tsx)?)?";/,
  );
});

it("states the regression question, feasible boundaries and proof method on both forms", () => {
  for (const form of ["initial", "retake"] as const) {
    const fit = items["module-5-lesson-5"][form];
    expect(fit.prompt).toContain("linear association");
    expect(fit.solution).toContain(form === "initial" ? "1, −1, −1, 1" : "−1, 1, 1, −1");
    expect(items["module-7-lesson-5"][form].prompt).toContain("optional");
    expect(items["module-12-lesson-6"][form].criteria).toContain("two-column");
    expect(items["module-12-lesson-10"][form].prompt).toContain("perpendicular");
  }
});

it("protects checkpoint questions and keys and rejects mixed page requests", async () => {
  const checkpoint = "module-1-lesson-1";
  for (const view of ["questions", "key"]) {
    session.mockRejectedValueOnce(Error("teacher required"));
    await expect(page({ checkpoint, view })).rejects.toThrow("teacher required");
    query.mockResolvedValueOnce(false);
    await expect(page({ checkpoint, view })).rejects.toThrow("not found");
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
it("offers an independent checkpoint question for every lesson and keeps both earlier checks on the teacher key", async () => {
  const index = render(await page());
  const selector = screen.getByLabelText("Checkpoint lesson") as HTMLSelectElement;
  const slugs = Object.keys(practice) as Key[];
  expect(Array.from(selector.options, (option) => option.value)).toEqual(slugs);
  expect(selector.name).toBe("checkpoint");
  expect(selector.form).toHaveAttribute("action", "/teacher/assessments");
  index.unmount();
  const bank = JSON.parse(
    readFileSync(resolve(__dirname, "../../curriculum/checkpoint-confirmations.json"), "utf8"),
  );
  expect(Object.keys(bank)).toEqual(slugs);
  for (const checkpoint of slugs) {
    const { prompt, solution } = bank[checkpoint];
    const guide = practice[checkpoint].review;
    const url = "/teacher/assessments?checkpoint=" + checkpoint;
    const copy = render(await page({ checkpoint }));
    const text = copy.container.textContent;
    const original = practice[checkpoint].checkpoint.prompt;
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
