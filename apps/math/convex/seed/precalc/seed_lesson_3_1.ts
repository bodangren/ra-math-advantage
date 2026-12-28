import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const periodicSlug = "3-1-periodic-phenomena";
export const periodicVersion = 5;

interface SeedLesson3_1Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson3_1 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson3_1Result> => {
    const now = Date.now();
    const lessonSlug = periodicSlug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 3,
          title: "Periodic Phenomena",
          slug: lessonSlug,
          description: "AP Precalculus Topic 3.1: Periodic Phenomena",
          orderIndex: 1,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", periodicVersion),
      )
      .unique();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: periodicVersion,
          title: "Periodic Phenomena and Repeated Cycles",
          description: "AP Precalculus Topic 3.1: Periodic Phenomena",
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
                "A large clock is mounted on a wall. The minute hand is 8 inches long, and the center of the clock is 120 inches above the floor. At time $t = 0$ minutes, the tip of the minute hand points directly upward. Now suppose the clock runs at double speed, so the hand completes one full rotation every 30 minutes.\n\nAs the hand spins, the height $h(t)$ of the tip above the floor goes up and down repeatedly. Sketch what you think the graph of $h(t)$ looks like for two full rotations. Does the graph repeat? How do you know?",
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
                "- **Periodic relationship**: A relationship between two variables that occurs when the output values demonstrate a repeating pattern over successive equal-length intervals.\n- **Period**: The length of the input values over which the function completes one full cycle. If $f$ is periodic with period $P$, then $f(x) = f(x + P)$ for all $x$.\n- **Cycle**: One complete repetition of the pattern within a periodic function.\n\nA periodic function starts with a basic pattern and translates that pattern repeatedly over its domain. The defining property is $f(x) = f(x - P)$ for all values of $x$.",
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
                "A function is **periodic** if its output values repeat at regular intervals. The distance over which one full repetition occurs is the **period** $P$. For any periodic function $f$ with period $P$:\n\n$$f(x) = f(x + P) = f(x - P) = f(x + kP)$$\n\nfor any integer $k$. This means you can evaluate a periodic function at any input by shifting the input by multiples of the period until it falls within a known interval.\n\nTo find the least period, look for the smallest positive horizontal shift that repeats the whole graph. Two equal outputs alone do not establish a period.\n\n**How the slope changes.** A graph can rise or fall at a changing rate. Use the clock from Explore. The tip starts at the top, 128 inches above the floor. Each quarter turn takes 7.5 minutes.\n\n| Quarter turn | Height in inches | Motion | Slope | Graph |\n|---|---|---|---|---|\n| First | 128 to 120 | Falls faster | Decreases | Concave down |\n| Second | 120 to 112 | Falls more slowly | Increases | Concave up |\n| Third | 112 to 120 | Rises faster | Increases | Concave up |\n| Fourth | 120 to 128 | Rises more slowly | Decreases | Concave down |\n\nIn the first quarter turn, the slope starts at 0 and becomes more negative. A more negative number is smaller, so the slope decreases.\n\nPeriodic functions model real-world cyclical phenomena: rotating objects, oscillating motion, seasonal temperature variation, tidal patterns, and sound waves.",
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
                "**Example 1:** The function $g$ is periodic. On $[0, 6]$, its graph consists of line segments joining $(0, 2), (3, 8), (6, 2)$ in order. What is the least possible period?\n\n**Solution:** The first positive input with $g(x) = g(0) = 2$ is $6$. Repeating these segments every 6 units gives a periodic graph. Thus the least possible period is $6$.\n\n**Example 2:** Using $g$ from Example 1 with period 6, find $g(14)$, $g(72)$, and $g(-17)$.\n\n**Solution:**\n- The first segment has slope $(8 - 2)/3 = 2$. Since $14 - 12 = 2$, $g(14) = g(2) = 6$.\n- $g(72)$: $72 = 12 \\times 6$, so $g(72) = g(0) = 2$.\n- Since $-17 + 18 = 1$, $g(-17) = g(1) = 4$.\n\n**Example 3:** The function $h$ is periodic with period 5. Values are given: $h(1) = -2$, $h(3) = 0$, $h(4) = 3$, $h(7) = 2$. Find $h(-2)$ and $h(h(9))$.\n\n**Solution:**\n- $h(-2)$: $-2 + 5 = 3$, so $h(-2) = h(3) = 0$.\n- $h(h(9))$: First find $h(9)$. Since $9 - 5 = 4$, $h(9) = h(4) = 3$. Then $h(3) = 0$. So $h(h(9)) = 0$.\n\n**Example 4:** A tank holds 2 liters of water. It fills at a constant rate to 8 liters in 2 minutes. It then drains at a constant rate to 2 liters in 4 minutes. The cycle repeats. Sketch the volume for the first 12 minutes.\n\n**Solution:** Plot time in minutes on the horizontal axis and volume in liters on the vertical axis.\nStart at $(0,2)$. The first peak is $(2,8)$. Draining takes 4 more minutes, so the first cycle ends at $(6,2)$.\nThe period is $2+4=6$ minutes. Add 6 to each time to repeat the cycle.\nJoin $(0,2),(2,8),(6,2),(8,8),(12,2)$ with straight segments. Each rate is constant. The shorter filling time gives a steeper segment.\n\n![The volume rises from 2 to 8 liters in 2 minutes. It falls to 2 liters in the next 4 minutes. The same pattern repeats from minute 6 to minute 12.](/periodic-tank.svg)",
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
                "**Problem 1:** The function $f$ has period 4. Draw one cycle by joining $(0, 1), (1, 4), (3, -2), (4, 1)$ in order with line segments. Extend the graph one period to the left and one period to the right.\n\n**Hint:** Copy the shape of the graph on $[0, 4]$ and paste it on $[4, 8]$ and $[-4, 0]$.\n\n**Problem 2:** Using the periodic function $g$ with period 8, and the table: $g(2) = 5$, $g(5) = -3$, $g(7) = 1$. Find $g(18)$, $g(-6)$, and $g(g(10))$.\n\n**Hint:** Reduce each input by subtracting multiples of 8. For $g(g(10))$, evaluate the inner $g(10)$ first by reducing to $g(2)$.\n\n**Problem 3:** A periodic function $p$ has period 6 and $p(3) = 11$. Find $p(21)$ and $p(-9)$.\n\n**Hint:** Use $p(x) = p(x - kP)$ with $k$ chosen so the result lands on a known input.\n\n**Problem 4:** A lift starts 1 meter above the floor. It rises at constant speed to 7 meters in 3 seconds. It stops for 2 seconds. It returns at constant speed to its starting height in 1 second. It repeats this motion. Sketch two cycles of height against time. Label each change in motion.\n\n**Hint:** Add the time for each stage to the previous time. What slope represents the stop?",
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
                "**Problem 1:** One complete cycle of $q$ consists of line segments joining $(0, 0), (3, 9), (5, 12), (10, 0)$ in order. Sketch the cycle. State the period. Find $q(25)$, $q(-5)$ and $q(33)$.\n\n**Problem 2:** The function $w$ has period 7. Its values include $w(1) = 4$, $w(3) = -2$, $w(4) = 9$, $w(5) = 6$ and $w(6) = 1$. Find $w(15)$, $w(-3)$, $w(w(8))$ and $w(7k + 3)$ for any integer $k$.\n\n**Problem 3 (FRQ 3 Model):** A toy car travels at constant speed on a circular track. The center of the track is 20 inches from a straight wall. Let $d(t)$ be the distance from the car to the wall in inches after $t$ seconds. The car starts at the wall and completes each lap in 8 seconds. The maximum distance is 40 inches.\n\n**Part (A)** Sketch one period. Label points F, G, J, K and P at times $0, 2, 4, 6, 8$ seconds in that order. Give the coordinates $(t, d(t))$ of each point.\n\n**Part (B)** Between G and J, is $d$ positive or negative? Is it increasing or decreasing?\n\nShow your graph and your explanation for Problem 3 to your teacher.",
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
                "**Exit Ticket:** The function $f$ is periodic with period 6 and $f(2) = 5$. Find $f(14)$ and $f(-4)$.\n\n**Lesson Summary:** Periodic functions repeat their output pattern at regular intervals. The period $P$ is the minimum distance for one full cycle, and the key property $f(x) = f(x + P)$ lets you evaluate at any input by shifting to a known interval. Real-world rotating, oscillating, and seasonal phenomena are all modeled by periodic functions.",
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
