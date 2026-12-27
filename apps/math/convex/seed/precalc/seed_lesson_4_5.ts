import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson4_5Slug = "4-5-implicit-functions";
export const lesson4_5Version = 3;

interface SeedLesson4_5Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson4_5 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson4_5Result> => {
    const now = Date.now();
    const lessonSlug = lesson4_5Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 4,
          title: "Implicitly Defined Functions",
          slug: lessonSlug,
          description: "AP Precalculus Topic 4.5: Implicitly Defined Functions",
          orderIndex: 5,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson4_5Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson4_5Version,
          title: "Implicitly Defined Functions",
          description: "AP Precalculus Topic 4.5: Implicitly Defined Functions",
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
                "The equation $x^2+y^2=1$ describes a circle. Solve for $y$ to get $y=\\pm\\sqrt{1-x^2}$. Sketch both branches for $-1\\le x\\le1$. Where do they meet? How many outputs are there at $x=0$?",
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
                "- **Implicitly defined function**: A relationship $F(x, y) = 0$ that defines $y$ in terms of $x$ without explicitly isolating $y$.\n- **Explicit function**: A function written as $y = f(x)$, where $y$ is isolated on one side.\n- **Secant slope**. Divide the change in $y$ by the nonzero change in $x$. Secant slopes near a point can help you estimate a tangent slope.",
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
                "An **implicit equation** relates two variables. Its graph contains the pairs that satisfy the equation. Consider these equations.\n- $x^2 + y^2 = 25$ (a circle)\n- $x^2 - y^2 = 1$ (a hyperbola)\n- $e^x + y = xy$ (a non-standard curve)\n\n**Key distinction**: An implicit equation may define zero, one, or *multiple* functions. The circle $x^2 + y^2 = 25$ defines $y = \\sqrt{25 - x^2}$ (upper semicircle) and $y = -\\sqrt{25 - x^2}$ (lower semicircle).\n\n**Finding slope at a point**: To estimate the slope of an implicitly defined curve at a point $(a, b)$, use nearby points. If $(x_1, y_1)$ and $(x_2, y_2)$ are two close points on the curve, then $\\frac{y_2 - y_1}{x_2 - x_1}$ approximates the slope.\n\n**Domain and range**: Not all $x$-values produce real $y$-values. For $x^2 + y^2 = 25$, $x$ is restricted to $[-5, 5]$.",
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
                "**Example 1:** The curve $x^2 + y^2 = 9$ passes through $(0, 3)$. Estimate the slope at this point using nearby points.\n\n**Solution:** Choose $x = 1$: $y = \\pm\\sqrt{8} \\approx \\pm2.83$. Using the upper branch point $(1, 2.83)$:\n$$\\frac{\\Delta y}{\\Delta x} \\approx \\frac{2.83 - 3}{1 - 0} = -0.17$$\n\nUsing $x = -1$: $y \\approx 2.83$.\n$$\\frac{\\Delta y}{\\Delta x} \\approx \\frac{2.83 - 3}{-1 - 0} = 0.17$$\n\nAveraging: the slope near $(0, 3)$ is approximately 0 — the tangent is horizontal. (This is correct: the top of the circle has a horizontal tangent.)\n\n**Example 2:** Solve $x^2 + 4y^2 = 16$ explicitly for $y$.\n\n**Solution:** $4y^2 = 16 - x^2 \\implies y^2 = \\frac{16 - x^2}{4} \\implies y = \\pm\\sqrt{\\frac{16 - x^2}{4}}$.\n\nTwo explicit functions result — an upper and lower half of an ellipse. Both have domain $[-4,4]$. Plot $(-4,0)$, $(0,2)$, $(4,0)$ and $(0,-2)$. Join the points with smooth arcs. The top branch falls as $x$ increases from 0 to 4. The bottom branch rises.\n\n**Direction and slope.** A positive secant slope means both coordinates change in the same direction between the two points. A negative slope means they change in opposite directions. A horizontal segment has $\\Delta y/\\Delta x=0$. A vertical segment has $\\Delta x/\\Delta y=0$. At a vertical tangent there is no finite slope in $y$ with respect to $x$.",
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
                "**Problem 1:** The curve $x^2 + y^2 = 4$ passes through $(2, 0)$. Use $x=1.5$ to find the secant slope from $(2,0)$ to each branch. Repeat with $x=1.99$. Describe the tangent at $(2,0)$.\n\n**Hint:** Use both signs of the square root. For each sign compute $\\frac{\\Delta y}{\\Delta x}$.\n\n**Problem 2:** Solve $x^2 + y^2 = 49$ explicitly for $y$. Sketch both branches. Give their domains and intercepts.",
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
                "**Problem 1:** The curve $xy = 6$ passes through $(2, 3)$. Find a nearby point at $x = 2.1$ and estimate the slope at $(2, 3)$.\n\n**Problem 2:** The curve $x^2 - y^2 = 4$ passes through $(\\sqrt{5}, 1)$. Sketch both branches by solving for $y$. State the domain. Estimate the slope at this point with the positive value of $y$ at $x=2.5$. Explain the sign.\n\n**Problem 3:** Explain why the curve $x^2 + y^2 = -1$ has no real points. What does this tell you about when implicit equations define curves?",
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
                "**Exit Ticket:** The curve $x^2 + y^2 = 1$ passes through $(\\frac{\\sqrt{2}}{2}, \\frac{\\sqrt{2}}{2})$. Use the upper branch at $x=0.6$ to estimate the slope at this point. Explain what the sign means.\n\n**Lesson Summary:** Implicitly defined functions relate $x$ and $y$ without isolating either variable. They may define multiple branches (functions). Slopes can be estimated by choosing nearby points on the curve and computing $\\frac{\\Delta y}{\\Delta x}$.",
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
