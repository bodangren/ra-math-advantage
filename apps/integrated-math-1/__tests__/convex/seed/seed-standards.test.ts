import fs from "node:fs";
import path from "node:path";
import { getFunctionName, type FunctionReference } from "convex/server";
import { describe, expect, it, vi } from "vitest";
import type { ActionCtx } from "@/convex/_generated/server";
import { seedAll } from "@/convex/seed";
import { CODE_REGEX, collectReferencedCodes } from "./referenced-codes";

const APP_ROOT = path.resolve(__dirname, "../../..");
const SEED_DIR = path.join(APP_ROOT, "convex/seed");
const SEED_STANDARDS_PATH = path.join(SEED_DIR, "seed_standards.ts");
const INVENTORY_PATH = path.join(SEED_DIR, "standards_inventory.json");

interface RawStandardEntry {
  code: string;
  description: string;
  studentFriendlyDescription?: string;
  category?: string;
  isActive: boolean;
}

interface InventoryEntry {
  code: string;
  source: string;
  framework: string;
  citation?: string;
}

const STANDARD_OBJECT_RE =
  /\{\s*code:\s*"([^"]+)"\s*,\s*description:\s*"([^"]+)"(?:\s*,\s*studentFriendlyDescription:\s*"([^"]*)")?(?:\s*,\s*category:\s*"([^"]*)")?(?:\s*,\s*isActive:\s*(true|false))?\s*,?\s*\}/g;

function parseSeedStandards(): RawStandardEntry[] {
  const text = fs.readFileSync(SEED_STANDARDS_PATH, "utf8");
  const entries: RawStandardEntry[] = [];
  STANDARD_OBJECT_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = STANDARD_OBJECT_RE.exec(text)) !== null) {
    entries.push({
      code: match[1],
      description: match[2],
      studentFriendlyDescription: match[3],
      category: match[4],
      isActive: match[5] === "true",
    });
  }
  return entries;
}

describe("seed-standards (IM1) — Phase 2 shape contract", () => {
  const entries = parseSeedStandards();

  it("seed_standards.ts parses to at least 77 standard entries", () => {
    expect(entries.length).toBeGreaterThanOrEqual(77);
  });

  it("every standard code matches the widened IM1 format regex", () => {
    for (const entry of entries) {
      expect(entry.code, `bad code: ${entry.code}`).toMatch(CODE_REGEX);
    }
  });

  it("every standard has a non-empty description", () => {
    for (const entry of entries) {
      expect(
        entry.description.trim().length,
        `empty description for ${entry.code}`,
      ).toBeGreaterThan(0);
    }
  });

  it("every standard has a non-empty studentFriendlyDescription", () => {
    for (const entry of entries) {
      expect(
        entry.studentFriendlyDescription?.trim().length ?? 0,
        `missing student-friendly description for ${entry.code}`,
      ).toBeGreaterThan(0);
    }
  });

  it("every standard has a non-empty category", () => {
    for (const entry of entries) {
      expect(
        entry.category?.trim().length ?? 0,
        `missing category for ${entry.code}`,
      ).toBeGreaterThan(0);
    }
  });

  it("every standard is active (isActive=true)", () => {
    for (const entry of entries) {
      expect(entry.isActive, `inactive standard ${entry.code}`).toBe(true);
    }
  });

  it("all standard codes are unique (no duplicate definitions in seed_standards.ts)", () => {
    const codes = entries.map((entry) => entry.code);
    const dupes = codes.filter((code, index) => codes.indexOf(code) !== index);
    expect(dupes, "duplicate code definitions detected").toEqual([]);
  });

  it("seed_standards definitions cover every referenced standard code", () => {
    const definedCodes = new Set(entries.map((entry) => entry.code));
    const referenced = collectReferencedCodes();
    const missing = referenced.filter((code) => !definedCodes.has(code));
    expect(missing).toEqual([]);
  });

  it("inventory entry count matches seed_standards unique code count", () => {
    expect(fs.existsSync(INVENTORY_PATH)).toBe(true);
    const inventory = JSON.parse(fs.readFileSync(INVENTORY_PATH, "utf8")) as InventoryEntry[];
    const uniqueDefinedCodes = new Set(entries.map((entry) => entry.code));
    expect(new Set(inventory.map((e) => e.code)).size).toBe(uniqueDefinedCodes.size);
  });
});

describe("IM1 seedAll dispatch", () => {
  const modules = Array.from({ length: 14 }, (_, index) => index + 1);
  const lessonMutation = (module: number) =>
    `seed/seed_module_${module}_lessons:seedModule${module}Lessons`;
  const standardMutation = (module: number) =>
    `seed/seed_im1_module_${module}_standards:seedModule${module}LessonStandards`;

  const handler = (
    seedAll as unknown as {
      _handler: (ctx: ActionCtx, args: Record<string, never>) => Promise<unknown>;
    }
  )._handler;

  function makeContext(
    failures = new Map<string, unknown>(),
    results = new Map<string, unknown>(),
  ) {
    const runMutation = vi.fn(async (ref: FunctionReference<"mutation">, _args: object) => {
      const name = getFunctionName(ref);
      if (failures.has(name)) throw failures.get(name);
      return results.get(name);
    });
    return { ctx: { runMutation } as unknown as ActionCtx, runMutation };
  }

  it("runs the standard import and all lesson and standard mutations in order", async () => {
    const { ctx, runMutation } = makeContext();

    await expect(handler(ctx, {})).resolves.toEqual({
      lessons: modules.map((module) => ({ module, success: true })),
      standards: [0, ...modules].map((module) => ({ module, success: true })),
    });
    expect(runMutation.mock.calls.map(([ref, args]) => [getFunctionName(ref), args])).toEqual(
      [
        "seed:seedUnits",
        "seed/seed_standards:seedStandards",
        ...modules.map(lessonMutation),
        ...modules.map(standardMutation),
      ].map((name) => [name, {}]),
    );
  });

  it("reports failed mutations and continues through the last module", async () => {
    const { ctx, runMutation } = makeContext(
      new Map<string, unknown>([
        ["seed/seed_standards:seedStandards", new Error("Cannot import standards")],
        [lessonMutation(2), new Error("Cannot load lessons")],
        [standardMutation(12), new Error("Cannot link standards")],
        [standardMutation(13), "Unknown failure"],
      ]),
    );

    await expect(handler(ctx, {})).resolves.toEqual({
      lessons: modules.map((module) =>
        module === 2
          ? { module, success: false, error: "Cannot load lessons" }
          : { module, success: true },
      ),
      standards: [
        { module: 0, success: false, error: "Cannot import standards" },
        ...modules.map((module) => {
          if (module === 12) return { module, success: false, error: "Cannot link standards" };
          if (module === 13) return { module, success: false, error: "Unknown error" };
          return { module, success: true };
        }),
      ],
    });
    expect(getFunctionName(runMutation.mock.calls.at(-1)![0])).toBe(standardMutation(14));
  });
  it("reports errors returned by a lesson-standard seed", async () => {
    const { ctx, runMutation } = makeContext(
      undefined,
      new Map([
        [
          standardMutation(7),
          [
            { lessonSlug: "module-7-lesson-1", standardCode: "A-REI.C.5", success: true },
            {
              lessonSlug: "module-7-lesson-2",
              standardCode: "A-REI.C.6",
              success: false,
              error: "Standard not found: A-REI.C.6",
            },
          ],
        ],
      ]),
    );

    await expect(handler(ctx, {})).resolves.toMatchObject({
      standards: expect.arrayContaining([
        {
          module: 7,
          success: false,
          error: "module-7-lesson-2 (A-REI.C.6): Standard not found: A-REI.C.6",
        },
        { module: 14, success: true },
      ]),
    });
    expect(getFunctionName(runMutation.mock.calls.at(-1)![0])).toBe(standardMutation(14));
  });
});
