import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson3_13Slug = "3-13-polar-coordinates";
export const lesson3_13Version = 4;

interface SeedLesson3_13Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson3_13 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson3_13Result> => {
    const now = Date.now();
    const lessonSlug = lesson3_13Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 3,
          title: "Trigonometry and Polar Coordinates",
          slug: lessonSlug,
          description: "AP Precalculus Topic 3.13: Trigonometry and Polar Coordinates",
          orderIndex: 13,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson3_13Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson3_13Version,
          title: "Trigonometry and Polar Coordinates",
          description: "AP Precalculus Topic 3.13: Trigonometry and Polar Coordinates",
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
                "A ship is 5 miles from a harbor at an angle of $\\pi/3$ counterclockwise from due east. You could describe this approximately as the rectangular point $(2.5, 4.33)$ in miles, but that obscures the natural description: 5 miles, angle $\\pi/3$. A polar coordinate system uses distance and angle directly. How do you convert between these two systems, and why can a single point have infinitely many polar representations?",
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
                "- **Polar coordinates** $(r,\\theta)$ use a signed radius and an angle. The distance from the origin is $|r|$.\n- **Rectangular coordinates** $(x, y)$: The familiar Cartesian system. Connected to polar by $x = r\\cos(\\theta)$, $y = r\\sin(\\theta)$.\n- **Polar-to-rectangular formulas**: $x = r\\cos(\\theta)$, $y = r\\sin(\\theta)$.\n- **Rectangular-to-polar formulas**: $r^2 = x^2 + y^2$, $\\tan(\\theta) = y/x$ when $x\\ne0$.\n- **Polar form of a complex number**: $r(\\cos(\\theta) + i \\sin(\\theta))$ where $(r, \\theta)$ are the polar coordinates of $(a, b)$ for $a + bi$.",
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
                "For $r>0$, plot the point $r$ units from the origin on the ray at angle $\\theta$. For $r<0$, plot it $|r|$ units from the origin in direction $\\theta+\\pi$. When $r=0$, every angle represents the origin.\n\n**Key insight**: The same point can be represented many different ways. The point $(5, \\pi/2)$ can also be written as $(5, 5\\pi/2)$, $(-5, 3\\pi/2)$, or $(-5, -\\pi/2)$.\n\n**Conversion formulas:**\n\nPolar to rectangular:\n$$x = r\\cos(\\theta), \\quad y = r\\sin(\\theta)$$\n\nRectangular to polar:\n$$r^2 = x^2 + y^2, \\quad \\tan(\\theta) = \\frac{y}{x}\\quad (x\\ne0)$$\n\nFor $r>0$, use $\\pi/2$ on the positive vertical axis and $3\\pi/2$ on the negative vertical axis.\n\n**Tip**: Always sketch the point first and check that your answer makes sense. When computing $\\theta$ from $\\tan(\\theta) = y/x$, check the quadrant — $\\arctan$ only gives angles in $(-\\pi/2, \\pi/2)$.\n\n**Complex numbers**: The rectangular form $a + bi$ corresponds to the point $(a, b)$. Its polar form is $r(\\cos(\\theta) + i \\sin(\\theta))$. For example, $-2 - 2i$ has $r = \\sqrt{8} = 2\\sqrt{2}$ and $\\theta = 5\\pi/4$, giving $2\\sqrt{2}(\\cos(5\\pi/4) + i \\sin(5\\pi/4))$.",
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
                "**Example 1:** Convert $(5, 4\\pi/3)$ to rectangular coordinates.\n\n**Solution:**\n- $x = 5\\cos(4\\pi/3) = 5 \\cdot (-1/2) = -5/2$\n- $y = 5\\sin(4\\pi/3) = 5 \\cdot (-\\sqrt{3}/2) = -5\\sqrt{3}/2$\n- Rectangular: $(-5/2, -5\\sqrt{3}/2)$\n\n**Example 2:** Convert $(2, -2)$ to polar coordinates.\n\n**Solution:**\n- $r = \\sqrt{4 + 4} = \\sqrt{8} = 2\\sqrt{2}$\n- $\\tan(\\theta) = -2/2 = -1$. Point is in QIV, so $\\theta = -\\pi/4$ (or $7\\pi/4$)\n- Polar: $(2\\sqrt{2}, -\\pi/4)$\n\n**Example 3:** Convert $(-1, \\sqrt{3})$ to polar coordinates.\n\n**Solution:**\n- $r = \\sqrt{1 + 3} = 2$\n- $\\tan(\\theta) = \\sqrt{3}/(-1) = -\\sqrt{3}$. Point is in QII, so $\\theta = 2\\pi/3$\n- Polar: $(2, 2\\pi/3)$\n\n**Example 4:** Write two different polar representations for $(5, \\pi/2)$.\n\n**Solution:**\n- Original: $(5, \\pi/2)$\n- Add $2\\pi$: $(5, 5\\pi/2)$\n- Negate $r$, add $\\pi$: $(-5, 3\\pi/2)$",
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
                "**Problem 1:** Convert $(2, \\pi)$ to rectangular coordinates.\n\n**Hint:** Use $x = 2\\cos(\\pi)$ and $y = 2\\sin(\\pi)$.\n\n**Problem 2:** Convert $(7, -\\pi/2)$ to rectangular coordinates.\n\n**Hint:** What is $\\sin(-\\pi/2)$?\n\n**Problem 3:** Convert $(0, -5)$ to polar coordinates.\n\n**Hint:** This point is on the negative $y$-axis. What angle does that correspond to?",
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
                "**Problem 1:** Convert to rectangular:\n- $(4, 2\\pi/3)$\n- $(-6, \\pi/6)$\n\n**Problem 2:** Convert to polar (give $r > 0$ and $0 \\leq \\theta < 2\\pi$):\n- $(3, -3\\sqrt{3})$\n- $(-4, 4)$\n\n**Problem 3:** Write the complex number $3 + 2i$ in polar form $r(\\cos(\\theta) + i \\sin(\\theta))$.\n\n**Hint:** Find $r = \\sqrt{a^2 + b^2}$ and $\\theta$ from the point $(3, 2)$.\n\n**Problem 4:** Convert $7(\\cos(7\\pi/6) + i \\sin(7\\pi/6))$ to rectangular form $a + bi$.\n\n**Problem 5:** Plot the polar point $(4,\\pi/6)$ on paper. Show the drawing to your teacher. Write two other polar forms of this point. Use $r<0$ in one form. Then write the point $(-6,\\pi/4)$ with a positive radius and an angle in $[0,2\\pi)$.",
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
                "**Exit Ticket:** Convert $(5, \\pi/3)$ to rectangular coordinates. Convert $(-3, 3)$ to polar coordinates.\n\n**Lesson Summary:** Use $x=r\\cos\\theta$ and $y=r\\sin\\theta$ to convert to rectangular coordinates. The distance is $|r|$. Use the signs of both coordinates to choose the angle. The same conversions apply to complex numbers.",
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
