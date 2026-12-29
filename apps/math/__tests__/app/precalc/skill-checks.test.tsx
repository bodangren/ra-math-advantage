import { render, screen, within } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Page from "@/app/teacher/[course]/assessments/page";
import { PRECALCULUS_LEARNING_EVIDENCE_PILOT_NODE_IDS as nodes } from "@/lib/precalc/learning-evidence/precalc-pilot";
import change from "@/curriculum/precalc/skill-checks/change.json";
import rates from "@/curriculum/precalc/skill-checks/rates.json";
import polynomials from "@/curriculum/precalc/skill-checks/polynomials.json";
import tangent from "@/curriculum/precalc/skill-checks/tangent.json";
import rational from "@/curriculum/precalc/skill-checks/rational.json";
import transformations from "@/curriculum/precalc/skill-checks/transformations.json";
import selection from "@/curriculum/precalc/skill-checks/selection.json";
import modeling from "@/curriculum/precalc/skill-checks/modeling.json";
import graphs from "@/curriculum/precalc/skill-checks/graphs.json";
import zeros from "@/curriculum/precalc/skill-checks/zeros.json";
import tails from "@/curriculum/precalc/skill-checks/tails.json";
import sequences from "@/curriculum/precalc/skill-checks/sequences.json";
import exponents from "@/curriculum/precalc/skill-checks/exponents.json";
import fit from "@/curriculum/precalc/skill-checks/fit.json";
import composition from "@/curriculum/precalc/skill-checks/composition.json";
import logarithms from "@/curriculum/precalc/skill-checks/logarithms.json";
import logsolve from "@/curriculum/precalc/skill-checks/logsolve.json";
import semilog from "@/curriculum/precalc/skill-checks/semilog.json";
import periodic from "@/curriculum/precalc/skill-checks/periodic.json";
import circle from "@/curriculum/precalc/skill-checks/circle.json";
import waves from "@/curriculum/precalc/skill-checks/waves.json";
import inverse from "@/curriculum/precalc/skill-checks/inverse.json";
import identities from "@/curriculum/precalc/skill-checks/identities.json";
import polar from "@/curriculum/precalc/skill-checks/polar.json";
import motion from "@/curriculum/precalc/skill-checks/motion.json";
import conics from "@/curriculum/precalc/skill-checks/conics.json";
import vectors from "@/curriculum/precalc/skill-checks/vectors.json";
import matrices from "@/curriculum/precalc/skill-checks/matrices.json";
import items from "@/curriculum/precalc/assessment-forms.json";

const auth = vi.hoisted(() => vi.fn());
vi.mock("@/lib/courses/access", () => ({
  requireCourse: async (role: string, params: Promise<{ course: string }>, path: string) => {
    expect(role).toBe("teacher");
    const claims = await auth(path);
    return { claims, courseKey: (await params).course };
  },
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw Error("not found");
  },
}));
const page = (params: Record<string, unknown> = {}) =>
  Page({ params: Promise.resolve({ course: "precalc" }), searchParams: Promise.resolve(params) });
beforeEach(() => {
  auth.mockReset();
  auth.mockResolvedValue({ role: "teacher" });
});

// Rows from the continuous graph, in dashboard pilot order. Four start in an earlier course.
const rows = [
  856, 857, 858, 860, 863, 861, 864, 865, 868, 640, 866, 867, 872, 870, 760, 874, 859, 862,
];

it("requires staff access before resolving links to questions and keys", async () => {
  for (const request of [
    { skill: nodes[0] },
    { standard: "856", view: "key" },
    { skill: "unknown" },
  ]) {
    auth.mockRejectedValueOnce(Error("staff only"));
    await expect(page(request)).rejects.toThrow("staff only");
  }
  expect(auth).toHaveBeenCalledWith("/teacher/precalc/assessments");
});

it.each([
  { skill: "constructor" },
  { skill: "__proto__" },
  { skill: nodes[0] + ".guided_practice" },
  { skill: [nodes[0], nodes[1]] },
  { skill: nodes[1], standard: "856" },
  { standard: "0856" },
  { standard: "99999" },
  { standard: "856", block: "1" },
  { standard: "856", form: "review" },
  { standard: "856", view: "solutions" },
  { standard: ["856"] },
])("rejects invalid or mixed check selection %j", async (params) => {
  await expect(page(params)).rejects.toThrow("not found");
});

it("lists each skill once and keeps the questions out of the schedule", async () => {
  render(await page());
  const list = within(screen.getByRole("region", { name: "Written skill checks" }));
  expect(document.body).not.toHaveTextContent("Skill row");
  const groups = document.querySelectorAll<HTMLDetailsElement>("#standards details:has(ul)");
  expect(groups).toHaveLength(4);
  for (const [i, group] of Array.from(groups).entries()) {
    expect(group.open).toBe(false);
    expect(group.querySelector("summary")).toHaveTextContent("Unit " + (i + 1));
    group.open = true;
    for (const link of group.querySelectorAll("a"))
      expect(link.textContent).toMatch(new RegExp("^Topic " + (i + 1) + "[.]"));
  }
  const links = list.getAllByRole("link");
  expect(links).toHaveLength(112);
  const topics = links.map((link) => link.textContent?.split(" · ")[0]);
  expect([...new Set(topics)]).toEqual([
    ...Array.from({ length: 14 }, (_, i) => "Topic 1." + (i + 1)),
    ...Array.from({ length: 15 }, (_, i) => "Topic 2." + (i + 1)),
    ...Array.from({ length: 15 }, (_, i) => "Topic 3." + (i + 1)).filter((t) => t !== "Topic 3.13"),
    ...Array.from({ length: 14 }, (_, i) => "Topic 4." + (i + 1)),
  ]);
  expect(screen.getAllByRole("link", { name: /Retake for Block/ })).toHaveLength(17);
  expect(list.getByText(/do not change placement/)).toBeVisible();
  for (const row of [
    ...rows,
    878,
    879,
    880,
    881,
    882,
    818,
    883,
    767,
    884,
    885,
    886,
    887,
    888,
    889,
    821,
    890,
    962,
    42,
    853,
    854,
    855,
    753,
    776,
    869,
    871,
    873,
    875,
    876,
    877,
    891,
    892,
    893,
    894,
    895,
    896,
    271,
    897,
    898,
    963,
    899,
    900,
    901,
    805,
    902,
    903,
    801,
    803,
    904,
    905,
    906,
    907,
    908,
    909,
    843,
    910,
    911,
    942,
    912,
    913,
    914,
    915,
    850,
    916,
    917,
    918,
    920,
    921,
    852,
    922,
    923,
    924,
    925,
    926,
    927,
    928,
    929,
    930,
    931,
    932,
    964,
    933,
    934,
    935,
    965,
    966,
    936,
    967,
    937,
    938,
    939,
    940,
    941,
    968,
  ])
    expect(links.map((link) => link.getAttribute("href"))).toContain(
      "/teacher/precalc/assessments?standard=" + row,
    );
});

it.each(nodes.map((node, i) => [node, rows[i]] as const))(
  "opens the same written check for %s and its shared graph row",
  async (node, row) => {
    const direct = render(await page({ skill: node }));
    expect(direct.container.querySelector("article")).toHaveTextContent("Direct entry");
    const text = direct.container.textContent;
    direct.unmount();
    const alternate = render(await page({ standard: String(row) }));
    expect(alternate.container.textContent).toBe(text);
    expect(screen.getByRole("link", { name: "Independent confirmation" })).toHaveAttribute(
      "href",
      "/teacher/precalc/assessments?standard=" + row + "&form=confirmation",
    );
  },
);

const tasks = {
  ...change,
  ...rates,
  ...polynomials,
  ...tangent,
  ...rational,
  ...transformations,
  ...selection,
  ...modeling,
  ...graphs,
  ...zeros,
  ...tails,
  ...sequences,
  ...exponents,
  ...fit,
  ...composition,
  ...logarithms,
  ...logsolve,
  ...semilog,
  ...periodic,
  ...circle,
  ...waves,
  ...inverse,
  ...identities,
  ...polar,
  ...motion,
  ...conics,
  ...vectors,
  ...matrices,
};
const stages = ["entry", "return", "confirmation"] as const;

it("compares the two measured average rates without assuming constant motion", () => {
  const task = rates["math.precalc.skill.1.3.classify-linear-vs-quadratic-from-rate-patterns"];
  expect(task.check).toContain("average rates");
  expect(task.check).toContain("4/2 = 2");
});

it("locates the starting term before taking a fractional step", () => {
  const task = sequences["math.us-hs.skill.extend-a-sequence-to-a-real-domain-function"];
  expect(task.check).toContain("index 0");
  expect(task.check).toContain("0.5");
});

it("identifies two angles with the same sine height", () => {
  const task = identities["math.us-hs.skill.solve-trigonometric-equations-on-specified-intervals"];
  expect(task.check).toContain("π/6 and 5π/6 both give height 1/2");
});

it("plots residuals vertically for both time and stop number", () => {
  const task = fit["math.us-hs.skill.validate-function-models-with-residual-analysis"];
  expect(task.return.solution).toContain("residual in visitors against hour");
  expect(task.confirmation.solution).toContain("residual in crates against stop number");
  expect(task.help).toContain("time or stop number on the horizontal axis");
});

it("identifies the logarithm that changes base after condensation", () => {
  const task = logarithms["math.us-hs.skill.expand-and-condense-logarithmic-expressions"];
  expect(task.return.solution).toContain("log_7(a) = ln(a)/ln(7)");
});

it("divides the score change by the transformed input change for the slope", () => {
  const task = logsolve["math.us-hs.skill.construct-logarithmic-models-from-data"];
  expect(task.check).toContain("log₂(4) = 2");
  expect(task.check).toContain("Divide the change in score by 2");
});

it.each(stages)("distinguishes a ray slope from the tangent graph on %s", (form) => {
  const { solution } =
    tangent["math.us-hs.skill.construct-the-tangent-graph-from-the-unit-circle"][form];
  expect(solution).toMatch(/ray slope/i);
  expect(solution).toContain("tan θ approaches −∞");
  expect(solution).toContain("tan θ approaches +∞");
  expect(solution).not.toContain("endpoints have x = 0");
});

it.each([
  ["entry", "1 < 2 < 4"],
  ["return", "0 < π/4 < π/2"],
  ["confirmation", "π/2 < 3π/4 < π"],
] as const)("asks why the %s interval works for polar interpolation", (form, bounds) => {
  const task = polar["math.us-hs.skill.analyze-rates-of-change-in-polar-functions"][form];
  expect(task.prompt).toContain("Explain why this interval");
  expect(task.solution).toContain(bounds);
});

it("covers all dashboard nodes with separate tasks and leaves the test questions private", async () => {
  expect(Object.keys(tasks).sort()).toEqual(
    [
      ...nodes,
      ...Object.keys(tangent),
      ...Object.keys(rational),
      ...Object.keys(transformations),
      ...Object.keys(selection),
      ...Object.keys(modeling),
      ...Object.keys(graphs),
      ...Object.keys(zeros),
      ...Object.keys(tails),
      ...Object.keys(sequences),
      ...Object.keys(exponents),
      ...Object.keys(fit),
      ...Object.keys(composition),
      ...Object.keys(logarithms),
      ...Object.keys(logsolve),
      ...Object.keys(semilog),
      ...Object.keys(periodic),
      ...Object.keys(circle),
      ...Object.keys(waves),
      ...Object.keys(inverse),
      ...Object.keys(identities),
      ...Object.keys(polar),
      ...Object.keys(motion),
      ...Object.keys(conics),
      ...Object.keys(vectors),
      ...Object.keys(matrices),
    ].sort(),
  );
  const prompts = new Set(
    Object.values(items).flatMap(({ initial, retake }) => [initial.prompt, retake.prompt]),
  );
  const menu = render(await page());
  for (const [id, task] of Object.entries(tasks)) {
    const node = nodes.find((n) => n === id);
    if (node) {
      expect(task.row).toBe(rows[nodes.indexOf(node)]);
      expect(task.lesson).toBe("Topic " + node.split(".").slice(3, 5).join("."));
    }
    for (const stage of stages) {
      const { prompt, solution } = task[stage];
      expect(prompts.has(prompt)).toBe(false);
      prompts.add(prompt);
      expect(menu.container.textContent).not.toContain(prompt);
      expect(menu.container.textContent).not.toContain(solution);
    }
  }
});

it.each(stages)(
  "keeps the %s copy separate from keys, other questions and scoring guidance",
  async (form) => {
    for (const item of Object.values(tasks)) {
      const standard = String(item.row);
      const task = item[form];
      for (const view of ["questions", "key"]) {
        const rendered = render(await page({ standard, form, view }));
        const sheet = rendered.container.querySelector("article")!;
        expect(sheet.textContent).toContain(task.prompt);
        for (const stage of stages.filter((s) => s !== form))
          expect(sheet.textContent).not.toContain(item[stage].prompt);
        expect(sheet.querySelectorAll("svg")).toHaveLength(
          "graph" in task || "wave" in task ? 1 : 0,
        );
        expect(sheet.querySelectorAll("form,input,button")).toHaveLength(0);
        const key = view === "key";
        expect(sheet).toHaveTextContent(key ? "Teacher key" : "Student copy");
        expect(sheet).not.toHaveTextContent("Skill row");
        expect(sheet).toHaveTextContent("AP Precalculus · " + item.lesson);
        for (const detail of [task.solution, item.criteria, item.check, item.help]) {
          expect(sheet.textContent?.includes(detail), item.title).toBe(key);
        }
        expect(
          within(sheet).getByRole("link", { name: key ? "Open student copy" : "Open teacher key" }),
        ).toHaveAttribute(
          "href",
          "/teacher/precalc/assessments?standard=" +
            standard +
            "&form=" +
            form +
            (key ? "" : "&view=key"),
        );
        rendered.unmount();
      }
    }
  },
);

it("uses the narrow shared graph skill for tangent construction without changing pilot credit", async () => {
  const id = "math.us-hs.skill.construct-the-tangent-graph-from-the-unit-circle";
  const sheet = render(await page({ skill: id }));
  expect(sheet.container.querySelector("article")).toHaveTextContent("AP Precalculus · Topic 3.8");
  expect(sheet.container.querySelector("article")).toHaveTextContent(/unit circle/i);
  const key = render(await page({ skill: id, view: "key" }));
  const guidance = key.container.querySelector("article");
  expect(guidance).toHaveTextContent(/Lesson 9\.2.*slopes.*vertical rays/i);
  expect(guidance).toHaveTextContent(/Lesson 9\.3.*special angles/i);
  expect(nodes).not.toContain(id);
});
