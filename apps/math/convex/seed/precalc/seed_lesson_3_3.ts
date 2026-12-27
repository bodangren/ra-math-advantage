import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson3_3Slug = "3-3-trig-functions-unit-circle";
export const lesson3_3Version = 3;

interface SeedLesson3_3Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson3_3 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson3_3Result> => {
    const now = Date.now();
    const lessonSlug = lesson3_3Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 3,
          title: "Sine and Cosine Function Values",
          slug: lessonSlug,
          description: "AP Precalculus Topic 3.3: Sine and Cosine Function Values",
          orderIndex: 3,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson3_3Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson3_3Version,
          title: "Sine and Cosine Function Values",
          description: "AP Precalculus Topic 3.3: Sine and Cosine Function Values",
          status: "published",
          createdAt: now,
        });

    const phaseData = [
      {
        phaseNumber: 1,
        title: "Explore",
        phaseType: "explore",
        estimatedMinutes: 10,
        sections: [
          {
            sequenceOrder: 1,
            sectionType: "text",
            content: {
              markdown:
                "Draw an equilateral triangle with side length 1. Draw an altitude from a vertex to the opposite side. It divides the angle at the vertex into two angles of $\\pi/6$. What are the leg lengths of either right triangle?\n\nUse those lengths to find the point on the unit circle at angle $\\pi/6$. How could an isosceles right triangle help you find the point at $\\pi/4$?",
            },
          },
        ],
      },
      {
        phaseNumber: 2,
        title: "Vocabulary",
        phaseType: "vocabulary",
        estimatedMinutes: 10,
        sections: [
          {
            sequenceOrder: 1,
            sectionType: "text",
            content: {
              markdown:
                "- **Special angles**: Angles that are multiples of $\\pi/6$, $\\pi/4$, $\\pi/3$, and $\\pi/2$ — they have exact sine and cosine values.\n- **Pythagorean identity**: The equation $\\sin^2\\theta + \\cos^2\\theta = 1$, which holds for every angle $\\theta$ and follows from the Pythagorean theorem on the unit circle.\n- **Reference angle**: The acute angle between the terminal ray and the x-axis, used to find trig values in any quadrant.\n\nOn the unit circle, $\\cos \\theta$ and $\\sin \\theta$ are the $x$- and $y$-coordinates of the point at angle $\\theta$. On a circle of radius $r$ centered at the origin, the coordinates at angle $\\theta$ are $(r\\cos \\theta, r\\sin \\theta)$.",
            },
          },
        ],
      },
      {
        phaseNumber: 3,
        title: "Learn",
        phaseType: "learn",
        estimatedMinutes: 10,
        sections: [
          {
            sequenceOrder: 1,
            sectionType: "text",
            content: {
              markdown:
                "For a circle of radius $r$ centered at the origin, the coordinates at angle $\\theta$ are $(r\\cos \\theta, r\\sin \\theta)$. On the unit circle ($r = 1$), $\\cos \\theta$ is the $x$-coordinate and $\\sin \\theta$ is the $y$-coordinate.\n\n**Geometric derivation of special values:**\n\nFor $\\theta = \\pi/6$: Halve an equilateral triangle of side length 1 along an altitude. The leg opposite the angle $\\pi/6$ has length $1/2$. Place the hypotenuse on the unit radius in quadrant I. Then $y=1/2$. By the Pythagorean theorem, $x = \\sqrt{1 - (1/2)^2} = \\sqrt{3}/2$. So $\\cos(\\pi/6) = \\sqrt{3}/2$ and $\\sin(\\pi/6) = 1/2$.\n\nFor $\\theta = \\pi/4$: An isosceles right triangle gives $x = y$ and $x^2 + y^2 = 1$, so $2x^2 = 1$ and $x = y = \\sqrt{2}/2$.\n\nFor $\\theta = \\pi/3$: By symmetry, $\\cos(\\pi/3) = 1/2$ and $\\sin(\\pi/3) = \\sqrt{3}/2$.\n\nThese three sets of values in quadrant I are the foundation. Use reflections to find values for angles with the same reference angles. Use the axis intercepts for multiples of $\\pi/2$.\n\n$$\\sin^2\\theta + \\cos^2\\theta = 1 \\quad \\text{for all } \\theta$$",
            },
          },
        ],
      },
      {
        phaseNumber: 4,
        title: "Worked Example",
        phaseType: "worked_example",
        estimatedMinutes: 10,
        sections: [
          {
            sequenceOrder: 1,
            sectionType: "text",
            content: {
              markdown:
                "**Example 1:** Find the exact value of $\\sin(2\\pi/3)$.\n\n**Solution:** The angle $2\\pi/3$ is in quadrant II. Its reference angle is $\\pi - 2\\pi/3 = \\pi/3$. In quadrant II, sine is positive. $\\sin(2\\pi/3) = \\sin(\\pi/3) = \\frac{\\sqrt{3}}{2}$\n\n**Example 2:** Find the exact value of $\\cos(5\\pi/4)$.\n\n**Solution:** The angle $5\\pi/4$ is in quadrant III. Reference angle: $5\\pi/4 - \\pi = \\pi/4$. In quadrant III, cosine is negative. $\\cos(5\\pi/4) = -\\frac{\\sqrt{2}}{2}$\n\n**Example 3:** Find $\\sin(7\\pi/6)$, $\\cos(11\\pi/6)$, and $\\sin(3\\pi/2)$.\n\n**Solution:**\n- $\\sin(7\\pi/6)$: Quadrant III, reference angle $\\pi/6$. Sine is negative. Result: $-\\frac{1}{2}$\n- $\\cos(11\\pi/6)$: Quadrant IV, reference angle $\\pi/6$. Cosine is positive. Result: $\\frac{\\sqrt{3}}{2}$\n- $\\sin(3\\pi/2)$: On the negative $y$-axis. Result: $-1$\n\n**Example 4:** On a circle of radius 4 centered at the origin, find the point $P$ at the standard position angle $2\\pi/3$.\n\n**Solution:** $P = (4\\cos(2\\pi/3), 4\\sin(2\\pi/3)) = (4 \\cdot (-1/2), 4 \\cdot (\\sqrt{3}/2)) = (-2, 2\\sqrt{3})$",
            },
          },
        ],
      },
      {
        phaseNumber: 5,
        title: "Guided Practice",
        phaseType: "guided_practice",
        estimatedMinutes: 10,
        sections: [
          {
            sequenceOrder: 1,
            sectionType: "text",
            content: {
              markdown:
                "**Problem 1:** Find the exact values of $\\sin(5\\pi/6)$ and $\\cos(5\\pi/6)$.\n\n**Hint:** $5\\pi/6$ is in quadrant II with reference angle $\\pi/6$. In quadrant II, sine is positive and cosine is negative.\n\n**Problem 2:** Find the exact value of $\\cos(4\\pi/3)$.\n\n**Hint:** $4\\pi/3$ is in quadrant III with reference angle $\\pi/3$. Cosine is negative in quadrant III.\n\n**Problem 3:** If $\\cos \\theta = 3/5$ and $\\theta$ is in quadrant IV, find $\\sin \\theta$ using the Pythagorean identity.\n\n**Hint:** $\\sin^2\\theta = 1 - \\cos^2\\theta = 1 - 9/25 = 16/25$. In quadrant IV, sine is negative.",
            },
          },
        ],
      },
      {
        phaseNumber: 6,
        title: "Independent Practice",
        phaseType: "independent_practice",
        estimatedMinutes: 10,
        sections: [
          {
            sequenceOrder: 1,
            sectionType: "text",
            content: {
              markdown:
                "**Problem 1:** Find exact values without a calculator: $\\sin(5\\pi/3)$, $\\cos(3\\pi/4)$, $\\sin(\\pi/3)$, $\\cos(7\\pi/6)$.\n\n**Problem 2:** Find exact values: $\\tan(11\\pi/6)$, $\\cos(2\\pi/3)$, $\\sin(7\\pi/4)$, $\\cos(\\pi/6)$.\n\n**Problem 3:** A circle centered at the origin has radius 9. Use an isosceles right triangle to find the point at the standard position angle $\\pi/4$.\n\n**Problem 4:** If $\\sin \\theta = -\\sqrt{3}/2$ and $\\theta$ is in quadrant III, find $\\cos \\theta$.",
            },
          },
        ],
      },
      {
        phaseNumber: 7,
        title: "Reflection",
        phaseType: "reflection",
        estimatedMinutes: 10,
        sections: [
          {
            sequenceOrder: 1,
            sectionType: "text",
            content: {
              markdown:
                "**Exit Ticket:** Find the exact values of $\\sin(4\\pi/3)$, $\\cos(7\\pi/4)$ and $\\sin(11\\pi/6)$. Explain each sign.\n\n**Lesson Summary:** Exact sine and cosine values at special angles come from geometric constructions — equilateral triangles for $\\pi/6$ and $\\pi/3$, isosceles right triangles for $\\pi/4$. The three quadrant I coordinate pairs $(\\sqrt{3}/2, 1/2)$, $(\\sqrt{2}/2, \\sqrt{2}/2)$, and $(1/2, \\sqrt{3}/2)$ are the foundation. For other quadrants, reflect these points to find values at angles with the same reference angles. The Pythagorean identity $\\sin^2\\theta + \\cos^2\\theta = 1$ connects sine and cosine for every angle.",
            },
          },
        ],
      },
    ] as const;

    const activitiesCreated = 0;

    const phasesCreated = await upsertLessonPhases(ctx, lessonVersionId, phaseData, now);

    return {
      lessonId,
      lessonVersionId,
      phasesCreated,
      activitiesCreated,
    };
  },
});
