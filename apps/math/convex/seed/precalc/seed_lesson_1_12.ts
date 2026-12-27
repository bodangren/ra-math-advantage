import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const transformationsSlug = "1-12-transformations-of-functions";
export const transformationsVersion = 3;

interface SeedLesson1_12Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson1_12 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson1_12Result> => {
    const now = Date.now();
    const lessonSlug = transformationsSlug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 1,
          title: "Transformations of Functions",
          slug: lessonSlug,
          description: "AP Precalculus Topic 1.12: Transformations of Functions",
          orderIndex: 12,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", transformationsVersion),
      )
      .unique();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: transformationsVersion,
          title: "Transformations of Functions and Intervals",
          description: "AP Precalculus Topic 1.12: Transformations of Functions",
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
                "Let $f(3) = 5$ and $f(5) = -2$. Find $g(3)$ for $g(x) = 2f(x) - 1$. Then find $h(3)$ for $h(x) = f(x + 2)$. Explain which input to $f$ you use in each case.",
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
                "- **Vertical translation** — $g(x) = f(x) + k$ shifts the graph up $k$ units (down if $k < 0$).\n- **Horizontal translation** — $g(x) = f(x + h)$ shifts the graph left $h$ units (right if $h < 0$).\n- **Vertical dilation** — For $a \\ne 0$, $g(x) = a · f(x)$ scales vertical distances by $|a|$.\n- **Horizontal dilation** — For $b \\ne 0$, $g(x) = f(bx)$ scales horizontal distances by $|1/b|$.\n- **Reflection** — If $a < 0$, reflect over the x-axis. If $b < 0$, reflect over the y-axis.",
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
                "$g(x) = f(x) + k$ produces a vertical translation of $k$ units. $g(x) = f(x + h)$ produces a horizontal translation of $-h$ units.\n\n$g(x) = a · f(x)$ produces a vertical dilation by $|a|$. If $a < 0$, reflect over the x-axis. $g(x) = f(bx)$ produces a horizontal dilation by $|1/b|$. If $b < 0$, reflect over the y-axis.\n\nA horizontal translation shifts the domain. A vertical translation shifts the range. A horizontal dilation scales the domain. A vertical dilation scales the range.\n\n### Transformation Order\n\nUse $g(x) = a · f(bx + c) + d$ with $b \\ne 0$.\n\n1. Subtract $c$ from each original input. Then divide by $b$.\n2. Multiply each original output by $a$. Then add $d$.\n\n### Mapping Points\n\nA point $(p, q)$ on $f$ maps to $(p/b - c/b, aq + d)$ on $g$.",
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
                "**Example 1:** Let $g(x) = 2f(x - 1) + 3$. The domain of $f$ is $[-4, 6]$ and its range is $[-2, 5]$. Also, $f(-1) = 1$ and $f(4) = 2$.\n\n- The domain of $g$ is $[-3, 7]$ because $-4 \\le x - 1 \\le 6$.\n- The range of $g$ is $[-1, 13]$ because $2(-2) + 3 = -1$ and $2(5) + 3 = 13$.\n- **Point mapping:** $(4, 2)$ on $f$ → $(4 + 1, 2 · 2 + 3) = (5, 7)$ on $g$.\n- At $x = 0$, $g(0) = 2f(-1) + 3 = 2(1) + 3 = 5$.\n\n**Example 2:** $f(x) = -2(x + 3)²(x - 1)$. Let $g(x) = f(-x)$.\n\n$g(x) = -2(-x + 3)²(-x - 1)$.\n\nZeros: $-x + 3 = 0$ gives $x = 3$; $-x - 1 = 0$ gives $x = -1$.\n\n**Example 3:** $p$ is cubic with table: $p(-2) = 1, p(0) = -1, p(2) = 0, p(4) = 3, p(6) = 7$. Let $m(x) = -3p(x + 4)$.\n\n- Zero of $m$: $p(x + 4) = 0$ when $x + 4 = 2$, so $x = -2$.\n- Average rate of change of $m$ over $[0, 2]$: $m(0) = -3p(4) = -9$, $m(2) = -3p(6) = -21$. AROC = $(-21 - (-9)) / (2 - 0) = -6$.",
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
                "**Problem 1:** The function $f$ has domain $[-6, 9]$ and range $[-8, 10]$. Find the domain and range of $q(x) = 4 - 2f(5 - x)$.\n*Hint:* Solve $-6 \\le 5 - x \\le 9$. Apply $4 - 2y$ to both endpoints of the range. Put the results in increasing order.\n\n**Problem 2:** Let $g(x) = 2f(x/2) - 3$. Given the table $f(-5) = 7, f(0) = 2, f(5) = -1$, find $g(-10)$ and $g(0)$.\n*Hint:* $g(-10) = 2f(-10/2) - 3 = 2f(-5) - 3$.\n\n**Problem 3:** Describe the transformation from $f$ to $g$ if $g(x) = -f(2x + 4) + 1$.\n*Hint:* Solve $2x + 4 = p$ to get $x = p/2 - 2$. Halve the horizontal coordinates before you shift left 2 units. What happens to the vertical coordinates?",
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
                "**Problem 1:** If $f$ has domain $[-3, 5]$ and range $[0, 8]$, find the domain and range of $g(x) = -2f(x - 1) + 3$.\n\n**Problem 2:** The graph of $f$ has a line segment from $(-4,0)$ to $(-2,0)$, the upper semicircle $y=\\sqrt{4-x^2}$ for $-2\\le x\\le2$, and a line segment from $(2,0)$ to $(3,2)$. Sketch $g(x) = \\frac{1}{2}f(x + 2) + 5$ by mapping key points.\n\n**Problem 3:** Which equation transforms $f$ to $g$ if $g$ is $f$ shifted right 2 and down 1? Options: $g(x) = f(x - 2) - 1$, $f(x + 2) - 1$, $f(x - 2) + 1$, $f(x + 2) + 1$.",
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
                "**Exit Ticket:** The function $f$ has domain $[-4, 8]$ and range $[-1, 5]$. Find the domain and range of $g(x) = 3f(2x + 4) - 2$.\n\n**Lesson Summary:** Transformations shift, stretch, compress, and reflect function graphs. Horizontal transformations act on the input (inside the function); vertical transformations act on the output (outside). Always track how domain and range change, and map key points to verify your transformed graph.",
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
