#!/usr/bin/env tsx
// Check all four saved course graphs. Use --review-dir <new directory> to
// write only additional draft links. Never replace a reviewed course graph.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import {
  knowledgeSpaceSchema,
  suggestEdges,
  validateKnowledgeSpace,
} from "@math-platform/knowledge-space-core";
import type { KnowledgeSpace, KnowledgeSpaceEdge } from "@math-platform/knowledge-space-core";

const courses = {
  im1: "integrated-math-1",
  im2: "integrated-math-2",
  im3: "integrated-math-3",
  precalc: "pre-calculus",
};

const { values } = parseArgs({ options: { "review-dir": { type: "string" } } });
const reviewDir = values["review-dir"];
if (reviewDir !== undefined && !reviewDir.trim())
  throw new Error("Specify a new review directory.");

function relation(edge: KnowledgeSpaceEdge) {
  return JSON.stringify([edge.type, edge.sourceId, edge.targetId]);
}

function checkCourse(course: string, app: string) {
  const file = new URL(`../apps/${app}/curriculum/skill-graph/edges.json`, import.meta.url);
  const saved: KnowledgeSpace = JSON.parse(readFileSync(file, "utf8"));
  const retired = new Set(
    saved.nodes.filter((n) => n.reviewStatus === "rejected").map((n) => n.id),
  );
  const nodes = saved.nodes.filter((n) => !retired.has(n.id));
  if (!nodes.length) throw new Error("The course has no active nodes.");
  // Keep a dangling endpoint visible to validation. Only a recorded rejection
  // excludes a node or edge from the active graph.
  const edges = saved.edges.filter(
    (e) => e.reviewStatus !== "rejected" && !retired.has(e.sourceId) && !retired.has(e.targetId),
  );
  const label = course === "precalc" ? "PreCalc" : course.toUpperCase();
  const schema = knowledgeSpaceSchema.safeParse({ nodes, edges });
  if (!schema.success) {
    for (const issue of schema.error.issues) {
      console.error(`${label} ${issue.path.join(".")}: ${issue.message}`);
    }
  }
  const known = new Set(saved.edges.map(relation));
  const prefix = "math." + course;
  const proposals = suggestEdges({
    nodes: nodes.filter((n) => course !== "im3" || n.metadata?.module !== "1"),
    coursePrefix: prefix,
    idPrefix: prefix + ".proposal",
  }).filter((e) => e.type !== "prerequisite_for" && !known.has(relation(e)));

  // The order of two lessons does not establish a prerequisite. A proposed
  // link must never satisfy a missing requirement in the saved graph.
  const savedCheck = validateKnowledgeSpace({ nodes, edges });
  const { errors } =
    schema.success && savedCheck.valid && proposals.length
      ? validateKnowledgeSpace({ nodes, edges: [...edges, ...proposals] })
      : savedCheck;
  for (const error of errors) console.error(`${label} ${error.code}: ${error.message}`);
  const errorCount = errors.length + (schema.success ? 0 : schema.error.issues.length);
  console.log(`${label}: ${errorCount} errors, ${proposals.length} proposed links.`);
  if (errorCount) process.exitCode = 1;
  return proposals;
}

const results = new Map<string, KnowledgeSpaceEdge[]>();
for (const [course, app] of Object.entries(courses)) {
  try {
    results.set(course, checkCourse(course, app));
  } catch (error) {
    console.error(course, error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}

if (reviewDir && !process.exitCode) {
  mkdirSync(reviewDir);
  for (const [course, proposals] of results) {
    const folder = join(reviewDir, course);
    mkdirSync(folder);
    writeFileSync(join(folder, "suggested-edges.json"), JSON.stringify(proposals, null, 2) + "\n", {
      flag: "wx",
    });
  }
}
