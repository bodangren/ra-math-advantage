import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson3_14Slug = "3-14-polar-functions";
export const lesson3_14Version = 5;

interface SeedLesson3_14Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson3_14 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson3_14Result> => {
    const now = Date.now();
    const lessonSlug = lesson3_14Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 3,
          title: "Polar Function Graphs",
          slug: lessonSlug,
          description: "AP Precalculus Topic 3.14: Polar Function Graphs",
          orderIndex: 14,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson3_14Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson3_14Version,
          title: "Polar Function Graphs",
          description: "AP Precalculus Topic 3.14: Polar Function Graphs",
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
                "In rectangular coordinates, $y = 3\\sin(3x)$ produces a wave. But in polar coordinates, $r = 3\\sin(3\\theta)$ traces a **rose curve** with three petals. The same trig function produces a completely different shape when the output is a radius instead of a height. How do polar functions behave, and how can you identify which graph matches an equation without sketching it by hand?\n\nOne graph below is $r=3\\sin(3\\theta)$. The other graph is $r=3\\cos(3\\theta)$. Find $r$ at $\\theta=0$ for each equation. Which graph matches each equation?\n\n![Graph A has petals that point up to the right, up to the left and straight down. Graph B has petals that point right, up to the left and down to the left. Each petal has length 3.](/polar-rose-match.svg)",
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
                "- **Polar function** $r = f(\\theta)$: The input is $\\theta$ (angle), the output is $r$ (signed radius). The graph is traced in the polar coordinate system.\n- **Rose curve**: A polar graph of $r = a \\sin(n\\theta)$ or $r = a \\cos(n\\theta)$. For $a\\ne0$ and a positive integer $n$, it has $n$ petals if $n$ is odd, $2n$ petals if $n$ is even.\n- **Limaçon**: A polar graph of $r = a + b\\sin(\\theta)$ or $r = a + b\\cos(\\theta)$. May have an inner loop, a dimple, or be convex depending on $|a|$ vs $|b|$.\n- **Domain restriction.** A smaller interval for $\\theta$ can omit parts of the graph. A curve can also trace the same points more than once.",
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
                "For polar functions, $\\theta$ is the independent variable and $r$ is the dependent variable. The graph of $r = f(\\theta)$ is drawn by plotting points $(r, \\theta)$ in the polar system.\n\n**Graph check.** Evaluate $r$ at several angles. Plot each point with its signed radius. Track the order of the points as $\\theta$ increases.\n\n**Common polar curve types.** For roses take $a\\ne0$ and a positive integer $n$. For the limaçons below take $a\\ne0$ and $b\\ne0$.\n- **Rose curves** $r = a \\sin(n\\theta)$ or $r = a \\cos(n\\theta)$: $n$ petals if $n$ is odd, $2n$ petals if $n$ is even\n- **Limaçons** $r = a + b\\sin(\\theta)$: inner loop if $|b| > |a|$, a cardioid if $|b| = |a|$, a dimple if $|b| < |a| < 2|b|$, convex if $|a| ≥ 2|b|$\n- **Circles** $r = a$: constant radius\n- **Spirals** $r = \\theta$: radius grows with angle\n\n![Eight polar curves with their equations. They are a rose with 3 petals, a rose with 4 petals, a limaçon with an inner loop, a cardioid, a limaçon with a dimple, a convex limaçon, a circle and a spiral.](/polar-curves.svg)\n\n**Find the inner loop.** Use an angle that makes $r$ negative. For $r=2+4\\sin(\\theta)$, $r=-2$ at $\\theta=3\\pi/2$. This point is $(0,2)$ in rectangular coordinates. The loop is above the pole.\n\n**Negative $r$**: When $r < 0$, the point plots in the **opposite direction** — on the ray through the origin in the direction of $\\theta + \\pi$.\n\n**Domain restriction**: If the domain is restricted to a sub-interval, some parts of the curve may be absent. Matching requires evaluating at endpoints and key interior points. The figure shows the path in Example 4. The arrows show the direction as $\\theta$ increases.\n\n![The path starts at (−3, 3√3), where θ is 2π/3. It follows the left side of the upper-left petal to the pole, where θ is 5π/6. Then it follows the lower side of the right petal to (6, 0), where θ is π.](/polar-rose-trace.svg)\n\n**Symmetry**: Polar functions commonly display symmetry about the polar axis, the line $\\theta = \\pi/2$, or the origin.",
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
                "**Example 1:** $f(\\theta) = 3\\sin(3\\theta)$ for $0 \\leq \\theta \\leq 2\\pi$. How many petals?\n\n**Solution:**\n- $n = 3$ is odd, so the rose has **3 petals**.\n- Maximum $r = 3$ when $\\sin(3\\theta) = 1$, i.e., $3\\theta = \\pi/2 \\rightarrow \\theta = \\pi/6$.\n\n**Example 2:** A rose has eight petals. Give two possible equations. How can the position of a petal tip help you choose between them?\n\n**Solution:**\n- 8 petals means $2n = 8$, so $n = 4$ (even).\n- Equation: $r = a\\sin(4\\theta)$ or $r = a\\cos(4\\theta)$ for some amplitude $a$.\n- Take $a>0$. The cosine rose has a tip at $(a,0)$ in rectangular coordinates. The sine rose has no tip on the horizontal axis.\n\n**Example 3:** Give two equations for limaçons with inner loops. Give one equation for a limaçon without an inner loop.\n\n**Solution:**\n- Inner loop means $|b| > |a|$ in $r = a + b\\sin(\\theta)$.\n- Options like $2 + 4\\sin(\\theta)$ or $2 - 4\\sin(\\theta)$ qualify; $4 + 2\\sin(\\theta)$ does not (no loop).\n- Check whether the loop is on the positive or negative axis by evaluating at $\\theta = \\pi/2$.\n\n**Example 4:** $f(\\theta) = 6\\cos(3\\theta)$ on $[2\\pi/3, \\pi]$. Which piece of the full rose remains?\n\n**Solution:**\n- Full rose: 3 petals. Evaluate at endpoints $\\theta = 2\\pi/3$ and $\\theta = \\pi$.\n- $f(2\\pi/3) = 6\\cos(2\\pi) = 6$, $f(\\pi) = 6\\cos(3\\pi) = -6$.\n- At $\\theta=5\\pi/6$, $r=0$. From $2\\pi/3$ to $5\\pi/6$, the curve travels from $(-3,3\\sqrt3)$ to the origin along one half of the upper-left petal.\n- From $5\\pi/6$ to $\\pi$, the radius is negative. The plotted direction is $\\theta+\\pi$. This traces the lower half of the right petal from the origin to $(6,0)$.\n\n**Example 5.** Sketch the polar circle $r=2\\sin\\theta$ for $0\\le\\theta\\le\\pi$.\n\nUse angles $0,\\pi/4,\\pi/2,3\\pi/4,\\pi$. The radii are $0,\\sqrt2,2,\\sqrt2,0$. Convert with $x=r\\cos\\theta$ and $y=r\\sin\\theta$. Mark $(0,0),(1,1),(0,2),(-1,1),(0,0)$ in that order. Multiply the polar equation by $r$ to get $x^2+y^2=2y$. Complete the square to get $x^2+(y-1)^2=1$. Draw the circle of radius 1 about $(0,1)$. Use arrows to show one counterclockwise turn.",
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
                "**Problem 1:** If $r = 3\\cos(2\\theta)$, what is $r$ when $\\theta = 0$? When $\\theta = \\pi/4$? When $\\theta = \\pi/2$?\n\n**Hint:** Evaluate $\\cos(2\\theta)$ at each angle using exact unit circle values.\n\n**Problem 2:** How many petals does $r = 6\\sin(4\\theta)$ have?\n\n**Hint:** Is $n = 4$ odd or even?\n\n**Problem 3:** A cardioid has a cusp at the origin and its farthest point on the positive $x$-axis. Which equation fits, $2 + 2\\cos(\\theta)$ or $2 - 2\\cos(\\theta)$?\n\n**Hint:** Evaluate both at $\\theta = 0$ and $\\theta = \\pi$.",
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
                "When a problem asks for a sketch, draw on paper. Show the drawing to your teacher. Write your table and explanation here.\n\n**Problem 1:** Match each equation to its graph type:\n- $r = -3\\sin(3\\theta)$\n- $r = 1 + 2\\sin(\\theta)$\n- $r = 6\\cos(4\\theta)$\n- $r = \\theta$ (for $0 \\leq \\theta \\leq 3\\pi/2$)\n\n**Problem 2:** $f(\\theta) = 6\\cos(2\\theta)$ on $[0, 2\\pi]$. If the domain is restricted to $[\\pi/2, \\pi]$, which portion of the rose remains? Sketch that portion. Mark both endpoints, the pole and the direction of travel.\n\n**Problem 3:** $f(\\theta) = 6\\sin(2\\theta)$ on $[0, 2\\pi]$. Domain restricted to $[3\\pi/4, \\pi]$. Describe which petal portion is drawn.\n\n**Hint:** Evaluate $f$ at $3\\pi/4$, $7\\pi/8$, and $\\pi$ to trace the curve.\n\n**Problem 4.** Sketch the complete polar graph of $r=4\\cos\\theta$ on $-\\pi/2\\le\\theta\\le\\pi/2$. Show a table at increments of $\\pi/4$. Mark the direction and the points where the graph meets the horizontal axis. Explain why the interval gives the full graph.",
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
                "**Exit Ticket:** Let $a>0$. The graph of $r = a\\cos(3\\theta)$ for $0 \\leq \\theta \\leq 2\\pi$ is a rose with how many petals? How does changing to $a\\sin(3\\theta)$ affect the graph?\n\n**Lesson Summary:** Use the signs and zeros of the radius to trace polar curves. For a rose with positive integer $n$, count $n$ petals for odd $n$ and $2n$ petals for even $n$. Check endpoints and interior points when the domain is restricted.",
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
