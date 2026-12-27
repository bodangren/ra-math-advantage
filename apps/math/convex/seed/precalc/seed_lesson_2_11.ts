import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson2_11Slug = "2-11-logarithmic-properties";
export const lesson2_11Version = 3;

interface SeedLesson2_11Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson2_11 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson2_11Result> => {
    const now = Date.now();
    const lessonSlug = lesson2_11Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 2,
          title: "Logarithmic Functions",
          slug: lessonSlug,
          description: "AP Precalculus Topic 2.11: Logarithmic Functions",
          orderIndex: 11,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson2_11Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson2_11Version,
          title: "Logarithmic Functions",
          description: "AP Precalculus Topic 2.11: Logarithmic Functions",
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
                "The function $f(x) = \\log(x)$ can only accept positive inputs. Try evaluating:\n- $\\log(100) = 2$ — works fine\n- $\\log(1) = 0$ — works fine\n- $\\log(0)$ — undefined! There is no power of 10 that gives 0.\n- $\\log(-5)$ — undefined! There is no power of 10 that gives a negative number.\n\nThis restriction on the domain mirrors the range of its inverse, $g(x) = 10^x$. Since $10^x$ is always positive (range is $(0, \\infty)$), the inverse $\\log(x)$ can only accept positive inputs (domain is $(0, \\infty)$).\n\nWhat about the end behavior? As $x \\to 0^+$ (approaches 0 from the right), $\\log(x)$ plunges to $-\\infty$. As $x \\to \\infty$, $\\log(x)$ climbs to $\\infty$. Write these as limit statements.",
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
                "- **Domain.** For $\\log_b(x)$ the domain is $(0,\\infty)$. In any real logarithm the argument must be positive.\n- **Range.** The outputs of $\\log_b(x)$ are all real numbers.\n- **Vertical asymptote.** For $\\log_b(x)$ the graph approaches the line $x=0$.\n- **End behavior.** For $f(x)=\\log(x)$, $\\lim_{x\\to0^+}f(x)=-\\infty$ and $\\lim_{x\\to\\infty}f(x)=\\infty$.\n- **Monotonicity** describes whether a function increases or decreases.\n- **Concavity** describes how the graph bends.",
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
                "Use $f(x)=a\\log_b(x)$ with $b>0$, $b\\ne1$ and $a\\ne0$.\n\n**Direction and end behavior**\n\nFor $b>1$, the graph of $\\log_b(x)$ increases and is concave down. For $0<b<1$, it decreases and is concave up. Multiplication by a negative number reverses both features.\n\n- An increasing $f$ approaches $-\\infty$ as $x\\to0^+$ and $\\infty$ as $x\\to\\infty$.\n- A decreasing $f$ approaches $\\infty$ as $x\\to0^+$ and $-\\infty$ as $x\\to\\infty$.\n\n**Domain and range after a transformation**\n\nFor $g(x)=5\\log(3x-1)-2$, solve $3x-1>0$. The domain is $(1/3,\\infty)$. The vertical asymptote is $x=1/3$. The range is all real numbers. Multiplying by 5 and subtracting 2 preserves the full range.\n\n**Read a table**\n\nFor $y=a\\log_b(x)+c$, multiplying each input by a fixed factor $r>0$ adds $a\\log_b(r)$ to each output. Look for equal output changes between consecutive rows.",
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
                "**Example 1:** Write limit statements.\n- a) $f(x) = \\log(x)$: $\\lim_{x \\to 0^+} f(x) = -\\infty$, $\\lim_{x \\to \\infty} f(x) = \\infty$\n- b) $g(x) = 3 - 2 \\log(x)$: As $x \\to 0^+$, $-2 \\log(x) \\to \\infty$, so $\\lim_{x \\to 0^+} g(x) = \\infty$. As $x \\to \\infty$, $-2 \\log(x) \\to -\\infty$, so $\\lim_{x \\to \\infty} g(x) = -\\infty$.\n- c) $h(x) = -\\log(x)$: $\\lim_{x \\to 0^+} h(x) = \\infty$, $\\lim_{x \\to \\infty} h(x) = -\\infty$\n\n**Example 2:** Determine increasing/decreasing and concave up/down.\n- a) $f(x) = \\log_3(2x)$: Increasing (base > 1, positive argument coefficient), Concave Down.\n- b) $g(x) = -\\log(x)$: Decreasing (negative coefficient), Concave Up.\n- c) $h(x) = \\log_6(4 - x)$: Decreasing (inside $4 - x$ is decreasing in $x$), Concave Down.\n\n**Example 3:** Find constant $k$ from tables.\n- a) x: 1, 2, k, 8, 16 → f(x): 1, 2, 3, 4, 5. Inputs double: $k = 4$.\n- b) x: 0.3, 3, 30, k, 3000 → f(x): 2, 5, 8, 11, 14. Inputs multiply by 10: $k = 300$.\n\n**Example 4:** Find domain and range.\n- a) $f(x) = 5 \\log(3x - 1) - 2$: $3x - 1 > 0 \\to x > 1/3$. Domain: $(1/3, \\infty)$, Range: $(-\\infty, \\infty)$.\n- b) $h(x) = 8 \\log(2x + 3)$: $2x + 3 > 0 \\to x > -3/2$. Domain: $(-3/2, \\infty)$, Range: $(-\\infty, \\infty)$.",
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
                "**Problem 1:** Write limit statements for $f(x) = 2 \\log_3(x)$.\n\n**Hint:** Compare the base with 1. Check whether the coefficient reverses the direction.\n\n**Problem 2:** Is $g(x) = -2 \\log(x)$ increasing or decreasing? Concave up or down?\n\n**Hint:** The negative coefficient flips both direction and concavity.\n\n**Problem 3:** A model $f(x)=a\\log(x)+c$ has outputs $1,2,3,4$ at $x=3,k,27,81$ in that order. Find $k$.\n\n**Hint:** Outputs increase by 1. What multiplicative pattern gives equally-spaced outputs?\n\n**Problem 4:** Find the domain of $h(x) = \\log(5 - 2x)$.\n\n**Hint:** Set $5 - 2x > 0$ and solve for $x$.",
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
                "**Problem 1:** Write limit statements for $f(x) = 3 \\log(x)$, $g(x) = -\\log_2(x)$, and $h(x) = 4 - \\log_5(x)$.\n\n**Problem 2:** A graph shows $m(x)$ increasing and concave down on $(0, \\infty)$ with a vertical asymptote at $x = 0$. Which equation could represent $m$?\n- (A) $m(x) = -\\log(x)$\n- (B) $m(x) = \\log_3(x)$\n- (C) $m(x) = -2 \\log(x)$\n- (D) $m(x) = e^x$\n\n**Problem 3:** Find domain and range: $f(x) = \\log_4(2x + 7)$, $g(x) = 3 - 5 \\log(x - 1)$.\n\n**Problem 4:** A model $f(x)=a\\log(x)+c$ has outputs $0,3,6,9$ at $x=5,k,45,135$ in that order. Find $k$.",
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
                "**Exit Ticket:** Let $f(x)=1-2\\log_4(x-3)$. State the domain. Does $f$ increase or decrease? Write the limits at both ends of the domain.\n\n**Lesson Summary:** Solve the inequality that makes the logarithm argument positive. Use the domain boundary to find the vertical asymptote. Check the base and the transformations before describing direction, concavity and end behavior.",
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
