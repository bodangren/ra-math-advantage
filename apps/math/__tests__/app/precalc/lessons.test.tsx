/// <reference types="vite/client" />
import { getFunctionName } from "convex/server";
import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createHarness } from "../../convex/precalc/lesson-seed-harness";
import { seedPrecalc } from "@/convex/seed/precalc/index";
import PracticeChecks from "@/app/student/[course]/assessments/page";
import * as evidence from "@/convex/precalc/learningEvidence";
import { getLesson, getTransferPractice, getPracticeIndex } from "@/convex/precalc/course";
import PrecalcLesson from "@/components/precalc/Lesson";
import { PRECALCULUS_PHYSICAL_CONTEXT_NODE_ID } from "@/lib/precalc/learning-evidence/precalc-pilot";
import TransferPage from "@/app/student/[course]/lesson/[lessonSlug]/checks/[row]/page";
const { query, access } = vi.hoisted(() => ({ query: vi.fn(), access: vi.fn() }));
vi.mock("@/lib/convex/server", async () => ({
  ...(await import("@/convex/_generated/api")),
  fetchInternalQuery: query,
}));
vi.mock("@/lib/courses/access", () => ({ requireCourse: access }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("Lesson not found");
  },
  useRouter: () => ({ refresh: vi.fn() }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => (
    <a href={href}>{children}</a>
  ),
}));
const seeds = import.meta.glob<Record<string, object>>("../../../convex/seed/precalc/*.ts", {
  eager: true,
});
it("renders the imported topics and opens their independent checks under the AP route", async () => {
  const { db, rows } = createHarness();
  const runMutation = async (ref: Parameters<typeof getFunctionName>[0]) => {
    const [path, name] = getFunctionName(ref).split(":");
    return Reflect.get(seeds["../../../convex/" + path + ".ts"][name], "_handler")({ db }, {});
  };
  await Reflect.get(seedPrecalc, "_handler")({ runMutation }, {});
  const learnerId = await db.insert("profiles", {
    username: "student",
    role: "student",
    organizationId: "school",
  });
  await db.insert("auth_credentials", {
    profileId: learnerId,
    username: "student",
    role: "student",
    organizationId: "school",
    isActive: true,
  });
  access.mockResolvedValue({ claims: { sub: learnerId }, courseKey: "precalc" });
  query.mockImplementation((ref, args) => {
    const name = getFunctionName(ref);
    if (name === "precalc/course:getPracticeIndex")
      return Reflect.get(getPracticeIndex, "_handler")({ db }, args);
    if (name.startsWith("precalc/learningEvidence:") && name.endsWith("KnowledgeState"))
      return Reflect.get(Reflect.get(evidence, name.split(":")[1]), "_handler")({ db }, args);
    if (name === "precalc/course:getLesson")
      return Reflect.get(getLesson, "_handler")({ db }, args);
    if (name === "precalc/course:getTransferPractice")
      return Reflect.get(getTransferPractice, "_handler")({ db }, args);
    if (name === "precalc/student:getDashboardData")
      return Promise.resolve({
        independentMisses: [{ nodeId: PRECALCULUS_PHYSICAL_CONTEXT_NODE_ID }],
      });
    return Promise.resolve(null);
  });
  const index = renderToStaticMarkup(
    await PracticeChecks({
      params: Promise.resolve({ course: "precalc" }),
      searchParams: Promise.resolve({}),
    }),
  );
  const targets = [...index.matchAll(/href="\/student\/precalc\/lesson\/(\d+\.\d+)#([^"]+)"/g)];
  expect(targets).toHaveLength(17 * 3);
  expect(new Set(targets.map(([, , fragment]) => fragment)).size).toBe(17 * 3);
  expect(index).toContain("teacher confirmation");
  access.mockResolvedValueOnce({
    claims: { sub: learnerId },
    courseKey: "precalc",
    completed: true,
  });
  const reviewIndex = renderToStaticMarkup(
    await PracticeChecks({
      params: Promise.resolve({ course: "precalc" }),
      searchParams: Promise.resolve({}),
    }),
  );
  expect(reviewIndex).toContain("You completed this course.");
  expect(reviewIndex).not.toMatch(/try again|teacher confirmation/i);
  for (const [href] of targets) expect(reviewIndex).toContain(href);
  let checked = 0;
  const links = new Map<string, string>();
  for (const item of rows.lessons) {
    const lessonSlug = String(item.slug);
    query.mockClear();
    const markup = renderToStaticMarkup(await PrecalcLesson({ learnerId, lessonSlug }));
    expect(markup, lessonSlug).toMatch(
      /href="\/student\/dashboard\?course=precalc"[^>]*>Dashboard<\/a>/,
    );
    expect(markup, lessonSlug).toMatch(/href="\/student\/precalc\/lesson"[^>]*>All lessons<\/a>/);
    const reads = query.mock.calls.map(([ref]) => getFunctionName(ref));
    expect(
      reads.filter(
        (name) => name === "precalc/course:getLesson" || name.startsWith("precalc/activities:"),
      ),
    ).toEqual(["precalc/course:getLesson"]);
    expect(markup).not.toMatch(
      /<iframe\b|<video\b|<(?:link|img|script)\b[^>]* (?:src|href)="(?:https?:)?\/\/|Open lesson help/i,
    );
    expect(markup).toContain("/student/precalc/assessments");
    const topic = item.unitNumber + "." + item.orderIndex;
    const examples = targets.filter(([, target]) => target === topic);
    if (examples.length) {
      const review = document.createElement("div");
      review.innerHTML = renderToStaticMarkup(
        await PrecalcLesson({ learnerId, lessonSlug, completed: true }),
      );
      expect(review.textContent).not.toContain("Try a new problem without help.");
      if (topic === "1.1") expect(review.textContent).toContain("Form B · Practice only");
      for (const [, , fragment] of examples) {
        checked++;
        expect(markup.includes('id="' + fragment + '"'), fragment).toBe(true);
        const section = review.querySelector(`[id="${fragment}"]`);
        expect(section?.textContent?.trim(), fragment).toBeTruthy();
        const controls = section!.querySelectorAll("button, input, select, textarea");
        for (const control of controls) expect(control, fragment).toBeDisabled();
      }
    }
    if (topic === "1.1") {
      expect(markup).toContain("Worked example B");
      expect(markup).not.toContain("This worked example is not available.");
      expect(markup).not.toContain("precalc-topic-1-1-daily");
    }
    expect(markup).toContain("/student/precalc/lesson?view=history");
    expect(markup).toContain("/glossary?course=precalc");
    expect(markup).toContain('lang="zh-Hans"');
    expect(markup).toContain('aria-label="Lesson phases"');
    expect(markup).not.toContain("/student/lessons/");
    for (const [, topic, row] of markup.matchAll(
      /href="\/student\/precalc\/lesson\/(\d+\.\d+)\/checks\/(\d+)/g,
    ))
      links.set(row, topic);
  }
  expect(checked).toBe(targets.length);
  expect(rows.lessons).toHaveLength(58);
  expect(links.size).toBe(
    rows.activities.filter((a) => a.componentKey === "precalculus-transfer").length,
  );
  for (const [row, lessonSlug] of links) {
    const page = await TransferPage({
      params: Promise.resolve({ course: "precalc", row, lessonSlug }),
    });
    expect(renderToStaticMarkup(page)).toContain(
      "/student/precalc/lesson/" + lessonSlug + "#independent-checks",
    );
  }
  await expect(PrecalcLesson({ learnerId, lessonSlug: "1-1-unrelated" })).rejects.toThrow(
    "Lesson not found",
  );
}, 30000);

it("serves every diagram linked by the AP lessons", async () => {
  const { readFileSync, readdirSync } = await import("node:fs");
  const directory = "convex/seed/precalc";
  const names = new Set<string>();
  for (const file of readdirSync(directory).filter((name) => name.startsWith("seed_lesson_"))) {
    const source = readFileSync(directory + "/" + file, "utf8");
    for (const path of source.match(/\/[\w-]+\.svg/g) ?? []) names.add(path);
  }
  expect(names.size).toBe(13);
  for (const path of names) expect(readFileSync("public" + path, "utf8")).toContain("<svg");
});
