import { existsSync, readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { LessonMarkdownRenderer } from "@math-platform/lesson-renderer";
import { matchGlossaryTerms } from "@math-platform/math-content/glossary";
import { expect, it } from "vitest";
import { teacherKey } from "@/app/teacher/[course]/review/gradebook/[student]/teacherKey";
import { writtenChecks } from "@/lib/precalc/written-checks";

const read = (path: string) => readFileSync(path, "utf8");
function lesson(n: number) {
  const phases = read(
    `curriculum/precalc/modules/unit-03-trigonometric-polar/lesson-3-${n}/lesson.md`,
  )
    .split(/^## .+\n\n### Section: text\n\n/gm)
    .slice(1)
    .map((s) => s.trim());
  const [explore, , learn, , , independent] = phases;
  const topic = "3." + n;
  const key = (phaseTitle: string, prompt: string) =>
    teacherKey({ topic, version: writtenChecks[topic].version, phaseTitle, prompts: [prompt] });
  return { phases, explore, learn, independent, key };
}
const turn = 2 * Math.PI;

it.each([9, 10, 11, 12, 13, 14, 15])("keeps the 3.%i seed equal to the lesson text", (n) => {
  const seed = read(`convex/seed/precalc/seed_lesson_3_${n}.ts`);
  expect(
    [...seed.matchAll(/markdown:\s*("(?:\\.|[^"\\])*")/g)].map((m) => JSON.parse(m[1])),
  ).toEqual(lesson(n).phases);
  expect(seed).toMatch(new RegExp(`Version = ${writtenChecks["3." + n].version};`));
});

it("teaches multiple angles before the independent tangent task", () => {
  const { learn, independent, key } = lesson(10);
  expect(learn).toContain("x=\\pi/6,\\pi/3,7\\pi/6,4\\pi/3");
  const sine = Array.from({ length: 24 }, (_, i) => i).filter(
    (i) => Math.abs(Math.sin((i * Math.PI) / 6) - Math.sqrt(3) / 2) < 1e-9 && i < 24,
  );
  expect(sine.map((i) => i / 2)).toEqual([1, 2, 7, 8]);
  expect(Math.tan(3 * (Math.PI / 9 + (2 * Math.PI) / 3))).toBeCloseTo(Math.sqrt(3));
  expect(independent).toContain("\\tan(2x)=1");
  expect(key("Independent Practice", independent)).toContain(
    "x=\\pi/8,5\\pi/8,9\\pi/8,13\\pi/8",
  );
  for (const n of [1, 5, 9, 13]) expect(Math.tan((2 * n * Math.PI) / 8)).toBeCloseTo(1);
  expect((17 * Math.PI) / 8).toBeGreaterThan(turn);
});

it("models an angle outside the branch and an inverse with a shift", () => {
  const { learn } = lesson(9);
  expect(Math.asin(Math.sin((5 * Math.PI) / 6))).toBeCloseTo(Math.PI / 6);
  expect(learn).toContain("y=\\pi+\\arcsin((x-3)/2)");
  for (const x of [1, 2, 3, 4.5, 5]) {
    const y = Math.PI + Math.asin((x - 3) / 2);
    expect(2 * Math.sin(y - Math.PI) + 3).toBeCloseTo(x);
  }
});

it("separates the rate of the signed radius from the rate of distance", () => {
  const { learn, independent, key } = lesson(15);
  expect(learn).toContain("=24/\\pi$");
  expect(learn).toContain("=-24/\\pi$");
  expect(independent).toContain("$f(\\pi/4)=-3$ and $f(3\\pi/4)=5$");
  const answer = key("Independent Practice", independent);
  expect(answer).toContain("16/\\pi");
  expect(answer).toContain("4/\\pi");
});

it("asks for a plotted point and gives equivalent polar forms", () => {
  const { independent, key } = lesson(13);
  expect(independent).toContain("Use $r<0$ in one form");
  const answer = key("Independent Practice", independent);
  for (const [text, r, t, r0, t0] of [
    ["(4,13\\pi/6)", 4, 13 / 6, 4, 1 / 6],
    ["(-4,7\\pi/6)", -4, 7 / 6, 4, 1 / 6],
    ["(6,5\\pi/4)", 6, 5 / 4, -6, 1 / 4],
  ] as const) {
    expect(answer).toContain(text);
    expect(r * Math.cos(t * Math.PI)).toBeCloseTo(r0 * Math.cos(t0 * Math.PI));
    expect(r * Math.sin(t * Math.PI)).toBeCloseTo(r0 * Math.sin(t0 * Math.PI));
  }
});

it("states every condition for the identity and the features of cotangent", () => {
  expect(lesson(12).explore).toContain("where $\\cos\\theta\\ne0$");
  expect(lesson(11).learn).toMatch(/Cotangent\*\* has period \$\\pi\$.*all real values.*decreases/);
});

it.each([
  [11, "learn", ["/reciprocal-trig.svg"]],
  [14, "explore", ["/polar-rose-match.svg"]],
  [14, "learn", ["/polar-curves.svg", "/polar-rose-trace.svg"]],
] as const)("shows a described figure in 3.%i %s", (n, phase, files) => {
  const { container } = render(<LessonMarkdownRenderer content={lesson(n)[phase]} />);
  const images = [...container.querySelectorAll("img")];
  expect(images.map((img) => img.getAttribute("src"))).toEqual(files);
  for (const img of images) {
    expect(img.alt.length).toBeGreaterThan(80);
    const path = "public" + img.getAttribute("src");
    expect(existsSync(path)).toBe(true);
    expect(read(path)).toContain('aria-labelledby="title description"');
    expect(read(path)).toContain('fill="white"');
  }
});

it("asks for polar sketches on paper", () => {
  expect(lesson(14).independent).toContain("draw on paper");
});

it.each(Array.from({ length: 15 }, (_, i) => i + 1))(
  "gives the teacher the Explore answers for 3.%i only for the current question",
  (n) => {
    const { explore, key } = lesson(n);
    const answer = key("Explore", explore);
    expect(answer?.length).toBeGreaterThan(60);
    expect(answer).not.toMatch(/^## /m);
    expect(key("Explore", explore + " Changed")).toBeNull();
    // The lesson preview does not know the version.
    expect(teacherKey({ topic: "3." + n, phaseTitle: "Explore", prompts: [explore] })).toBe(answer);
    const { container } = render(<LessonMarkdownRenderer content={answer!} />);
    expect(container.querySelector(".katex-error")).toBeNull();
  },
);

it("gives no Explore key without an answer", () => {
  const prompt = read(
    "curriculum/precalc/modules/unit-02-exponential-logarithmic/lesson-2-1/lesson.md",
  )
    .split("## Explore\n\n### Section: text\n\n")[1]
    .split("\n## ")[0]
    .trim();
  expect(teacherKey({ topic: "2.1", phaseTitle: "Explore", prompts: [prompt] })).toBeNull();
});

it.each([
  ["3.12", "Convert", /exponential|log/],
  ["3.11", "Denominator", /^\$b - a/],
  ["3.11", "Vertical asymptote", /^For/],
  ["3.10", "Isolate", /exponential|logarithmic/],
  ["3.10", "Sign chart", /polynomial/],
])("uses a general meaning in %s for %s", (topic, term, narrow) => {
  const [entry] = matchGlossaryTerms("precalc", term, topic).filter((t) => t.term === term);
  expect(entry.definition).not.toMatch(narrow);
});
