import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson2_2Slug = "2-2-linear-exponential-change";
export const lesson2_2Version = 4;

interface SeedLesson2_2Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson2_2 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson2_2Result> => {
    const now = Date.now();
    const lessonSlug = lesson2_2Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 2,
          title: "Change in Linear and Exponential Functions",
          slug: lessonSlug,
          description: "AP Precalculus Topic 2.2: Change in Linear and Exponential Functions",
          orderIndex: 2,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson2_2Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson2_2Version,
          title: "Change in Linear and Exponential Functions",
          description: "AP Precalculus Topic 2.2: Change in Linear and Exponential Functions",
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
                "A biologist tracks a rumor spreading through a prairie dog colony. On day 3, 43 animals have heard it. By day 6, 140 know. Is this population growing by a constant number each day, or by a constant percentage? How would each type of growth change your prediction for day 10?",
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
                "- **Constant rate of change**: A fixed amount added per unit of input change. Characteristic of linear functions — if $x$ increases by 1, $y$ increases by the same amount every time.\n- **Constant proportional change**: A fixed multiplier applied per unit of input change. Characteristic of exponential functions — if $x$ increases by 1, $y$ is multiplied by the same factor every time.\n- **Linear model**: A function of the form $f(x) = mx + b$ where $m$ is the slope (constant rate of change).\n- **Exponential model**: A function of the form $f(x) = a \\cdot b^x$ where $b$ is the growth/decay factor.",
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
                "Linear and exponential functions are the continuous counterparts of arithmetic and geometric sequences. The parallel structure is:\n\n| Sequence type | Continuous counterpart | Formula | What is constant? |\n|---|---|---|---|\n| Arithmetic | Linear | $f(x) = b + mx$ | Difference ($y_2 - y_1 = m \\cdot \\Delta x$) |\n| Geometric | Exponential | $f(x) = a \\cdot b^x$ | Ratio ($y_2 / y_1 = b^{\\Delta x}$) |\n\nUse equal input intervals. Constant output differences indicate a linear model. Otherwise check whether one positive factor multiplies each output to give the next. A nonzero exponential function cannot have a zero output. A table can fit neither model.\n\nTo construct a model from two data points:\n- **Linear**: Use $m = (y_2 - y_1)/(x_2 - x_1)$ and write $f(x) = m(x - x_1) + y_1$.\n- **Exponential**: Use $b^{(x_2 - x_1)} = y_2 / y_1$ to solve for $b$, then write $f(x) = y_1 \\cdot b^{(x - x_1)}$.",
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
                "**Example 1:** A theater adds a constant number of seats per row. Row 5 has 31 seats; row 11 has 49 seats. How many seats in row 25?\n\n**Solution:**\nThis is an arithmetic sequence (linear model).\n$$d = \\frac{49 - 31}{11 - 5} = \\frac{18}{6} = 3 \\text{ seats per row}$$\n$$a_{25} = 31 + 3(25 - 5) = 31 + 60 = 91 \\text{ seats}$$\n\n**Example 2:** A rumor reaches 43 people on day 3 and 140 people on day 6. Model with a geometric sequence and predict day 10.\n\n**Solution:**\n$$r^3 = \\frac{140}{43} \\implies r = \\left(\\frac{140}{43}\\right)^{1/3} \\approx 1.482$$\n$$g_{10} = 43 \\cdot r^{(10-3)} = 43 \\cdot \\left(\\frac{140}{43}\\right)^{7/3} \\approx 676 \\text{ people}$$\n\n**Example 3:** The first sequence starts at 2 and adds 6 at each step. The second starts at 2 and multiplies by 4. Both start at index 0. Construct functions on the real numbers that agree with the sequences. Compare the functions.\n\n**Solution:** After $n$ steps, the terms are $2+6n$ and $2(4)^n$. Use $L(x)=2+6x$ and $E(x)=2(4)^x$ for real $x$. The positive base permits real exponents. For every nonnegative integer $n$, the rules give the original terms. Both functions increase. Both pass through $(0,2)$ and $(1,8)$. On each unit interval, the line adds 6 and the exponential multiplies by 4. At $x=2$ the outputs are 14 and 32. Between indices 0 and 1, the functions also differ. At $x=0.5$, the line gives 5 and the exponential gives $2\\sqrt{4}=4$.",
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
                "**Problem 1:** Determine if each data set is linear, exponential, or neither.\n\na) $x$: 0, 3, 6, 9, 12. $f(x)$: 7, 5, 3, 1, -1\n\nb) $x$: 1, 2, 3, 4, 5. $g(x)$: 0, 1, 4, 9, 16\n\nc) $x$: 0, 2, 4, 6, 8. $h(x)$: 1, 2, 4, 8, 16\n\n**Hint:** Compare differences for equal input steps. Then check for a common positive factor. Avoid division by zero.\n\n**Problem 2:** A meme is viewed by 2,500 people at hour 3 and 20,000 at hour 6. Using a geometric model, how many people will have viewed it by hour 10?\n\n**Hint:** Find $r^3 = 20000/2500 = 8$, so $r = 2$. Then $g_{10} = 2500 \\cdot 2^7$.\n\n**Problem 3:** Two sequences start at index 0. One starts at 8 and adds 2. The other starts at 8 and halves each term. Extend both to functions of a real input. Check index 1. Compare their directions and their changes over equal intervals.\n\n**Hint:** Write each term in terms of its index. Which rule uses the index as an exponent?",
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
                "**Problem 1:** Classify as linear, exponential, or neither:\n\na) $x$: 0, 2, 4, 6, 8. $f(x)$: 1/2, 2, 8, 32, 128\n\nb) $x$: 1, 2, 3, 4, 5. $g(x)$: -1, 0, 2, 5, 9\n\nc) $x$: 10, 20, 30, 40, 50. $h(x)$: 100, 50, 25, 12.5, 6.25\n\n**Problem 2:** Airport flights are modeled by an arithmetic sequence. At 5 AM (hour 5), 11,750 passengers have been processed. At 11 AM, 22,250 have been processed. Predict passengers processed by 6 PM (hour 18).\n\n**Problem 3:** Bald eagle nesting pairs: 417 pairs in 1963 (year 0) and 71,400 pairs in 2019 (year 56). Using a geometric model, estimate nesting pairs in the year 2000.\n\n**Problem 4:** At indices $0,1,2$, an arithmetic sequence has terms $6,12,18$. A geometric sequence has terms $3,27,243$. Construct a linear function $L$ and an exponential function $G$ for all real inputs that match the respective sequences. Check the three terms. Evaluate both functions halfway between indices 1 and 2. Describe one similarity and one difference in how the functions change over equal input steps. Show your work to your teacher.",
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
                "**Exit Ticket:** At $x=1,4,7,10$ the outputs are $81,27,9,3$. Is the pattern linear, exponential or neither? Use the input intervals and the output changes to justify your answer.\n\n**Lesson Summary:** For equal input steps, a linear model adds a constant and an exponential model multiplies by a positive factor. Two points with distinct inputs and different positive outputs fit both models. Use the context or additional data to choose a model.",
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
