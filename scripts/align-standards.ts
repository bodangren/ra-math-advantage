// Standards alignment generator script
// Consumes draft skill inventories, seed standards, lesson-standards, and problem-family objectives
// to produce per-course standard-edges.json files.
//
// Usage:
//   npx tsx scripts/align-standards.ts --all --review-dir <new-directory>
//   npx tsx scripts/align-standards.ts --course im3
//   npx tsx scripts/align-standards.ts --all --audit-only

import { courseCurriculumPath } from "./lib/course-paths";
import { parseArgs } from "node:util";
import * as fs from "node:fs";
import * as path from "node:path";

import type { KnowledgeSpaceNode, KnowledgeSpaceEdge } from "@math-platform/knowledge-space-core";
import { validateKnowledgeSpace } from "@math-platform/knowledge-space-core";
import { alignSkillsToStandards } from "@math-platform/math-content/knowledge-space";
import type {
  StandardDefinition,
  LessonStandardMapping,
  FamilyObjectiveMapping,
  CEDTopicMapping,
  AlignmentResult,
} from "@math-platform/math-content/knowledge-space";

// ---------------------------------------------------------------------------
// Paths
// ---------------------------------------------------------------------------

const REPO_ROOT = path.resolve(__dirname, "..");

const COURSE_CONFIGS: Record<
  string,
  {
    draftNodesPath: string;
    outputPath: string;
    standardsPaths: string[];
    lessonStandardsDir: string;
    lessonStandardsGlob: string;
    problemFamiliesModule: string;
    cedTopicsPath?: string;
  }
> = {
  im1: {
    draftNodesPath: path.join(
      REPO_ROOT,
      courseCurriculumPath("im1"),
      "skill-graph/draft-nodes.json",
    ),
    outputPath: path.join(
      REPO_ROOT,
      courseCurriculumPath("im1"),
      "skill-graph/standard-edges.json",
    ),
    standardsPaths: [path.join(REPO_ROOT, "apps/integrated-math-1/convex/seed/seed_standards.ts")],
    lessonStandardsDir: path.join(REPO_ROOT, "apps/integrated-math-1/convex/seed"),
    lessonStandardsGlob: "seed_im1_module_*_standards.ts",
    problemFamiliesModule: "",
  },
  im2: {
    draftNodesPath: path.join(
      REPO_ROOT,
      courseCurriculumPath("im2"),
      "skill-graph/draft-nodes.json",
    ),
    outputPath: path.join(
      REPO_ROOT,
      courseCurriculumPath("im2"),
      "skill-graph/standard-edges.json",
    ),
    standardsPaths: [path.join(REPO_ROOT, "apps/integrated-math-2/convex/seed/seed_standards.ts")],
    lessonStandardsDir: path.join(REPO_ROOT, "apps/integrated-math-2/convex/seed"),
    lessonStandardsGlob: "seed_im2_module_*_standards.ts",
    problemFamiliesModule: "@math-platform/math-content/problem-families/im2",
  },
  im3: {
    draftNodesPath: path.join(
      REPO_ROOT,
      courseCurriculumPath("im3"),
      "skill-graph/draft-nodes.json",
    ),
    outputPath: path.join(
      REPO_ROOT,
      courseCurriculumPath("im3"),
      "skill-graph/standard-edges.json",
    ),
    standardsPaths: [path.join(REPO_ROOT, "apps/math/convex/seed/seed_standards.ts")],
    lessonStandardsDir: path.join(REPO_ROOT, "apps/math/convex/seed"),
    lessonStandardsGlob: "seed_lesson_standards.ts",
    problemFamiliesModule: "@math-platform/math-content/problem-families/im3",
  },
  precalc: {
    draftNodesPath: path.join(
      REPO_ROOT,
      courseCurriculumPath("precalc"),
      "skill-graph/draft-nodes.json",
    ),
    outputPath: path.join(
      REPO_ROOT,
      courseCurriculumPath("precalc"),
      "skill-graph/standard-edges.json",
    ),
    standardsPaths: [path.join(REPO_ROOT, "apps/pre-calculus/convex/seed/seed_standards.ts")],
    lessonStandardsDir: path.join(REPO_ROOT, "apps/pre-calculus/convex/seed"),
    lessonStandardsGlob: "seed_lesson_standards.ts",
    problemFamiliesModule: "@math-platform/math-content/problem-families/precalc",
    cedTopicsPath: path.join(
      REPO_ROOT,
      courseCurriculumPath("precalc"),
      "source/college-board/ced-topic-index.json",
    ),
  },
};

// ---------------------------------------------------------------------------
// Standard code parsing
// ---------------------------------------------------------------------------

type RawStandard = {
  code: string;
  description: string;
  category?: string;
  studentFriendlyDescription?: string;
  isActive?: boolean;
};

function extractStandardsFromTs(filePath: string): RawStandard[] {
  const content = fs.readFileSync(filePath, "utf-8");
  const standards: RawStandard[] = [];

  // Extract { code: "...", description: "...", ... } objects from TS files
  // Allow multi-line content between code and closing brace
  const objectPattern = /code:\s*"([^"]+)"[^]*?description:\s*"([^"]+)"/g;
  let match: RegExpExecArray | null;
  const seenCodes = new Set<string>();
  while ((match = objectPattern.exec(content)) !== null) {
    const code = match[1];
    const description = match[2];
    if (seenCodes.has(code)) continue;
    seenCodes.add(code);
    // Extract category if present
    const catMatch = match[0].match(/category:\s*"([^"]+)"/);
    const category = catMatch ? catMatch[1] : undefined;
    // Extract studentFriendlyDescription if present
    const sfdMatch = match[0].match(/studentFriendlyDescription:\s*"([^"]+)"/);
    const studentFriendlyDescription = sfdMatch ? sfdMatch[1] : undefined;
    // Extract isActive if present
    const isActiveMatch = match[0].match(/isActive:\s*(true|false)/);
    const isActive = isActiveMatch ? isActiveMatch![1] === "true" : undefined;

    standards.push({ code, description, category, studentFriendlyDescription, isActive });
  }

  return standards;
}

function extractLessonStandardsFromTs(
  filePath: string,
): Array<{ lessonSlug: string; standardCode: string; isPrimary: boolean }> {
  const content = fs.readFileSync(filePath, "utf-8");
  const links: Array<{ lessonSlug: string; standardCode: string; isPrimary: boolean }> = [];

  // Match patterns like { lessonSlug: "...", standardCode: "...", isPrimary: true/false }
  // Allow multi-line and various spacing
  const linkPattern =
    /lessonSlug:\s*"([^"]+)"[^}]*?standardCode:\s*"([^"]+)"[^}]*?isPrimary:\s*(true|false)/g;
  let match: RegExpExecArray | null;
  while ((match = linkPattern.exec(content)) !== null) {
    links.push({
      lessonSlug: match[1],
      standardCode: match[2],
      isPrimary: match[3] === "true",
    });
  }

  return links;
}

function loadProblemFamilies(course: string): FamilyObjectiveMapping[] {
  // For IM2, IM3, and PreCalc, we can load from the package
  // For IM1, there are no problem families
  if (course === "im1") return [];

  try {
    let families: Array<{
      variantKey: string;
      componentKey: string;
      displayName: string;
      description: string;
      objectiveIds: string[];
      difficulty: string;
      metadata: Record<string, unknown>;
    }>;
    switch (course) {
      case "im2":
        // Dynamic import would be complex in a script; instead parse directly
        return loadProblemFamiliesFromFiles(course);
      case "im3":
        return loadProblemFamiliesFromFiles(course);
      case "precalc":
        return loadProblemFamiliesFromFiles(course);
      default:
        return [];
    }
  } catch {
    return [];
  }
}

function loadProblemFamiliesFromFiles(course: string): FamilyObjectiveMapping[] {
  const mappings: FamilyObjectiveMapping[] = [];
  const basePath = path.join(
    REPO_ROOT,
    `packages/math-content/src/problem-families/${course === "precalc" ? "precalc" : course}`,
  );

  if (!fs.existsSync(basePath)) return [];

  const files = fs.readdirSync(basePath).filter((f) => f.endsWith(".ts") && f !== "index.ts");
  for (const file of files) {
    const content = fs.readFileSync(path.join(basePath, file), "utf-8");
    // Extract objectiveIds arrays from family objects
    // Problem family objects can be multi-line; extract each family's key fields
    const familyPattern =
      /variantKey:\s*"([^"]+)"[^}]*?objectiveIds:\s*\[([^\]]*)\][^}]*?metadata:\s*\{[^}]*?module:\s*(\d+)[^}]*?\}/gs;
    let match: RegExpExecArray | null;
    while ((match = familyPattern.exec(content)) !== null) {
      const familyId = match[1];
      const objectiveIdsRaw = match[2];
      const module = match[3];
      // Parse objective IDs
      const objectiveIds =
        objectiveIdsRaw.match(/"([^"]+)"/g)?.map((s) => s.replace(/"/g, "")) ?? [];
      // Extract lesson from metadata if available
      const lessonMatch = match[0].match(/lesson:\s*(\d+)/);
      const lesson = lessonMatch ? lessonMatch[1] : "1";

      mappings.push({
        familyId,
        module,
        lesson,
        objectiveIds,
      });
    }
  }

  return mappings;
}

function loadCEDTopics(): CEDTopicMapping[] {
  const cedPath = COURSE_CONFIGS.precalc.cedTopicsPath;
  if (!cedPath || !fs.existsSync(cedPath)) return [];

  const cedData = JSON.parse(fs.readFileSync(cedPath, "utf-8"));
  const mappings: CEDTopicMapping[] = [];

  // CED topic format: { units: [{ topics: [{ id: "1.1", title: "..." }] }] }
  // We need to map CED topics to lesson slugs and standard codes
  // This requires reading the PreCalc lesson-standards too
  const lessonStandards = loadLessonStandards("precalc");

  if (cedData.units) {
    for (const unit of cedData.units) {
      if (unit.topics) {
        for (const topic of unit.topics) {
          const unitNum = topic.id.split(".")[0];
          const lessonNum = topic.id.split(".")[1];
          const slug = `${unitNum}-${lessonNum}`;

          // Find matching lesson standards for this CED topic
          const matchingStandards = lessonStandards
            .filter((ls) => ls.lessonSlug.startsWith(slug + "-"))
            .map((ls) => ls.standardCode);

          // Deduplicate
          const uniqueStandards = [...new Set(matchingStandards)];

          if (uniqueStandards.length > 0) {
            mappings.push({
              lessonSlug: slug,
              cedTopic: topic.id,
              standardCodes: uniqueStandards,
            });
          }
        }
      }
    }
  }

  return mappings;
}

// ---------------------------------------------------------------------------
// Load helpers
// ---------------------------------------------------------------------------

function loadDraftNodes(course: string): KnowledgeSpaceNode[] {
  const config = COURSE_CONFIGS[course];
  if (!config) throw new Error(`Unknown course: ${course}`);

  const raw = fs.readFileSync(config.draftNodesPath, "utf-8");
  const data = JSON.parse(raw);
  if (!Array.isArray(data.nodes) || !data.nodes.length)
    throw new Error(`Missing inventory for ${course}`);
  return data.nodes.filter((node: KnowledgeSpaceNode) => node.reviewStatus !== "rejected");
}

function loadStandardDefinitions(course: string): StandardDefinition[] {
  const config = COURSE_CONFIGS[course];
  if (!config) throw new Error(`Unknown course: ${course}`);

  const standards: StandardDefinition[] = [];

  for (const filePath of config.standardsPaths) {
    if (!fs.existsSync(filePath)) continue;
    const raw = extractStandardsFromTs(filePath);
    for (const s of raw) {
      standards.push({
        code: s.code,
        description: s.description,
        authority: "ccss",
        category: s.category,
        studentFriendlyDescription: s.studentFriendlyDescription,
        isActive: s.isActive,
      });
    }
  }

  return standards;
}

function loadLessonStandards(course: string): LessonStandardMapping[] {
  const config = COURSE_CONFIGS[course];
  if (!config) throw new Error(`Unknown course: ${course}`);

  const allLinks: LessonStandardMapping[] = [];

  // For courses with per-module files, we need to glob
  const dir = config.lessonStandardsDir;
  if (!fs.existsSync(dir)) return [];

  const files = fs.readdirSync(dir).filter((f) => {
    if (course === "im1" || course === "im2") {
      return f.startsWith("seed_" + course + "_module_") && f.endsWith("_standards.ts");
    }
    return f === config.lessonStandardsGlob;
  });

  for (const file of files) {
    const filePath = path.join(dir, file);
    const links = extractLessonStandardsFromTs(filePath);
    allLinks.push(...links);
  }

  return allLinks;
}

// ---------------------------------------------------------------------------
// Main alignment generation
// ---------------------------------------------------------------------------

function generateAlignment(
  course: string,
  nodes: KnowledgeSpaceNode[],
): AlignmentResult & { standardNodes: KnowledgeSpaceNode[] } {
  const standardDefinitions = loadStandardDefinitions(course);
  const lessonStandards = loadLessonStandards(course).map((link) => {
    if (course !== "precalc") return link;
    const topic = /^(\d+-\d+)(?:-|$)/.exec(link.lessonSlug);
    return topic ? { ...link, lessonSlug: topic[1] } : link;
  });
  const familyObjectives = loadProblemFamilies(course);
  const cedTopics = course === "precalc" ? loadCEDTopics() : [];

  const skillNodes = nodes.filter((n) => n.kind === "skill");
  const exampleNodes = nodes.filter((n) => n.kind === "worked_example");

  // Only align skills, worked_examples, and task_blueprints (concepts optional)
  const alignableNodes = nodes.filter(
    (n) => n.kind === "skill" || n.kind === "worked_example" || n.kind === "task_blueprint",
  );

  if (alignableNodes.length === 0) {
    console.log(`  ⚠ No alignable nodes found for ${course}. Skipping.`);
    return {
      edges: [],
      standardNodes: [],
      exceptions: [
        {
          skillId: `${course}-none`,
          reason: "No skill or worked_example nodes found in draft inventory",
        },
      ],
      missingStandards: [],
      reviewQueue: [],
    };
  }

  console.log(
    `  Aligning ${alignableNodes.length} nodes (${skillNodes.length} skills, ${exampleNodes.length} examples) for ${course}...`,
  );

  // AP skills store the unit number in "unit". Examples use "module".
  const result = alignSkillsToStandards({
    nodes: alignableNodes.map((node) =>
      course === "precalc" && node.metadata.module == null
        ? { ...node, metadata: { ...node.metadata, module: node.metadata.unit } }
        : node,
    ),
    lessonStandards,
    standardDefinitions,
    familyObjectives,
    course,
    cedTopics,
  });

  // A lesson-level code cannot reinstate a link rejected for a particular skill.
  const savedPath = COURSE_CONFIGS[course].outputPath;
  // This catalog decision applies only to the numerical translation task.
  const translation =
    "math.im1.skill.1.1.translate-verbal-descriptions-into-correct-numerical-express";
  let translationReason: string | undefined;
  if (fs.existsSync(savedPath)) {
    const saved = JSON.parse(fs.readFileSync(savedPath, "utf8")) as {
      nodes: KnowledgeSpaceNode[];
      edges: KnowledgeSpaceEdge[];
    };
    const rejected = saved.edges.filter(
      (e) => e.type === "aligned_to_standard" && e.reviewStatus === "rejected",
    );
    if (course === "im1") {
      const reasons = ["math.standard.ccss.6-ee-a-1", "math.standard.ccss.6-ee-a-2"].map((id) =>
        rejected
          .find((edge) => edge.sourceId === translation && edge.targetId === id)
          ?.rationale?.trim(),
      );
      if (reasons.every(Boolean)) translationReason = reasons.join(" ");

      // A task-specific link takes precedence over a suggestion for the whole lesson.
      const skills = new Set(skillNodes.map((node) => node.id));
      const scoped = saved.edges.filter(
        (edge) =>
          edge.type === "aligned_to_standard" &&
          edge.reviewStatus === "draft" &&
          skills.has(edge.sourceId) &&
          (edge.metadata?.semanticStatus === "direct_scope" ||
            edge.metadata?.semanticStatus === "component_of_standard"),
      );
      const sources = new Set(scoped.map((edge) => edge.sourceId));
      result.edges = result.edges.filter((edge) => !sources.has(edge.sourceId)).concat(scoped);
      result.exceptions = result.exceptions.filter((item) => !sources.has(item.skillId));
      result.reviewQueue = result.reviewQueue.filter((item) => !sources.has(item.skillId));
      const targets = new Set(scoped.map((edge) => edge.targetId));
      for (const standard of result.standardNodes) targets.delete(standard.id);
      result.standardNodes.push(
        ...saved.nodes.filter((node) => node.kind === "standard" && targets.has(node.id)),
      );
    }
    const allowed = (source: string, target: string) =>
      !rejected.some((e) => e.sourceId === source && e.targetId === target);
    result.edges = result.edges.filter((e) => allowed(e.sourceId, e.targetId));
    result.reviewQueue = result.reviewQueue.filter((item) =>
      allowed(item.skillId, item.standardId),
    );
    for (const source of new Set(rejected.map((e) => e.sourceId))) {
      if (
        alignableNodes.some((n) => n.id === source) &&
        !result.edges.some((e) => e.sourceId === source) &&
        !result.exceptions.some((e) => e.skillId === source)
      ) {
        result.exceptions.push({
          skillId: source,
          reason: "No remaining proposal after the earlier rejection.",
        });
      }
    }
  }

  // The fallback compares words in titles or partial lesson identifiers.
  // Keep these suggestions available to reviewers without claiming coverage.
  result.edges = result.edges.filter((edge) => edge.confidence !== "low");
  const linked = new Set(result.edges.map((edge) => edge.sourceId));
  for (const skillId of new Set(result.reviewQueue.map((item) => item.skillId))) {
    if (!linked.has(skillId)) {
      result.exceptions.push({
        skillId,
        reason:
          "Only a suggested match in the review queue. Check the task before adding a content standard.",
      });
    }
  }

  // An explicit mathematical practice explains why the lesson has no
  // content code. It never gives mastery of the practice or a content code.
  if (course === "im1") {
    const file = path.resolve(path.dirname(savedPath), "../lesson-practice.json");
    const practices: Record<string, { mathematicalPractice?: string }> = fs.existsSync(file)
      ? JSON.parse(fs.readFileSync(file, "utf8"))
      : {};
    const sources = new Map(alignableNodes.map((n) => [n.id, n]));
    for (const item of result.exceptions) {
      const node = sources.get(item.skillId);
      if (!node || linked.has(node.id)) continue;
      const slug = `module-${node.metadata.module}-lesson-${node.metadata.lesson}`;
      const practice = practices[slug]?.mathematicalPractice;
      let reason = node.id === translation ? translationReason : undefined;
      if (
        typeof practice === "string" &&
        /^MP[1-8]\. \S/.test(practice) &&
        !lessonStandards.some((link) => link.lessonSlug === slug)
      ) {
        reason = `Lesson practice ${practice} No content credit.`;
      }
      if (!reason) continue;
      item.reason = reason;
      if (!node.exceptions?.some((e) => e.type === "alignment")) {
        node.exceptions = [...(node.exceptions ?? []), { type: "alignment", reason }];
      }
    }
  }

  // A lesson suggestion cannot override a documented task exception.
  const held = new Set<string>();
  const listed = new Set(result.exceptions.map((item) => item.skillId));
  for (const node of alignableNodes) {
    const exception = node.exceptions?.find((item) => item.type === "alignment");
    if (!exception) continue;
    if (node.id === translation && !translationReason) {
      throw new Error(`Missing rejection rationale for ${translation}`);
    }
    held.add(node.id);
    if (!listed.has(node.id)) {
      result.exceptions.push({ skillId: node.id, reason: exception.reason });
    }
  }
  result.edges = result.edges.filter((edge) => !held.has(edge.sourceId));
  return result;
}

function prepareOutput(
  course: string,
  draftNodes: KnowledgeSpaceNode[],
  result: AlignmentResult & { standardNodes: KnowledgeSpaceNode[] },
) {
  const config = COURSE_CONFIGS[course];
  // Keep the reviewed standard when the AP inventory already contains it.
  const standards = new Set(draftNodes.filter((n) => n.kind === "standard").map((n) => n.id));
  const allNodes = [...draftNodes, ...result.standardNodes.filter((n) => !standards.has(n.id))];

  // Validate practice readiness with the course generators. They do not belong
  // in the standards file. A missing generator must still fail validation.
  const graphPath = path.join(path.dirname(config.outputPath), "edges.json");
  const nodes = [...allNodes];
  const edges = [...result.edges];
  if (fs.existsSync(graphPath)) {
    const saved = JSON.parse(fs.readFileSync(graphPath, "utf8")) as {
      nodes: KnowledgeSpaceNode[];
      edges: KnowledgeSpaceEdge[];
    };
    const ids = new Set(nodes.map((n) => n.id));
    for (const edge of saved.edges) {
      if (
        edge.type === "generated_by" &&
        edge.reviewStatus !== "rejected" &&
        ids.has(edge.sourceId)
      ) {
        edges.push(edge);
      }
    }
    nodes.push(
      ...saved.nodes.filter(
        (n) => n.kind === "generator" && n.reviewStatus !== "rejected" && !ids.has(n.id),
      ),
    );
  }
  const validation = validateKnowledgeSpace({ nodes, edges });
  if (!validation.valid) {
    console.error(`  ❌ Validation errors for ${course}:`);
    for (const error of validation.errors.slice(0, 10)) {
      console.error(`    ${error.code}: ${error.message}`);
    }
    if (validation.errors.length > 10) {
      console.error(`    ... and ${validation.errors.length - 10} more`);
    }
  } else {
    console.log(`  ✓ Validation passed`);
  }

  // Write standard-edges.json
  const output = {
    nodes: allNodes,
    edges: result.edges,
    metadata: {
      course,
      generatedAt: new Date().toISOString(),
      alignmentStats: {
        totalEdges: result.edges.length,
        highConfidence: result.edges.filter((e) => e.confidence === "high").length,
        mediumConfidence: result.edges.filter((e) => e.confidence === "medium").length,
        lowConfidence: result.edges.filter((e) => e.confidence === "low").length,
        exceptions: result.exceptions.length,
        missingStandards: result.missingStandards.length,
        reviewQueue: result.reviewQueue.length,
      },
    },
  };

  return {
    course,
    output,
    queue: result.reviewQueue,
    exceptions: result.exceptions,
    missing: result.missingStandards,
    errors: validation.errors,
    valid: validation.valid && result.missingStandards.length === 0 && result.edges.length > 0,
  };
}

const { values } = parseArgs({
  options: {
    all: { type: "boolean" },
    course: { type: "string" },
    "audit-only": { type: "boolean" },
    "review-dir": { type: "string" },
  },
});
const isAuditOnly = values["audit-only"];
const reviewDir = values["review-dir"];
if (
  Boolean(values.all) === Boolean(values.course) ||
  (values.course && !Object.hasOwn(COURSE_CONFIGS, values.course)) ||
  reviewDir === ""
) {
  throw new Error(
    "Select --all or --course <im1|im2|im3|precalc> and an optional --review-dir <new directory>.",
  );
}
const courses = values.course ? [values.course] : Object.keys(COURSE_CONFIGS);
if (reviewDir) {
  fs.mkdirSync(reviewDir);
} else if (!isAuditOnly) {
  for (const course of courses) {
    const file = COURSE_CONFIGS[course].outputPath;
    if (
      fs.existsSync(file) ||
      fs.existsSync(path.join(path.dirname(file), "standards-review-queue.json"))
    ) {
      throw new Error(
        `Keep the saved ${course} links and review queue. Use --review-dir <new directory> for proposals.`,
      );
    }
  }
}

const proposals = courses.map((course) => {
  const nodes = loadDraftNodes(course);
  return prepareOutput(course, nodes, generateAlignment(course, nodes));
});

let auditContent = "# Proposed standards links\n\n";
auditContent +=
  "A lesson link alone cannot establish student mastery. Review each proposed link before using it. The review queue lists suggestions only. These suggestions do not count as links.\n\n";
auditContent +=
  "| Course | Skills | Worked examples | High confidence | Medium confidence | Low confidence | No match | Missing standards | Review queue |\n";
auditContent += "|---|---:|---:|---:|---:|---:|---:|---:|---:|\n";
for (const { course, output } of proposals) {
  const skills = output.nodes.filter((n) => n.kind === "skill").length;
  const examples = output.nodes.filter((n) => n.kind === "worked_example").length;
  const stats = output.metadata.alignmentStats;
  auditContent += `| ${course} | ${skills} | ${examples} | ${stats.highConfidence} | ${stats.mediumConfidence} | ${stats.lowConfidence} | ${stats.exceptions} | ${stats.missingStandards} | ${stats.reviewQueue} |\n`;
}
for (const { course, exceptions, missing, errors } of proposals) {
  if (!exceptions.length && !missing.length && !errors.length) continue;
  auditContent += `\n## Review ${course}\n\n`;
  for (const { skillId, reason } of exceptions) auditContent += `- ${skillId} — ${reason}\n`;
  for (const { code } of missing) auditContent += `- Missing definition for ${code}.\n`;
  for (const { nodeId, code, message } of errors) {
    if (code === "MISSING_REQUIRED_ALIGNMENT" && exceptions.some((item) => item.skillId === nodeId))
      continue;
    auditContent += `- ${code} — ${message}\n`;
  }
}

const invalid = proposals.filter((p) => !p.valid).map((p) => p.course);
if (invalid.length) {
  const message = `Validation failed for ${invalid.join(", ")}. Keep these proposals out of student reports.`;
  console.error(message);
  auditContent += `\n${message}\n`;
  process.exitCode = 1;
}
if (!isAuditOnly && (reviewDir || !invalid.length)) {
  for (const { course, output, queue } of proposals) {
    const dir = reviewDir
      ? path.join(reviewDir, course)
      : path.dirname(COURSE_CONFIGS[course].outputPath);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "standard-edges.json"), JSON.stringify(output, null, 2), {
      flag: "wx",
    });
    fs.writeFileSync(
      path.join(dir, "standards-review-queue.json"),
      JSON.stringify(queue, null, 2),
      { flag: "wx" },
    );
  }
}
if (reviewDir) {
  const auditPath = path.join(reviewDir, "skill-graph-standards-audit.md");
  fs.writeFileSync(auditPath, auditContent, { flag: "wx" });
  console.log(`Written audit report: ${auditPath}`);
} else {
  console.log(auditContent);
}
