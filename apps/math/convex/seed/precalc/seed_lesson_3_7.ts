import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson3_7Slug = "3-7-sinusoidal-modeling";
export const lesson3_7Version = 3;

interface SeedLesson3_7Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson3_7 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson3_7Result> => {
    const now = Date.now();
    const lessonSlug = lesson3_7Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 3,
          title: "Sinusoidal Function Context and Data Modeling",
          slug: lessonSlug,
          description: "AP Precalculus Topic 3.7: Sinusoidal Function Context and Data Modeling",
          orderIndex: 7,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson3_7Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson3_7Version,
          title: "Sinusoidal Function Context and Data Modeling",
          description: "AP Precalculus Topic 3.7: Sinusoidal Function Context and Data Modeling",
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
                "Average monthly temperatures in a city are given:\n\n| Month | 1 | 3 | 5 | 7 | 9 | 11 |\n|---|---|---|---|---|---|---|\n| Temp (°F) | 38 | 48 | 65 | 78 | 72 | 52 |\n\nAssume that the least positive period of the temperature pattern is 12 months. Can you fit a sinusoidal function to this data? What would the amplitude, period, and midline tell you about the climate?",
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
                "- **Four Representations Framework**: Constructing models by connecting information given verbally, graphically, numerically, and algebraically to the properties of a sinusoidal graph.\n- **Sinusoidal regression**: A calculator or computational method that fits a sinusoidal function to a data set by adjusting amplitude, period, phase shift, and midline.\n- **Contextual parameters**: In a real-world model, each parameter has a physical meaning — amplitude describes the size of variation, period describes the cycle time, midline describes the average value, and phase shift describes where the cycle begins.",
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
                'To build a sinusoidal model from context, translate the given information into the four parameters of $h(t) = a\\sin(bt + c) + d$:\n\n1. **Amplitude.** Choose $a>0$ for this model. If the maximum is $M$ and minimum is $m$, then $a = (M - m)/2$.\n2. **Period $P$**: The time for one full cycle. Then $b = 2\\pi/P$.\n3. **Midline $d$**: The average value. $d = (M + m)/2$.\n4. **Phase shift.** The horizontal shift is $-c/b$. Use the starting position to choose $c$. If $t = 0$ corresponds to a maximum, use cosine; if it corresponds to the midline going up, use sine.\n\n**From verbal descriptions:** Extract the rotation rate, radius, center height, and starting position. For example: "A yo-yo on a 30-inch string completes 20 rotations in 5 seconds" gives amplitude $30$, period $5/20 = 1/4$ second, and $b = 2\\pi/(1/4) = 8\\pi$.\n\n**From numerical data:** Use sinusoidal regression to fit a curve. If the period is known, fix it before fitting the other parameters. Read the parameters from the regression equation.\n\n**From analytical descriptions:** Interpret existing equations. For $T(m) = 25.7\\sin(\\pi(m - 4)/6) + 61.2$, the maximum temperature is $61.2 + 25.7 = 86.9°F$ and the minimum is $61.2 - 25.7 = 35.5°F$.',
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
                "**Example 1:** A gear has a point $P$ that is 6 inches from the center, starts directly below at $t = 0$, the lowest point is 4 inches above a surface, the gear turns clockwise at constant speed, and completes one revolution in 2 seconds. Write $h(t)$.\n\n**Solution:** Amplitude $a = 6$. Period $P = 2$, so $b = \\pi$. Midline: center is $4 + 6 = 10$ inches above the surface (bottom clearance plus radius). Starting directly below means the initial value is a minimum: $h(t) = -6\\cos(\\pi t) + 10$.\n\n**Example 2:** The model $T(m) = 25.7\\sin(\\pi(m - 4)/6) + 61.2$ gives monthly temperature. Find the maximum temperature and the month it occurs.\n\n**Solution:** Maximum = $61.2 + 25.7 = 86.9°F$. The maximum of sine occurs when the argument equals $\\pi/2$: $\\pi(m - 4)/6 = \\pi/2$ → $m - 4 = 3$ → $m = 7$ (July).\n\n**Example 3:** A table gives nighttime hours $N(t)$ at $t = 1, 3, 4, 6, 7, 8, 11, 12$ with values $11.4, 9.7, 8.2, 5.2, 5.0, 6.2, 10.5, 11.3$. Here $t$ is the month number. Use a sinusoidal regression with a 12-month period to predict $N(6)$.\n\n**Solution:** Fix $b=2\\pi/12=\\pi/6$ radians per month. A least squares fit with this period gives the following model with rounded coefficients.\n\n$$N(t)\\approx3.209\\cos\\left(\\frac{\\pi}{6}(t-0.729)\\right)+8.413$$\n\nSubstitute $t=6$. The model predicts about $5.43$ hours using these coefficients. The observed value is $5.2$ hours. The residual is about $-0.23$ hour.",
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
                "**Problem 1:** A point on the rim of a wheel is 10 feet from the center. The wheel completes 4 rotations in 8 seconds at constant speed. Measure horizontal position from the center in feet, positive to the right. Write a sinusoidal function for the $x$-coordinate if $t = 0$ corresponds to the point being at its rightmost position.\n\n**Hint:** Period = $8/4 = 2$ seconds, $b = \\pi$, amplitude = $10$. Rightmost at $t = 0$ means maximum — use cosine.\n\n**Problem 2:** A clock's minute hand is modeled by $h(t) = a\\sin(bt + c) + d$ with a maximum at $(0, 70)$ and minimum at $(30, 52)$. Use $a>0$. Find $a$ and $d$.\n\n**Hint:** $a = (70 - 52)/2 = 9$, $d = (70 + 52)/2 = 61$.\n\n**Problem 3:** For month numbers $m=1$ through $12$, January is month 1. In the temperature model $T(m) = 25.7\\sin(\\pi(m - 4)/6) + 61.2$, what is the minimum temperature in degrees Fahrenheit and in which month does it occur?\n\n**Hint:** Minimum = $61.2 - 25.7$. The minimum of sine occurs when the argument equals $-\\pi/2$.",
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
                "**Problem 1:** A pencil sharpener handle is 2 inches from the center, turns at a constant 2 rotations per second, starts directly below at $t = 0$, and the center is 3 inches above the surface. Write $h(t) = a\\sin(bt + c) + d$ for the height in inches at time $t$ in seconds.\n\n**Problem 2:** San Diego daylight hours follow $D(t) = 2.715\\cos(0.017(t - 172)) + 12.250$ where $1\\le t\\le365$ counts days from the start of the year. Find the maximum and minimum daylight hours and the approximate days they occur.\n\n**Problem 3:** A data table gives values $F(1) = 11.4$, $F(3) = 9.7$, $F(6) = 5.2$, $F(8) = 6.2$, $F(11) = 10.5$. Test the candidate model $F(t)\\approx 3.2\\cos(0.52(t-1))+8.3$. What do $3.2$, $0.52$ and $8.3$ represent? Compare the prediction at $t=1$ with the observation.",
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
                "**Exit Ticket:** A spinner has radius 10 feet. It completes 4 rotations in 8 seconds at constant speed in a vertical plane. Write a sinusoidal function for the height above ground if the center is 15 feet up and $t = 0$ is the highest point.\n\n**Lesson Summary:** Sinusoidal modeling requires connecting four representations — verbal, graphical, numerical, and algebraic — to the four parameters $a$, $b$, $c$, $d$. In context, amplitude describes variation size, period describes cycle time, midline describes the average, and phase shift describes where the cycle begins. A suitable phase shift lets you use either sine or cosine.",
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
