/// <reference types="vite/client" />
import type { CourseKey } from "./types";

export type GraphCourseKey = CourseKey;
export type GraphArtifact = "nodes" | "blueprints" | "activities";

// The preview runs in both the browser and the dev server. Only inspect file names.
const courseGraphs = Object.keys(
  import.meta.glob([
    "../../../../math/curriculum/skill-graph/nodes.json",
    "../../../../math/curriculum/*/skill-graph/nodes.json",
  ]),
);
function documents(course: CourseKey, label: string, original: string) {
  const root = "apps/math/curriculum";
  let curriculum = original;
  if (
    course !== "bm2" &&
    courseGraphs.some((path) => path.endsWith(`/${course}/skill-graph/nodes.json`))
  ) {
    curriculum = `${root}/${course}`;
  } else if (
    course === "im3" &&
    courseGraphs.some((path) => path.endsWith("/curriculum/skill-graph/nodes.json"))
  ) {
    // The workspace moves first. Its curriculum stays at the root until the second move.
    curriculum = root;
  }
  return {
    label,
    curriculum,
    nodes: `${curriculum}/skill-graph/nodes.json`,
    blueprints: `${curriculum}/skill-graph/blueprints.json`,
    activities: `${curriculum}/skill-graph/projection/practice-v1-activity-map.json`,
  };
}

export const COURSE_GRAPH_DOCUMENTS = {
  bm2: documents("bm2", "Business Math", "apps/bus-math-v2/curriculum"),
  im1: documents("im1", "Integrated Math 1", "apps/integrated-math-1/curriculum"),
  im2: documents("im2", "Integrated Math 2", "apps/integrated-math-2/curriculum"),
  im3: documents("im3", "Integrated Math 3", "apps/integrated-math-3/curriculum"),
  precalc: documents("precalc", "AP Precalculus", "apps/pre-calculus/curriculum"),
};

export function getGraphDocument(courseKey: string, artifact: string): string | undefined {
  if (
    !(courseKey in COURSE_GRAPH_DOCUMENTS) ||
    (artifact !== "nodes" && artifact !== "blueprints" && artifact !== "activities")
  ) {
    return undefined;
  }
  return COURSE_GRAPH_DOCUMENTS[courseKey as GraphCourseKey][artifact];
}
