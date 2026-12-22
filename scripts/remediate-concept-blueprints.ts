// Check activity maps and blueprint targets. A concept groups skills.
// Students practice a skill. A concept cannot serve as the direct target.
// Regenerate projections from their source to keep evidence and practice together.
//
// Usage:
//   npx tsx scripts/remediate-concept-blueprints.ts --dry-run   # show changes
//   npx tsx scripts/remediate-concept-blueprints.ts             # rewrite in place

import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const REPO_ROOT = path.resolve(__dirname, "..");
export const CONCEPT_NODE_ID_PATTERN = /\.concept\./;

export interface Blueprint {
  nodeId: string;
  [k: string]: unknown;
}

export interface ActivityRow {
  activityId?: string;
  stableActivityId?: string;
  nodeId?: string;
  [k: string]: unknown;
}

export interface BlueprintFile {
  blueprints?: Blueprint[];
  activities?: ActivityRow[];
  [k: string]: unknown;
}

export interface ScanOptions {
  repoRoot: string;
  scanRoots: string[]; // e.g. ['apps']
}

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");

/**
 * Default include globs relative to each scan root. The activity-map
 * artifact (per the precalc-alignment-concept-taxonomy track notes) is
 * the primary target; the legacy `blueprints.json` files are kept for
 * back-compat with the IM3 module-N shards.
 */
export const DEFAULT_INCLUDE_GLOBS = [
  "**/curriculum/implementation/practice-v1/activity-map.json",
  "**/curriculum/skill-graph/**/projection/practice-v1-activity-map.json",
  "**/curriculum/skill-graph/blueprints.json",
  "**/curriculum/skill-graph/**/blueprints.json",
];

/**
 * Find all blueprint artifact files under the given scan roots. The
 * scan covers lesson maps, skill projections and blueprint files.
 */
export function findBlueprintFiles(opts: ScanOptions): string[] {
  const out: string[] = [];
  for (const root of opts.scanRoots) {
    const abs = path.join(opts.repoRoot, root);
    if (!fs.existsSync(abs)) continue;
    walk(abs, out);
  }
  return out;
}

function walk(dir: string, out: string[]): void {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(full, out);
    } else if (entry.isFile() && isBlueprintArtifact(entry.name)) {
      out.push(full);
    }
  }
}

function isBlueprintArtifact(name: string): boolean {
  return ["blueprints.json", "activity-map.json", "practice-v1-activity-map.json"].includes(name);
}

function targetsConcept(row: ActivityRow): boolean {
  return CONCEPT_NODE_ID_PATTERN.test(row.nodeId ?? row.activityId ?? row.stableActivityId ?? "");
}

/**
 * Count how many rows in a parsed blueprint file target a concept
 * node. Use the direct target when present, then the activity identifier.
 */
export function countConceptBlueprints(parsed: BlueprintFile): number {
  let n = 0;
  for (const bp of parsed.blueprints ?? []) {
    if (CONCEPT_NODE_ID_PATTERN.test(bp.nodeId)) n += 1;
  }
  for (const act of parsed.activities ?? []) {
    if (targetsConcept(act)) n += 1;
  }
  return n;
}

/**
 * Remove concept-targeting rows from a parsed blueprint file. Returns
 * the count of removed rows and the kept row counts per shape. The
 * file is NOT written; the caller decides whether to persist.
 */
export function removeConceptBlueprints(parsed: BlueprintFile): {
  removed: number;
  keptBlueprints: number;
  keptActivities: number;
} {
  let removed = 0;
  let keptBlueprints = 0;
  let keptActivities = 0;

  if (Array.isArray(parsed.blueprints)) {
    const before = parsed.blueprints.length;
    const kept = parsed.blueprints.filter((bp) => !CONCEPT_NODE_ID_PATTERN.test(bp.nodeId));
    removed += before - kept.length;
    keptBlueprints = kept.length;
    parsed.blueprints = kept;
  }

  if (Array.isArray(parsed.activities)) {
    const before = parsed.activities.length;
    const kept = parsed.activities.filter((act) => !targetsConcept(act));
    removed += before - kept.length;
    keptActivities = kept.length;
    parsed.activities = kept;
  }

  return { removed, keptBlueprints, keptActivities };
}

export interface RemediateSummary {
  filesScanned: number;
  filesWithConceptBlueprints: number;
  totalRemoved: number;
  artifacts: Array<{ path: string; removed: number }>;
}

/**
 * Run the remediation across all blueprint artifacts under the scan
 * roots. Returns a summary; if `dryRun` is false, the files are
 * rewritten in place. The function does NOT log; the CLI wrapper does.
 */
export function remediate(opts: {
  repoRoot: string;
  scanRoots: string[];
  dryRun: boolean;
}): RemediateSummary {
  const files = findBlueprintFiles({
    repoRoot: opts.repoRoot,
    scanRoots: opts.scanRoots,
  });
  const summary: RemediateSummary = {
    filesScanned: files.length,
    filesWithConceptBlueprints: 0,
    totalRemoved: 0,
    artifacts: [],
  };
  for (const file of files) {
    const raw = fs.readFileSync(file, "utf-8");
    const parsed = JSON.parse(raw) as BlueprintFile;
    const { removed } = removeConceptBlueprints(parsed);
    if (removed > 0) {
      summary.filesWithConceptBlueprints += 1;
      summary.totalRemoved += removed;
      summary.artifacts.push({ path: file, removed });
      if (!opts.dryRun) {
        if (path.basename(file) === "practice-v1-activity-map.json") {
          throw new Error(`Correct the source skill and regenerate ${file}.`);
        }
        fs.writeFileSync(file, `${JSON.stringify(parsed, null, 2)}\n`, "utf-8");
      }
    }
  }
  return summary;
}

export function main(): void {
  const summary = remediate({
    repoRoot: REPO_ROOT,
    scanRoots: ["apps"],
    dryRun,
  });
  for (const art of summary.artifacts) {
    const rel = path.relative(REPO_ROOT, art.path);
    console.log(
      `${dryRun ? "[dry-run] would remove" : "removed"} ${art.removed} concept blueprint(s) from ${rel}`,
    );
  }
  console.log(
    `${dryRun ? "[dry-run] " : ""}scanned ${summary.filesScanned} file(s); done — ${summary.totalRemoved} concept blueprint(s) across ${summary.filesWithConceptBlueprints} file(s)`,
  );
}

// Only run main when invoked as a CLI (not when imported for tests).
// The `process.argv[1]` check distinguishes a `tsx scripts/...` invocation
// from an import-driven test run.
const isCliInvocation =
  process.argv[1] != null &&
  (process.argv[1].endsWith("remediate-concept-blueprints.ts") ||
    process.argv[1].endsWith("remediate-concept-blueprints.js"));
if (isCliInvocation) {
  main();
}
