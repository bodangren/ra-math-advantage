import { lesson11Examples } from "../../curriculum/lesson-1-1-revised";
import {
  lesson11ActivityId,
  publicLesson11Practice,
} from "../../lib/activities/lesson-1-1-practice";
import { convexToJson, v, type Value } from "convex/values";
import { internalMutation, type MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";

type Example = (typeof lesson11Examples)[number];
type Lesson11Mode = "worked" | "guided" | "independent";

function sameStoredContent(left: unknown, right: unknown) {
  return (
    JSON.stringify(convexToJson(left as Value)) === JSON.stringify(convexToJson(right as Value))
  );
}

function modePhaseType(
  mode: Lesson11Mode,
): "worked_example" | "guided_practice" | "independent_practice" {
  if (mode === "worked") return "worked_example";
  return mode === "guided" ? "guided_practice" : "independent_practice";
}

function modeTitle(mode: Lesson11Mode, number: number): string {
  const label = mode === "worked" ? "Worked" : mode === "guided" ? "Guided" : "Independent";
  return `${label} Example ${number}`;
}

function publicWorkedGraph(example: Example): Record<string, unknown> | undefined {
  if (!example.workedGraph) return undefined;
  const { expectedPoints: _expectedPoints, ...graph } = example.workedGraph as Record<
    string,
    unknown
  >;
  return { graph };
}

function publicPractice(example: Example, mode: "guided" | "independent"): Record<string, unknown> {
  return publicLesson11Practice(example[mode]) as Record<string, unknown>;
}

async function createV2Activity(
  ctx: MutationCtx,
  example: Example,
  mode: Lesson11Mode,
  now: number,
): Promise<Id<"activities">> {
  const stableActivityId = lesson11ActivityId(example.number, mode);
  const matches = await ctx.db
    .query("activities")
    .withIndex("by_stable_activity_id", (q) => q.eq("stableActivityId", stableActivityId))
    .take(2);
  if (matches.length > 1) throw new Error(`Duplicate Lesson 1.1 activity ${stableActivityId}`);

  const componentKey = "lesson-1-1-practice";
  const props =
    mode === "worked"
      ? (publicWorkedGraph(example) ?? { prompt: example.worked })
      : publicPractice(example, mode);
  if (matches[0]) {
    if (
      matches[0].componentKey !== componentKey ||
      !sameStoredContent(matches[0].props, props) ||
      matches[0].srsEligible !== false
    ) {
      throw new Error(`Lesson 1.1 activity ${stableActivityId} conflicts with authored content`);
    }
    return matches[0]._id;
  }

  return await ctx.db.insert("activities", {
    componentKey,
    displayName: modeTitle(mode, example.number),
    description: example.title,
    props,
    stableActivityId,
    srsEligible: false,
    ...(mode === "worked" ? { learningEvidenceMode: "worked_example" as const } : {}),
    gradingConfig: { autoGrade: mode !== "worked", partialCredit: true },
    createdAt: now,
    updatedAt: now,
  });
}

/** Create a published v2 beside the legacy lesson version. */
export async function seedLesson11PracticeV2(
  ctx: MutationCtx,
  lessonId: Id<"lessons">,
  now = Date.now(),
): Promise<Id<"lesson_versions">> {
  const versions = await ctx.db
    .query("lesson_versions")
    .withIndex("by_lesson", (q) => q.eq("lessonId", lessonId))
    .collect();
  const existing = versions.find((version) => version.version === 2);
  if (versions.some((version) => version.version === 2 && version._id !== existing?._id)) {
    throw new Error("Lesson 1.1 has duplicate version 2 records");
  }
  const lessonVersionId =
    existing?._id ??
    (await ctx.db.insert("lesson_versions", {
      lessonId,
      version: 2,
      title: "Graphing Quadratic Functions",
      description:
        "Students analyze quadratic graphs through Worked, Guided, and Independent practice.",
      status: "published",
      createdAt: now,
    }));
  if (existing && existing.status !== "published") {
    throw new Error("Lesson 1.1 version 2 exists but is not published");
  }

  const legacy = versions.find(
    (version) => version.version === 1 && version.status === "published",
  );
  if (!legacy) throw new Error("Lesson 1.1 legacy published version is missing");
  const sourcePhases = await ctx.db
    .query("phase_versions")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", legacy._id))
    .collect();
  sourcePhases.sort((a, b) => a.phaseNumber - b.phaseNumber);
  let nextPhaseNumber = 1;

  for (const sourcePhase of sourcePhases) {
    if (sourcePhase.phaseType === "worked_example") {
      const match = /^Worked Example (\d+)$/.exec(sourcePhase.title ?? "");
      const number = Number(match?.[1]);
      const example = lesson11Examples.find((candidate) => candidate.number === number);
      if (!example)
        throw new Error(`Lesson 1.1 source Worked phase '${sourcePhase.title}' is invalid`);
      for (const mode of ["worked", "guided", "independent"] as const) {
        const activityId =
          mode === "worked" && !example.workedGraph
            ? null
            : await createV2Activity(ctx, example, mode, now);
        const phaseNumber = nextPhaseNumber++;
        const phaseTitle = modeTitle(mode, number);
        const phaseMatches = await ctx.db
          .query("phase_versions")
          .withIndex("by_lesson_version_and_phase", (q) =>
            q.eq("lessonVersionId", lessonVersionId).eq("phaseNumber", phaseNumber),
          )
          .take(2);
        if (phaseMatches.length > 1)
          throw new Error(`Duplicate Lesson 1.1 v2 phase ${phaseNumber}`);
        const phaseId =
          phaseMatches[0]?._id ??
          (await ctx.db.insert("phase_versions", {
            lessonVersionId,
            phaseNumber,
            title: phaseTitle,
            estimatedMinutes: sourcePhase.estimatedMinutes,
            phaseType: modePhaseType(mode),
            metadata: { lesson11Example: number },
            createdAt: now,
          }));
        if (
          phaseMatches[0] &&
          (phaseMatches[0].title !== phaseTitle ||
            phaseMatches[0].phaseType !== modePhaseType(mode) ||
            phaseMatches[0].metadata?.lesson11Example !== number)
        ) {
          throw new Error(`Lesson 1.1 v2 phase ${phaseNumber} conflicts with authored content`);
        }

        const sections =
          mode === "worked"
            ? [
                {
                  sequenceOrder: 1,
                  sectionType: "text" as const,
                  content: { markdown: `## ${example.title}\n\n${example.worked}` },
                },
                ...(activityId && publicWorkedGraph(example)
                  ? [
                      {
                        sequenceOrder: 2,
                        sectionType: "activity" as const,
                        content: { componentKey: "lesson-1-1-practice", activityId },
                      },
                    ]
                  : []),
              ]
            : [
                {
                  sequenceOrder: 1,
                  sectionType: "activity" as const,
                  content: { componentKey: "lesson-1-1-practice", activityId: activityId! },
                },
              ];
        for (const section of sections) {
          const found = await ctx.db
            .query("phase_sections")
            .withIndex("by_phase_version_and_sequence", (q) =>
              q.eq("phaseVersionId", phaseId).eq("sequenceOrder", section.sequenceOrder),
            )
            .take(2);
          if (found.length > 1)
            throw new Error(`Duplicate section in Lesson 1.1 v2 phase ${phaseNumber}`);
          if (!found[0]) {
            await ctx.db.insert("phase_sections", {
              phaseVersionId: phaseId,
              ...section,
              createdAt: now,
            });
          } else if (
            found[0].sectionType !== section.sectionType ||
            !sameStoredContent(found[0].content, section.content)
          ) {
            throw new Error(
              `Lesson 1.1 v2 phase ${phaseNumber} section conflicts with authored content`,
            );
          }
        }
      }
      continue;
    }

    const phaseNumber = nextPhaseNumber++;
    const phaseMatches = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version_and_phase", (q) =>
        q.eq("lessonVersionId", lessonVersionId).eq("phaseNumber", phaseNumber),
      )
      .take(2);
    if (phaseMatches.length > 1) throw new Error(`Duplicate Lesson 1.1 v2 phase ${phaseNumber}`);
    const phaseId =
      phaseMatches[0]?._id ??
      (await ctx.db.insert("phase_versions", {
        lessonVersionId,
        phaseNumber,
        title: sourcePhase.title,
        estimatedMinutes: sourcePhase.estimatedMinutes,
        phaseType: sourcePhase.phaseType,
        createdAt: now,
      }));
    if (
      phaseMatches[0] &&
      (phaseMatches[0].title !== sourcePhase.title ||
        phaseMatches[0].phaseType !== sourcePhase.phaseType)
    ) {
      throw new Error(`Lesson 1.1 v2 phase ${phaseNumber} conflicts with legacy pedagogy`);
    }
    const sections = await ctx.db
      .query("phase_sections")
      .withIndex("by_phase_version", (q) => q.eq("phaseVersionId", sourcePhase._id))
      .collect();
    for (const section of sections) {
      const found = await ctx.db
        .query("phase_sections")
        .withIndex("by_phase_version_and_sequence", (q) =>
          q.eq("phaseVersionId", phaseId).eq("sequenceOrder", section.sequenceOrder),
        )
        .take(2);
      if (found.length > 1)
        throw new Error(`Duplicate section in Lesson 1.1 v2 phase ${phaseNumber}`);
      if (!found[0]) {
        await ctx.db.insert("phase_sections", {
          phaseVersionId: phaseId,
          sequenceOrder: section.sequenceOrder,
          sectionType: section.sectionType,
          content: section.content,
          createdAt: now,
        });
      } else if (
        found[0].sectionType !== section.sectionType ||
        !sameStoredContent(found[0].content, section.content)
      ) {
        throw new Error(`Lesson 1.1 v2 phase ${phaseNumber} conflicts with legacy section content`);
      }
    }
  }

  const standards = await ctx.db
    .query("lesson_standards")
    .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", legacy._id))
    .collect();
  for (const standard of standards) {
    const existingStandard = await ctx.db
      .query("lesson_standards")
      .withIndex("by_lesson_version_and_standard", (q) =>
        q.eq("lessonVersionId", lessonVersionId).eq("standardId", standard.standardId),
      )
      .unique();
    if (!existingStandard) {
      await ctx.db.insert("lesson_standards", {
        lessonVersionId,
        standardId: standard.standardId,
        isPrimary: standard.isPrimary,
        createdAt: now,
      });
    }
  }
  return lessonVersionId;
}

export const seedLesson11Practice = internalMutation({
  args: {},
  returns: v.object({ lessonVersionId: v.id("lesson_versions"), phaseCount: v.number() }),
  handler: async (ctx) => {
    const lesson = await ctx.db
      .query("lessons")
      .withIndex("by_slug", (q) => q.eq("slug", "module-1-lesson-1"))
      .unique();
    if (!lesson) throw new Error("Seed Lesson 1.1 before seeding its v2 practice");
    const lessonVersionId = await seedLesson11PracticeV2(ctx, lesson._id);
    const phases = await ctx.db
      .query("phase_versions")
      .withIndex("by_lesson_version", (q) => q.eq("lessonVersionId", lessonVersionId))
      .collect();
    return { lessonVersionId, phaseCount: phases.length };
  },
});
