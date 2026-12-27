import { readFileSync } from "node:fs";
import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import Page from "@/app/student/[course]/prerequisites/page";
import { studentPrerequisitePath } from "@/lib/courses/prerequisites";
import lessons from "@/curriculum/prerequisite-lessons.json";
import { links, figures } from "@/curriculum/prerequisite-practice.json";

const access = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("missing");
  },
  redirect: (url: string) => {
    throw new Error("redirect " + url);
  },
}));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: async () => ({ sub: "student" }),
}));
vi.mock("@/lib/convex/server", () => ({
  api: {},
  internal: { auth: { listCourseAccess: "courses" } },
  fetchInternalQuery: access,
}));
function page(course: string, lesson?: string | string[]) {
  return Page({ params: Promise.resolve({ course }), searchParams: Promise.resolve({ lesson }) });
}
beforeEach(() => {
  access.mockResolvedValue([{ courseKey: "precalc", status: "active" }]);
});

it("uses only the student fields from each direct link in the teacher report", () => {
  const html = readFileSync("../../outputs/hs-curriculum-review.html", "utf8");
  const data = JSON.parse(
    html.split('<script id="data" type="application/json">')[1].split("</script>")[0],
  );
  // Read the report's data literals without executing its scripts.
  function read<T>(name: string): T {
    const raw = html.split(`    const ${name} = `)[1].split(/\n    [}\]];/)[0];
    return JSON.parse(
      (raw + (raw.startsWith("[") ? "]" : "}"))
        .replace(/^ +(\d+|retry):/gm, '"$1":')
        .replace(/^ +\/\/.*$/gm, "")
        .replace(/,(?=\s*[\]}])/g, "")
        .replace(/(\.\.\.)?checks\[(\d+)\]\.retry/g, (_, spread, id) => {
          const retry = JSON.stringify(checks[id].retry);
          return spread ? retry.slice(1, -1) : retry;
        }),
    );
  }
  const checks = read<Record<string, { retry: string[] }>>("checks");
  const pairs = read<[number, number][]>("prerequisiteLinks");
  const tasks = read<Record<string, string[]>>("prerequisiteTasks");
  const worked = read<Record<string, [string, string, string[], string, string]>>("workedSteps");
  const shared = read<Record<string, string[][]>>("sharedTasks");
  const independent = read<Record<string, string[][]>>("independentQuestions");
  expect(pairs).toHaveLength(138);
  expect(links).toEqual(
    pairs.map(([from, to]) => {
      const key = from + ">" + to;
      const [title, example, steps, practice] = worked[key];
      const forms = shared[to] ?? independent[to];
      return {
        from,
        to,
        source: data.skills[from - 1]["First lesson"],
        target: data.skills[to - 1]["First lesson"],
        skill: data.skills[to - 1].Skill,
        title,
        example,
        steps,
        practice,
        check: (tasks[key] ?? tasks[from])[0],
        retry: (forms?.[1] ?? tasks[to].slice(-2))[0],
      };
    }),
  );
  expect(new Set(links.map((row) => row.to)).size).toBe(120);
  expect(links.filter((row) => row.source.split(".")[0] !== row.target.split(".")[0])).toHaveLength(
    44,
  );
});

it("keeps every graph prompt legible without access to the teacher report", () => {
  const ids = new Set(
    links
      .flatMap((row) => [row.check, row.retry])
      .map((q) => q.split(" @")[1])
      .filter(Boolean),
  );
  expect(Object.keys(figures).sort()).toEqual(Array.from(ids).sort());
  for (const [id, description] of Object.entries(figures)) {
    const svg = readFileSync(`public/prerequisites/${id}.svg`, "utf8");
    expect(svg).toContain(`aria-label="${description}"`);
    expect(svg).not.toMatch(/<script|<foreignObject|\bon\w+=|href=|teacher key/i);
  }
});

it("maps every lesson to a real course slug and only links target lessons", () => {
  const targets = new Set(links.map((link) => link.target));
  expect(targets.size).toBe(92);
  expect(new Set(lessons.map((row) => row.code))).toEqual(
    new Set(links.flatMap((row) => [row.source, row.target])),
  );
  for (const { code, course, slug, target } of lessons) {
    const [name, unit, lesson] = code.split(".");
    expect(course).toBe(name === "APPC" ? "precalc" : name.toLowerCase());
    const file =
      course === "im1"
        ? `convex/seed/im1/seed_module_${unit}_lessons.ts`
        : course === "im2"
          ? "curriculum/im2/lessons.json"
          : course === "im3"
            ? "convex/seed/seed_lesson_standards.ts"
            : `convex/seed/precalc/seed_lesson_${unit}_${lesson}.ts`;
    expect(readFileSync(file, "utf8")).toContain(`"${slug}"`);
    if (course === "precalc") expect(slug.startsWith(`${unit}-${lesson}-`)).toBe(true);
    else expect(slug).toBe(`module-${unit}-lesson-${lesson}`);
    expect(target).toBe(targets.has(code));
    expect(studentPrerequisitePath(course, slug)).toBe(
      target ? `/student/${course}/prerequisites?lesson=${slug}` : undefined,
    );
  }
  expect(studentPrerequisitePath("im1", "module-1-lesson-1")).toBeUndefined();
  expect(studentPrerequisitePath("im3", "module-1-lesson-1")).toBe(
    "/student/im3/prerequisites?lesson=module-1-lesson-1",
  );
});

it.each([
  ["im1", 36, 61],
  ["im2", 16, 23],
  ["im3", 25, 35],
  ["precalc", 15, 19],
] as const)("offers the %s lesson index", async (course, targets, count) => {
  access.mockResolvedValue([{ courseKey: course, status: "active" }]);
  render(await page(course));
  const paths = screen
    .getAllByRole("link")
    .filter((el) =>
      el.getAttribute("href")?.startsWith(`/student/${course}/prerequisites?lesson=`),
    );
  expect(paths).toHaveLength(targets);
  const codes = lessons.filter((row) => row.course === course).map((row) => row.code);
  expect(links.filter((row) => codes.includes(row.target))).toHaveLength(count);
});

it("keeps help and the return problem in the target course without earlier enrollment", async () => {
  const { container } = render(await page("precalc", "2-1-arithmetic-geometric-sequences"));
  expect(screen.getByText(/A sequence starts at 12/)).toBeInTheDocument();
  expect(screen.getByText(/An arithmetic sequence starts with 5/)).toBeInTheDocument();
  expect(screen.getByText(/At indices 3 and 6/)).toBeInTheDocument();
  expect(container.querySelector('a[href^="/student/im1/"]')).toBeNull();
  expect(
    container.querySelector('a[href="/student/precalc/lesson/2-1-arithmetic-geometric-sequences"]'),
  ).toBeInTheDocument();
  expect(container.querySelector("form")).toBeNull();
});

it("permits a source lesson link for a completed course and renders graphs", async () => {
  access.mockResolvedValue([
    { courseKey: "im3", status: "active" },
    { courseKey: "im1", status: "completed" },
  ]);
  const { container } = render(await page("im3", "module-1-lesson-1"));
  expect(
    container.querySelector('a[href="/student/im1/lesson/module-4-lesson-2"]'),
  ).toBeInTheDocument();
  expect(container.querySelector('a[href^="/student/im2/"]')).toBeNull();
  expect(screen.getByAltText(/A parabola on axes/)).toBeInTheDocument();
  expect(container.textContent).not.toMatch(/@r741|@c49/);
});

it("rejects invalid courses, unauthorized access, duplicate parameters and unrelated lessons", async () => {
  await expect(page("other")).rejects.toThrow("missing");
  await expect(page("im3", "module-1-lesson-1")).rejects.toThrow("redirect /student/dashboard");
  await expect(page("precalc", ["2-1-arithmetic-geometric-sequences"])).rejects.toThrow("missing");
  await expect(page("precalc", "module-1-lesson-1")).rejects.toThrow("missing");
});

it("shows every check, worked example, practice and return question at the right lesson", async () => {
  for (const { course, code, slug, target } of lessons) {
    if (!target) continue;
    access.mockResolvedValue([{ courseKey: course, status: "active" }]);
    const { container, unmount } = render(await page(course, slug));
    const items = links.filter((link) => link.target === code);
    const articles = container.querySelectorAll("article");
    expect(articles).toHaveLength(items.length);
    items.forEach((item, i) => {
      for (const question of [item.check, item.example, ...item.steps, item.practice, item.retry]) {
        expect(articles[i].textContent).toContain(question.split(" @")[0]);
      }
    });
    expect(
      container.querySelector('a[href="/student/' + course + "/lesson/" + slug + '"]'),
    ).toBeInTheDocument();
    unmount();
  }
});
