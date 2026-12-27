import { seedOptionalSections } from "./seed_lesson_1_2_practice";
import { lessonDescriptions } from "../../lib/curriculum/student-language";
import { lesson11Examples } from "../../curriculum/im3/lesson-1-1-revised";
import {
  lesson11ActivityId,
  publicLesson11Practice,
} from "../../lib/activities/lesson-1-1-practice";
import { convexToJson, v, type Value } from "convex/values";
import { internalMutation, type MutationCtx } from "../_generated/server";
import type { Id } from "../_generated/dataModel";
import { configureAuthoredIndependentCredit } from "./authored_practice_credit";

// Exact prose from the first v2 seed. Use it to preserve custom lesson content.
const initialWorkedV2 = [
  "For f(x) = x² + 2x − 3, a = 1 and b = 2. The axis is x = −b/(2a) = −1. Since a > 0, the vertex is a minimum. f(−1) = −4, so the vertex is (−1, −4). Choose offsets 1 and 2 from the axis. The symmetric inputs are −3, −2, −1, 0, and 1. Their outputs are 0, −3, −4, −3, and 0. Plot these points and draw the upward-opening parabola. A quadratic is defined for every real x, so the domain is (−∞, ∞). Its least output is −4, so the range is [−4, ∞).",
  "The red graph of f has vertex (3, 5), so its maximum value is 5. Function g has vertex (1, 2) and y-intercept (0, −1). The axis is x = 1. Reflect (0, −1) across the axis to get (2, −1). Both points lie below the vertex, so the blue parabola opens down and has maximum value 2. The maximum of f is greater because 5 > 2.",
  "A ski resort sells 680 passes at 120 dollars each. It expects to sell 20 fewer passes for each increase of 5 dollars. Let x be the number of increases. Use the continuous model for the domain and range. The price is 120 + 5x dollars and sales are 680 − 20x passes. Revenue is P(x) = (120 + 5x)(680 − 20x) = −100x² + 1000x + 81,600. The axis is x = −1000/[2(−100)] = 5. Since a = −100 < 0, the vertex is a maximum. The price is 120 + 5(5) = 145 dollars, and the revenue is P(5) = 84,100 dollars. Sales cannot be negative, so 680 − 20x ≥ 0; with x ≥ 0, the feasible domain is [0, 34]. The endpoint revenues are P(0) = 81,600 and P(34) = 0. The feasible revenue range is [0, 84,100] dollars.",
  "Find the average rate for f(x) = −x² + 2x − 1 on [−4, 4]. First calculate f(−4) = −16 − 8 − 1 = −25 and f(4) = −16 + 8 − 1 = −9. Divide the change in output by the change in input. The rate is [−9 − (−25)]/[4 − (−4)] = 16/8 = 2.",
  "Find the average rate of change from x = 2 to x = 5.\n\n| x | f(x) |\n|---:|---:|\n| 2 | 7 |\n| 3 | 12 |\n| 4 | 19 |\n| 5 | 28 |\n\nRead f(2) = 7 and f(5) = 28 from the endpoint rows. The output changes by 28 − 7 = 21 while the input changes by 5 − 2 = 3. The average rate is 21/3 = 7 output units per input unit.",
  "On the footwear graph, spending is 15.72 billion dollars in 2005 and 20.99 billion dollars in 2015. The graph suggests an increase of about 5.5 billion dollars over 10 years, so the estimated average rate is about 0.55 billion dollars per year. The exact calculation is (20.99 − 15.72)/(10 − 0) = 5.27/10 = 0.527 billion dollars per year. Thus, from 2005 to 2015, United States spending on sports footwear increased by an average of 527 million dollars per year.",
];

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
      description: lessonDescriptions["1.1"],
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

        if (mode === "independent" && activityId) {
          await configureAuthoredIndependentCredit(ctx, activityId, "1.1", number);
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
                ...(example.workedAfterGraph
                  ? [
                      {
                        sequenceOrder: activityId ? 3 : 2,
                        sectionType: "text" as const,
                        content: { markdown: example.workedAfterGraph },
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
        if (mode === "independent") {
          sections.push(
            ...(await seedOptionalSections(
              ctx,
              "1.1",
              lesson11Examples,
              example,
              phaseId,
              sections.length + 1,
              now,
            )),
          );
        }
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
            mode === "worked" &&
            section.sequenceOrder === 1 &&
            found[0].sectionType === "text" &&
            sameStoredContent(found[0].content, {
              markdown: `## ${example.title}\n\n${initialWorkedV2[number - 1]}`,
            })
          ) {
            await ctx.db.patch(found[0]._id, { content: section.content });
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
