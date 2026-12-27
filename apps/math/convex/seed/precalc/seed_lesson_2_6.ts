import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

interface SeedLesson2_6Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson2_6 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson2_6Result> => {
    const now = Date.now();
    const lessonSlug = "2-6-model-validation";

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 2,
          title: "Competing Function Model Validation",
          slug: lessonSlug,
          description: "AP Precalculus Topic 2.6: Competing Function Model Validation",
          orderIndex: 6,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) => q.eq("lessonId", lessonId).eq("version", 2))
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: 2,
          title: "Competing Function Model Validation",
          description: "AP Precalculus Topic 2.6: Competing Function Model Validation",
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
                "A patch of plants covers 8, 12, and 18 square meters in three weekly surveys. Does it gain a fixed area each week? Does it grow by a fixed percentage? How could a fourth survey help you decide?",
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
                "- A **model** predicts an output from an input.\n- A **regression** uses a set of observations to fit a model. The fitted curve can miss individual points.\n- A **residual** is the actual output minus the prediction, $r=y-\\hat y$. A positive residual means the model underestimates the output. A negative residual means it overestimates the output.\n- The **absolute error** $|r|$ gives the size of the difference in the output units.\n- A **residual plot** places the input on the horizontal axis and the residual on the vertical axis.",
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
                "**Construct competing models.** Use equal input steps to compare first differences, second differences, and ratios. Nearly constant first differences suggest a line. Nearly constant nonzero second differences suggest a quadratic. A nearly constant positive ratio other than 1 suggests an exponential model.\n\nSeveral models can fit a short set of measurements. For this lesson, use the first three inputs, $0,1,2$. Fit the line and the exponential curve through the two endpoints. Fit the quadratic through all three points. Save the later measurements to check the predictions.\n\n**Validate the models.** Plot $(x,r)$ for each model. Draw a reference line at $r=0$. Look for intervals where the predictions are consistently high or low. Small residuals with no clear pattern around zero support a model. A curved pattern suggests that the model misses a trend. It cannot identify a unique replacement.\n\nUse the same subtraction for a regression. For example, a linear regression predicts a mass of 5.6 kg. The measured mass is 5.5 kg. The residual is $5.5-5.6=-0.1$ kg. The model overestimates the mass by 0.1 kg.\n\n**Check the context.** A model that slightly overestimates the amount of paint for a mural leaves spare paint. An underestimate can cause a shortage.",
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
                "**Example 1:** Construct linear, quadratic, and exponential models for the plant patch.\n\nAt weeks $x=0,1,2,3,4,5,6$, the measured areas in square meters are 8, 12, 18, 27.2, 40.4, 60.6, 91.3. Use weeks 0 through 2 to build the models.\n\n- The line through $(0,8)$ and $(2,18)$ has slope $(18-8)/2=5$. Thus $L(x)=8+5x$.\n- Write $Q(x)=8+bx+ax^2$. The other points give $b+a=4$ and $2b+4a=10$. Subtract twice the first equation from the second. Then $2a=2$, so $a=1$ and $b=3$. Thus $Q(x)=8+3x+x^2$.\n- Write $E(x)=8k^x$. Since $8k^2=18$, the positive factor is $k=\\sqrt{18/8}=1.5$. Thus $E(x)=8(1.5)^x$.\n\nThe line predicts 13 at week 1. Both curves predict 12. Use the later measurements to compare them.\n\n**Example 2:** Validate the three models on weeks 3 through 6.\n\nAt week 3, $E(3)=27$. The residual is $27.2-27=0.2$ square meters. Repeat the subtraction for each model and week.\n\n| Model | Week 3 | Week 4 | Week 5 | Week 6 |\n|---|---:|---:|---:|---:|\n| $L$ | 4.2 | 12.4 | 27.6 | 53.3 |\n| $Q$ | 1.2 | 4.4 | 12.6 | 29.3 |\n| $E$ | 0.2 | -0.1 | -0.15 | 0.175 |\n\nPlot the week against each residual. For $E$, the points are $(3,0.2)$, $(4,-0.1)$, $(5,-0.15)$, and $(6,0.175)$. The other models underestimate the area by increasing amounts. The exponential model has the smallest absolute error each week. Its predictions are within 0.2 square meters of the measurements. Use it for this interval. Space limits can slow growth later.",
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
                "**Problem 1:** Construct linear, quadratic, and exponential models for a garden bed. At stages $x=0,1,2,3,4,5,6$, its areas in square meters are 4, 6, 9, 13.2, 18.1, 23.8, 31.1. Use stages 0 and 2 for the line and the exponential model. Use stages 0, 1, and 2 for the quadratic. Show how you found each coefficient.\n\n**Hint:** Start each model at 4. Divide the total change by 2 for the slope. For the exponential model, solve for the positive factor over one stage. Use both remaining points to solve for the quadratic coefficients.\n\n**Problem 2:** Validate each model. Compute and plot the residuals at stages 3 through 6. Compare their signs and sizes. Which model would you use if both dimensions of the bed increase by fixed amounts at each stage? Explain.\n\n**Hint:** At stage 3, subtract each prediction from 13.2. Multiply two linear expressions to check the shape you expect for the area.",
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
                "**Problem 1:** Construct linear, quadratic, and exponential models for paint use. A crew paints a base panel and $x$ identical extra panels. For $x=0,1,2,3,4,5,6$, the volumes in liters are 16, 20, 25, 29.4, 34.2, 38.3, 42.9. Use inputs 0 and 2 for the line and exponential curve. Use 0, 1, and 2 for the quadratic. Show your calculations. Which model would you expect from the panel sizes? Explain.\n\n**Problem 2:** Validate the three models on inputs 3 through 6. Plot each set of residuals. Compare the largest absolute errors. Choose a model for this interval. At which inputs would your choice cause a shortage if the crew ordered the exact predicted amount? Explain how a small overestimate would affect the order.\n\n**Problem 3:** For inputs $0,2,4,6,8$, the outputs are 11, 8.2, 5, 2.3, -1. A linear regression gives $\\hat y=11.08 - 1.495x$. Find the predicted change over two input units. Plot the residuals. Does the plot show a clear trend or curvature? Justify your conclusion.",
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
                "**Exit Ticket:** A model predicts 21 liters for a job that uses 21.4 liters. Give the residual and the absolute error with units. Explain the effect on the order. Can this one point validate the model for all panel counts?\n\n**Lesson Summary:** Use the data to construct equations. Check predictions against measurements. Use residual plots, error size, and the context to justify a model for a specific interval.",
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
