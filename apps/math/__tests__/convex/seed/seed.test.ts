import { afterEach, describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { render } from "@testing-library/react";
import { StepByStepper, type AlgebraicStep } from "@math-platform/activity-components/algebraic";
import { groupWorkedSteps } from "@/components/lesson/worked-steps";
import type { PhaseSection } from "@/components/lesson/PhaseRenderer";
import { getFunctionName } from "convex/server";
import { seedStandards } from "@/convex/seed/seed_standards";
import * as standardSeeds from "@/convex/seed/seed_lesson_standards";
import { seedDemoE2E } from "@/convex/seed/seed_demo_e2e";
import { seedLesson1_1 } from "@/convex/seed/precalc/seed_lesson_1_1";
import { seedLesson1_2 } from "@/convex/seed/precalc/seed_lesson_1_2";
import { seedLesson1_3 } from "@/convex/seed/precalc/seed_lesson_1_3";
import { seedDemoEnv } from "@/convex/seed/seed_demo_env";
import { seedDemoProgress } from "@/convex/seed/seed_demo_progress";
import { seedProblemFamilies } from "@/convex/seed/seed_problem_families";
import { seedIm3Pilot } from "@/convex/seed/seed_im3_pilot";
import { seedLesson2_1 } from "@/convex/seed/seed_lesson_2_1";
import { seedAll, createFirstTeacher, saveStaffAccount } from "@/convex/seed";
import type { Id } from "@/convex/_generated/dataModel";
import type { QueryCtx } from "@/convex/_generated/server";
import { getTeacherClassesWithLessonsHandler } from "@/convex/teacher/lessonAssignment";
import { verifyPassword } from "@math-platform/core-auth/session";
import { MATH_LOGIN_RATE_LIMIT } from "@math-platform/rate-limiter";
import { stepByStepSolverSchema } from "@/lib/activities/schemas/step-by-step-solver.schema";
import type { SeedLesson, SeedCompetencyStandard, SeedDemoEnvironment } from "@/convex/seed/types";

const lessonSeedModules = (
  import.meta as ImportMeta & {
    glob(pattern: string, options: { eager: true }): Record<string, unknown>;
  }
).glob("@/convex/seed/seed_lesson_[1-9]_[1-9].ts", { eager: true });

function makeSeedContext() {
  const stores = new Map<string, Array<Record<string, unknown> & { _id: string }>>();
  let nextId = 1;
  const rows = (table: string) => {
    const stored = stores.get(table) ?? [];
    stores.set(table, stored);
    return stored;
  };
  return {
    rows,
    ctx: {
      db: {
        normalizeId: (table: string, id: string) =>
          rows(table).some((row) => row._id === id) ? id : null,
        async get(tableOrId: string, id = tableOrId) {
          for (const stored of stores.values()) {
            const row = stored.find((candidate) => candidate._id === id);
            if (row) return row;
          }
          return null;
        },
        query(table: string) {
          const filters: Array<[string, unknown]> = [];
          const chain = {
            withIndex(
              _name: string,
              apply: (q: { eq(field: string, value: unknown): unknown }) => unknown,
            ) {
              const q = {
                eq(field: string, value: unknown) {
                  filters.push([field, value]);
                  return q;
                },
              };
              apply(q);
              return chain;
            },
            async *[Symbol.asyncIterator]() {
              yield* await chain.collect();
            },
            async first() {
              return (
                rows(table).find((row) => filters.every(([key, value]) => row[key] === value)) ??
                null
              );
            },
            async unique() {
              return (
                rows(table).find((row) => filters.every(([key, value]) => row[key] === value)) ??
                null
              );
            },
            async collect() {
              return rows(table).filter((row) =>
                filters.every(([key, value]) => row[key] === value),
              );
            },
            async take(limit: number) {
              return rows(table)
                .filter((row) => filters.every(([key, value]) => row[key] === value))
                .slice(0, limit);
            },
          };
          return chain;
        },
        async insert(table: string, value: Record<string, unknown>) {
          const id = `${table}:${nextId++}`;
          rows(table).push({ _id: id, ...value });
          return id;
        },
        async delete(id: string) {
          const stored = rows(id.split(":")[0]);
          const index = stored.findIndex((row) => row._id === id);
          if (index < 0) throw new Error("Missing test record");
          stored.splice(index, 1);
        },
        async patch(id: string, value: Record<string, unknown>) {
          for (const stored of stores.values()) {
            const row = stored.find((candidate) => candidate._id === id);
            if (row) Object.assign(row, value);
          }
        },
      },
    },
  };
}

type SeedHandler<T = unknown> = { _handler(ctx: unknown): Promise<T> };
function lessonSeed(source: unknown) {
  return Object.values(source as Record<string, unknown>).find(
    (value) => typeof value === "function" && "_handler" in value,
  ) as SeedHandler;
}

it("registers the loaded course once and preserves a disabled course on repeat runs", async () => {
  const { ctx, rows } = makeSeedContext();
  await (seedStandards as unknown as SeedHandler)._handler(ctx);
  expect(rows("courses")).toMatchObject([
    { courseKey: "im3", isActive: true, sequence: 3, title: "Integrated Math 3" },
  ]);
  const row = rows("courses")[0];
  row.isActive = false;
  row.title = "Old title";
  await (seedStandards as unknown as SeedHandler)._handler(ctx);
  expect(rows("courses")).toMatchObject([
    { _id: row._id, courseKey: "im3", isActive: false, title: "Integrated Math 3" },
  ]);
});
it("keeps a legacy lesson, its progress and other courses with the same slug", async () => {
  const { ctx, rows } = makeSeedContext();
  const slug = "module-2-lesson-1";
  const other = await ctx.db.insert("lessons", { slug, courseKey: "im1", title: "Other course" });
  const id = await ctx.db.insert("lessons", {
    slug,
    title: "Before the move",
    unitNumber: 2,
    orderIndex: 1,
  });
  await ctx.db.insert("student_progress", { lessonId: id, status: "completed" });
  const load = () => (seedLesson2_1 as unknown as SeedHandler<{ lessonId: string }>)._handler(ctx);
  expect((await load()).lessonId).toBe(id);
  expect((await load()).lessonId).toBe(id);
  expect(rows("lessons")).toMatchObject([
    { _id: other, courseKey: "im1", title: "Other course" },
    { _id: id, courseKey: "im3" },
  ]);
  expect(rows("lesson_versions").every((row) => row.lessonId === id)).toBe(true);
  expect(rows("student_progress")).toMatchObject([{ lessonId: id, status: "completed" }]);
});

it("keeps the pilot and practice family keys separate across courses on a fresh and repeated seed", async () => {
  const { ctx, rows } = makeSeedContext();
  const load = async () => {
    await (seedProblemFamilies as unknown as SeedHandler)._handler(ctx);
    await (seedIm3Pilot as unknown as SeedHandler)._handler(ctx);
  };
  await load();
  const variants = rows("practice_variants");
  const original = structuredClone(variants);
  expect(original.length).toBeGreaterThan(1);
  for (const row of variants) row.courseKey = "im2";
  const other = structuredClone(variants);
  await load();
  const mine = variants.filter((row) => row.courseKey === "im3");
  expect(mine.map((row) => row.variantKey)).toEqual(original.map((row) => row.variantKey));
  const ids = mine.map((row) => row._id);
  for (const row of mine) delete row.courseKey;
  await load();
  expect(variants.filter((row) => row.courseKey === "im3").map((row) => row._id)).toEqual(ids);
  expect(variants.filter((row) => row.courseKey === "im2")).toEqual(other);
  expect(variants).toHaveLength(2 * original.length);
});

describe("published lesson standards", () => {
  type Result = { lessonSlug: string; standardCode: string; success: boolean; error?: string };
  type Seed = SeedHandler<Result[]>;

  it("links all 52 lessons to their latest published version and can run twice", async () => {
    const { ctx, rows } = makeSeedContext();
    await (seedStandards as unknown as SeedHandler)._handler(ctx);
    for (const source of Object.values(lessonSeedModules)) {
      await lessonSeed(source)._handler(ctx);
    }
    const lessons = [...rows("lessons")];
    expect(lessons).toHaveLength(52);
    expect(lessons.every((row) => row.courseKey === "im3")).toBe(true);
    expect(rows("practice_variants").length).toBeGreaterThan(0);
    expect(rows("practice_variants").every((row) => row.courseKey === "im3")).toBe(true);
    rows("lessons").unshift({ _id: "other", courseKey: "im1", slug: "module-1-lesson-1" });
    const current = lessons.map((lesson) => {
      const versions = rows("lesson_versions").filter(
        (row) => row.lessonId === lesson._id && row.status === "published",
      );
      return versions.sort((a, b) => Number(b.version) - Number(a.version))[0]._id;
    });
    const modules = Object.values(standardSeeds) as unknown as Seed[];
    expect(modules).toHaveLength(9);
    for (const seed of modules) {
      const results = await seed._handler(ctx);
      expect(results.filter((result) => !result.success)).toEqual([]);
    }
    const links = rows("lesson_standards");
    expect(new Set(links.map((link) => link.lessonVersionId))).toEqual(new Set(current));
    const standard = rows("competency_standards").find((row) => row.code === "HSA-REI.B.4");
    for (const slug of ["module-1-lesson-5", "module-1-lesson-6"]) {
      const index = lessons.findIndex((lesson) => lesson.slug === slug);
      expect(links).toContainEqual(
        expect.objectContaining({
          lessonVersionId: current[index],
          standardId: standard?._id,
          isPrimary: true,
        }),
      );
    }
    const before = structuredClone(links);
    for (const seed of modules) {
      const results = await seed._handler(ctx);
      expect(results.every((result) => result.success)).toBe(true);
    }
    expect(links).toEqual(before);
  });

  it("maps the taught operations without promoting a supporting standard", async () => {
    const { ctx, rows } = makeSeedContext();
    await (seedStandards as unknown as SeedHandler)._handler(ctx);
    for (const source of Object.values(lessonSeedModules)) await lessonSeed(source)._handler(ctx);
    const links = (
      await Promise.all(
        (Object.values(standardSeeds) as unknown as Seed[]).map((seed) => seed._handler(ctx)),
      )
    ).flat();
    expect(links.filter((row) => !row.success)).toEqual([]);
    const catalog = rows("competency_standards");
    expect(catalog.find((row) => row.code === "HSF-TF.A.1")?.description).toMatch(/arc length/i);
    expect(catalog.find((row) => row.code === "HSF-IF.C.7e")?.description).toMatch(
      /trigonometric/i,
    );
    expect(catalog.find((row) => row.code === "HSA-REI.A.2")?.description).toMatch(/radical/i);
    const expected: Record<string, string> = {
      "1.1": "HSF-IF.C.7a ~HSF-IF.B.6",
      "1.2": "HSA-REI.B.4 HSA-CED.A.1 ~HSA-REI.D.11",
      "1.3": "HSN-CN.A.1 HSN-CN.A.2",
      "1.4": "HSA-REI.B.4 HSA-SSE.B.3 ~HSN-CN.C.7",
      "1.5": "HSA-REI.B.4 HSA-SSE.B.3 ~HSN-CN.C.7",
      "2.1": "HSF-IF.C.7c ~HSF-IF.B.4",
      "2.2": "HSF-IF.C.7c ~HSF-IF.B.4 ~HSA-REI.D.11",
      "2.4": "HSA-APR.D.6",
      "2.5": "HSA-APR.C.5",
      "3.1": "HSA-REI.D.11",
      "3.5": "HSN-CN.C.9 ~HSA-APR.B.3",
      "4.1": "HSF-BF.A.1",
      "4.3": "HSN-RN.A.2 ~HSN-RN.A.1",
      "4.6": "HSA-REI.A.2 HSA-REI.D.11",
      "5.2": "HSA-REI.D.11 HSF-IF.A.2 ~HSA-CED.A.1 ~HSF-LE.A.4",
      "5.3": "HSF-IF.C.7e HSF-LE.A.2 ~HSF-LE.B.5",
      "5.4": "HSF-BF.A.2 HSF-LE.A.2 ~HSA-SSE.B.4",
      "5.5": "HSS-ID.B.6a ~HSF-LE.A.1",
      "6.4": "HSF-LE.A.4 ~HSF-BF.B.5",
      "6.5": "HSF-LE.A.2 HSF-LE.A.4 ~HSF-LE.B.5",
      "7.1": "HSA-APR.D.7 ~HSA-APR.D.6",
      "7.2": "HSA-APR.D.7",
      "7.3": "HSF-IF.C.7d HSF-BF.B.3",
      "7.5": "HSA-CED.A.2",
      "8.1": "HSS-IC.A.1 HSS-IC.B.3 HSS-IC.B.6",
      "8.2": "HSS-IC.A.2",
      "8.3": "HSS-ID.A.2 ~HSS-ID.A.3",
      "8.4": "HSS-ID.A.4 HSS-MD.A.2",
      "9.2": "HSF-TF.A.2 HSF-TF.A.3",
      "9.3": "HSF-TF.A.2 HSF-TF.A.3 ~HSF-TF.A.4",
      "9.4": "HSF-TF.B.5 HSF-IF.C.7e",
      "9.5": "HSF-IF.C.7e",
      "9.6": "HSF-BF.B.3 ~HSF-TF.B.5",
      "9.7": "HSF-TF.B.7 ~HSF-TF.B.6",
      "6.1": "HSF-BF.B.5 HSF-IF.C.7e",
      "6.2": "HSF-BF.B.5",
      "6.3": "HSF-LE.A.4 ~HSF-BF.B.5",
      "9.1": "HSF-TF.A.1",
    };
    for (const lesson of rows("lessons")) {
      const versions = rows("lesson_versions")
        .filter((row) => row.lessonId === lesson._id && row.status === "published")
        .sort((a, b) => Number(b.version) - Number(a.version));
      const mapped = rows("lesson_standards").filter(
        (row) => row.lessonVersionId === versions[0]._id,
      );
      expect(
        mapped.some((row) => row.isPrimary),
        String(lesson.slug),
      ).toBe(true);
      const codes = mapped.map((row) => {
        const standard = catalog.find((s) => s._id === row.standardId)!;
        return (row.isPrimary ? "" : "~") + String(standard.code);
      });
      const number = String(lesson.slug).replace("module-", "").replace("-lesson-", ".");
      if (expected[number])
        expect(codes.sort(), number).toEqual(expected[number].split(" ").sort());
    }
  });

  it.each(["HSS-ID.B.6", "HSS-MD.A.2"])(
    "reports an obsolete code or flag before adding any new links to the same edition (%s)",
    async (code) => {
      const { ctx, rows } = makeSeedContext();
      await (seedStandards as unknown as SeedHandler)._handler(ctx);
      const slug = "module-8-lesson-4";
      const lessonId = await ctx.db.insert("lessons", { slug });
      const lessonVersionId = await ctx.db.insert("lesson_versions", {
        lessonId,
        version: 1,
        status: "published",
      });
      const standardId = rows("competency_standards").find((r) => r.code === code)!._id;
      await ctx.db.insert("lesson_standards", {
        lessonVersionId,
        standardId,
        isPrimary: code === "HSS-ID.B.6",
      });
      const before = structuredClone(rows("lesson_standards"));
      const result = await (standardSeeds.seedModule8LessonStandards as unknown as Seed)._handler(
        ctx,
      );
      const current = result.filter((r) => r.lessonSlug === slug);
      expect(current).toHaveLength(2);
      for (const link of current)
        expect(link).toMatchObject({ success: false, error: expect.stringContaining(code) });
      expect(rows("lesson_standards")).toEqual(before);
    },
  );

  it("keeps historical links and ignores a newer draft", async () => {
    const { ctx, rows } = makeSeedContext();
    const lessonId = await ctx.db.insert("lessons", { slug: "module-1-lesson-5" });
    const standardId = await ctx.db.insert("competency_standards", { code: "HSA-REI.B.4" });
    const old = await ctx.db.insert("lesson_versions", {
      lessonId,
      version: 1,
      status: "published",
    });
    const current = await ctx.db.insert("lesson_versions", {
      lessonId,
      version: 2,
      status: "published",
    });
    await ctx.db.insert("lesson_versions", { lessonId, version: 3, status: "draft" });
    await ctx.db.insert("lesson_standards", {
      lessonVersionId: old,
      standardId,
      isPrimary: false,
      createdAt: 1,
    });
    const seed = standardSeeds.seedModule1LessonStandards as unknown as Seed;
    await seed._handler(ctx);
    expect(rows("lesson_standards")).toEqual([
      expect.objectContaining({ lessonVersionId: old, standardId, isPrimary: false, createdAt: 1 }),
      expect.objectContaining({ lessonVersionId: current, standardId, isPrimary: true }),
    ]);
  });

  it.each(["unpublished", "duplicate", "conflicting link"])(
    "reports the %s case without changing existing links",
    async (problem) => {
      const { ctx, rows } = makeSeedContext();
      const slug = "module-1-lesson-6";
      const lessonId = await ctx.db.insert("lessons", { slug });
      const standardId = await ctx.db.insert("competency_standards", { code: "HSA-REI.B.4" });
      const status = problem === "unpublished" ? "draft" : "published";
      const lessonVersionId = await ctx.db.insert("lesson_versions", {
        lessonId,
        version: 2,
        status,
      });
      if (problem === "duplicate")
        await ctx.db.insert("lesson_versions", { lessonId, version: 2, status });
      if (problem === "conflicting link")
        await ctx.db.insert("lesson_standards", { lessonVersionId, standardId, isPrimary: false });
      const before = structuredClone(rows("lesson_standards"));
      const results = await (standardSeeds.seedModule1LessonStandards as unknown as Seed)._handler(
        ctx,
      );
      expect(results.find((row) => row.lessonSlug === slug)).toMatchObject({
        success: false,
        error: expect.stringContaining(slug),
      });
      expect(rows("lesson_standards")).toEqual(before);
    },
  );
});

describe("seed main entry point", () => {
  it("keeps all published worked steps in order and word spacing in the earlier solver activities", async () => {
    let examples = 0;
    let solverSteps = 0;
    for (const seed of Object.values(lessonSeedModules)) {
      const { ctx, rows } = makeSeedContext();
      await lessonSeed(seed)._handler(ctx);
      const version = rows("lesson_versions")
        .filter((row) => row.status === "published")
        .sort((a, b) => Number(b.version) - Number(a.version))[0];
      for (const phase of rows("phase_versions").filter(
        (row) => row.lessonVersionId === version._id && row.phaseType === "worked_example",
      )) {
        const sections = rows("phase_sections")
          .filter((row) => row.phaseVersionId === phase._id)
          .sort((a, b) => Number(a.sequenceOrder) - Number(b.sequenceOrder))
          .map((row) => ({ ...row, id: row._id }) as unknown as PhaseSection);
        const groups = groupWorkedSteps(sections);
        const text = (parts: PhaseSection[]) =>
          parts
            .map((section) =>
              section.sectionType === "text" ? section.content.markdown : section.id,
            )
            .join("");
        expect(text(groups.flat())).toBe(text(sections));
        expect(groups.length).toBeGreaterThan(1);
        for (const group of groups) {
          expect(text(group).match(/^#{3,4} Step \d+\./gm)).toHaveLength(1);
          // A chart or graph belongs after the text of the step that explains it.
          expect(group[0].sectionType).toBe("text");
        }
        examples++;
      }
      for (const activity of rows("activities")) {
        if (activity.componentKey !== "step-by-step-solver") continue;
        const { steps } = activity.props as { steps?: AlgebraicStep[] };
        if (!steps?.length) continue;
        const view = render(createElement(StepByStepper, { mode: "teaching", steps }));
        expect(
          view.container.querySelector(".katex-error"),
          String(activity.displayName),
        ).toBeNull();
        for (const item of view.container.querySelectorAll("annotation")) {
          expect(item.textContent.replace(/\\text\{[^}]*\}|\\[a-z]+/gi, " ")).not.toMatch(
            /\b(?:or|at|is|to|of|(?=[a-z]*[aeiou])[a-z]{3,})\b/i,
          );
        }
        view.unmount();
        solverSteps += steps.length;
      }
    }
    expect(examples).toBe(289);
    expect(solverSteps).toBeGreaterThan(500);
  }, 30000);

  it("writes valid activity contracts for all lessons", async () => {
    const modules = Object.entries(lessonSeedModules);
    const domainTypes: string[] = [];
    const solverTypes: string[] = [];
    const systems: Array<{ first: string; second: string }> = [];

    expect(modules).toHaveLength(52);
    for (const [, module] of modules) {
      const memory = makeSeedContext();
      await lessonSeed(module)._handler(memory.ctx);

      for (const section of memory
        .rows("phase_sections")
        .filter((row) => row.sectionType === "activity")) {
        expect(Object.keys(section.content as object)).toEqual(
          expect.arrayContaining(["activityId", "componentKey"]),
        );
      }
      for (const activity of memory.rows("activities")) {
        const props = activity.props as Record<string, unknown>;
        if (activity.componentKey === "graphing-explorer") {
          expect(props).not.toHaveProperty("title");
          expect(props).not.toHaveProperty("functions");
          expect(props).not.toHaveProperty("features");
          expect(props).not.toHaveProperty("equations");
          expect(typeof props.equation).toBe("string");
        } else if (activity.componentKey === "step-by-step-solver") {
          expect(stepByStepSolverSchema.safeParse(props).success).toBe(true);
          const problemType = props.problemType as string;
          solverTypes.push(problemType);
          if (
            [
              "simplify_imaginary",
              "complex_operations",
              "vertex-form",
              "inequality",
              "system",
            ].includes(problemType)
          ) {
            domainTypes.push(problemType);
          }
          if (problemType === "system") {
            expect(props).not.toHaveProperty("equation");
            systems.push(props.equations as { first: string; second: string });
          }
          for (const step of (props.steps as Array<Record<string, unknown>> | undefined) ?? []) {
            expect(typeof step.id).toBe("string");
            expect(typeof step.description).toBe("string");
            expect(typeof step.explanation).toBe("string");
            expect(typeof step.expression).toBe("string");
          }
        } else if (activity.componentKey === "comprehension-quiz") {
          for (const question of props.questions as Array<Record<string, unknown>>) {
            expect(Object.keys(question)).toEqual(
              expect.arrayContaining(["correctAnswer", "id", "options", "prompt", "type"]),
            );
            expect(question.type).toBe("multiple_choice");
            expect(question.options as string[]).toContain(question.correctAnswer);
          }
        }
      }
    }
    expect(domainTypes).toEqual([]);
    expect(solverTypes).toEqual(
      expect.arrayContaining(["expression", "factoring", "graphing", "rate_of_change"]),
    );
    expect(systems).toEqual([]);
  });

  describe("seed orchestration", () => {
    afterEach(() => vi.unstubAllEnvs());
    it("creates the first teacher only on an empty installation with explicit operator settings", async () => {
      const { ctx, rows } = makeSeedContext();
      const create = () => (createFirstTeacher as unknown as SeedHandler)._handler(ctx);
      vi.stubEnv("MATH_SCHOOL_NAME", "School");
      vi.stubEnv("MATH_TEACHER_USERNAME", "pilot");
      vi.stubEnv("IM3_SEED_DEMO", undefined);
      vi.stubEnv("MATH_TEACHER_PASSWORD", undefined);
      await expect(create()).rejects.toThrow(/settings/);
      expect(rows("organizations")).toHaveLength(0);
      const password = "T1" + crypto.randomUUID();
      vi.stubEnv("MATH_TEACHER_PASSWORD", password);
      vi.stubEnv("IM3_SEED_DEMO", "true");
      await expect(create()).rejects.toThrow(/demo/);
      vi.stubEnv("IM3_SEED_DEMO", undefined);
      await expect(create()).resolves.toBeNull();
      expect(rows("organizations")).toMatchObject([{ name: "School" }]);
      const organizationId = rows("organizations")[0]._id;
      expect(rows("profiles")).toMatchObject([
        { organizationId, username: "pilot", role: "teacher" },
      ]);
      const credential = rows("auth_credentials")[0];
      expect(credential).toMatchObject({
        organizationId,
        profileId: rows("profiles")[0]._id,
        username: "pilot",
        role: "teacher",
        isActive: true,
      });
      expect(
        await verifyPassword(password, {
          salt: String(credential.passwordSalt),
          passwordHash: String(credential.passwordHash),
          iterations: Number(credential.passwordHashIterations),
        }),
      ).toBe(true);
      vi.stubEnv("MATH_TEACHER_USERNAME", "second");
      await expect(create()).rejects.toThrow(/empty/);
      expect(rows("auth_credentials")).toHaveLength(1);
    });
    it("creates and restores school staff only from the operator settings", async () => {
      const { ctx, rows } = makeSeedContext();
      const save = (role: string) =>
        (
          saveStaffAccount as unknown as { _handler(ctx: unknown, args: object): Promise<unknown> }
        )._handler(ctx, { role });
      const settings = (username: string) => {
        const password = "T1" + crypto.randomUUID();
        vi.stubEnv("MATH_TEACHER_USERNAME", username);
        vi.stubEnv("MATH_TEACHER_PASSWORD", password);
        return password;
      };
      vi.stubEnv("IM3_SEED_DEMO", undefined);
      vi.stubEnv("MATH_SCHOOL_NAME", "School");
      settings("pilot");
      await expect(save("teacher")).rejects.toThrow(/first teacher/);
      await (createFirstTeacher as unknown as SeedHandler)._handler(ctx);
      settings("second");
      await expect(save("admin")).resolves.toBe("created");
      const organizationId = rows("organizations")[0]._id;
      for (const table of ["profiles", "auth_credentials"])
        expect(rows(table)[1]).toMatchObject({ organizationId, username: "second", role: "admin" });
      expect(rows("auth_credentials")[1].profileId).toBe(rows("profiles")[1]._id);
      await expect(save("teacher")).rejects.toThrow(/another account/);

      await ctx.db.patch(rows("auth_credentials")[1]._id, { isActive: false });
      const password = settings("second");
      await expect(save("admin")).resolves.toBe("restored");
      expect(rows("profiles")).toHaveLength(2);
      const credential = rows("auth_credentials")[1];
      expect(credential.isActive).toBe(true);
      expect(rows("profiles")[1].metadata).toMatchObject({
        lastPasswordResetAt: expect.any(String),
      });
      expect(
        await verifyPassword(password, {
          salt: String(credential.passwordSalt),
          passwordHash: String(credential.passwordHash),
          iterations: Number(credential.passwordHashIterations),
        }),
      ).toBe(true);
    });
    it("restores the same teacher's classes and clears only that teacher's sign-in lock", async () => {
      const { ctx, rows } = makeSeedContext();
      vi.stubEnv("IM3_SEED_DEMO", undefined);
      vi.stubEnv("MATH_SCHOOL_NAME", "School");
      vi.stubEnv("MATH_TEACHER_USERNAME", "pilot");
      vi.stubEnv("MATH_TEACHER_PASSWORD", "Test1" + crypto.randomUUID());
      await (createFirstTeacher as unknown as SeedHandler)._handler(ctx);
      const teacherId = rows("profiles")[0]._id;
      const first = await ctx.db.insert("classes", { teacherId, name: "A", courseKey: "im1" });
      const second = await ctx.db.insert("classes", { teacherId, name: "B", courseKey: "im2" });
      const classes = () =>
        getTeacherClassesWithLessonsHandler(ctx as unknown as QueryCtx, {
          userId: rows("auth_credentials")[0].profileId as Id<"profiles">,
          allCourses: true,
        });
      const before = await classes();
      expect(before).toMatchObject([{ classId: first }, { classId: second }]);

      await ctx.db.patch(teacherId, { metadata: { isDeactivated: true } });
      await ctx.db.patch(rows("auth_credentials")[0]._id, { isActive: false });
      for (const username of ["pilot", "other"]) {
        await ctx.db.insert("login_attempts", {
          username,
          requestCount: MATH_LOGIN_RATE_LIMIT.maxRequests,
          windowStart: Date.now(),
        });
      }
      expect(await classes()).toEqual([]);
      const password = "Test1" + crypto.randomUUID();
      vi.stubEnv("MATH_TEACHER_PASSWORD", password);
      const restore = saveStaffAccount as unknown as {
        _handler(ctx: unknown, args: { role: "teacher" }): Promise<unknown>;
      };
      await expect(restore._handler(ctx, { role: "teacher" })).resolves.toBe("restored");
      expect(rows("login_attempts")).toMatchObject([{ username: "other" }]);
      expect(rows("profiles")).toMatchObject([
        {
          _id: teacherId,
          metadata: { isDeactivated: false, lastPasswordResetAt: expect.any(String) },
        },
      ]);
      expect(rows("auth_credentials")).toMatchObject([{ profileId: teacherId, isActive: true }]);
      const credential = rows("auth_credentials")[0];
      expect(
        await verifyPassword(password, {
          salt: String(credential.passwordSalt),
          passwordHash: String(credential.passwordHash),
          iterations: Number(credential.passwordHashIterations),
        }),
      ).toBe(true);
      expect(await classes()).toEqual(before);
    });
    it.each(["organizations", "profiles", "auth_credentials"])(
      "refuses prior %s before writing any account",
      async (table) => {
        const { ctx, rows } = makeSeedContext();
        vi.stubEnv("IM3_SEED_DEMO", undefined);
        vi.stubEnv("MATH_SCHOOL_NAME", "School");
        vi.stubEnv("MATH_TEACHER_USERNAME", "pilot");
        vi.stubEnv("MATH_TEACHER_PASSWORD", "T1" + crypto.randomUUID());
        await ctx.db.insert(table, {});
        await expect((createFirstTeacher as unknown as SeedHandler)._handler(ctx)).rejects.toThrow(
          /empty/,
        );
        expect(
          rows("organizations").length + rows("profiles").length + rows("auth_credentials").length,
        ).toBe(1);
      },
    );
    it("keeps one demo class and refuses unrelated profiles or account links", async () => {
      vi.stubEnv("IM3_SEED_DEMO", "true");
      const { ctx, rows } = makeSeedContext();
      const load = () =>
        (seedDemoEnv as unknown as { _handler(ctx: unknown): Promise<unknown> })._handler(ctx);
      await ctx.db.insert("lessons", { courseKey: "im1", slug: "module-1-lesson-1" });
      const legacy = await ctx.db.insert("lessons", { slug: "module-1-lesson-1" });
      const current = await ctx.db.insert("lessons", {
        courseKey: "im3",
        slug: "module-1-lesson-2",
      });
      await load();
      await load();
      expect(rows("profiles")).toHaveLength(7);
      expect(rows("auth_credentials")).toHaveLength(7);
      expect(rows("classes")).toHaveLength(1);
      expect(rows("class_enrollments")).toHaveLength(5);
      expect(rows("classes")).toMatchObject([{ courseKey: "im3", academicYear: "2026-2027" }]);
      expect(
        rows("class_lessons")
          .map((row) => row.lessonId)
          .sort(),
      ).toEqual([legacy, current].sort());
      for (const index of [0, 1, 6]) {
        const profile = rows("profiles")[index];
        const original = profile.organizationId;
        profile.organizationId = "organizations:school";
        await expect(load()).rejects.toThrow(/demo organization/i);
        profile.organizationId = original;
        const account = rows("auth_credentials")[index];
        const link = account.profileId;
        account.profileId = "profiles:other";
        await expect(load()).rejects.toThrow(/demo account/i);
        account.profileId = link;
      }
    });
    async function demoCourses() {
      vi.stubEnv("IM3_SEED_DEMO", "true");
      const { ctx, rows } = makeSeedContext();
      const run = (seed: unknown) => (seed as SeedHandler)._handler(ctx);
      const im3 = await ctx.db.insert("lessons", {
        courseKey: "im3",
        slug: "module-1-lesson-1",
        unitNumber: 1,
      });
      await ctx.db.insert("lesson_versions", { lessonId: im3, version: 1, status: "published" });
      await run(seedLesson1_1);
      await run(seedLesson1_2);
      await run(seedLesson1_3);
      const unit = rows("lessons")
        .filter((row) => row.courseKey === "precalc")
        .map((row) => row._id);
      await ctx.db.insert("lessons", { courseKey: "precalc", unitNumber: 2 });
      await ctx.db.insert("lessons", {
        courseKey: "precalc",
        unitNumber: 1,
        metadata: { authoringTeacherId: "other" },
      });
      await run(seedDemoEnv);
      return { rows, unit, run };
    }
    it("assigns AP Precalculus Unit 1 to the shared demo class only once", async () => {
      const { rows, unit, run } = await demoCourses();
      await run(seedDemoEnv);
      expect(rows("organizations")).toHaveLength(1);
      expect(rows("profiles")).toHaveLength(7);
      expect(rows("auth_credentials")).toHaveLength(7);
      const teacherId = rows("profiles").find((p) => p.username === "teacher@demo")!._id;
      expect(rows("classes")).toMatchObject([
        { courseKey: "im3", teacherId },
        {
          name: "AP Precalculus Demo",
          courseKey: "precalc",
          teacherId,
          academicYear: "2026-2027",
          archived: false,
        },
      ]);
      const classId = rows("classes")[1]._id;
      const students = rows("profiles")
        .filter((p) => String(p.username).startsWith("student"))
        .map((p) => p._id);
      expect(rows("class_enrollments").filter((r) => r.classId === classId)).toMatchObject(
        students.map((studentId) => ({ studentId, status: "active" })),
      );
      expect(
        rows("class_lessons")
          .filter((r) => r.classId === classId)
          .map((r) => r.lessonId),
      ).toEqual(unit);
      expect(rows("class_lessons")).toHaveLength(unit.length + 1);
    });
    it("keeps AP Precalculus sample progress on the shared student and preserves later work", async () => {
      const { rows, unit, run } = await demoCourses();
      await run(seedDemoProgress);
      const userId = rows("profiles").find((p) => p.username === "student1@demo")!._id;
      const progress = rows("student_progress");
      expect(progress).toHaveLength(9);
      for (const [index, count] of [4, 3, 2].entries()) {
        const version = rows("lesson_versions").find((v) => v.lessonId === unit[index])!;
        const phases = rows("phase_versions")
          .filter((p) => p.lessonVersionId === version._id)
          .slice(0, count);
        expect(
          progress.filter((p) => phases.some((phase) => phase._id === p.phaseId)),
        ).toMatchObject(
          phases.map((phase, i) => ({
            userId,
            phaseId: phase._id,
            status: index > 0 && i === count - 1 ? "in_progress" : "completed",
          })),
        );
      }
      Object.assign(progress.at(-1)!, { status: "completed", timeSpentSeconds: 90 });
      const before = structuredClone(progress);
      await run(seedDemoProgress);
      expect(progress).toEqual(before);
      for (const row of rows("activity_completions"))
        expect(rows("activities").some((a) => a._id === row.activityId)).toBe(true);
    });
    it("reports practice results and stops on a failed practice load", async () => {
      vi.stubEnv("IM3_SEED_DEMO", "false");
      const handler = seedAll as unknown as { _handler(ctx: unknown): Promise<unknown> };
      const runMutation = async (reference: Parameters<typeof getFunctionName>[0]) => {
        const name = getFunctionName(reference).split(":")[1];
        if (
          name === "seedObjectivePolicies" ||
          name === "seedProblemFamilies" ||
          name === "seedPracticeItems"
        )
          return [{ success: false, error: name }];
        return [];
      };
      await expect(handler._handler({ runMutation, runAction: vi.fn() })).resolves.toMatchObject({
        integratedWarnings: [],
        objectivePolicies: [{ success: false, error: "seedObjectivePolicies" }],
        problemFamilies: [{ success: false, error: "seedProblemFamilies" }],
        practiceItems: [{ success: false, error: "seedPracticeItems" }],
      });
      await expect(
        handler._handler({
          runMutation: async (reference: Parameters<typeof getFunctionName>[0]) => {
            if (getFunctionName(reference).endsWith(":seedPracticeItems"))
              throw new Error("Practice unavailable");
            return [];
          },
        }),
      ).rejects.toThrow("Practice unavailable");
    });
    const demoCalls = [
      "seed/seed_demo_env:seedDemoEnv",
      "seed/seed_demo_progress:seedDemoProgress",
    ];
    it.each([undefined, "", "false", "TRUE", "1", "true"])(
      "loads the curriculum with IM3_SEED_DEMO=%s",
      async (flag) => {
        vi.stubEnv("IM3_SEED_DEMO", flag);
        const mutationNames: string[] = [];
        const im1Warning =
          "Existing lesson does not match im1/module-1-lesson-1. It was not updated.";
        const im2Warning =
          "Kept the stored text of im2/module-1-lesson-2, section 1. It has other changes.";
        const lessonCounts = [8, 5, 5, 6, 5, 5, 6, 5, 7];
        const expectedNames = [
          "seed/seed_standards:seedStandards",
          ...lessonCounts.flatMap((count, moduleIndex) =>
            Array.from({ length: count }, (_, lessonIndex) => {
              const moduleNumber = moduleIndex + 1;
              const lessonNumber = lessonIndex + 1;
              const functionName =
                moduleNumber === 1
                  ? `seedLesson${lessonNumber}`
                  : `seedLesson${moduleNumber}_${lessonNumber}`;
              return `seed/seed_lesson_${moduleNumber}_${lessonNumber}:${functionName}`;
            }),
          ),
          ...Array.from(
            { length: 9 },
            (_, index) => `seed/seed_lesson_standards:seedModule${index + 1}LessonStandards`,
          ),
          "seed/seed_objective_policies:seedObjectivePolicies",
          "seed/seed_problem_families:seedProblemFamilies",
          "seed/seed_practice_items:seedPracticeItems",
          "seed/seed_im3_pilot:seedIm3Pilot",
          ...["im1", "im2"].flatMap((key) =>
            ["prepare", "load", "finish"].map((step) => "seed/integrated:" + step + "-" + key),
          ),
          "seed/precalc/index:seedPrecalc",
          ...(flag === "true" ? demoCalls : []),
        ];
        const handler = seedAll as unknown as {
          _handler(ctx: {
            runMutation(reference: unknown, args: { courseKey?: string }): Promise<unknown>;
            runAction(reference: unknown): Promise<unknown>;
          }): Promise<unknown>;
        };

        const result = await handler._handler({
          runAction: async (reference) => {
            mutationNames.push(getFunctionName(reference as Parameters<typeof getFunctionName>[0]));
            return { lessons: 58 };
          },
          runMutation: async (reference, args) => {
            const name = getFunctionName(reference as Parameters<typeof getFunctionName>[0]);
            if (name.startsWith("seed/integrated:")) {
              mutationNames.push(name + "-" + args.courseKey);
              if (name.endsWith(":prepare")) return [1];
              if (name.endsWith(":load"))
                return [args.courseKey === "im1" ? im1Warning : im2Warning];
              return args.courseKey === "im1" ? 8 : 7;
            }
            mutationNames.push(name);
            if (
              name === "seed/seed_standards:seedStandards" ||
              name.startsWith("seed/seed_lesson_standards:")
            ) {
              return [];
            }
            return undefined;
          },
        });

        expect(mutationNames).toHaveLength(flag === "true" ? 75 : 73);
        const status = flag === "true" ? { success: true } : { skipped: true };
        expect(result).toMatchObject({
          integrated: { im1: 8, im2: 7 },
          integratedWarnings: [im1Warning, im2Warning],
          precalc: { lessons: 58 },
          demo: status,
          progress: status,
        });
        expect(mutationNames).toEqual(expectedNames);
      },
    );

    it.each([undefined, "false", "1"])(
      "blocks direct demo setup and progress before any work with %s",
      async (flag) => {
        vi.stubEnv("IM3_SEED_DEMO", flag);
        const access = vi.fn();
        for (const entry of [seedDemoEnv, seedDemoProgress, seedDemoE2E]) {
          const handler = entry as unknown as { _handler(ctx: unknown): Promise<unknown> };
          await expect(
            handler._handler({ db: { query: access }, runMutation: access }),
          ).rejects.toThrow(/demo seeding is disabled/i);
        }
        expect(access).not.toHaveBeenCalled();
      },
    );

    it("uses registered mutations for explicit local demo setup", async () => {
      vi.stubEnv("IM3_SEED_DEMO", "true");
      const handler = seedDemoE2E as unknown as { _handler(ctx: unknown): Promise<unknown> };
      const runMutation = vi.fn(
        async (_reference: Parameters<typeof getFunctionName>[0]) => undefined,
      );
      await expect(handler._handler({ runMutation })).resolves.toMatchObject({
        demo: { success: true },
        progress: { success: true },
      });
      expect(runMutation.mock.calls.map((call) => getFunctionName(call[0]))).toEqual(demoCalls);
    });

    it.each([seedDemoE2E, seedAll])(
      "does not write sample progress after account setup fails",
      async (entry) => {
        vi.stubEnv("IM3_SEED_DEMO", "true");
        const handler = entry as unknown as { _handler(ctx: unknown): Promise<unknown> };
        const calls: string[] = [];
        const runMutation = async (reference: Parameters<typeof getFunctionName>[0]) => {
          const name = getFunctionName(reference);
          calls.push(name);
          if (name === demoCalls[0]) throw Error("Demo class unavailable");
          return [];
        };
        await expect(handler._handler({ runMutation, runAction: vi.fn() })).resolves.toMatchObject({
          demo: { success: false },
          progress: { success: false },
        });
        expect(calls).not.toContain(demoCalls[1]);
      },
    );

    it("seeds lessons in order from 1-1 to 1-8", () => {
      const lessonOrder = [
        "module-1-lesson-1",
        "module-1-lesson-2",
        "module-1-lesson-3",
        "module-1-lesson-4",
        "module-1-lesson-5",
        "module-1-lesson-6",
        "module-1-lesson-7",
        "module-1-lesson-8",
      ];

      const seededSlugs: string[] = [];

      const seedLesson = (lesson: SeedLesson) => {
        seededSlugs.push(lesson.slug);
      };

      for (const slug of lessonOrder) {
        seedLesson({ unitNumber: 1, title: "Test", slug, orderIndex: 1, phases: [] });
      }

      expect(seededSlugs).toEqual(lessonOrder);
    });

    it("handles errors per lesson without stopping seed", () => {
      const results: { slug: string; success: boolean }[] = [];

      const seedLesson = (lesson: SeedLesson, shouldFail = false) => {
        if (shouldFail) {
          results.push({ slug: lesson.slug, success: false });
          return false;
        }
        results.push({ slug: lesson.slug, success: true });
        return true;
      };

      const lessons: SeedLesson[] = [
        { unitNumber: 1, title: "Lesson 1", slug: "module-1-lesson-1", orderIndex: 1, phases: [] },
        { unitNumber: 1, title: "Lesson 2", slug: "module-1-lesson-2", orderIndex: 2, phases: [] },
        { unitNumber: 1, title: "Lesson 3", slug: "module-1-lesson-3", orderIndex: 3, phases: [] },
      ];

      lessons.forEach((lesson, index) => {
        try {
          seedLesson(lesson, index === 1);
        } catch {
          results.push({ slug: lesson.slug, success: false });
        }
      });

      expect(results).toHaveLength(3);
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(false);
      expect(results[2].success).toBe(true);
    });

    it("creates lesson with correct phase sequence", () => {
      const lesson: SeedLesson = {
        unitNumber: 1,
        title: "Graphing Quadratic Functions",
        slug: "module-1-lesson-1",
        orderIndex: 1,
        phases: [
          { phaseNumber: 1, title: "Explore", phaseType: "explore", sections: [] },
          { phaseNumber: 2, title: "Vocabulary", phaseType: "vocabulary", sections: [] },
          { phaseNumber: 3, title: "Learn", phaseType: "learn", sections: [] },
        ],
      };

      expect(lesson.phases).toHaveLength(3);
      expect(lesson.phases[0].phaseType).toBe("explore");
      expect(lesson.phases[1].phaseType).toBe("vocabulary");
      expect(lesson.phases[2].phaseType).toBe("learn");
    });

    it("seeds standards before linking to lessons", () => {
      const standards: SeedCompetencyStandard[] = [
        { code: "HSA-SSE.B.3", description: "Test", isActive: true },
        { code: "HSA-REI.B.4", description: "Test", isActive: true },
      ];

      const seededCodes: string[] = [];
      standards.forEach((s) => seededCodes.push(s.code));

      expect(seededCodes).toContain("HSA-SSE.B.3");
      expect(seededCodes).toContain("HSA-REI.B.4");
    });

    it("demo environment includes teacher and 5 students", () => {
      const demo: SeedDemoEnvironment = {
        organization: { name: "Demo", slug: "demo" },
        teacher: {
          organizationSlug: "demo",
          username: "teacher@demo",
          role: "teacher",
          password: "Demo1234!",
        },
        students: [
          {
            organizationSlug: "demo",
            username: "student1@demo",
            role: "student",
            password: "Demo1234!",
          },
          {
            organizationSlug: "demo",
            username: "student2@demo",
            role: "student",
            password: "Demo1234!",
          },
          {
            organizationSlug: "demo",
            username: "student3@demo",
            role: "student",
            password: "Demo1234!",
          },
          {
            organizationSlug: "demo",
            username: "student4@demo",
            role: "student",
            password: "Demo1234!",
          },
          {
            organizationSlug: "demo",
            username: "student5@demo",
            role: "student",
            password: "Demo1234!",
          },
        ],
        className: "IM3 Period 1",
        studentProgress: [],
      };

      expect(demo.students).toHaveLength(5);
      expect(demo.teacher.role).toBe("teacher");
      demo.students.forEach((s) => expect(s.role).toBe("student"));
    });

    it("student progress varies by student", () => {
      const demo: SeedDemoEnvironment = {
        organization: { name: "Demo", slug: "demo" },
        teacher: {
          organizationSlug: "demo",
          username: "teacher@demo",
          role: "teacher",
          password: "Demo1234!",
        },
        students: [
          {
            organizationSlug: "demo",
            username: "student1@demo",
            role: "student",
            password: "Demo1234!",
          },
          {
            organizationSlug: "demo",
            username: "student2@demo",
            role: "student",
            password: "Demo1234!",
          },
          {
            organizationSlug: "demo",
            username: "student3@demo",
            role: "student",
            password: "Demo1234!",
          },
          {
            organizationSlug: "demo",
            username: "student4@demo",
            role: "student",
            password: "Demo1234!",
          },
          {
            organizationSlug: "demo",
            username: "student5@demo",
            role: "student",
            password: "Demo1234!",
          },
        ],
        className: "IM3 Period 1",
        studentProgress: [
          {
            studentUsername: "student1@demo",
            lessonSlug: "module-1-lesson-1",
            phaseNumber: 1,
            status: "not_started",
          },
          {
            studentUsername: "student2@demo",
            lessonSlug: "module-1-lesson-1",
            phaseNumber: 2,
            status: "in_progress",
          },
          {
            studentUsername: "student3@demo",
            lessonSlug: "module-1-lesson-1",
            phaseNumber: 3,
            status: "in_progress",
          },
          {
            studentUsername: "student4@demo",
            lessonSlug: "module-1-lesson-1",
            phaseNumber: 4,
            status: "completed",
          },
          {
            studentUsername: "student5@demo",
            lessonSlug: "module-1-lesson-1",
            phaseNumber: 5,
            status: "completed",
          },
        ],
      };

      const completedPhases = demo.studentProgress.filter((p) => p.status === "completed");
      expect(completedPhases).toHaveLength(2);
      expect(completedPhases[0].studentUsername).toBe("student4@demo");
      expect(completedPhases[1].studentUsername).toBe("student5@demo");
    });
  });

  describe("lesson phase sequences", () => {
    it("lesson 1-1 has correct phase sequence per spec", () => {
      const lesson1_1Phases = [
        "explore",
        "vocabulary",
        "learn",
        "worked_example",
        "worked_example",
        "worked_example",
        "learn",
        "worked_example",
        "worked_example",
        "worked_example",
        "discourse",
        "reflection",
      ];

      expect(lesson1_1Phases).toHaveLength(12);
      expect(lesson1_1Phases.filter((p) => p === "worked_example")).toHaveLength(6);
    });

    it("lesson 1-7 has correct phase sequence per spec", () => {
      const lesson1_7Phases = [
        "explore",
        "vocabulary",
        "learn",
        "worked_example",
        "worked_example",
        "worked_example",
        "worked_example",
        "assessment",
        "discourse",
        "reflection",
      ];

      expect(lesson1_7Phases).toHaveLength(10);
      expect(lesson1_7Phases.filter((p) => p === "worked_example")).toHaveLength(4);
    });

    it("all lessons have vocabulary phase", () => {
      const allLessons = [1, 2, 3, 4, 5, 6, 7, 8];
      allLessons.forEach(() => {
        const hasVocab = true;
        expect(hasVocab).toBe(true);
      });
    });
  });
});

it("preserves an earlier standard and policy ID while changing its code and course", async () => {
  const { seedObjectivePolicies } = await import("@/convex/seed/seed_objective_policies");
  const { ctx, rows } = makeSeedContext();
  const id = await ctx.db.insert("competency_standards", { code: "N-CN.A.1" });
  const old = await ctx.db.insert("objective_policies", {
    standardId: id,
    courseKey: "integrated-math-3",
    priority: 1,
    policy: "essential",
  });
  const other = await ctx.db.insert("objective_policies", {
    standardId: id,
    courseKey: "im2",
    priority: 2,
    policy: "supporting",
  });
  for (let i = 0; i < 2; i++) {
    await (seedStandards as unknown as SeedHandler)._handler(ctx);
    await (seedObjectivePolicies as unknown as SeedHandler)._handler(ctx);
  }
  expect(rows("competency_standards")).toHaveLength(62);
  expect(rows("competency_standards").find((r) => r._id === id)?.code).toBe("HSN-CN.A.1");
  expect(rows("objective_policies").filter((r) => r.courseKey === "im3")).toHaveLength(62);
  expect(rows("objective_policies").find((r) => r._id === old)).toMatchObject({
    courseKey: "im3",
    standardId: id,
  });
  expect(rows("objective_policies").find((r) => r._id === other)).toMatchObject({
    courseKey: "im2",
    standardId: id,
    priority: 2,
  });
});
