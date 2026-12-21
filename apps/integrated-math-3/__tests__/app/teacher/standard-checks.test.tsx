import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import Page from "@/app/teacher/assessments/page";
import forms from "@/curriculum/assessment-forms.json";
import credit from "@/curriculum/skill-graph/im3-independent-practice-credit.json";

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
} & Record<(typeof stages)[number], { prompt: string; solution: string }>;
function checks(): Record<string, Task> {
  return JSON.parse(readFileSync("curriculum/standard-checks.json", "utf8"));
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
    const section = screen.getByRole("heading", { name }).closest("section")!;
    const labels = Array.from(section.querySelectorAll("strong")).map((a) => a.textContent);
    expect(labels).toHaveLength(count);
    expect(labels.every((code) => code?.startsWith(prefix))).toBe(true);
  }
  const links = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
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
    ["entry", 1, 5, 9, 12, "m/s"],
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
