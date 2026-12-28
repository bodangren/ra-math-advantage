import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson3_6Slug = "3-6-sinusoidal-applications";
export const lesson3_6Version = 4;

interface SeedLesson3_6Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson3_6 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson3_6Result> => {
    const now = Date.now();
    const lessonSlug = lesson3_6Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 3,
          title: "Sinusoidal Function Transformations",
          slug: lessonSlug,
          description: "AP Precalculus Topic 3.6: Sinusoidal Function Transformations",
          orderIndex: 6,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson3_6Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson3_6Version,
          title: "Sinusoidal Function Transformations",
          description: "AP Precalculus Topic 3.6: Sinusoidal Function Transformations",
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
                "Start with $f(\\theta) = \\sin \\theta$. What happens when you change the equation to $g(\\theta) = 3\\sin(2\\theta) + 1$? The graph still looks like a wave, but it is taller, narrower, and shifted upward. How do the numbers $3$, $2$, and $1$ control the shape?\n\nEvery sinusoidal function can be written in the form $h(t) = a\\sin(bt + c) + d$. Each constant — $a$, $b$, $c$, $d$ — performs a specific transformation on the parent sine function.",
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
                "- **Vertical dilation**: Stretching or compressing the graph vertically by a factor of $|a|$. Controls the amplitude.\n- **Horizontal dilation**: Stretching or compressing the graph horizontally by a factor of $1/|b|$. Controls the period.\n- **Phase shift**: A horizontal translation of the graph. For $h(t) = a\\sin(bt + c) + d$, the phase shift is $-c/b$ units.\n- **Vertical translation**: Shifting the graph up or down by $d$ units. Controls the midline.\n- **General sinusoidal form**: $h(t) = a\\sin(bt + c) + d$ (or equivalently with cosine).",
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
                "Use $h(t)=a\\sin(bt+c)+d$ with $a\\ne0$ and $b\\ne0$. The amplitude is $|a|$. The period is $2\\pi/|b|$. The midline is $y=d$. The horizontal shift is $-c/b$.\n\n**Read the graph from an equation.**\n\n- A negative $a$ reflects the graph across its midline.\n- If $b$ is negative, use $\\sin(-u)=-\\sin u$ or $\\cos(-u)=\\cos u$ to make it positive. For example, $2\\sin(-3t)=-2\\sin(3t)$.\n- To find the horizontal shift, factor $b$ from $bt+c$.\n\nFor example, graph $y=-3\\sin(2t-\\pi/3)+1$. Factor the argument: $2t-\\pi/3=2(t-\\pi/6)$. The amplitude is 3. The period is $2\\pi/2=\\pi$. The midline is $y=1$. The graph shifts right by $\\pi/6$. Start at $(\\pi/6,1)$ on the midline. Here $a$ is negative, so the graph falls first. One quarter period later, it reaches its minimum at $(5\\pi/12,-2)$.\n\n**Write an equation from a graph.** To construct one model, choose $a>0$ and $b>0$.\n\n1. Find the maximum $M$ and minimum $m$. Use $a=(M-m)/2$ and $d=(M+m)/2$.\n2. Use the distance between consecutive maxima for the period $P$. Equivalently, double the distance from a maximum to the next minimum.\n3. Use $b=2\\pi/P$. For a maximum at $t=t_0$, choose $c=\\pi/2-bt_0$. This makes the sine equal to 1 at $t_0$.\n4. Check the model at the given times. When five points mark consecutive quarter cycles, the first and last are one period apart.\n\nA cosine model can also start at a maximum. Use $\\cos u=\\sin(u+\\pi/2)$ to convert it to sine form.",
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
                "**Example 1:** A sinusoidal function $h$ has a maximum at $(\\pi, 6)$ and the next minimum at $(3\\pi/2, -4)$. Find $h(t) = a\\sin(bt + c) + d$.\n\n**Solution:**\n- $a = (6 - (-4))/2 = 5$, $d = (6 + (-4))/2 = 1$\n- Period = $2(3\\pi/2 - \\pi) = \\pi$, so $b = 2\\pi/\\pi = 2$\n- Maximum at $t = \\pi$: $\\sin(2\\pi + c) = 1$ → $c = \\pi/2 - 2\\pi = -3\\pi/2$\n- $h(t) = 5\\sin(2t - 3\\pi/2) + 1$\n\n**Example 2:** Five consecutive quarter-cycle points start at a maximum. $F(2, 16)$, $G(5, 11)$, $J(8, 6)$, $K(11, 11)$, $P(14, 16)$. Find $h(t) = a\\sin(bt + c) + d$.\n\n**Solution:**\n- $a = (16 - 6)/2 = 5$, $d = (16 + 6)/2 = 11$\n- F and P are consecutive maxima. The period is $14-2=12$, so $b=2\\pi/12=\\pi/6$.\n- F is a maximum at $t=2$. A cosine model is $h(t)=5\\cos(\\pi(t-2)/6)+11$.\n- In the requested sine form, $h(t)=5\\sin(\\pi t/6+\\pi/6)+11$.\n- The model gives $16,11,6,11,16$ at the five stated times.\n\n**Example 3:** Describe the graph of $f(\\theta) = 3\\sin(2\\theta) - 1$?\n\n**Solution:** Amplitude $3$, period $\\pi$, midline $y = -1$. The graph oscillates between $2$ and $-4$ with one cycle every $\\pi$ units.",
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
                "**Problem 1:** Given $k(x) = 5\\cos(2x) + 1$, find the amplitude, period, and midline. Verify by checking the maximum and minimum values.\n\n**Hint:** Amplitude = $5$, period = $\\pi$, midline = $y = 1$. Max = $5 + 1 = 6$, min = $-5 + 1 = -4$.\n\n**Problem 2:** Five consecutive quarter-cycle points start at a maximum. $F(0, 10)$, $G(3, 5)$, $J(6, 0)$, $K(9, 5)$, $P(12, 10)$. Find $h(t) = a\\sin(bt + c) + d$.\n\n**Hint:** $a = 5$, $d = 5$, period = $12$, $b = \\pi/6$. Start at max — consider using cosine, or find $c$ for sine.\n\n**Problem 3:** A sinusoidal function has a minimum at $t = 0$ with value $2$ and its next maximum at $t = \\pi$ with value $10$. Write one equation using cosine.\n\n**Hint:** Since it starts at a minimum, use $-a\\cos(bt) + d$. $a = 4$, $d = 6$, period = $2\\pi$.",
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
                "**Problem 1:** Each set lists five consecutive quarter-cycle points starting at a maximum. For each set, find $h(t) = a\\sin(bt + c) + d$:\n- (a) $F(0, 12), G(5, 9), J(10, 6), K(15, 9), P(20, 12)$\n- (b) $F(\\pi/2, 6), G(3\\pi/4, 1), J(\\pi, -4), K(5\\pi/4, 1), P(3\\pi/2, 6)$\n\n**Problem 2:** Write the equation for a sinusoidal function with amplitude $4$, period $6\\pi$, midline $y = -3$, that starts at a maximum at $t = 0$.\n\n**Problem 3:** San Diego daylight hours can be modeled by $D(t) = 2.715\\cos(0.017(t - c)) + 12.250$. Here $t$ counts days and $c$ is the day of maximum daylight. What do the numbers $2.715$, $0.017$, and $12.250$ represent in context?",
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
                "**Exit Ticket:** Five consecutive quarter-cycle points start at a minimum. They are $F(1,2)$, $G(3,6)$, $J(5,10)$, $K(7,6)$ and $P(9,2)$. Find $h(t)=a\\sin(bt+c)+d$. Check the first and last values.\n\n**Lesson Summary:** The general sinusoidal form $h(t) = a\\sin(bt + c) + d$ captures every possible transformation of the sine function. The amplitude is $|a|$, the period is $2\\pi/|b|$, the midline is $y = d$, and the phase shift is $-c/b$. To determine these from five labeled points, extract $a$ and $d$ from the max/min, $b$ from the period, and $c$ from the location of the first maximum or minimum.",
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
