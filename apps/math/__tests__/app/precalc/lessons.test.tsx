/// <reference types="vite/client" />
import { getFunctionName } from "convex/server";
import { expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createHarness } from "../../convex/precalc/lesson-seed-harness";
import { seedPrecalc } from "@/convex/seed/precalc/index";
import { getLesson, getTransferPractice } from "@/convex/precalc/course";
import PrecalcLesson from "@/components/precalc/Lesson";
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
    if (name === "precalc/course:getLesson")
      return Reflect.get(getLesson, "_handler")({ db }, args);
    if (name === "precalc/course:getTransferPractice")
      return Reflect.get(getTransferPractice, "_handler")({ db }, args);
    if (name === "precalc/student:getDashboardData") return Promise.resolve({});
    if (name === "precalc/activities:getApprovedPrecalculusPilot") return Promise.resolve([]);
    return Promise.resolve(null);
  });
  const links = new Map<string, string>();
  for (const item of rows.lessons) {
    const lessonSlug = String(item.slug);
    const markup = renderToStaticMarkup(await PrecalcLesson({ learnerId, lessonSlug }));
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
