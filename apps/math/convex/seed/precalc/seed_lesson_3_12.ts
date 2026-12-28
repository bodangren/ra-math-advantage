import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson3_12Slug = "3-12-equivalent-trig-representations";
export const lesson3_12Version = 6;

interface SeedLesson3_12Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson3_12 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson3_12Result> => {
    const now = Date.now();
    const lessonSlug = lesson3_12Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 3,
          title: "Equivalent Representations of Trigonometric Functions",
          slug: lessonSlug,
          description:
            "AP Precalculus Topic 3.12: Equivalent Representations of Trigonometric Functions",
          orderIndex: 12,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson3_12Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson3_12Version,
          title: "Equivalent Representations of Trigonometric Functions",
          description:
            "AP Precalculus Topic 3.12: Equivalent Representations of Trigonometric Functions",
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
                "Is $\\tan^2\\theta - \\sec^2\\theta$ equal to $-1$ for every angle where $\\cos\\theta\\ne0$? Try $\\theta = \\pi/4$: $1 - 2 = -1$. Try $\\theta = \\pi/3$: $3 - 4 = -1$. It seems to hold. But *why*? The answer lies in a deep relationship between sine and cosine — one that constrains every angle, not just special ones. What identities govern these relationships, and how can you use them to rewrite expressions in simpler forms?",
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
                "- **Reciprocal and quotient identities.** Use these only where both sides are defined. $1/\\sin(x) = \\csc(x)$, $1/\\cos(x) = \\sec(x)$, $1/\\tan(x) = \\cot(x)$, $\\sin(x)/\\cos(x) = \\tan(x)$.\n- **Pythagorean identities**: $\\sin^2\\theta + \\cos^2\\theta = 1$, $1 + \\tan^2\\theta = \\sec^2\\theta$, $1 + \\cot^2\\theta = \\csc^2\\theta$.\n- **Sum/difference identities**: $\\sin(\\alpha \\pm \\beta) = \\sin(\\alpha)\\cos(\\beta) \\pm \\cos(\\alpha)\\sin(\\beta)$, $\\cos(\\alpha \\pm \\beta) = \\cos(\\alpha)\\cos(\\beta) \\mp \\sin(\\alpha)\\sin(\\beta)$.\n- **Double angle identities**: $\\sin(2\\theta) = 2\\sin(\\theta)\\cos(\\theta)$, $\\cos(2\\theta) = \\cos^2\\theta - \\sin^2\\theta = 1 - 2\\sin^2\\theta = 2\\cos^2\\theta - 1$.",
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
                "Trigonometric identities are equations that are true for every value in the domain. They let you rewrite expressions in equivalent forms — a critical skill for the AP exam.\n\n**Pythagorean identity**: $\\sin^2\\theta + \\cos^2\\theta = 1$ holds for all $\\theta$. For $\\cos\\theta\\ne0$, division by $\\cos^2\\theta$ gives $1 + \\tan^2\\theta = \\sec^2\\theta$. For $\\sin\\theta\\ne0$, division by $\\sin^2\\theta$ gives $1 + \\cot^2\\theta = \\csc^2\\theta$.\n\n**Double angle formulas** for cosine have three equivalent forms — choose strategically:\n- $\\cos(2\\theta) = \\cos^2\\theta - \\sin^2\\theta$ — use when both sin and cos are present\n- $\\cos(2\\theta) = 1 - 2\\sin^2\\theta$ — use when only sin appears\n- $\\cos(2\\theta) = 2\\cos^2\\theta - 1$ — use when only cos appears\n\n**Rewriting strategy**: Convert everything to sin and cos, simplify, then express in the target function. For example, to rewrite $\\tan(x) \\cdot \\csc(x)$ in terms of cos: $\\sin(x)/\\cos(x) \\cdot 1/\\sin(x) = 1/\\cos(x) = \\sec(x)$.\n\n**Inverse trigonometric functions:** $\\arccos x+\\arcsin x=\\pi/2$ for $-1\\le x\\le1$. The notation $\\cos^{-1}(x)$ means $\\arccos x$. It does not mean $1/\\cos x$. The latter is $\\sec x$.\n\n**Domain restrictions:** Keep the original domain when you simplify. The product $\\tan x\\csc x$ requires both $\\sin x\\ne0$ and $\\cos x\\ne0$. Its simplified expression $\\sec x$ must retain both restrictions.",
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
                "**Example 1:** Rewrite $f(x) = \\tan(x) \\cdot \\csc(x)$ as a fraction involving powers of $\\cos(x)$.\n\n**Solution:** Require $\\sin x\\ne0$ and $\\cos x\\ne0$ before canceling.\n- $\\tan(x) \\cdot \\csc(x) = \\frac{\\sin(x)}{\\cos(x)} \\cdot \\frac{1}{\\sin(x)} = \\frac{1}{\\cos(x)} = \\sec(x)$\n\n**Example 2:** Which is equivalent to $2\\sin(\\pi/14)\\cos(\\pi/14)$?\n\n**Solution:**\n- By the double angle identity: $2\\sin(\\theta)\\cos(\\theta) = \\sin(2\\theta)$\n- $2\\sin(\\pi/14)\\cos(\\pi/14) = \\sin(2 \\cdot \\pi/14) = \\sin(\\pi/7)$\n\n**Example 3:** Rewrite $k(x) = 4\\cos(2x)$ using the double angle identity.\n\n**Solution:**\n- Using $\\cos(2\\theta) = 1 - 2\\sin^2\\theta$: $4(1 - 2\\sin^2x) = 4 - 8\\sin^2x$\n- Using $\\cos(2\\theta) = 2\\cos^2\\theta - 1$: $4(2\\cos^2x - 1) = 8\\cos^2x - 4$\n- Both $4 - 8\\sin^2x$ and $8\\cos^2x - 4$ are equivalent.\n\n**Example 4:** Simplify $\\tan^2\\theta - \\sec^2\\theta$.\n\n**Solution:**\n- Require $\\cos\\theta\\ne0$. Use $1+\\tan^2\\theta=\\sec^2\\theta$ to get $\\tan^2\\theta-\\sec^2\\theta=-1$.\n\n**Example 5:** Solve $\\cos(2x)=\\sin x$ on $[0,2\\pi)$.\n\n**Solution:** Both sides exist throughout this interval. Use $\\cos(2x)=1-2\\sin^2 x$.\nMove all terms to one side to get $2\\sin^2 x+\\sin x-1=0$. Factor to get $(2\\sin x-1)(\\sin x+1)=0$.\nThus $\\sin x=1/2$ or $\\sin x=-1$. The positive value gives $\\pi/6$ and $5\\pi/6$. The negative value gives $3\\pi/2$.\nAt the first two angles, both sides of the original equation equal $1/2$. At $3\\pi/2$, both equal $-1$. All three angles satisfy the interval.\n\n**Example 6.** Use the sum identities with two unequal angles, $3t$ and $t$. Express $\\sin(4t)$ and $\\cos(4t)$ as sums or differences of products.\n\nWrite $4t=3t+t$. For sine, each product has one sine and one cosine. Add the products.\n\n$$\\sin(4t)=\\sin(3t)\\cos t+\\cos(3t)\\sin t$$\n\nFor cosine, subtract the product of sines from the product of cosines.\n\n$$\\cos(4t)=\\cos(3t)\\cos t-\\sin(3t)\\sin t$$",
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
                "**Problem 1:** If $\\sin(\\theta) = 3/5$, find $\\cos^2\\theta$.\n\n**Hint:** Use $\\sin^2\\theta + \\cos^2\\theta = 1$.\n\n**Problem 2:** Rewrite $(1 - \\cos^2x)/\\cos^2x$ in terms of $\\tan(x)$.\n\n**Hint:** Replace $1 - \\cos^2x$ with $\\sin^2x$, then simplify.\n\n**Problem 3:** Expand $(\\sin(x) + \\cos(x))^2$ and simplify using identities.\n\n**Hint:** Expand the square, then recognize $\\sin^2x + \\cos^2x = 1$.\n\n**Problem 4:** Solve $\\cos(2x)=-\\sin x$ on $[0,2\\pi)$. Check each solution.\n\n**Hint:** Write the equation in terms of sine. Which sign changes in the quadratic from Example 5?",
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
                "**Problem 1:** Rewrite each expression using one trigonometric function. State all original domain restrictions.\n- $g(x) = \\tan(x) \\cdot \\sec(x)$ — express using powers of $\\sin(x)$\n- $h(x) = (1 - \\sin^2x)/\\sin^2x$ — simplify completely\n- $f(x) = (\\sec^2x - 1)/\\sin^2x$ — express using $\\sec(x)$\n\n**Problem 2:** Simplify each expression to a constant or a single trigonometric expression. Keep the original domain.\n- $\\cot^2\\theta - \\csc^2\\theta$\n- $(\\sin(\\theta) - \\cos(\\theta))^2 + (\\sin(\\theta) + \\cos(\\theta))^2$\n- $\\tan^2\\theta/(1 + \\tan^2\\theta)$\n\n**Problem 3:** $\\cos(\\pi/8)\\cos(\\pi/16) - \\sin(\\pi/8)\\sin(\\pi/16)$ equals what single trig value?\n\n**Problem 4:** Solve each equation on $[0,2\\pi)$. State all original restrictions before you rewrite. Check each candidate in the original equation. Show your work to your teacher.\n\n- **(a)** $\\cos(2x)=\\cos x$\n- **(b)** $\\tan x\\csc x=1$\n\n**Problem 5.** Write each expression as one trigonometric function. Show the identity that justifies each rewrite.\n\n- **(a)** $\\sin(5x)\\cos(2x)+\\cos(5x)\\sin(2x)$\n- **(b)** $\\cos(4x)\\cos(x)-\\sin(4x)\\sin(x)$",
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
                "**Exit Ticket:** Simplify $3\\sec^2\\theta-3\\tan^2\\theta$. State the domain. Rewrite $2\\sin(\\pi/10)\\cos(\\pi/10)$ using a double angle identity.\n\n**Lesson Summary:** Trigonometric identities — reciprocal, Pythagorean, sum/difference, and double angle — let you rewrite expressions in equivalent forms. The Pythagorean identity $\\sin^2\\theta + \\cos^2\\theta = 1$ is the foundation; the other two Pythagorean identities derive from it. When simplifying, convert to sin and cos first, simplify, then express in the target function. The double angle formula for cosine has three forms — choose the one that matches your expression.",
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
