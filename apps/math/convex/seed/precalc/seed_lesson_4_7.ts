import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson4_7Slug = "4-7-parametrization";
export const lesson4_7Version = 3;

interface SeedLesson4_7Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson4_7 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson4_7Result> => {
    const now = Date.now();
    const lessonSlug = lesson4_7Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 4,
          title: "Parametrization of Implicitly Defined Functions",
          slug: lessonSlug,
          description: "AP Precalculus Topic 4.7: Parametrization of Implicitly Defined Functions",
          orderIndex: 7,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson4_7Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson4_7Version,
          title: "Parametrization of Implicitly Defined Functions",
          description: "AP Precalculus Topic 4.7: Parametrization of Implicitly Defined Functions",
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
                "We know that $x = \\cos(t)$, $y = \\sin(t)$ traces the unit circle $x^2 + y^2 = 1$. Can we find parametric equations for *other* implicit curves, like the ellipse $\\frac{x^2}{9} + \\frac{y^2}{4} = 1$ or the hyperbola $x^2 - y^2 = 1$? Parametrizing implicit curves converts static equations into dynamic paths.",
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
                "- **Parametrization**: A set of parametric equations $(x(t), y(t))$ that traces out an implicitly defined curve.\n- **Trigonometric parametrization**: Using sine and cosine (or other trig functions) to parameterize a curve.\n- **Branch**: A connected part of a curve. A hyperbola has two branches.",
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
                "**Ellipse**: $\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1$ can be parameterized as:\n$$x = a\\cos(t), \\quad y = b\\sin(t), \\quad 0 \\leq t \\leq 2\\pi$$\n\nThis works because $\\frac{a^2\\cos^2(t)}{a^2} + \\frac{b^2\\sin^2(t)}{b^2} = \\cos^2(t) + \\sin^2(t) = 1$. ✓\n\n**A function and its inverse.** For $y=f(x)$ take $x=t$, $y=f(t)$ with $t$ in the domain of $f$. If $f$ is one-to-one, exchange the coordinates to trace its inverse. For $y=x^2$, $x\\ge0$, the inverse has $x=t^2$, $y=t$ for $t\\ge0$.\n\n**Hyperbola.** For $a,b>0$ use $x=a\\sec(t)$ and $y=b\\tan(t)$ on $-\\pi/2<t<\\pi/2$. This traces the right branch of $x^2/a^2-y^2/b^2=1$ because $\\sec^2(t)-\\tan^2(t)=1$. Change the sign of $x$ to get the left branch. Exclude both endpoints because cosine is zero there. For $y^2/b^2-x^2/a^2=1$, use $x=a\\tan(t)$ and $y=\\pm b\\sec(t)$ on the same interval. Choose a sign for each branch.\n\n**General strategy**:\n1. Identify the conic type from the implicit equation.\n2. Choose a trig identity that matches (e.g., $\\cos^2 + \\sin^2 = 1$ for ellipses, $\\sec^2 - \\tan^2 = 1$ for hyperbolas).\n3. Scale and shift to match the equation's parameters.",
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
                "**Example 1:** Parameterize $\\frac{x^2}{16} + \\frac{y^2}{25} = 1$.\n\n**Solution:** Here $a = 4$, $b = 5$:\n$$x = 4\\cos(t), \\quad y = 5\\sin(t), \\quad 0 \\leq t \\leq 2\\pi$$\n\n**Example 2:** Parameterize $(x - 1)^2 + (y + 3)^2 = 9$.\n\n**Solution:** This is a circle centered at $(1, -3)$ with radius 3:\n$$x = 1 + 3\\cos(t), \\quad y = -3 + 3\\sin(t), \\quad 0 \\leq t \\leq 2\\pi$$",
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
                "**Problem 1:** Parameterize $\\frac{x^2}{36} + \\frac{y^2}{49} = 1$.\n\n**Hint:** Identify $a$ and $b$, then use $x = a\\cos(t)$, $y = b\\sin(t)$.\n\n**Problem 2:** Parameterize $x^2 + y^2 - 6x + 4y + 4 = 0$.\n\n**Hint:** First complete the square to find the center and radius.",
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
                "**Problem 1:** Parameterize $9x^2 + 4y^2 = 36$.\n\n**Problem 2:** A circle has center $(-2,4)$ and passes through $(1,8)$. Write its parametric equations.\n\n**Problem 3:** Explain why the ellipse $\\frac{x^2}{a^2} + \\frac{y^2}{b^2} = 1$ can use $x = a\\sin(t)$, $y = b\\cos(t)$ instead of cosine for $x$. For $a,b>0$ and $0\\le t\\le2\\pi$, compare the starting points and directions.\n\n**Problem 4:** Parameterize the parabola $y=(x-2)^2+1$ for $x\\ge2$ and then its inverse. State the parameter domain. Check each equation.\n\n**Problem 5:** Parameterize both branches of $x^2/9-y^2/4=1$. State your interval and verify the equation by substitution.",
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
                "**Exit Ticket:** Parameterize $\\frac{(x-1)^2}{9}+\\frac{(y+2)^2}{16}=1$. State an interval that traces the curve once. Verify the equation by substitution.\n\n**Lesson Summary:** Implicit curves can be parameterized by matching trig identities to the equation's structure. Ellipses use $\\cos$ and $\\sin$; circles are special cases. Completing the square handles centered forms.",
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
