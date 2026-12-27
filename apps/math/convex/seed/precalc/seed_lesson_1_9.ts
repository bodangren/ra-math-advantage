import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson1_9Slug = "1-9-rational-functions-vertical-asymptotes";
export const lesson1_9Version = 3;

interface SeedLesson1_9Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson1_9 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson1_9Result> => {
    const now = Date.now();
    const lessonSlug = lesson1_9Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 1,
          title: "Rational Functions and Vertical Asymptotes",
          slug: lessonSlug,
          description: "AP Precalculus Topic 1.9: Rational Functions and Vertical Asymptotes",
          orderIndex: 9,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson1_9Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson1_9Version,
          title: "Rational Functions and Vertical Asymptotes",
          description: "AP Precalculus Topic 1.9: Rational Functions and Vertical Asymptotes",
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
                "Graph $f(x) = 1/x$ on your calculator. What happens to the graph as $x$ approaches 0 from the left? From the right? The graph shoots toward infinity — this behavior is called a vertical asymptote. Now consider $g(x) = (x² - 4) / (x - 2)$. What happens at $x = 2$? Is it the same as $f(x)$ at $x = 0$? How can we tell the difference between a vertical asymptote and a hole?",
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
                "- **Vertical asymptote (VA)** — A vertical line $x = c$ where the function approaches $±∞$ as $x$ approaches $c$.\n- **One-sided limit** — The value a function approaches as $x$ approaches $c$ from the left ($\\lim(x→c⁻)$) or from the right ($\\lim(x→c⁺)$).\n- **Without bound** — Describes function values increasing or decreasing infinitely ($+∞$ or $-∞$).\n- **Hole** — A point where the function is undefined but does not diverge to $±∞$ (covered in Topic 1.10).",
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
                "Factor the numerator and denominator. Record every excluded input before cancellation. A vertical asymptote remains at $x = c$ if the denominator has more factors of $x - c$ than the numerator.\n\nNear a vertical asymptote, the function increases or decreases without bound. Check the sign on each side separately.\n\n### Check both sides of the asymptote\n\nUse $f(x) = (x - 3)(x + 2) / (x - 1)$. The denominator is zero at $x = 1$. The numerator is $-6$ there. The factor $x - 1$ remains in the denominator.\n\n1. To the left of 1, the numerator and denominator are both negative. As the denominator approaches zero, the quotient increases without bound. Thus $\\lim_{x \\to 1^-} f(x) = +\\infty$.\n2. To the right of 1, the numerator is negative and the denominator is positive. The quotient decreases without bound. Thus $\\lim_{x \\to 1^+} f(x) = -\\infty$.",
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
                "**Example 1:** Find all VAs of $f(x) = (x - 2)(x + 3) / ((x + 3)(x - 5))$.\n\nFactor and cancel $(x + 3)$: simplified form is $(x - 2) / (x - 5)$.\n\nThe remaining denominator zero is $x = 5$, so there is a VA at $x = 5$. The canceled factor $(x + 3)$ produces a hole at $x = -3$ (not a VA).\n\n**Example 2:** Write one-sided limit statements for $f(x) = (x - 1)(x + 3) / (x - 2)$.\n\nVA at $x = 2$. Test values near 2:\n\n- At $x = 1.9$: numerator = $(0.9)(4.9)$ > 0, denominator = $-0.1$ < 0 → $f(1.9) < 0$.\n- At $x = 2.1$: numerator = $(1.1)(5.1)$ > 0, denominator = $0.1$ > 0 → $f(2.1) > 0$.\n\nTherefore: $\\lim(x→2⁻) f(x) = -∞$ and $\\lim(x→2⁺) f(x) = +∞$.\n\n**Example 3:** Find VAs of $g(x) = (x - 1)(x + 2) / (x - 1)²$.\n\nCancel one $(x - 1)$: simplified form is $(x + 2) / (x - 1)$. One $(x - 1)$ remains in the denominator, so VA at $x = 1$.",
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
                "**Problem 1:** Find all vertical asymptotes of $p(x) = (x² - 1) / (x + 1)²$.\n*Hint:* Factor the numerator as $(x - 1)(x + 1)$. Cancel one $(x + 1)$ and check what remains in the denominator.\n\n**Problem 2:** Write one-sided limit statements for $g(x) = (x - 2)(x + 4) / ((x - 2)(x - 3))$.\n*Hint:* First cancel $(x - 2)$ to find the VA. Then test values on either side.\n\n**Problem 3:** Find VAs of $h(x) = 1 / (x³ + 4x)$.\n*Hint:* Factor the denominator: $x(x² + 4)$. Which factor produces a real zero?",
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
                "**Problem 1:** Find all VAs of $f(x) = (x - 1)(x - 5) / ((x - 5)(x + 2))$. State one-sided limit statements at each VA.\n\n**Problem 2:** Find all VAs of $f(x) = (2x + 6) / (x - 3)$ and write $\\lim(x→3⁻) f(x)$ and $\\lim(x→3⁺) f(x)$.\n\n**Problem 3:** Write the equation of a rational function that has a VA at $x = 1$ with $\\lim(x→1⁻) f(x) = -∞$ and $\\lim(x→1⁺) f(x) = +∞$, and a hole at $x = 3$.",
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
                "**Exit Ticket:** Find all vertical asymptotes of $g(x) = (x² - 9) / (x² - x - 6)$. Write one-sided limit statements at each VA.\n\n**Lesson Summary:** Vertical asymptotes occur where denominator factors do not cancel with the numerator. To find VAs, factor completely, cancel common factors, then identify remaining denominator zeros. Use test values on either side of each VA to determine whether the function approaches $+∞$ or $-∞$ from each direction.",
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
