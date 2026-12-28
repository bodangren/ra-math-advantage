import { it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import {
  GLOSSARY,
  IM3_GLOSSARY,
  getGlossaryTermsByCourse,
  glossaryTermSchema,
  matchGlossaryTerms,
  searchGlossary,
} from "@math-platform/math-content/glossary";
import GlossaryPage from "@/app/glossary/page";
import { LessonGlossary } from "@/components/lesson/LessonGlossary";
import { lessons as first } from "@/convex/seed/im1/catalog";
import { lessons as second } from "@/convex/seed/im2/catalog";
it("keeps the 76 IM3 study entries and both meanings of degree", () => {
  expect(IM3_GLOSSARY).toHaveLength(76);
  expect(IM3_GLOSSARY.filter((t) => t.term === "Degree").map((t) => t.zhHans)).toEqual([
    "次数",
    "度",
  ]);
  expect(getGlossaryTermsByCourse(IM3_GLOSSARY, "im3")).toHaveLength(76);
  expect(getGlossaryTermsByCourse(IM3_GLOSSARY, "integrated-math-3")).toHaveLength(76);
  expect(getGlossaryTermsByCourse(IM3_GLOSSARY, "im2")).toEqual([]);
  expect(matchGlossaryTerms("im3", "degree", "9.2").map((item) => item.zhHans)).toEqual(["度"]);
  expect(matchGlossaryTerms("im1", "range", "9.6").map((item) => item.zhHans)).toEqual(["极差"]);
  expect(matchGlossaryTerms("im2", "tangent", "5.5").map((item) => item.zhHans)).toEqual(["切线"]);
  expect(searchGlossary("  PARABOLA  ", "im3")[0].zhHans).toBe("抛物线");
  expect(searchGlossary("抛物线", "im3").some((t) => t.term === "Parabola")).toBe(true);
  expect(searchGlossary("covariation", "precalc").length).toBeGreaterThan(0);
  expect(searchGlossary("covariation", "im3")).toEqual([]);
  expect(searchGlossary("", "imaginary-course")).toEqual([]);
});
it("requires both languages and recognizes both review statuses", () => {
  expect(new Set(GLOSSARY.map((t) => t.slug)).size).toBe(GLOSSARY.length);
  for (const item of GLOSSARY) {
    expect(glossaryTermSchema.safeParse(item).success).toBe(true);
    expect(item.zhHans).toMatch(/\p{Script=Han}/u);
    expect(item.zhStatus).toBe("unchecked");
  }
  for (const zhStatus of ["checked", "unchecked"])
    expect(glossaryTermSchema.safeParse({ ...GLOSSARY[0], zhStatus }).success).toBe(true);
  expect(glossaryTermSchema.safeParse({ ...GLOSSARY[0], zhStatus: "pending" }).success).toBe(false);
  expect(glossaryTermSchema.safeParse({ ...GLOSSARY[0], zhHans: " " }).success).toBe(false);
});
it("matches terms on word boundaries and reads actual integrated lesson sections", () => {
  expect(
    matchGlossaryTerms("im3", "A paranormal parabolascope or a subvertex.").some((t) =>
      ["parabola", "vertex"].includes(t.slug),
    ),
  ).toBe(false);
  const terms = matchGlossaryTerms("im3", "**Parabola** (parabola). Quadratic\n function.");
  expect(terms.filter((t) => t.slug === "parabola")).toHaveLength(1);
  expect(terms.some((t) => t.slug === "quadratic-function")).toBe(true);
  expect(matchGlossaryTerms("im1", "Covariation").some((t) => t.term === "Covariation")).toBe(
    false,
  );
  for (const [course, lessons] of [
    ["im1", first],
    ["im2", second],
  ] as const) {
    for (const lesson of lessons) {
      const content = lesson.phases.flatMap((p) => p.sections).join("\n");
      expect(matchGlossaryTerms(course, content).length, lesson.slug).toBeGreaterThan(0);
    }
  }
});
it("shows the definition and unchecked Chinese term in the lesson and search results", async () => {
  const lesson = renderToStaticMarkup(
    <LessonGlossary course="precalc" content="**Covariation** means change in tandem." />,
  );
  expect(lesson).toContain("协变");
  expect(lesson).toContain('lang="zh-Hans"');
  expect(lesson).toContain("/glossary?course=precalc");
  expect(lesson).toContain("Glossary · 1 word<");
  expect(lesson.match(/has not checked all of these translations/g)).toHaveLength(1);
  const page = renderToStaticMarkup(
    await GlossaryPage({ searchParams: Promise.resolve({ q: "抛物线", course: "im3" }) }),
  );
  expect(page).toContain("Parabola");
  expect(page).toContain("抛物线");
  expect(page).toContain("U-shaped graph");
  expect(page).not.toContain("Covariation");
  expect(page.match(/has not checked all of these translations/g)).toHaveLength(1);
  // The selected course is not repeated on each entry.
  expect(page.match(/Integrated Math 3/g)).toHaveLength(1);
});
it("exports every term to the review file exactly once", () => {
  const file = readFileSync(
    "../../measure/archive/math-pilot-fastlane_20261126/glossary-review.csv",
    "utf8",
  );
  const quote = (s: string) => '"' + s.replaceAll('"', '""') + '"';
  expect(file.trim().split("\n").slice(1)).toEqual(
    GLOSSARY.map((t) => [t.slug, t.term, t.zhHans, t.zhStatus].map(quote).join(",")),
  );
});
it("matches the five AP notation labels in the original lesson markdown", () => {
  const content =
    "**sin $\\theta$**, **cos $\\theta$**, **tan $\\theta$**, **$\\sin^n x$**, **$\\frac{\\Delta y}{\\Delta x}$**";
  const found = matchGlossaryTerms("precalc", content).map((item) => item.term);
  expect(found).toEqual(expect.arrayContaining(["sin θ", "cos θ", "tan θ", "sinⁿ x", "Δy/Δx"]));
});
