import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import Skills from "@/app/student/[course]/practice/skills/page";
import { im3SkillSets, publicProblem } from "@/lib/practice/im3-skills";
import { lessonChecks } from "@/lib/lesson-checks";
import Page from "@/app/student/[course]/prerequisites/page";
import { studentPrerequisitePath } from "@/lib/courses/prerequisites";
import lessons from "@/curriculum/prerequisite-lessons.json";
import { publicFields, stages } from "@/lib/practice/prerequisite-fields";
import { links, figures } from "@/curriculum/prerequisite-practice.json";

const { access, prior, assigned, session, missed } = vi.hoisted(() => ({
  access: vi.fn(),
  prior: vi.fn(),
  missed: vi.fn(),
  assigned: vi.fn(),
  session: vi.fn(async (_destination: string) => ({ sub: "student" })),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("missing");
  },
  redirect: (url: string) => {
    throw new Error("redirect " + url);
  },
}));
vi.mock("@/lib/auth/server", () => ({
  requireStudentSessionClaims: session,
}));
vi.mock("@/lib/convex/server", () => ({
  api: {},
  internal: {
    auth: { listCourseAccess: "courses" },
    integrated: { getLesson: "lesson" },
    study: {
      getPrerequisiteReview: "misses",
      getIm3SkillAttempts: "history",
      getPrerequisiteAnswers: "prerequisites",
    },
  },
  fetchInternalQuery: (ref: string, args: object) =>
    ref === "misses"
      ? missed(args)
      : ref === "history"
        ? []
        : ref === "prerequisites"
          ? prior(args)
          : ref === "lesson"
            ? assigned(args)
            : access(ref, args),
}));
function page(course: string, lesson?: string | string[]) {
  return Page({ params: Promise.resolve({ course }), searchParams: Promise.resolve({ lesson }) });
}
beforeEach(() => {
  missed.mockReset().mockResolvedValue([]);
  assigned.mockReset().mockResolvedValue({ unassigned: true });
  prior.mockResolvedValue({ canSubmit: true, results: [] });
  access.mockResolvedValue([{ courseKey: "precalc", status: "active" }]);
});

// These rows correct the text or the source lesson of the teacher report. The report keeps the
// earlier text. The next test gives the reason for each correction.
const corrected: Record<string, object> = {
  "200>210": {
    check:
      "In interval notation, [ or ] includes an endpoint, ( or ) leaves it out, and ∪ means “or”. Write the union for x ≤ −1 or x > 4 in interval notation. Test −1, 2 and 5 to explain which regions belong.",
  },
  "435>433": {
    retry:
      "B lies between A and C. AB = x + 1, BC = x² and AC = 13. Write the segment equation. Test x = 3 and x = −4 in the equation. Each value that makes it true is a root. Then find all three lengths for each root. Which root fits the segment?",
  },
  "474>518": {
    example:
      "Angles P and X are right angles in triangles PQR and XYZ. QR = YZ and PQ = XY. Write a two-column proof of △PQR ≅ △XYZ.",
    steps: [
      "Statement: ∠P and ∠X are right angles. Reason: given. The sides opposite them, QR and YZ, are the hypotenuses.",
      "Statement: QR = YZ and PQ = XY. Reason: given. PQ and XY are legs.",
      "Statement: △PQR ≅ △XYZ. Reason: hypotenuse-leg theorem.",
    ],
    practice:
      "Angles B and E are right angles in triangles ABC and DEF. AC = DF and BC = EF. Write a two-column proof of △ABC ≅ △DEF. Name the role of each side.",
  },
  "474>519": {
    title: "Give a reason for each step",
    example:
      "Points P, Q, R and S lie on a line in that order. PR = QS. Write a two-column proof that PQ = RS.",
    steps: [
      "Statement: PR = QS. Reason: given.",
      "Statement: PR = PQ + QR and QS = QR + RS. Reason: segment addition.",
      "Statement: PQ + QR = QR + RS. Reason: substitution.",
      "Statement: PQ = RS. Reason: subtract QR from both sides.",
    ],
    practice:
      "In triangle PQR, angles Q and R are congruent. Sides opposite congruent angles are equal by the converse of the isosceles triangle theorem. Write a two-column proof with a given row and a conclusion row about two sides. Give a reason for each row.",
  },
  "706>710": {
    source: "IM2.12.5",
  },
  "356>831": {
    practice:
      "Four trips took 6, 10, 14 and 18 minutes. The mean is 12 minutes. Find the standard deviation if this is the full population. For a sample, divide by one less than the number of values. How would the standard deviation change if these were a sample?",
  },
};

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
  expect(pairs).toHaveLength(139);
  const teacherKeys = JSON.parse(
    readFileSync("app/teacher/[course]/assessments/prerequisite-keys.json", "utf8"),
  );
  const multipliers = links.find((row) => row.from === 255 && row.to === 256)!;
  expect(multipliers.check).toContain("least positive integer multipliers");
  expect(teacherKeys["255>256"].check).toMatch(
    /app requires the least positive integer multipliers/i,
  );
  expect(teacherKeys["255>256"].check).toMatch(/on paper, accept other pairs/i);
  expect(teacherKeys).toEqual(
    Object.fromEntries(
      pairs.map(([from, to]) => {
        const key = from + ">" + to;
        const forms = shared[to] ?? independent[to];
        const answers = {
          check: (tasks[key] ?? tasks[from])[1],
          practice: worked[key][4],
          retry: (forms?.[1] ?? tasks[to].slice(-2))[1],
        };
        for (const answer of Object.values(answers)) expect(answer.trim(), key).not.toBe("");
        return [key, answers];
      }),
    ),
  );
  const matched = im3SkillSets.filter((set) => {
    const rows = data.skills.filter((row: Record<string, string>) => row["Skill ID"] === set.id);
    expect(rows, set.id).toHaveLength(1);
    const target = Number(rows[0]["Review row"]);
    const direct = pairs.some(([, to]) => to === target);
    expect(set.prerequisiteTarget, set.id).toBe(direct ? target : undefined);
    return direct;
  });
  expect(matched).toHaveLength(15);
  expect(
    links.filter((row) => matched.some((set) => set.prerequisiteTarget === row.to)),
  ).toHaveLength(17);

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
        ...corrected[key],
      };
    }),
  );
  expect(new Set(links.map((row) => row.to)).size).toBe(121);
  expect(links.filter((row) => row.source.split(".")[0] !== row.target.split(".")[0])).toHaveLength(
    44,
  );
});

it("gives the notation and the rule that each corrected question needs", () => {
  const row = (from: number, to: number) => links.find((l) => l.from === from && l.to === to)!;
  // The Square Root Property starts in IM2 12.5. IM2 12.4 teaches factoring.
  expect(row(706, 710).source).toBe("IM2.12.5");
  expect(row(356, 831).practice).toContain("divide by one less than the number of values");
  // IM1 writes these solutions as inequalities, so the check explains the interval symbols.
  expect(row(200, 210).check).toMatch(/\[ or \] includes an endpoint.*∪ means “or”/);
  // IM1 does not teach factoring. The student tests the two given roots.
  expect(row(435, 433).retry).toContain("Test x = 3 and x = −4");
  expect(row(435, 433).retry).not.toContain("Find both roots");
  // The earlier skill for both links is a two-column proof.
  for (const to of [518, 519]) {
    expect(row(474, to).example).toContain("two-column proof");
    expect(row(474, to).steps.every((step) => step.includes("Reason: "))).toBe(true);
    expect(row(474, to).practice).toContain("two-column proof");
  }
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
  ["im3", 25, 36],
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
  const pairs = links.filter((row) => codes.includes(row.target));
  expect(pairs).toHaveLength(count);
  for (const row of pairs) {
    const href = `/student/${course}/prerequisites?pair=${row.from}-${row.to}`;
    expect(document.querySelector(`a[href="${href}"]`), href).toHaveTextContent(row.title);
  }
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
  expect(container.querySelectorAll("form").length).toBeGreaterThanOrEqual(3);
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
  assigned.mockResolvedValue({ title: "Assigned lesson" });
  for (const { course, code, slug, target } of lessons) {
    if (!target) continue;
    access.mockResolvedValue([{ courseKey: course, status: "active" }]);
    const { container, unmount } = render(await page(course, slug));
    const items = links.filter((link) => link.target === code);
    const articles = container.querySelectorAll("article");
    expect(articles).toHaveLength(items.length);
    items.forEach((item, i) => {
      expect(articles[i].querySelectorAll("form")).toHaveLength(3);
      const id = item.from + "-" + item.to;
      const jump = articles[i].querySelector('a[href="#retry-' + id + '"]');
      expect(jump, id).toHaveTextContent("Try the lesson skill first");
      expect(document.getElementById("retry-" + id)).toContainElement(
        articles[i].querySelectorAll("form")[2],
      );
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

const radicals = "math.us-hs.skill.add-subtract-and-multiply-radicals";
const im3 = Promise.resolve({ course: "im3" });
afterEach(() => vi.unstubAllGlobals());

it("keeps the IM3 question in the page login destination even when it has two possible earlier steps", async () => {
  access.mockResolvedValue([{ courseKey: "im3", status: "active" }]);
  await openSelection("im3", { skill: radicals, form: "2" });
  expect(session).toHaveBeenLastCalledWith(
    "/student/im3/prerequisites?skill=" + radicals + "&form=2",
  );
});

it.each(["completed", "unassigned", "unavailable", "assigned"])(
  "keeps both IM3 checks available when an earlier IM2 lesson is %s",
  async (state) => {
    access.mockResolvedValue([
      { courseKey: "im3", status: "active" },
      { courseKey: "im2", status: state === "completed" ? "completed" : "active" },
    ]);
    if (state === "assigned") assigned.mockResolvedValue({ title: "Simplify radicals" });
    if (state === "unavailable") assigned.mockRejectedValue(new Error("offline"));
    const { container } = render(await openSelection("im3", { skill: radicals, form: "1" }));
    expect(container.querySelectorAll("form")).toHaveLength(6);
    expect(
      container.querySelectorAll('a[href="/student/im2/lesson/module-10-lesson-6"]'),
    ).toHaveLength(state === "assigned" ? 2 : 0);
    expect(assigned).toHaveBeenCalledTimes(state === "completed" ? 0 : 1);
    if (state === "assigned")
      expect(assigned).toHaveBeenCalledWith({
        courseKey: "im2",
        profileId: "student",
        lessonSlug: "module-10-lesson-6",
      });
  },
);

it("offers optional checks only after a miss and returns to the exact IM3 question", async () => {
  access.mockResolvedValue([{ courseKey: "im3", status: "active" }]);
  const send = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ correct: [true, false, true], submittedAt: 1, hint: "Check your work." }),
    )
    .mockResolvedValueOnce(Response.json({ correct: [true, true, true], submittedAt: 2 }));
  vi.stubGlobal("fetch", send);
  const start = render(await Skills({ params: im3 }));
  fireEvent.change(screen.getByRole("combobox", { name: "Skill" }), {
    target: { value: radicals },
  });
  fireEvent.click(screen.getByRole("button", { name: "Question 3" }));
  const form = within(start.container.querySelector("form")!);
  const help = /optional prerequisite practice/i;
  expect(form.queryByRole("link", { name: help })).toBeNull();
  form
    .getAllByRole("textbox")
    .forEach((field, i) => fireEvent.change(field, { target: { value: ["10", "14", "48"][i] } }));
  fireEvent.click(form.getByRole("button", { name: "Check answers" }));
  const link = await form.findByRole("link", { name: help });
  expect(link).toHaveAttribute(
    "href",
    "/student/im3/prerequisites?skill=" + radicals + "&form=2&pair=681-786",
  );
  const origin = { skill: radicals, form: "2" };
  fireEvent.change(form.getAllByRole("textbox")[1], { target: { value: "-2" } });
  expect(form.queryByRole("link", { name: help })).toBeNull();
  fireEvent.click(form.getByRole("button", { name: "Check answers" }));
  await form.findByText(/All steps are correct/);
  expect(form.queryByRole("link", { name: help })).toBeNull();
  expect(start.container.querySelectorAll('details a[href*="prerequisites"]')).toHaveLength(1);
  start.unmount();

  const focused = render(
    await Page({ params: im3, searchParams: Promise.resolve({ ...origin, pair: "681-786" }) }),
  );
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(
    screen.getByText(links.find((row) => row.from === 681 && row.to === 786)!.title),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /return to question 3/i })).toHaveAttribute(
    "href",
    "/student/im3/practice/skills?skill=" + radicals + "&form=2",
  );
  focused.unmount();

  const check = render(await Page({ params: im3, searchParams: Promise.resolve(origin) }));
  expect(screen.getAllByRole("article")).toHaveLength(2);
  for (const row of links.filter((item) => item.to === 786))
    expect(screen.getByText(row.title)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /return to question 3/i })).toHaveAttribute(
    "href",
    "/student/im3/practice/skills?skill=" + radicals + "&form=2",
  );
  check.unmount();
  render(await Skills({ params: im3, searchParams: Promise.resolve(origin) }));
  expect(screen.getByRole("combobox", { name: "Skill" })).toHaveValue(radicals);
  expect(screen.getByRole("button", { name: "Question 3" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getByText(publicProblem(radicals, 2)!.prompt)).toBeInTheDocument();
  for (const field of screen.getAllByRole("textbox")) expect(field).toHaveValue("");
  expect(send).toHaveBeenCalledTimes(2);
});

it("filters a shared lesson by exact skill and rejects invalid origins or unavailable courses", async () => {
  const skill = "math.us-hs.skill.find-and-interpret-the-average-rate-of-change";
  const origin = { skill, form: "0" };
  const check = (query: Record<string, string | string[] | undefined>, course = "im3") =>
    Page({ params: Promise.resolve({ course }), searchParams: Promise.resolve(query) });
  await expect(check(origin)).rejects.toThrow("redirect /student/dashboard");
  await expect(check(origin, "precalc")).rejects.toThrow("missing");
  access.mockResolvedValue([{ courseKey: "im3", status: "active" }]);
  render(await check(origin));
  expect(screen.getAllByRole("article")).toHaveLength(1);
  expect(screen.getByText("Explain a rate over its interval")).toBeInTheDocument();
  expect(screen.queryByText("Use the limits of a situation")).toBeNull();
  await expect(check({ ...origin, lesson: "module-1-lesson-1" })).rejects.toThrow("missing");
  await expect(check({ skill: im3SkillSets[0].id, form: "0" })).rejects.toThrow("missing");
  for (const query of [
    { skill },
    { form: "2" },
    { skill: "unknown", form: "1" },
    { skill: [skill], form: "1" },
    { skill, form: ["1"] },
    { skill, form: "3" },
    { skill, form: "01" },
  ]) {
    await expect(check(query)).rejects.toThrow("missing");
    await expect(Skills({ params: im3, searchParams: Promise.resolve(query) })).rejects.toThrow(
      "missing",
    );
  }
});

it("keeps all 45 linked IM3 questions separate from other skills in the same lesson", async () => {
  access.mockResolvedValue([{ courseKey: "im3", status: "active" }]);
  for (const { id, prerequisiteTarget } of im3SkillSets) {
    if (!prerequisiteTarget) continue;
    const expected = links.filter((row) => row.to === prerequisiteTarget);
    for (const form of ["0", "1", "2"]) {
      const { container, unmount } = render(
        await Page({ params: im3, searchParams: Promise.resolve({ skill: id, form }) }),
      );
      expect(
        [...container.querySelectorAll("article h2")].map((heading) => heading.textContent),
      ).toEqual(expected.map((row) => row.title));
      expect(container.querySelector('a[href*="practice/skills"]')).toHaveAttribute(
        "href",
        `/student/im3/practice/skills?skill=${id}&form=${form}`,
      );
      unmount();
    }
  }
});

it("checks only the selected earlier step and keeps its worked example and return question", async () => {
  access.mockResolvedValue([{ courseKey: "im2", status: "active" }]);
  const send = vi.fn(async () => Response.json({ correct: [false], submittedAt: 50 }));
  vi.stubGlobal("fetch", send);
  const { container } = render(await page("im2", "module-7-lesson-6"));
  const article = screen
    .getByRole("heading", { name: "Count an overlap once" })
    .closest("article")!;
  const form = within(article.querySelector("form")!);
  form.queryAllByRole("textbox").forEach((el) => fireEvent.change(el, { target: { value: "3" } }));
  form
    .queryAllByRole("combobox")
    .forEach((el) =>
      fireEvent.change(el, { target: { value: (el as HTMLSelectElement).options[1].value } }),
    );
  fireEvent.click(form.getByRole("button", { name: "Check answers" }));
  expect(await form.findByText(/Review the worked example/)).toBeDefined();
  expect(send).toHaveBeenCalledWith(
    "/api/practice/prerequisites",
    expect.objectContaining({ method: "POST" }),
  );
  expect(container.textContent).toContain("Return to the lesson skill");
  expect(within(article).getByText("Worked example")).toBeDefined();
});

it("distinguishes repeated zeros from solution boundaries and specifies the rate graph", () => {
  expect(links.find((l) => l.from === 753 && l.to === 760)?.practice).toContain("zeros");
  expect(figures.r866).toContain("parabola");
});

it("shows saved answers without editable controls for a completed target course", async () => {
  access.mockResolvedValue([{ courseKey: "im2", status: "completed" }]);
  prior.mockResolvedValueOnce({
    canSubmit: false,
    results: [
      { pair: "1012>630", stage: "check", answers: ["5", "7", "9"], correct: [true, true, false] },
    ],
  });
  render(await page("im2", "module-7-lesson-6"));
  expect(screen.getByText(/completed this course/i)).toBeInTheDocument();
  expect(screen.getByDisplayValue("9")).toBeDisabled();
  expect(screen.getByText(/^Partly correct\./)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Check answers" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Try this question again" })).toBeNull();
  expect(assigned).not.toHaveBeenCalled();
  expect(screen.getByRole("link", { name: "Back to dashboard" })).toHaveAttribute(
    "href",
    "/student/dashboard?course=im2",
  );
  expect(document.querySelector('a[href^="/student/im2/lesson/"]')).toBeNull();
});

it("dates each saved answer and starts a blank attempt only for the selected question", async () => {
  access.mockResolvedValue([{ courseKey: "im2", status: "active" }]);
  assigned.mockResolvedValue({ title: "Assigned lesson" });
  const pair = "448>530";
  const saved = Date.UTC(2026, 11, 22, 23, 55);
  prior.mockResolvedValueOnce({
    canSubmit: true,
    results: [
      { pair, stage: "check", correct: [true, true], answers: ["39", "78"], submittedAt: saved },
      {
        pair,
        stage: "retry",
        correct: [true, true, true, true],
        answers: ["12", "51", "51", "102"],
        submittedAt: saved + 60000,
      },
    ],
  });
  const send = vi
    .fn()
    .mockImplementation(async () =>
      Response.json({ correct: [true, true, true, true], submittedAt: saved + 3600000 }),
    );
  vi.stubGlobal("fetch", send);
  const { container } = render(await openSelection("im2", { pair: "448-530" }));
  const forms = container.querySelectorAll("form");
  const retry = within(forms[2]);
  const expectTime = (form: Element, timestamp: number) => {
    const time = form.querySelector("time");
    const date = new Date(timestamp);
    expect(time).toHaveAttribute("datetime", date.toISOString());
    expect(time).toHaveTextContent(
      date.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" }),
    );
  };
  expectTime(forms[2], saved + 60000);
  for (let i = 0; i < 2; i++) {
    fireEvent.click(retry.getByRole("button", { name: "Try this question again" }));
    const fields = retry.getAllByRole("textbox");
    expect(fields[0]).toHaveFocus();
    expect(retry.queryByText(/of 4 correct/)).toBeNull();
    expect(retry.queryByText(/your unsaved answers/i)).toBeNull();
    expect(within(forms[0]).getByDisplayValue("78")).toBeInTheDocument();
    expectTime(forms[0], saved);
    expect(send).toHaveBeenCalledTimes(i);
    fields.forEach((field, index) => {
      expect(field).toHaveValue("");
      fireEvent.change(field, { target: { value: ["12", "51", "51", "102"][index] } });
    });
    fireEvent.click(retry.getByRole("button", { name: "Check answers" }));
    await waitFor(() => expectTime(forms[2], saved + 3600000));
    expect(retry.getByRole("link", { name: "Go to the checkpoint" })).toBeInTheDocument();
    expect(retry.getByText(/your unsaved answers/i)).toBeVisible();
  }
  expect(send).toHaveBeenCalledTimes(2);
  const attempts = send.mock.calls.map(([, options]) => JSON.parse(options.body));
  expect(attempts[0]).toMatchObject({
    pair,
    stage: "retry",
    courseKey: "im2",
    answers: ["12", "51", "51", "102"],
  });
  expect(attempts[0].attemptId).not.toBe(attempts[1].attemptId);
  expect(screen.queryByText(/mastered/i)).toBeNull();
});

it("retains answers and resends the same request after a failed save", async () => {
  access.mockResolvedValue([{ courseKey: "im2", status: "active" }]);
  const send = vi
    .fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ correct: [true, true, true] }));
  vi.stubGlobal("fetch", send);
  render(await page("im2", "module-7-lesson-6"));
  const article = screen
    .getByRole("heading", { name: "Count an overlap once" })
    .closest("article")!;
  const form = within(article.querySelector("form")!);
  form
    .getAllByRole("textbox")
    .forEach((field, i) => fireEvent.change(field, { target: { value: ["5", "7", "6"][i] } }));
  const submit = form.getByRole("button", { name: "Check answers" });
  fireEvent.click(submit);
  await form.findByRole("alert");
  expect(form.getByDisplayValue("6")).toBeEnabled();
  fireEvent.click(submit);
  await form.findByText(/^Correct\./);
  expect(form.queryByRole("alert")).toBeNull();
  expect(send.mock.calls[0][1].body).toBe(send.mock.calls[1][1].body);
});

function openSelection(course: string, query: Record<string, string | string[]>) {
  return Page({ params: Promise.resolve({ course }), searchParams: Promise.resolve(query) });
}

it("offers a population standard deviation check only on the IM3 8.3 divisor retry", async () => {
  access.mockResolvedValue([{ courseKey: "im3", status: "active" }]);
  const view = render(await page("im3", "module-8-lesson-3"));
  const retry = within(document.getElementById("retry-356-831")!);
  expect(
    retry.getByText(/on paper.*square root of each variance.*both.*in minutes/i),
  ).toBeVisible();
  const link = screen.getByRole("link", { name: /population standard deviation.*new tab/i });
  expect(document.getElementById("retry-356-831")).toContainElement(link);
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", "noopener noreferrer");
  expect(retry.getByText(/return to this tab/i)).toBeVisible();
  const skill = "math.us-hs.skill.calculate-standard-deviation-under-a-stated-divisor-convention";
  expect(link).toHaveAttribute("href", `/student/im3/practice/skills?skill=${skill}&form=0`);
  view.unmount();
  render(await Skills({ params: im3, searchParams: Promise.resolve({ skill, form: "0" }) }));
  expect(screen.getByText(/use the population standard deviation for/i)).toBeVisible();
  expect(screen.getByRole("textbox", { name: "Standard deviation" })).toBeEnabled();
});

it.each([true, false])(
  "keeps the saved IM3 8.3 comparison when canSubmit is %s",
  async (canSubmit) => {
    access.mockResolvedValue([{ courseKey: "im3", status: canSubmit ? "active" : "completed" }]);
    const answers = ["5", "3.6", "8", "A"];
    prior.mockResolvedValueOnce({
      canSubmit,
      results: [{ pair: "356>831", stage: "retry", answers, correct: answers.map(() => true) }],
    });
    render(await openSelection("im3", { pair: "356-831" }));
    const retry = within(document.getElementById("retry-356-831")!);
    expect(retry.getByText(/^Correct\./)).toBeVisible();
    expect(retry.getByText(/only the four fields/i)).toBeVisible();
    expect(retry.getByLabelText("Variance of A (min²)")).toHaveValue("3.6");
    expect(retry.getByLabelText("Variance of B (min²)")).toHaveValue("8");
    const practice = retry.queryByRole("link", { name: /population standard deviation/i });
    if (canSubmit) {
      expect(practice).toBeVisible();
      expect(retry.getByRole("link", { name: "Return to the lesson" })).toHaveAttribute(
        "href",
        "/student/im3/lesson/module-8-lesson-3",
      );
    } else {
      expect(practice).toBeNull();
    }
  },
);

it("offers a direct IM3 reference angle check and keeps the exact magnitude separate from the sign", async () => {
  access.mockResolvedValue([{ courseKey: "im3", status: "active" }]);
  const { container } = render(await openSelection("im3", { pair: "1005-840" }));
  const title = "Find the reference angle before choosing the sign";
  expect(screen.getByRole("heading", { name: title })).toBeVisible();
  expect(screen.getByText(/ray at 248°/)).toBeVisible();
  expect(screen.getByText(/322°/)).toBeVisible();
  const retry = within(container.querySelector<HTMLElement>("#retry-1005-840")!);
  expect(retry.getByText(/tan\(−5π\/6\)/)).toBeVisible();
  const quadrant = retry.getByRole("group", { name: "Positive coterminal angle and quadrant" });
  expect(within(quadrant).getByRole("radio", { name: "7π/6 in quadrant III" })).toBeEnabled();
  for (const name of [
    "Reference angle in radians",
    "Magnitude of the tangent",
    "Sign of the tangent",
  ]) {
    expect(retry.getByLabelText(name)).toBeEnabled();
  }
  const check = lessonChecks["9.2"].find((item) => item.title === title)!;
  expect(check.retry.prompt).toMatch(/reference angle.*π/i);
  expect(check.entry.choicePractice?.["π/6 and √3/2"]?.earlierLesson).toMatch(/sign/i);
  expect(check.entry.choicePractice?.["π/6 and −1/2"]?.earlierLesson).toMatch(/magnitude/i);
});

it.each([
  [0, "Add one full turn"],
  [1, "Check the earlier step again"],
  [2, "opposite leg"],
  [3, "signs of the sine and cosine"],
] as const)(
  "uses only the missed part %i after direct entry to the IM3 tangent problem",
  async (index, hint) => {
    access.mockResolvedValue([{ courseKey: "im3", status: "active" }]);
    const answers = ["7π/6 in quadrant III", "π/6", "√3/3", "Positive"];
    answers[index] = ["5π/6 in quadrant II", "π/3", "√3", "Negative"][index];
    prior.mockResolvedValueOnce({
      canSubmit: true,
      results: [
        { pair: "1005>840", stage: "retry", answers, correct: answers.map((_, i) => i !== index) },
      ],
    });
    render(await openSelection("im3", { pair: "1005-840" }));
    const retry = within(document.getElementById("retry-1005-840")!);
    expect(retry.getByText(hint, { exact: false })).toBeVisible();
    if (index === 1) {
      expect(retry.getByRole("link", { name: hint })).toHaveAttribute("href", "#check-1005-840");
    } else {
      expect(retry.queryByRole("link", { name: /earlier step/ })).toBeNull();
      fireEvent.click(retry.getByRole("button", { name: "Correct the marked answer" }));
      const marked =
        index === 0
          ? retry.getByRole("radio", { name: answers[index], checked: true })
          : retry.getByLabelText(index === 2 ? "Magnitude of the tangent" : "Sign of the tangent");
      expect(marked).toHaveFocus();
      expect(retry.getByLabelText("Reference angle in radians")).toHaveValue("π/6");
      fireEvent.click(retry.getByRole("button", { name: "Try this question again" }));
      expect(retry.queryByRole("radio", { checked: true })).toBeNull();
      expect(retry.getAllByRole("radio")[0]).toHaveFocus();
    }
  },
);

it("opens each pair on its own and returns to the intended checkpoint or AP check", async () => {
  assigned.mockResolvedValue({ title: "Assigned lesson" });
  for (const link of links) {
    const target = lessons.find((l) => l.code === link.target)!;
    access.mockResolvedValue([{ courseKey: target.course, status: "active" }]);
    const id = link.from + "-" + link.to;
    const view = render(await openSelection(target.course, { pair: id }));
    const { container } = view;
    expect(container.querySelectorAll("article"), id).toHaveLength(1);
    expect(container.querySelector("article h2")?.textContent, id).toBe(link.title);
    const back =
      target.course === "precalc"
        ? "/student/precalc/lesson/" + target.code.slice(5) + "/checks/" + link.to + "#skill-check"
        : "/student/" +
          target.course +
          "/lesson/" +
          target.slug +
          (target.course === "im3" ? "" : "#checkpoint");
    expect(container.querySelector('a[href="' + back + '"]'), id).toBeTruthy();
    view.unmount();
  }
}, 15000);

it("keeps the original AP check when an earlier AP question also needs help", async () => {
  prior.mockResolvedValueOnce({
    canSubmit: true,
    results: [
      {
        pair: "745>860",
        stage: "retry",
        answers: ["72", "30", "-14", "Down"],
        correct: [true, true, true, true],
      },
    ],
  });
  const view = render(await openSelection("precalc", { pair: "745-860", from: "929" }));
  expect(screen.queryByText(/your unsaved answers/i)).toBeNull();
  expect(
    view.container.querySelector(
      'a[href="/student/precalc/lesson/1.2/checks/860?from=929#skill-check"]',
    ),
  ).toBeTruthy();
});

it.each([
  [
    "im1",
    "173-172",
    ["-12", "Closed circle, right"],
    "Go to the checkpoint",
    "module-6-lesson-1#checkpoint",
  ],
  [
    "im3",
    "1005-840",
    ["7π/6 in quadrant III", "π/6", "√3/3", "Positive"],
    "Return to the lesson",
    "module-9-lesson-2",
  ],
  [
    "precalc",
    "745-860",
    ["72", "30", "-14", "Down"],
    "Return to the skill check",
    "1.2/checks/860#skill-check",
  ],
] as const)(
  "distinguishes the unsaved optional exercise from the saved %s destination",
  async (course, pair, answers, name, destination) => {
    access.mockResolvedValue([{ courseKey: course, status: "active" }]);
    prior.mockResolvedValueOnce({
      canSubmit: true,
      results: [
        { pair: pair.replace("-", ">"), stage: "retry", answers, correct: answers.map(() => true) },
      ],
    });
    render(await openSelection(course, { pair }));
    const retry = within(document.getElementById("retry-" + pair)!);
    expect(retry.getByText(/optional practice.*another tab.*your unsaved answers/i)).toBeVisible();
    expect(retry.getByRole("link", { name })).toHaveAttribute(
      "href",
      `/student/${course}/lesson/${destination}`,
    );
    expect(screen.queryByText("Return to the original question")).toBeNull();
  },
);

it("returns to a checkpoint after optional lesson practice without assuming a particular cause", async () => {
  access.mockResolvedValue([{ courseKey: "im2", status: "active" }]);
  assigned.mockResolvedValue({ title: "Assigned lesson" });
  const view = render(await openSelection("im2", { lesson: "module-9-lesson-4", checkpoint: "1" }));
  expect(view.container.querySelectorAll("article")).toHaveLength(2);
  expect(
    view.container.querySelector('a[href="/student/im2/lesson/module-9-lesson-4#checkpoint"]'),
  ).toBeTruthy();
});

it.each([
  ["unassigned", { pair: "1012-630" }],
  ["missing", { lesson: "module-7-lesson-6" }],
  ["unavailable", { lesson: "module-7-lesson-6", checkpoint: "1" }],
] as const)("keeps IM2 practice open when the target lesson is %s", async (state, query) => {
  access.mockResolvedValue([{ courseKey: "im2", status: "active" }]);
  assigned.mockImplementation(async ({ lessonSlug }) => {
    if (lessonSlug === "module-7-lesson-2") return { title: "Assigned earlier lesson" };
    if (state === "unavailable") throw new Error("offline");
    return state === "missing" ? null : { unassigned: true };
  });
  prior.mockResolvedValueOnce({
    canSubmit: true,
    results: [
      { pair: "1012>630", stage: "retry", correct: [true, true], answers: ["0.55", "0.47"] },
    ],
  });
  const { container } = render(await openSelection("im2", query));
  expect(session).toHaveBeenLastCalledWith(
    "/student/im2/prerequisites?" + new URLSearchParams(query).toString(),
  );
  expect(container.querySelector('a[href^="/student/im2/lesson/module-7-lesson-6"]')).toBeNull();
  expect(container.querySelector('a[href="/student/im2/lesson/module-7-lesson-2"]')).toBeTruthy();
  expect(screen.getByText(/This lesson is unavailable/)).toBeVisible();
  expect(screen.getByDisplayValue("0.47")).toBeEnabled();
  const back = screen.getAllByRole("link", { name: "Back to dashboard" });
  expect(back).toHaveLength(2);
  for (const link of back) expect(link).toHaveAttribute("href", "/student/dashboard?course=im2");
  expect(assigned).toHaveBeenCalledTimes(2);
});

it("rejects a pair in a different course, unrelated return, duplicate or contradictory target", async () => {
  access.mockResolvedValue(
    ["im1", "im2", "im3", "precalc"].map((courseKey) => ({ courseKey, status: "active" })),
  );
  for (const q of [
    { pair: "230-655" },
    { pair: "929-52" },
    { pair: "052-929" },
    { pair: "52-929", lesson: "4-3-motion" },
    { pair: ["52-929", "860-929"] },
    { pair: "745-860", from: "911" },
    { pair: "745-860", checkpoint: "1" },
  ] as Record<string, string | string[]>[])
    await expect(openSelection("precalc", q)).rejects.toThrow("missing");
  await expect(
    openSelection("im3", { pair: "1012-630", skill: radicals, form: "0" }),
  ).rejects.toThrow("missing");
  await expect(
    openSelection("im3", { pair: "681-786", skill: radicals, form: "0" }),
  ).resolves.toBeDefined();
  access.mockResolvedValue([{ courseKey: "im1", status: "active" }]);
  await expect(openSelection("im2", { pair: "230-655" })).rejects.toThrow(
    "redirect /student/dashboard",
  );
});

it("opens a matching worked example, then offers independent practice and the target without extra saves", async () => {
  access.mockResolvedValue([{ courseKey: "im2", status: "active" }]);
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ correct: [true, false, true] }))
    .mockResolvedValueOnce(Response.json({ correct: [true, true, true] }));
  vi.stubGlobal("fetch", send);
  const { container } = render(await page("im2", "module-7-lesson-6"));
  const article = screen
    .getByRole("heading", { name: "Count an overlap once" })
    .closest("article")!;
  const form = within(article.querySelector("form")!);
  form
    .getAllByRole("textbox")
    .forEach((field, i) => fireEvent.change(field, { target: { value: ["5", "1", "6"][i] } }));
  fireEvent.click(form.getByRole("button", { name: "Check answers" }));
  const open = await form.findByRole("button", { name: /Review the worked example/ });
  expect(form.getAllByRole("textbox")[1]).toHaveAttribute("aria-invalid", "true");
  fireEvent.click(open);
  expect(article.querySelector("details")).toHaveAttribute("open");
  expect(article.querySelector("summary")).toHaveFocus();
  expect(container.querySelectorAll("details[open]")).toHaveLength(1);
  fireEvent.change(form.getAllByRole("textbox")[1], { target: { value: "7" } });
  fireEvent.click(form.getByRole("button", { name: "Check answers" }));
  const next = await form.findByRole("link", { name: /Try the practice question/ });
  const target = (a: Element) => document.getElementById(a.getAttribute("href")!.slice(1));
  expect(target(next)).toContainElement(article.querySelectorAll("form")[1]);
  expect(
    target(within(article).getByRole("link", { name: "Try the lesson skill first" })),
  ).toContainElement(article.querySelectorAll("form")[2]);
  expect(send).toHaveBeenCalledTimes(2);
});

it("allows direct entry and guides saved work in the same pair without granting credit", async () => {
  access.mockResolvedValue([{ courseKey: "im2", status: "active" }]);
  assigned.mockResolvedValue({ title: "Assigned lesson" });
  const pair = "1012>630";
  prior.mockResolvedValueOnce({
    canSubmit: true,
    results: [
      { pair, stage: "practice", correct: [true], answers: ["1"] },
      { pair, stage: "retry", correct: [false, true], answers: ["0", "0.47"] },
    ],
  });
  const view = render(await page("im2", "module-7-lesson-6"));
  const article = screen
    .getByRole("heading", { name: "Count an overlap once" })
    .closest("article")!;
  const forms = article.querySelectorAll("form");
  const next = within(forms[1]).getByRole("link", { name: /Try the lesson skill again/ });
  expect(document.getElementById(next.getAttribute("href")!.slice(1))).toContainElement(forms[2]);
  const earlier = within(forms[2]).getByRole("link", { name: /Check the earlier step again/ });
  expect(document.getElementById(earlier.getAttribute("href")!.slice(1))).toContainElement(
    forms[0],
  );
  view.unmount();
  prior.mockResolvedValueOnce({
    canSubmit: true,
    results: [{ pair, stage: "retry", correct: [true, true], answers: ["0.55", "0.47"] }],
  });
  render(await openSelection("im2", { pair: "1012-630" }));
  expect(screen.getByRole("link", { name: "Go to the checkpoint" })).toHaveAttribute(
    "href",
    "/student/im2/lesson/module-7-lesson-6#checkpoint",
  );
  expect(screen.queryByText(/mastered/i)).toBeNull();
});

it("uses saved checks for each pair separately when two pairs share the same target", async () => {
  access.mockResolvedValue([{ courseKey: "im2", status: "active" }]);
  const retry = {
    stage: "retry",
    answers: ["4", "0", "4", "0"],
    correct: [true, false, true, false],
  };
  prior.mockResolvedValueOnce({
    canSubmit: true,
    results: [
      { pair: "678>677", stage: "check", answers: ["3", "2"], correct: [true, true] },
      { pair: "678>677", stage: "practice", answers: ["-3", "2"], correct: [true, true] },
      { pair: "678>677", ...retry },
      { pair: "680>677", stage: "check", answers: ["7", "14"], correct: [true, true] },
      { pair: "680>677", stage: "practice", answers: ["10", "10"], correct: [true, false] },
      { pair: "680>677", ...retry },
    ],
  });
  render(await page("im2", "module-10-lesson-6"));
  const target = within(document.getElementById("retry-678-677")!);
  const practice = within(document.getElementById("retry-680-677")!);
  expect(practice.getByRole("link", { name: "Try the practice question" })).toHaveAttribute(
    "href",
    "#practice-680-677",
  );
  expect(practice.queryByRole("button", { name: "Correct the marked answer" })).toBeNull();
  const product = target.getByRole("link", { name: /Multiply both terms by the radical/ });
  expect(product).toHaveAttribute("href", "/student/im2/prerequisites?pair=680-677#check-680-677");
  expect(product).toHaveAttribute("target", "_blank");
  expect(product).toHaveAttribute("rel", "noopener noreferrer");
  expect(target.queryByRole("link", { name: /earlier step/i })).toBeNull();
  fireEvent.click(target.getByRole("button", { name: "Correct the marked answer" }));
  expect(target.getByRole("textbox", { name: "Product coefficient of √2" })).toHaveFocus();
});

it.each([
  ["im1", "4-17", 0, "15-17"],
  ["im1", "180-225", 2, "221-225"],
  ["im1", "52-117", 1, "116-117"],
  ["im1", "255-256", 3, "249-256"],
  ["im1", "249-256", 0, "255-256"],
  ["im1", "415-407", 0, "414-407"],
  ["im1", "416-408", 2, "417-408"],
  ["im1", "476-511", 1, "512-511"],
  ["im2", "680-677", 0, "678-677"],
  ["im2", "706-710", 0, "708-710"],
  ["im2", "708-710", 3, "706-710"],
  ["im3", "708-755", 3, "750-755"],
  ["im3", "750-755", 1, "708-755"],
  ["im3", "680-786", 1, "681-786"],
  ["im3", "681-786", 3, "680-786"],
  ["im3", "311-831", 3, "356-831"],
] as const)(
  "matches %s %s part %i to the earlier operation on direct entry",
  async (course, id, miss, expected) => {
    access.mockResolvedValue([{ courseKey: course, status: "active" }]);
    const pair = id.replace("-", ">");
    const fields = publicFields(pair, "retry");
    prior.mockResolvedValueOnce({
      canSubmit: true,
      results: [
        {
          pair,
          stage: "retry",
          answers: fields.map(({ options }) => options?.[0] ?? "0"),
          correct: fields.map((_, i) => i !== miss),
        },
      ],
    });
    render(await openSelection(course, { pair: id }));
    const section = within(document.getElementById("retry-" + id)!);
    const link = section.getByRole("link");
    expect(link).toHaveAttribute(
      "href",
      "/student/" + course + "/prerequisites?pair=" + expected + "#check-" + expected,
    );
    expect(link).toHaveTextContent(links.find((r) => r.from + "-" + r.to === expected)!.title);
    fireEvent.click(section.getByRole("button", { name: "Correct the marked answer" }));
    const { label } = fields[miss];
    const group = section.queryByRole("group", { name: label });
    const marked = group
      ? within(group).getByRole("radio", { checked: true })
      : section.getByLabelText(label);
    expect(marked).toHaveFocus();
  },
);

it("keeps correct terms and switches guidance as each missed part of a radical problem is corrected", async () => {
  access.mockResolvedValue([{ courseKey: "im2", status: "active" }]);
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ correct: [true, false, true, false] }))
    .mockResolvedValueOnce(Response.json({ correct: [true, true, true, false] }))
    .mockResolvedValueOnce(Response.json({ correct: [true, true, true, true] }));
  vi.stubGlobal("fetch", send);
  render(await openSelection("im2", { pair: "678-677" }));
  const result = within(document.getElementById("retry-678-677")!);
  const answers = result.getAllByRole("textbox");
  const submit = () => fireEvent.click(result.getByRole("button", { name: "Check answers" }));
  ["4", "2", "4", "0"].forEach((value, i) => fireEvent.change(answers[i], { target: { value } }));
  submit();
  const link = await result.findByRole("link", { name: /Multiply both terms by the radical/ });
  fireEvent.change(answers[1], { target: { value: "3" } });
  expect(link).not.toBeInTheDocument();
  submit();
  expect(await result.findByText("Divide the radicands before you simplify.")).toBeVisible();
  expect(result.queryByRole("link")).toBeNull();
  expect(answers[0]).toHaveValue("4");
  fireEvent.change(answers[3], { target: { value: "5" } });
  submit();
  expect(await result.findByText(/^Correct\./)).toBeVisible();
  expect(result.queryByText(/Divide the radicands/)).toBeNull();
  expect(send).toHaveBeenCalledTimes(3);
});

it.each([
  ["474>511", 0, /vertices.*order/i],
  ["476>511", 0, /vertices.*order/i],
  ["512>511", 2, /opposite angles/i],
  ["474>515", 1, /two angle vertices/i],
  ["230>655", 0, /ordered pair.*both equations/i],
  ["246>655", 2, /ordered pair.*both equations/i],
  ["676>783", 0, /fourth power.*162/i],
  ["675>783", 3, /negative exponent.*reciprocal/i],
  ["347>825", 0, /random.*age group/i],
  ["347>825", 1, /who decides.*poll/i],
  ["311>831", 2, /subtract the mean/i],
  ["52>929", 0, /starting x-coordinate/i],
] as const)(
  "offers a hint for %s part %i without inferring an unrelated weakness",
  (pair, index, hint) => {
    expect(publicFields(pair, "retry")[index].help).toMatch(hint);
  },
);
it("limits earlier links to a check for the same target and separates them from credit", () => {
  const shared = links.filter((row) =>
    links.some((other) => other.to === row.to && other.from !== row.from),
  );
  expect(shared).toHaveLength(35);
  let total = 0;
  for (const { from, to } of shared) {
    const pair = from + ">" + to;
    for (const stage of ["check", "practice"] as const)
      expect(publicFields(pair, stage).every((f) => !f.help)).toBe(true);
    for (const field of publicFields(pair, "retry")) {
      total++;
      if (typeof field.help !== "object") continue;
      const { id, title } = field.help;
      expect(id).not.toBe(from + "-" + to);
      expect(links.find((r) => r.from + "-" + r.to === id)).toMatchObject({ to, title });
    }
  }
  expect(total).toBe(118);
});

it("updates the missed target guidance as the student passes each earlier question", async () => {
  access.mockResolvedValue([{ courseKey: "im2", status: "active" }]);
  const send = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ correct: [true, false, true, true] }))
    .mockResolvedValueOnce(Response.json({ correct: [true, true] }))
    .mockResolvedValueOnce(Response.json({ correct: [true, true] }));
  vi.stubGlobal("fetch", send);
  render(await openSelection("im2", { pair: "680-677" }));
  const check = within(document.getElementById("check-680-677")!);
  const practice = within(document.getElementById("practice-680-677")!);
  const target = within(document.getElementById("retry-680-677")!);
  function submit(section: typeof target, values: string[]) {
    section.getAllByRole("textbox").forEach((field, i) => {
      fireEvent.change(field, { target: { value: values[i] } });
    });
    fireEvent.click(section.getByRole("button", { name: "Check answers" }));
  }
  submit(target, ["4", "0", "4", "5"]);
  const earlier = await target.findByRole("link", { name: "Check the earlier step again" });
  expect(earlier).toHaveAttribute("href", "#check-680-677");
  submit(check, ["7", "14"]);
  expect(await target.findByRole("link", { name: "Try the practice question" })).toHaveAttribute(
    "href",
    "#practice-680-677",
  );
  submit(practice, ["10", "-10"]);
  fireEvent.click(await target.findByRole("button", { name: "Correct the marked answer" }));
  expect(target.getByRole("textbox", { name: "Product coefficient of √2" })).toHaveFocus();
  expect(target.getByRole("link", { name: "Review the earlier step" })).toHaveAttribute(
    "href",
    "#check-680-677",
  );
  expect(send).toHaveBeenCalledTimes(3);
});

it("links the saved check and practice separately and keeps other courses out of the index", async () => {
  access.mockResolvedValue([{ courseKey: "im3", status: "active" }]);
  missed.mockResolvedValueOnce([
    { pair: "1005>840", stage: "practice", correct: [true, false, true] },
    { pair: "1005>840", stage: "check", correct: [false] },
    { pair: "173>172", stage: "retry", correct: [false, true] },
  ]);
  render(await page("im3"));
  expect(missed).toHaveBeenCalledWith({ userId: "student", courseKey: "im3" });
  const review = within(screen.getByRole("region", { name: "Saved steps to review" }));
  const paths = review.getAllByRole("link").map((el) => el.getAttribute("href"));
  expect(paths).toEqual([
    "/student/im3/prerequisites?pair=1005-840#practice-1005-840",
    "/student/im3/prerequisites?pair=1005-840#check-1005-840",
  ]);
  expect(review.getAllByText(/Lesson 9.2/)).toHaveLength(2);
  const detail = render(
    await Page({
      params: Promise.resolve({ course: "im3" }),
      searchParams: Promise.resolve({ pair: "1005-840" }),
    }),
  );
  for (const href of paths)
    expect(detail.container.querySelector(href!.slice(href!.indexOf("#")))).not.toBeNull();
  expect(missed).toHaveBeenCalledTimes(1);
});

it("keeps every missed field with its own question, including older saved steps", async () => {
  let total = 0;
  let fields = 0;
  for (const course of ["im1", "im2", "im3", "precalc"]) {
    access.mockResolvedValue([{ courseKey: course, status: "completed" }]);
    const targets = new Set(
      lessons.filter((row) => row.course === course && row.target).map((row) => row.code),
    );
    const records = links
      .filter((row) => targets.has(row.target))
      .flatMap(({ from, to }) =>
        stages.map((stage) => {
          const pair = from + ">" + to;
          return { pair, stage, correct: publicFields(pair, stage).map(() => false) };
        }),
      );
    missed.mockResolvedValueOnce(records);
    const view = render(await page(course));
    const region = screen.getByRole("region", { name: "Saved steps to review" });
    const more = region.querySelector("details")!;
    expect(more).not.toHaveAttribute("open");
    expect(more.querySelectorAll("a")).toHaveLength(records.length - 3);
    fireEvent.click(more.querySelector("summary")!);
    expect(more).toHaveAttribute("open");
    const items = region.querySelectorAll("li");
    expect(items).toHaveLength(records.length);
    for (const [index, { pair, stage }] of records.entries()) {
      const id = pair.replace(">", "-");
      const href = "/student/" + course + "/prerequisites?pair=" + id + "#" + stage + "-" + id;
      expect(items[index].querySelector("a")).toHaveAttribute("href", href);
      const labels = publicFields(pair, stage).map((f) => f.label);
      expect(items[index].querySelector("p")?.textContent).toBe(labels.join(" · "));
      fields += labels.length;
    }
    total += records.length;
    view.unmount();
  }
  expect({ total, fields }).toEqual({ total: 417, fields: 1229 });
});

it("keeps the index available when saved steps cannot load", async () => {
  missed.mockRejectedValueOnce(new Error("unavailable"));
  render(await page("precalc"));
  expect(screen.getByText(/could not load saved steps/i)).toBeVisible();
  expect(screen.getByRole("link", { name: "Topic 1.2 · All steps" })).toBeVisible();
});
