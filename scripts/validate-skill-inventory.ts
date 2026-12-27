#!/usr/bin/env npx tsx
/**
 * Validate committed draft-nodes.json files against the knowledge-space.v1 schema.
 *
 * Usage:
 *   npx tsx scripts/validate-skill-inventory.ts
 *   npx tsx scripts/validate-skill-inventory.ts im3
 *
 * Exits non-zero if any node fails validation.
 */

import { COURSE_CURRICULUM_PATHS } from "./lib/course-paths";
import * as fs from "node:fs";
import * as path from "node:path";
import { knowledgeSpaceNodeSchema } from "../packages/knowledge-space-core/src/schemas";

const REPO_ROOT = path.resolve(__dirname, "..");

function validateCourse(course: string, filePath: string): number {
  if (!fs.existsSync(filePath)) {
    console.error(`  MISSING: ${filePath}`);
    return 1;
  }

  const raw = JSON.parse(fs.readFileSync(filePath, "utf-8")) as unknown;
  const nodes: unknown[] = Array.isArray(raw)
    ? raw
    : ((raw as Record<string, unknown[]>).nodes ?? []);

  let failures = 0;
  for (const node of nodes) {
    const result = knowledgeSpaceNodeSchema.safeParse(node);
    if (!result.success) {
      const id = (node as Record<string, unknown>).id ?? "(no id)";
      console.error(`  FAIL [${course}] ${id}`);
      for (const issue of result.error.issues) {
        console.error(`    ${issue.path.join(".")}: ${issue.message}`);
      }
      failures++;
    }
  }

  if (failures === 0) {
    console.log(`  OK  [${course}] ${nodes.length} nodes`);
  } else {
    console.error(`  FAIL [${course}] ${failures}/${nodes.length} nodes invalid`);
  }

  return failures;
}

async function main() {
  const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
  const courses = args.length > 0 ? args : Object.keys(COURSE_CURRICULUM_PATHS);

  let totalFailures = 0;

  for (const course of courses) {
    if (!Object.hasOwn(COURSE_CURRICULUM_PATHS, course)) {
      console.error(`Unknown course: ${course}. Use im1, im2, im3, or precalc.`);
      process.exit(1);
    }
    const curriculum = COURSE_CURRICULUM_PATHS[course as keyof typeof COURSE_CURRICULUM_PATHS];
    totalFailures += validateCourse(
      course,
      path.join(REPO_ROOT, curriculum, "skill-graph/draft-nodes.json"),
    );
  }

  if (totalFailures > 0) {
    console.error(`\n${totalFailures} validation error(s) — fix before committing.`);
    process.exit(1);
  }

  console.log(`\nAll nodes valid.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
