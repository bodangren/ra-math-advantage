import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import Page from "@/app/teacher/assessments/page";
import forms from "@/curriculum/im3/assessment-forms.json";
import writtenTasks from "@/curriculum/im3/exercise-checks.json";
import credit from "@/curriculum/im3/skill-graph/im3-independent-practice-credit.json";

const session = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/server", () => ({ requireTeacherSessionClaims: session }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw Error("not found");
  },
}));
const page = (params: Record<string, string | string[]>) =>
  Page({ searchParams: Promise.resolve(params) });
const stages = ["entry", "return", "confirmation"] as const;
type Task = {
  title: string;
  lesson: string;
  row: number;
  check: string;
  help: string;
  criteria: string;
  teaching?: { worked: string; hint: string };
} & Record<(typeof stages)[number], { prompt: string; solution: string }>;
function checks(): Record<string, Task> {
  return JSON.parse(readFileSync("curriculum/im3/standard-checks.json", "utf8"));
}

function checkTeacherDecision(text: string, confirmationKey: boolean, writtenCheck = false) {
  expect(text.includes("Teacher decision")).toBe(confirmationKey);
  expect(text.includes("new problem without help on another day")).toBe(confirmationKey);
  expect(text.includes("later work that conflicts")).toBe(confirmationKey);
  expect(text.includes("which practice the student may skip")).toBe(
    confirmationKey && !writtenCheck,
  );
  expect(text.includes("which work remains")).toBe(confirmationKey && !writtenCheck);
  expect(text.includes("no automatic credit")).toBe(confirmationKey && !writtenCheck);
  expect(text.includes("Use this result to choose the next practice problem.")).toBe(
    confirmationKey && writtenCheck,
  );
}

it("requires a teacher before showing a standard question or its key", async () => {
  for (const view of ["questions", "key"]) {
    session.mockRejectedValueOnce(Error("staff only"));
    await expect(page({ standard: "A-APR.A.1", view })).rejects.toThrow("staff only");
  }
});

it("rejects ambiguous or unknown standard links", async () => {
  for (const params of [
    { standard: "toString" },
    { standard: "" },
    { standard: "A-APR.A.1", block: "1", form: "initial" },
    { standard: "A-APR.A.1", form: "initial" },
    { standard: "A-APR.A.1", view: "both" },
    { standard: ["A-APR.A.1", "A-CED.A.2"] },
  ] as Record<string, string | string[]>[]) {
    await expect(page(params)).rejects.toThrow("not found");
  }
});

it("checks all 41 core standards against their supporting lessons and assigned coverage", () => {
  const data = checks();
  const report = JSON.parse(
    readFileSync("../../outputs/hs-curriculum-review.html", "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  ) as Record<"skills" | "map", Record<string, string>[]> & {
    summary: [string, string, ...unknown[]][];
  };
  const areas = report.summary.filter(([course]) => course === "IM3").map(([, area]) => area);
  const mapped = report.map
    .filter(
      (r) => r.Course === "IM3" && r.Scope === "Core" && areas.includes(r["MAP area candidate"]),
    )
    .map((r) => r["Common Core"]);
  const skills = new Map(report.skills.map((s) => [s["Skill ID"], s]));
  const direct = new Set<string>();
  for (const [task, id] of Object.entries(credit.assigned)) {
    const skill = skills.get(id)!;
    if (
      !skill["All lessons and evidence status"]
        .split(" | ")
        .includes("IM3." + task.split("-")[0] + " direct")
    )
      continue;
    for (const link of credit.standards[id as keyof typeof credit.standards])
      if (link.scope === "direct") direct.add(link.code);
  }
  const core = report.map
    .filter((r) => r.Course === "IM3" && r.Scope === "Core")
    .map((r) => r["Common Core"]);
  expect(core).toHaveLength(41);
  expect(mapped).toHaveLength(35);
  expect(mapped.filter((code) => !direct.has(code))).toHaveLength(22);
  expect(core.filter((code) => !mapped.includes(code) && !direct.has(code)).sort()).toEqual([
    "S-IC.A.1",
    "S-IC.B.3",
    "S-IC.B.4",
    "S-IC.B.5",
  ]);
  expect(core.filter((code) => direct.has(code))).toHaveLength(15);
  expect(Object.keys(data).sort()).toEqual(core.sort());
  expect(Object.keys(data)).toHaveLength(41);
  const used = new Set(
    Object.values(forms).flatMap((pair) => [pair.initial.prompt, pair.retake.prompt]),
  );
  const examples = new Set<string>();
  for (const [code, item] of Object.entries(data)) {
    const row = report.skills.find((s) => Number(s["Review row"]) === item.row)!;
    expect(item.lesson, code).toMatch(/^IM[123] \d+\.\d+$/);
    expect(
      row["All lessons and evidence status"].split(" | ").map((s) => s.split(" ")[0]),
      code,
    ).toContain(item.lesson.replace(" ", "."));
    for (const text of [item.title, item.check, item.help, item.criteria])
      expect(text.trim(), code).toBeTruthy();
    for (const stage of stages) {
      const { prompt, solution } = item[stage];
      expect(used.has(prompt), code).toBe(false);
      expect(examples.has(prompt), code).toBe(false);
      expect(prompt.trim().length, code).toBeGreaterThan(30);
      expect(solution.trim().length, code).toBeGreaterThan(20);
      expect(prompt).not.toContain(solution);
      examples.add(prompt);
    }
  }
  expect(examples.size).toBe(123);
});

it("lists every check separately from tests without embedding teacher answers", async () => {
  render(await page({}));
  expect(screen.getByRole("heading", { name: "Common Core checks" })).toBeVisible();
  for (const [name, prefix, count] of [
    ["Statistical inference", "S-IC.", 6],
    ["Descriptive statistics", "S-ID.", 1],
  ] as const) {
    const section = screen.getByText(name).closest("details")!;
    expect(section.open).toBe(false);
    if (prefix === "S-IC.") expect(section).toHaveTextContent("MAP Growth");
    section.open = true;
    const labels = Array.from(section.querySelectorAll("strong")).map((a) => a.textContent);
    expect(labels).toHaveLength(count);
    expect(labels.every((code) => code?.startsWith(prefix))).toBe(true);
  }
  const links = Array.from(document.querySelectorAll("#standards li a"), (a) =>
    a.getAttribute("href"),
  );
  for (const [code, item] of Object.entries(checks())) {
    expect(links).toContain("/teacher/assessments?standard=" + code);
    expect(document.body.textContent).toContain(item.title);
    expect(document.body.textContent).not.toContain(item.entry.prompt);
    expect(document.body.textContent).not.toContain(item.help);
  }
});

it("shows the selected problem only and keeps the supporting step on its teacher key", async () => {
  for (const [standard, item] of Object.entries(checks())) {
    for (const form of stages) {
      for (const view of ["questions", "key"]) {
        const { container, unmount } = render(await page({ standard, form, view }));
        const article = container.querySelector("article")!;
        const text = article.textContent!;
        expect(text).toContain(standard);
        expect(text).toContain(item[form].prompt);
        expect(text).not.toContain("Skill row");
        if (item.teaching) {
          for (const part of [item.teaching.worked, item.teaching.hint])
            expect(text.includes(part), standard + " " + form + " " + view).toBe(
              form === "entry" && view === "key",
            );
        }
        checkTeacherDecision(text, form === "confirmation" && view === "key");
        for (const stage of stages)
          if (stage !== form) expect(text).not.toContain(item[stage].prompt);
        for (const part of [
          item[form].solution,
          item.check,
          item.help,
          item.criteria,
          item.lesson,
        ]) {
          expect(text.includes(part), standard + " " + form + " " + part).toBe(view === "key");
        }
        expect(article.querySelectorAll('svg[role="img"]')).toHaveLength(
          standard === "F-IF.B.6" ? 1 : 0,
        );
        unmount();
      }
    }
  }
});

it("plots the rate estimates on labeled axes and keeps exact rates separate", async () => {
  const standard = "F-IF.B.6";
  for (const [form, start, end, rate, exact, unit] of [
    ["entry", 1, 5, 5.5, 12, "m/s"],
    ["return", 1, 4, -12, -15, "g/min"],
    ["confirmation", 2, 6, 6, 4, "m/s"],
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
    for (const value of [rate, exact])
      expect(checks()[standard][form].solution).toContain(
        "= " + String(value).replace("-", "−") + " " + unit,
      );
    unmount();
  }
});

it("opens a clean entry copy and keeps the selected stage when switching views", async () => {
  const standard = "S-IC.B.4";
  const href = "/teacher/assessments?standard=" + standard;
  const entry = render(await page({ standard }));
  expect(screen.getByRole("link", { name: "Open teacher key" })).toHaveAttribute(
    "href",
    href + "&form=entry&view=key",
  );
  expect(screen.getByRole("link", { name: "Return after help" })).toHaveAttribute(
    "href",
    href + "&form=return",
  );
  entry.unmount();
  render(await page({ standard, form: "return", view: "key" }));
  expect(screen.getByRole("link", { name: "Independent confirmation" })).toHaveAttribute(
    "href",
    href + "&form=confirmation&view=key",
  );
  expect(screen.getByRole("link", { name: "Open student copy" })).toHaveAttribute(
    "href",
    href + "&form=return",
  );
});

function skillChecks(): Record<string, Task> {
  return JSON.parse(readFileSync("curriculum/im3/independent-skill-checks.json", "utf8"));
}

it("separates the twelve skill checks from the 41 Common Core checks", async () => {
  const { container } = render(await page({}));
  expect(screen.getByRole("heading", { name: "Independent skill checks" })).toBeVisible();
  expect(container.querySelectorAll("#standards li a")).toHaveLength(41);
  expect(container.querySelectorAll("#skill-checks a")).toHaveLength(12);
  for (const [code, item] of Object.entries(skillChecks())) {
    const a = container.querySelector(
      `#skill-checks a[href="/teacher/assessments?standard=${code}"]`,
    );
    expect(a).toHaveTextContent(item.title);
    expect(container.textContent).not.toContain(item.entry.prompt);
  }
});

it("covers the twelve exact skill rows without assigning credit or repeating a question", () => {
  const report = JSON.parse(
    readFileSync("../../outputs/hs-curriculum-review.html", "utf8")
      .split('<script id="data" type="application/json">')[1]
      .split("</script>")[0],
  ) as { skills: Record<string, string>[] };
  const rows = {
    "4a": 779,
    "4j": 786,
    "5e": 796,
    "6a": 800,
    "7i": 820,
    "7j": 821,
    "8a": 825,
    "8c": 829,
    "8f": 832,
    "9a": 837,
    "9b": 589,
    "9g": 842,
  };
  const prompts = new Set([
    ...Object.values(checks()).flatMap((c) => stages.map((stage) => c[stage].prompt)),
    ...Object.values(forms).flatMap((c) => [c.initial.prompt, c.retake.prompt]),
  ]);
  const items = skillChecks();
  expect(Object.keys(items).sort()).toEqual(Object.keys(rows).sort());
  for (const [code, number] of Object.entries(rows)) {
    const item = items[code];
    expect(item.row).toBe(number);
    const skill = report.skills.find((s) => Number(s["Review row"]) === number)!;
    expect(
      skill["All lessons and evidence status"].split(" | ").map((l) => l.split(" ")[0]),
    ).toContain(item.lesson.replace(" ", "."));
    expect(Object.values(credit.assigned)).not.toContain(skill["Skill ID"]);
    for (const stage of stages) {
      const { prompt, solution } = item[stage];
      expect(prompts.has(prompt)).toBe(false);
      prompts.add(prompt);
      expect(prompt).not.toContain(solution);
      expect(solution.length).toBeGreaterThan(30);
    }
    expect(prompts.has(item.check)).toBe(false);
    prompts.add(item.check);
  }
});
it("protects each skill key and keeps the missed step out of all student copies", async () => {
  session.mockRejectedValueOnce(Error("staff only"));
  await expect(page({ standard: "4a", view: "key" })).rejects.toThrow("staff only");
  for (const [standard, item] of Object.entries(skillChecks())) {
    for (const form of stages)
      for (const view of ["questions", "key"]) {
        const { container, unmount } = render(await page({ standard, form, view }));
        const text = container.querySelector("article")!.textContent!;
        expect(text).toContain(item[form].prompt);
        expect(text).not.toContain("Skill row");
        checkTeacherDecision(text, form === "confirmation" && view === "key");
        for (const other of stages)
          if (other !== form) expect(text).not.toContain(item[other].prompt);
        for (const part of [
          item[form].solution,
          item.check,
          item.help,
          item.criteria,
          item.lesson,
        ]) {
          expect(text.includes(part), standard + " " + form).toBe(view === "key");
        }
        unmount();
      }
  }
});

it("keeps the arc and period questions distinct from both scheduled Module 9 tests", () => {
  const tasks = skillChecks();
  const arc = tasks["9b"];
  expect(arc.entry.prompt).toContain("24 cm");
  expect(arc.entry.prompt).toContain("112.5°");
  expect(arc.entry.solution).toContain("15π cm");
  expect((24 * 112.5) / 180).toBe(15);
  expect(arc.return.prompt).toContain("126°");
  expect(arc.return.solution).toContain("−7π/10");
  const entry = tasks["9g"].entry;
  expect(entry.prompt).toContain("sin(πt/12)");
  expect(entry.prompt).toContain("t = 58");
  expect(80 + 12 * Math.sin((Math.PI * 58) / 12)).toBeCloseTo(86);
  expect(entry.solution).toContain("86 cm");
  const final = tasks["9g"].confirmation;
  expect(final.prompt).toContain("sin(πt/8)");
  expect(final.prompt).toContain("t = 42");
  expect(8 * Math.sin((Math.PI * 42) / 8)).toBeCloseTo(-4 * Math.sqrt(2));
  expect(final.solution).toContain("30 − 4√2 mm");
});

it("keeps written checks separate from Independent evidence without giving students keys", async () => {
  session.mockRejectedValueOnce(Error("staff only"));
  await expect(page({ standard: "8.2-1", view: "key" })).rejects.toThrow("staff only");
  const index = render(await page({}));
  const links = index.container.querySelectorAll("#exercise-checks li a");
  expect(links).toHaveLength(88);
  const exercises = index.container.querySelector("#exercise-checks");
  expect(exercises).toHaveTextContent("Use these written checks for practice only.");
  expect(exercises).toHaveTextContent("Review the original Independent submission separately.");
  expect(exercises).toHaveTextContent(
    "The original Independent submission can count toward an objective.",
  );
  expect(exercises).not.toHaveTextContent(/\bon hold\b|withdraw/i);
  const tasks = JSON.parse(readFileSync("curriculum/im3/exercise-checks.json", "utf8")) as Record<
    string,
    Task
  >;
  const written = JSON.parse(
    readFileSync("curriculum/im3/independent-written-review.json", "utf8"),
  ) as Record<string, string[]>;
  const keys = [
    ...Object.keys(written).filter((k) => !Object.hasOwn(credit.assigned, k)),
    ...Object.keys(credit.withdrawn),
  ];
  expect(Object.keys(tasks).sort()).toEqual(keys.sort());
  const prompts = new Set([
    ...Object.values(forms).flatMap((c) => [c.initial.prompt, c.retake.prompt]),
    ...Object.values({ ...checks(), ...skillChecks() }).flatMap((c) =>
      stages.map((s) => c[s].prompt),
    ),
    ...Object.values(written).flatMap((x) => [x[0], x[2]]),
  ]);
  for (const link of links) {
    const key = link.getAttribute("href")!.split("=")[1];
    const task = tasks[key];
    expect(link).toHaveTextContent(task.title);
    expect(index.container.textContent).not.toContain(task.entry.prompt);
    const group = link.closest("details")!;
    expect(group.open).toBe(false);
    expect(group.querySelector("summary")).toHaveTextContent("Module " + key.split(".")[0]);
    for (const q of [task.entry, task.confirmation, ...(task.return ? [task.return] : [])]) {
      expect(prompts.has(q.prompt), key).toBe(false);
      prompts.add(q.prompt);
      expect(q.prompt.length, key).toBeGreaterThan(25);
      expect(q.solution.length, key).toBeGreaterThan(24);
    }
  }
  index.unmount();
  for (const [standard, t] of Object.entries(tasks)) {
    const [check, help, prompt, solution] = written[standard] ?? [
      t.check,
      t.help,
      t.return.prompt,
      t.return.solution,
    ];
    const item = { ...t, return: { prompt, solution } };
    for (const form of stages) {
      for (const view of ["questions", "key"]) {
        const { container, unmount } = render(await page({ standard, form, view }));
        const article = container.querySelector("article")!;
        const text = article.textContent!;
        expect(text).toContain(item[form].prompt);
        expect(text).not.toContain("Skill row");
        checkTeacherDecision(text, form === "confirmation" && view === "key", true);
        const printed = article.cloneNode(true) as HTMLElement;
        printed.querySelectorAll(".print\\:hidden").forEach((node) => node.remove());
        const key = view === "key";
        const status = "This written check is for practice only.";
        expect(text.split(status)).toHaveLength(2);
        expect(text).not.toMatch(/\bon hold\b|withdraw|this exercise gives no/i);
        expect(printed.textContent?.includes(status)).toBe(key);
        expect(printed.textContent?.includes("It can repeat earlier practice.")).toBe(
          key && form === "return",
        );
        if (key && form === "confirmation") {
          expect(printed).toHaveTextContent("Check this problem without help");
          expect(printed).not.toHaveTextContent("steps in the return problem");
        }
        for (const stage of stages)
          if (stage !== form) expect(text).not.toContain(item[stage].prompt);
        for (const part of [
          item[form].solution,
          check,
          help,
          t.criteria,
          "It does not change the score or mastery evidence from the original Independent submission.",
        ]) {
          expect(text.includes(part), standard + " " + form + " " + part).toBe(view === "key");
        }
        expect(text).not.toContain("Skill row");
        expect(article.querySelector("a[aria-current]")).toHaveAttribute(
          "href",
          "/teacher/assessments?standard=" +
            standard +
            "&form=" +
            form +
            (view === "key" ? "&view=key" : ""),
        );
        unmount();
      }
    }
  }
}, 30000);

it("asks for estimates before giving exact readings", async () => {
  for (const [form, readings, axis, start, end, hidden] of [
    [
      "entry",
      "49 L and 17 L",
      "Volume (L) plotted against Minutes",
      "(1, just below 50)",
      "(5, about three quarters from 10 to 20)",
      /49|17/,
    ],
    [
      "confirmation",
      "12 cm and 45 cm",
      "Depth (cm) plotted against Hours",
      "(2, about a quarter from 10 to 20)",
      "(5, halfway from 40 to 50)",
      /12|45/,
    ],
  ] as const) {
    const copy = render(await page({ standard: "1.1-6", form }));
    expect(copy.container.textContent).not.toContain(readings);
    expect(copy.container.querySelectorAll("svg circle")).toHaveLength(7);
    const label = screen.getByRole("img").getAttribute("aria-label")!;
    expect(label).toContain(axis);
    expect(label).toContain(start);
    expect(label).toContain(end);
    expect(label).not.toMatch(hidden);
    for (let i = 0; i <= 6; i++) expect(label).toContain("(" + i + ", ");
    copy.unmount();
    const answer = render(await page({ standard: "1.1-6", form, view: "key" }));
    expect(answer.container.textContent).toContain(readings);
    answer.unmount();
  }
});

it("matches the work in each exercise prompt to the teacher checks", () => {
  expect(writtenTasks["3.3-1"].entry.prompt).toMatch(/expansion/);
  expect(writtenTasks["4.4-1"].return.prompt).toContain("endpoint");
  expect(writtenTasks["4.5-3"].entry.prompt).toContain("four products");
  for (const form of ["entry", "confirmation"] as const) {
    expect(writtenTasks["4.6-2"][form].prompt).toContain("separately");
    expect(writtenTasks["8.5-4"][form].prompt).toMatch(/interpret.*interval/i);
    expect(writtenTasks["9.2-7"][form].prompt).toContain("separate equations");
    expect(writtenTasks["9.4-1"][form].prompt).toContain("midline crossings");
  }
  const cycle = writtenTasks["9.4-1"];
  expect(cycle.criteria).toMatch(/peaks.*troughs/);
  expect(cycle.confirmation.solution).toContain("260° − (−60°) = 320°");
});

it("describes the plotted cycle without naming the extrema", async () => {
  for (const [standard, form, xs, ys] of [
    ["9.3-3", "entry", [3, 5.5, 8, 10.5, 13], [11, 6, 1, 6, 11]],
    ["9.3-3", "confirmation", [2, 5, 8, 11, 14], [9, 6, 3, 6, 9]],
    ["9.4-1", "entry", [40, 90, 140, 190, 240], [9, 3, -3, 3, 9]],
    ["9.4-1", "confirmation", [-60, 20, 100, 180, 260], [-8, -3, 2, -3, -8]],
  ] as const) {
    const { container, unmount } = render(await page({ standard, form }));
    const graph = screen.getByRole("img");
    const points = xs.map((x, i) => "(" + x + ", " + ys[i] + ")").join(", ");
    expect(graph.getAttribute("aria-label")).toContain(points);
    expect(graph.getAttribute("aria-label")).not.toMatch(/period|peak|trough|amplitude|midline/i);
    const labels = Array.from(graph.querySelectorAll("text"), (node) => node.textContent);
    for (const n of [...xs, ...ys]) expect(labels).toContain(String(n));
    const curve = graph
      .querySelector("polyline")!
      .getAttribute("points")!
      .split(" ")
      .map((p) => p.split(",").map(Number));
    expect(curve.length).toBeGreaterThan(50);
    for (let i = 0; i < 5; i++) {
      const [x, y] = curve[(i * (curve.length - 1)) / 4];
      const labelX = Array.from(graph.querySelectorAll('text[text-anchor="middle"]')).find(
        (n) => n.textContent === String(xs[i]),
      )!;
      const labelY = Array.from(graph.querySelectorAll('text[text-anchor="end"]')).find(
        (n) => n.textContent === String(ys[i]),
      )!;
      expect(x).toBeCloseTo(Number(labelX.getAttribute("x")));
      expect(y).toBeCloseTo(Number(labelY.getAttribute("y")) - 5);
    }
    expect(container.querySelector("article p.whitespace-pre-line")!.textContent).not.toMatch(
      /peaks at|maxima of|troughs at/,
    );
    unmount();
  }
});

it("uses the plotted root curve to elicit the rule and asks for construction separately", async () => {
  for (const [form, h, k, a] of [
    ["entry", -3, 2, -3],
    ["confirmation", 4, -3, 2],
  ] as const) {
    const { container, unmount } = render(await page({ standard: "4.4-7", form }));
    const graph = screen.getByRole("img");
    const label = graph.getAttribute("aria-label")!;
    for (const t of [-2, 0, 2])
      expect(label).toContain("(" + (h + t ** 3) + ", " + (k + t * a) + ")");
    expect(label).not.toMatch(/root|center|scale|∛/i);
    const labels = Array.from(graph.querySelectorAll("text"), (node) => node.textContent);
    for (const n of [h - 8, h, h + 8, k - 2 * a, k, k + 2 * a]) expect(labels).toContain(String(n));
    const curve = graph
      .querySelector("polyline")!
      .getAttribute("points")!
      .split(" ")
      .map((p) => p.split(",").map(Number));
    for (const [cx, cy] of curve) {
      const x = h + ((cx - 196) * 8) / 156;
      const y = k + ((130 - cy) * Math.abs(a)) / 51;
      expect(((y - k) / a) ** 3 + h).toBeCloseTo(x);
    }
    const prompt = container.querySelector("article p.whitespace-pre-line")!.textContent!;
    expect(prompt).toMatch(/center/);
    expect(prompt).not.toContain("(");
    unmount();
  }
});

it("states the pattern and rate assumptions needed for the earlier step", () => {
  const data = checks();
  const sequence = data["A-SSE.B.4"];
  expect(sequence.check).toMatch(/geometric sequence.*7, 21 and 63/i);
  expect(sequence.help).toContain("3⁴");
  const fan = data["F-TF.B.5"];
  expect(fan.check).toMatch(/constant speed/);
  expect(fan.help).toContain("π/2 radians");
  expect(data["A-CED.A.4"].entry.prompt).toContain("displacement");
});

it("asks for the factors that the key uses to identify both zeros", () => {
  const task = checks()["A-SSE.A.2"].return;
  expect(task.prompt).toMatch(/factor/i);
  expect(task.solution).toContain("(2t − 14)(8t + 14)");
});

it("requires a physical interpretation of each quadratic without disclosing the zeros", () => {
  const item = checks()["F-IF.C.8"];
  for (const [stage, shape, left, right, axis, height, percent] of [
    ["entry", "arch", 1, 3, 2, "1 m above", "10%"],
    ["return", "trough", "−5", "−1", "−3", "4 m below", "25%"],
    ["confirmation", "channel", 5, 9, 7, "8 m below", "20%"],
  ] as const) {
    const { prompt, solution } = item[stage];
    expect(prompt).toContain(shape);
    expect(prompt).toMatch(/factor.*complete the square/i);
    expect(prompt).toMatch(/meters.*reference line/);
    expect(prompt).toMatch(/explain.*zeros.*symmetry.*(maximum|minimum|extreme)/i);
    expect(prompt).not.toContain(`x = ${left} m`);
    expect(prompt).not.toContain(`x = ${right} m`);
    expect(solution).toContain(`x = ${left} m and x = ${right} m`);
    expect(solution).toContain(`equal distances from x = ${axis} m`);
    expect(solution).toContain(height);
    expect(solution).toContain(percent);
  }
  expect(item.criteria).toMatch(/meaning.*symmetry/);
});

it("checks the missed part of F-IF.C.8 without repeating an IM2 calculation", () => {
  const item = checks()["F-IF.C.8"];
  expect(item.check).toContain("x² − 12x + 8");
  expect(item.help).toContain("(x − 6)² − 28");
  expect(item.help).toContain("(6, −28)");
  expect(item.criteria).toMatch(/F-IF\.C\.8a.*F-IF\.C\.8b/);
  expect(item.check).toMatch(/IM2 10\.7.*0\.7225.*monthly/);
  expect(item.help).toMatch(/0\.85² = 0\.7225.*15%/);
  expect(item.entry.prompt).toContain("−x² + 4x − 3");
  expect(item.return.prompt).toContain("0.5625");
  expect(item.return.solution).toContain("√0.5625 = 0.75");
  expect(item.confirmation.prompt).toContain("2x² − 28x + 90");
});

it("checks a section and a rotation without solving the next geometry problem", () => {
  const item = checks()["G-GMD.B.4"];
  expect(item.check).toMatch(/cube.*parallel to a face/);
  expect(item.help).toContain("square");
  expect(item.help).toMatch(/cone.*height 2 cm.*radius 5 cm/);
  expect(item.return.solution).toMatch(/Disk of radius 5 cm.*cylinder/);
  expect(item.check + item.help).not.toMatch(/ball|sphere|rectangle|cylinder|disk of radius 5/i);
});

it("teaches each geometry operation without reusing an independent question", () => {
  const data = checks();
  for (const code of ["G-GMD.B.4", "G-MG.A.1", "G-MG.A.2", "G-MG.A.3"]) {
    const item = data[code];
    expect(item.teaching?.worked.trim(), code).toBeTruthy();
    expect(item.teaching?.hint.trim(), code).toBeTruthy();
    const repair = [item.teaching!.worked, item.check, item.teaching!.hint, item.help].join(" ");
    for (const stage of stages) {
      expect(repair).not.toContain(item[stage].prompt);
      expect(repair).not.toContain(item[stage].solution);
    }
    if (code === "G-GMD.B.4") {
      expect(repair).not.toMatch(/ball|sphere|semicircle|cylinder|rectangle/i);
      expect(item.teaching!.worked).toMatch(/section.*radius/i);
    }
  }
  const model = data["G-MG.A.1"];
  expect(model.check).toMatch(/choose.*model.*limit/i);
  expect(model.help).toMatch(/cylinder.*150π cm³/i);
  expect(data["G-MG.A.3"].teaching!.worked).toMatch(/incenter.*perpendicular.*0.2 cm/i);
});

it("uses density to find a quantity and to recover area or volume", () => {
  const item = checks()["G-MG.A.2"];
  expect(item.check).toMatch(/45 plants.*18 g/);
  expect(item.help).toContain("20 plants");
  expect(item.help).toContain("24 g");
  expect(item.help).toContain("45 plants ÷ (5 plants/m²) = 9 m²");
  expect(item.help).toContain("18 g ÷ (6 g/cm³) = 3 cm³");
  expect(item.teaching?.worked).toContain("40 shrubs ÷ (8 shrubs/m²) = 5 m²");
  expect(item.teaching?.worked).toContain("36 g ÷ (4 g/cm³) = 9 cm³");
  expect(item.return.solution).toContain("81 g ÷ (2.7 g/cm³) = 30 cm³");
});

it("checks a signed rate without repeating the IM2 change and elapsed time", () => {
  const rate = checks()["F-IF.B.6"];
  expect(rate.check).toContain("56 m at 3 seconds and 11 m at 8 seconds");
  expect(rate.help).toContain("11 − 56 = −45 m");
  expect(rate.help).toContain("8 − 3 = 5 seconds");
  expect(rate.help).toContain("−9 m/s");
  expect(rate.entry.solution).toContain("(29 − 7)/4 = 5.5 m/s");
});

it("requires a new formula after the earlier trapezoid and checks the units", () => {
  const { entry, return: retry } = checks()["A-CED.A.4"];
  expect(entry.prompt).toContain("d = vt + at²/2");
  expect(entry.solution).toContain("a = 2(d − vt)/t²");
  expect(entry.solution).toContain("t ≠ 0");
  expect(entry.solution).toContain("7 m/s²");
  expect(entry.solution).toContain("5(4) + 7(4²)/2 = 76 m");
  expect(retry.solution).toContain("11 cm");
});

it("checks a new pair of factors after the IM2 quadratic substitution", () => {
  const { return: retry, confirmation } = checks()["A-SSE.A.2"];
  expect(retry.prompt).toContain("25t² − (3t + 14)²");
  expect(retry.solution).toContain("(2t − 14)(8t + 14)");
  expect(retry.solution).toContain("t = −7/4");
  expect(confirmation.prompt).toContain("(y − 4)⁴ − 20(y − 4)² + 64");
  expect(confirmation.solution).toContain("(z − 4)(z − 16)");
  expect(confirmation.solution).toContain("y = 0, 2, 6 or 8");
  for (const y of [0, 2, 6, 8]) expect((y - 4) ** 4 - 20 * (y - 4) ** 2 + 64).toBe(0);
});
