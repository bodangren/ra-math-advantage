import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Page from "@/app/teacher/[course]/assessments/page";
import items from "@/curriculum/precalc/assessment-forms.json";

const session = vi.hoisted(() => vi.fn());
vi.mock("@/lib/courses/access", () => ({
  requireCourse: async (role: string, params: Promise<{ course: string }>, path: string) => {
    expect(role).toBe("teacher");
    const claims = await session(path);
    return { claims, courseKey: (await params).course };
  },
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw Error("not found");
  },
}));
const page = (params: { block?: string; form?: string; view?: string } = {}) =>
  Page({ params: Promise.resolve({ course: "precalc" }), searchParams: Promise.resolve(params) });
beforeEach(() => {
  vi.resetAllMocks();
  session.mockResolvedValue({ role: "teacher" });
});

// Unit, day within unit, first and last topic on that assessment.
const days = [
  [1, 11, 1, 3],
  [1, 21, 1, 6],
  [1, 38, 7, 11],
  [1, 48, 1, 14],
  [2, 10, 1, 4],
  [2, 20, 5, 8],
  [2, 34, 9, 13],
  [2, 47, 1, 15],
  [3, 12, 1, 3],
  [3, 22, 4, 7],
  [3, 30, 8, 10],
  [3, 36, 8, 12],
  [3, 47, 1, 15],
  [4, 9, 1, 4],
  [4, 17, 5, 7],
  [4, 31, 10, 13],
  [4, 34, 1, 14],
];

it("requires a staff session for the list and both print views", async () => {
  for (const choice of [
    {},
    { block: "1", form: "initial" },
    { block: "1", form: "retake", view: "key" },
  ]) {
    session.mockRejectedValueOnce(new Error("teacher required"));
    await expect(page(choice)).rejects.toThrow("teacher required");
  }
  expect(session).toHaveBeenCalledWith("/teacher/precalc/assessments");
});

it.each([
  { block: "18", form: "initial" },
  { block: "01", form: "initial" },
  { form: "retake" },
  { block: "2", form: "constructor" },
  { block: "3", form: "initial", view: "keys" },
])("refuses invalid assessment parameters %j", async (params) => {
  await expect(page(params)).rejects.toThrow("not found");
});

it("lists only the scheduled quizzes and tests and keeps the items off the list", async () => {
  render(await page());
  expect(screen.getByRole("link", { name: "Teacher dashboard" })).toHaveAttribute(
    "href",
    "/teacher/dashboard?course=precalc",
  );
  expect(screen.getByRole("heading", { level: 1, name: "Tests and retakes" })).toBeVisible();
  expect(screen.getAllByRole("heading", { level: 2, name: /^Block / })).toHaveLength(17);
  expect(screen.getAllByRole("heading", { name: /Quiz/ })).toHaveLength(4);
  expect(screen.getAllByRole("link", { name: /Retake for/ })).toHaveLength(17);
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
  for (const pair of Object.values(items)) {
    for (const item of [pair.initial, pair.retake]) {
      expect(document.body.textContent).not.toContain(item.prompt);
      expect(document.body.textContent).not.toContain(item.solution);
    }
  }
});

it("uses fresh, scored pairs for every scheduled topic and all 58 topics", () => {
  const slugs = days.flatMap(([unit, day, first, last]) =>
    Array.from(
      { length: last - first + 1 },
      (_, i) => "unit-" + unit + "-topic-" + (first + i) + "-day-" + day,
    ),
  );
  expect(Object.keys(items).sort()).toEqual(slugs.sort());
  expect(new Set(slugs.map((s) => s.split("-day-")[0])).size).toBe(58);
  const prompts = new Set<string>();
  for (const pair of Object.values(items)) {
    expect(Object.keys(pair).sort()).toEqual(["followUp", "initial", "retake"]);
    expect(pair.followUp.focus.length).toBeGreaterThan(30);
    for (const item of [pair.initial, pair.retake]) {
      expect(item.prompt.length).toBeGreaterThan(24);
      expect(item.solution.length).toBeGreaterThan(12);
      expect(item.criteria.match(/1 point/gi)).toHaveLength(2);
      expect(item.prompt).not.toMatch(/(?:answer key|solution:|1 point|\\begin\{|\$\\)/i);
      expect(item.prompt).not.toContain(item.solution);
      expect(prompts.has(item.prompt)).toBe(false);
      prompts.add(item.prompt);
    }
  }
  expect(prompts.size).toBe(222);
});

it.each(days.map((day, i) => [i + 1, ...day]))(
  "separates the questions, answers and grading for block %i",
  async (index, unit, day, first, last) => {
    const catalog = render(await page());
    const checks = Array.from(catalog.container.querySelectorAll("#standards a"), (link) => {
      const [topic, title] = link.textContent!.split(" · ");
      return { topic, title, key: link.getAttribute("href") + "&view=key" };
    });
    catalog.unmount();
    const block = String(index);
    for (const form of ["initial", "retake"] as const) {
      for (const view of ["questions", "key"]) {
        const result = render(await page({ block, form, view }));
        const article = result.container.querySelector("article")!;
        expect(article.querySelector("h1")).toHaveTextContent("Unit " + unit);
        expect(article.querySelector("h1")).toHaveTextContent("Day " + day);
        expect(article).toHaveTextContent(String(last - first + 1) + " questions");
        const questions = article.querySelectorAll("ol > li");
        expect(questions).toHaveLength(last - first + 1);
        questions.forEach((li, i) => {
          const pair =
            items[("unit-" + unit + "-topic-" + (first + i) + "-day-" + day) as keyof typeof items];
          const item = pair[form];
          expect(li.textContent).toContain(item.prompt);
          expect(li.textContent).not.toContain(
            pair[form === "initial" ? "retake" : "initial"].prompt,
          );
          if (view === "key") {
            expect(li.textContent).toContain(item.solution);
            expect(li.textContent).toContain(item.criteria.replace(/1 point for /gi, "Check for "));
            const topic = "Topic " + unit + "." + (first + i);
            expect(li.querySelector("p + p")?.textContent).toBe(topic);
            const key = "/teacher/precalc/assessments?standard=" + pair.followUp.row + "&view=key";
            const skill = checks.find((item) => item.key === key);
            expect(skill).toBeDefined();
            const firstLink = li.querySelector("a")!;
            expect(firstLink.closest("details")).toBeNull();
            const useReturn = [
              "1.3/21",
              "1.11/38",
              "1.13/48",
              "1.14/48",
              "2.1/47",
              "2.7/20",
              "2.12/47",
              "2.13/34",
              "3.3/12",
              "3.3/47",
              "3.7/22",
              "3.7/47",
              "4.7/34",
              "4.10/34",
            ].includes(unit + "." + (first + i) + "/" + day);
            expect(firstLink).toHaveAttribute(
              "href",
              useReturn ? key.replace("&view=key", "&form=return&view=key") : key,
            );
            expect(firstLink).toHaveTextContent("Check one step · " + skill!.title);
            expect(li).toHaveTextContent(pair.followUp.focus);
            expect(li).toHaveTextContent("Return to the missed step");
            const related = li.querySelector("details")!;
            expect(related.open).toBe(false);
            expect(related.closest(".print\\:hidden")).not.toBeNull();
            expect(related.querySelector("summary")).toHaveTextContent("Related written checks");
            expect(related).toHaveTextContent(/only if.*matches the missed step/i);
            const links = Array.from(related.querySelectorAll("a"), (link) => ({
              title: link.textContent,
              key: link.getAttribute("href"),
            }));
            expect(links.length).toBeGreaterThan(0);
            if (topic === "Topic 3.13") {
              expect(links).toEqual([
                {
                  title: "Find circle coordinates and recover the radius and angle",
                  key: "/teacher/precalc/assessments?standard=912&view=key",
                },
              ]);
              expect(related).toHaveTextContent(/Topic 3\.3.*negative radius.*complex number/i);
            } else {
              expect(links).toEqual(
                checks
                  .filter((check) => check.topic === topic)
                  .map(({ title, key }) => ({ title, key })),
              );
            }
          } else {
            expect(li.querySelector("a,details")).toBeNull();
            expect(li.textContent).toBe(item.prompt);
          }
        });
        result.unmount();
      }
    }
  },
);

it.each(["initial", "retake"] as const)(
  "distinguishes the secant slope from its reciprocal on the %s form",
  (form) => {
    const { prompt, solution, criteria } = items["unit-4-topic-5-day-34"][form];
    const [product, x, next, start, y] = prompt
      .replaceAll("−", "-")
      .match(/-?\d+(?:\.\d+)?/g)!
      .map(Number);
    const dx = next - x;
    const dy = product / next - y;
    expect(start).toBe(x);
    expect(x * y).toBe(product);
    expect(dy / dx).not.toBeCloseTo(dx / dy);
    expect(dx).toBeGreaterThan(0);
    expect(dx).toBeLessThanOrEqual(0.5);
    const key = solution.replaceAll("−", "-");
    expect(key).toContain(`(${next}, ${product / next})`);
    expect(key).toContain(`${dy}/${Number(dx.toFixed(2))} = ${Number((dy / dx).toFixed(2))}`);
    const interval = `as x increases from ${x} to ${next}`;
    expect(prompt).toContain(interval);
    expect(key.toLowerCase()).toContain(`${interval}, y ${dy > 0 ? "increases" : "decreases"}`);
    expect(criteria).toContain("Δy/Δx");
  },
);

it.each(["initial", "retake"] as const)(
  "separates travel from the two distances to the origin on the %s form",
  (form) => {
    const { prompt, solution, criteria } = items["unit-4-topic-9-day-34"][form];
    const [x, y, vx, vy, seconds] = prompt.replaceAll("−", "-").match(/-?\d+/g)!.map(Number);
    const endX = x + vx * seconds;
    const endY = y + vy * seconds;
    const distance = Math.hypot(endX, endY);
    const travel = Math.hypot(vx, vy) * seconds;
    expect(Math.hypot(x, y) + distance).toBeGreaterThan(travel);
    expect(distance).not.toBe(travel);
    expect(distance).not.toBe(Math.hypot(vx, vy));
    expect(solution.replaceAll("−", "-")).toContain(`(${endX}, ${endY})`);
    expect(solution).toContain(`= ${travel} m.`);
    expect(solution).toContain(`${distance} m from the origin`);
    expect(criteria).toContain("starting position");
  },
);

it("accepts alternate bases and displacement and states the model conditions", () => {
  for (const form of ["initial", "retake"] as const) {
    expect(items["unit-2-topic-4-day-47"][form].criteria).toContain("relate the multiplier");
    expect(items["unit-3-topic-8-day-47"][form].criteria).toContain("transformed period");
    expect(items["unit-2-topic-12-day-47"][form].criteria).toContain("valid change of base");
    expect(items["unit-2-topic-13-day-34"][form].prompt).toMatch(/log base 1\/[34]/);
    expect(items["unit-3-topic-7-day-22"][form].prompt).toMatch(/after (hour|second) 0/);
    expect(items["unit-4-topic-9-day-34"][form].criteria).toContain(
      "magnitude of the displacement",
    );
    expect(items["unit-4-topic-14-day-34"][form].prompt).toContain("start of the hour");
  }
});

it("credits reciprocal bounds and equivalent angle identities on both forms", () => {
  for (const form of ["initial", "retake"] as const) {
    const bound = items["unit-3-topic-11-day-47"][form].criteria;
    expect(bound).toContain(form === "initial" ? "|y − 5| ≥ 3" : "|y + 2| ≥ 4");
    expect(bound).toContain(form === "initial" ? "cosine" : "sine");
    const identity = items["unit-3-topic-12-day-47"][form].criteria;
    expect(identity).toContain("a valid angle identity");
    expect(identity).toContain(form === "initial" ? "√2/2" : "1/2");
  }
});

it("selects the scored step when a topic appears on more than one assessment", () => {
  expect(items["unit-1-topic-2-day-21"].followUp.row).toBe(860);
  expect(items["unit-1-topic-1-day-11"].followUp.row).toBe(855);
  expect(items["unit-1-topic-1-day-21"].followUp.row).toBe(854);
  expect(items["unit-1-topic-1-day-48"].followUp.row).toBe(42);
  expect(items["unit-2-topic-1-day-47"].followUp.row).toBe(892);
  expect(new Set(Object.values(items).map((pair) => pair.followUp.focus)).size).toBe(111);
});

it("separates the average rate from each endpoint distance on Day 48", () => {
  const { prompt, solution, criteria } = items["unit-1-topic-2-day-48"].initial;
  const [k, a, b] = prompt.match(/\d+/g)!.map(Number);
  const d = (t: number) => t * (t + k);
  const rate = (d(b) - d(a)) / (b - a);
  expect([d(a), d(b)]).not.toContain(rate);
  expect(solution).toContain(`(${d(b)}−${d(a)})/(${b}−${a}) = ${rate}`);
  expect(criteria).toContain(`rate ${rate}.`);
});

it("requires a nonzero change for the final quadratic interval", () => {
  const { prompt, solution, criteria } = items["unit-1-topic-3-day-48"].initial;
  const [a, b, c, start, middle, end, next] = prompt.match(/\d+/g)!.map(Number);
  const first = (b - a) / (middle - start);
  const second = (c - b) / (end - middle);
  const third = 2 * second - first;
  const result = c + (next - end) * third;
  expect([a, b, c]).not.toContain(result);
  expect(solution).toContain(`${c}+${next - end}(${third}) = ${result}`);
  expect(criteria).toContain(`rates ${first}, ${second}, ${third} to obtain ${result}`);
});

it("checks an odd number of negative constant factors on the binomial retake", () => {
  const { prompt, solution, criteria } = items["unit-1-topic-11-day-48"].retake;
  expect(prompt).toContain("x³ in (x−2)⁶");
  const ways = (6 * 5 * 4) / (3 * 2);
  const coefficient = ways * (-2) ** 3;
  expect(solution).toContain(`${ways}(−2)³ = ${coefficient}`.replace("-", "−"));
  expect(criteria).toContain("−160");
});

it("uses different inverse values to compute the retake rate", () => {
  const { initial, retake } = items["unit-2-topic-10-day-34"];
  const powers = [initial, retake].map(({ prompt, solution }) => {
    const [x, y, , a, b, low, high] = prompt.match(/\d+/g)!.map(Number);
    expect([low, high]).toEqual([a, b]);
    const base = y ** (1 / x);
    const pair = [a, b].map((value) => Math.round(Math.log(value) / Math.log(base)));
    expect(pair.map((power) => base ** power)).toEqual([a, b]);
    expect(solution).toContain("inverse values are " + pair.join(" and "));
    return pair;
  });
  expect(new Set(powers.flat()).size).toBe(4);
  expect(retake.solution).toContain("(4 − 0)/(81 − 1) = 1/20");
  expect(retake.criteria).toContain("1/20");
});

it.each(["initial", "retake"] as const)(
  "uses a full cycle and a unique turn to justify the least period on the %s form",
  (form) => {
    const motion = items["unit-3-topic-1-day-12"][form];
    const durations = [...motion.prompt.matchAll(/in (\d+) (?:minutes|seconds)/g)];
    const graph = items["unit-3-topic-5-day-47"][form];
    const [start, , , , end] = graph.prompt.match(/\d+/g)!.map(Number);
    for (const { solution } of [motion, graph]) {
      expect(solution).toMatch(/one (maximum|minimum) per cycle/i);
    }
    const period = durations.reduce((total, match) => total + Number(match[1]), 0);
    expect(motion.solution).toContain(`least period is ${period}`);
    expect(graph.solution).toContain(`least period is ${end - start}`);
    expect(graph.criteria).toContain("full cycle");
  },
);

it("checks independent columns as well as dependent columns on Day 31", () => {
  const pair = items["unit-4-topic-11-day-31"];
  for (const item of [pair.initial, pair.retake]) {
    const [a, b, c, d] = item.prompt.replaceAll("−", "-").match(/-?\d+/g)!.map(Number);
    const det = a * d - b * c;
    expect(det === 0).toBe(item === pair.initial);
    expect(item.solution).toContain(`= ${det}.`);
    expect(item.criteria).toContain(det ? "an inverse exists" : "no inverse exists");
  }
});

it("uses different negative area determinants on the two Day 31 forms", () => {
  const { initial, retake } = items["unit-4-topic-12-day-31"];
  const factors = [initial, retake].map(({ prompt, solution }) => {
    const [a, b, c, d, x, y, area] = prompt.replaceAll("−", "-").match(/-?\d+/g)!.map(Number);
    const det = a * d - b * c;
    expect(det).toBeLessThan(0);
    expect(solution.replaceAll("−", "-")).toContain(`(${a * x + b * y}, ${c * x + d * y})`);
    expect(solution).toContain(`get ${area * Math.abs(det)} square units`);
    return Math.abs(det);
  });
  expect(factors[0]).not.toBe(factors[1]);
});

it("sends each follow-up to a topic inside its assessment range", () => {
  const checks = Object.values(
    import.meta.glob<{ default: Record<string, { row: number }> }>(
      "@/curriculum/precalc/skill-checks/*.json",
      { eager: true },
    ),
  ).flatMap((file) => Object.values(file.default) as { row: number; lesson: string }[]);
  for (const [slug, pair] of Object.entries(items)) {
    const [unit, , day] = slug.match(/\d+/g)!.map(Number);
    const last = days.find(([u, d]) => u === unit && d === day)![3];
    const lesson = checks.find((check) => check.row === pair.followUp.row)!.lesson;
    const [topicUnit, topic] = lesson
      .match(/(\d+)\.(\d+)/)!
      .slice(1)
      .map(Number);
    expect(topicUnit * 100 + topic, slug).toBeLessThanOrEqual(unit * 100 + last);
  }
});
