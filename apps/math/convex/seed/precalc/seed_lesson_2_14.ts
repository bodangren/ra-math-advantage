import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const lesson2_14Slug = "2-14-logarithmic-modeling";
export const lesson2_14Version = 3;

interface SeedLesson2_14Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson2_14 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson2_14Result> => {
    const now = Date.now();
    const lessonSlug = lesson2_14Slug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 2,
          title: "Logarithmic Function Context and Data Modeling",
          slug: lessonSlug,
          description: "AP Precalculus Topic 2.14: Logarithmic Function Context and Data Modeling",
          orderIndex: 14,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", lesson2_14Version),
      )
      .first();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: lesson2_14Version,
          title: "Logarithmic Function Context and Data Modeling",
          description: "AP Precalculus Topic 2.14: Logarithmic Function Context and Data Modeling",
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
                "A logarithmic model can increase while its rate of change decreases. For $L(x)=a+b\\ln x$ with $b>0$, equal additive increases in $x$ produce smaller output increases at larger inputs. Equal multiplicative changes produce equal output changes: $L(2x)-L(x)=b\\ln2$.\n\nCompare to exponential growth:\n- **Exponential**: slow start, then rapid acceleration (population growth, compound interest).\n- **Logarithmic**: rapid start, then gradual leveling off (salary vs. experience, sound vs. intensity).\n\nThe Richter scale for earthquakes, decibels for sound, and pH for acidity all use logarithmic models because the underlying data spans many orders of magnitude.\n\nA logarithmic model has the form $y = a + b \\ln(x)$ or $y = a + b \\log(x)$, where $a$ and $b$ are constants and $b \\ne 0$.",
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
                "- **Logarithmic model**. Use $L(x)=a+b\\ln(x)$ for $x>0$. If $b>0$, the function increases at a decreasing rate. If $b<0$, the function decreases.\n- **Two-point model construction**: Given two data points, write two equations in $a$ and $b$, then solve the system.\n- **Regression (LnReg / LogReg)**: A calculator method for finding the best-fit logarithmic model from a dataset.\n- **Logarithmic scale**: A measurement scale where each equal interval represents a multiplicative change (e.g., Richter, decibels, pH).",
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
                "**Constructing a logarithmic model from two points:**\n\nGiven $L(x) = a + b \\ln(x)$ and two data points, create a system of two equations and solve for $a$ and $b$:\n1. Substitute each point into the model.\n2. Subtract one equation from the other to eliminate $a$.\n3. Solve for $b$, then back-substitute for $a$.\n\n**Using regression:** Enter data into two lists, then use LnReg (or LogReg) to find the best-fit model. The calculator returns $a$ and $b$ for $y = a + b \\ln(x)$.\n\n**Interpreting in context:**\n- $a$ is the predicted value when $x = 1$ (since $\\ln(1) = 0$).\n- $b$ controls the rate of growth. Positive $b$ means increasing; negative $b$ means decreasing.\n- Predictions use the model equation — substitute the $x$-value and compute.\n\n**Real-world logarithmic contexts:**\n- Sound: $\\beta(I) = a + b \\log(I)$ where $\\beta$ is decibels and $I$ is intensity.\n- A sensor compares a positive signal $A$ with a positive reference $A_0$ in the same units. One model is $S(A)=a+b\\log(A/A_0)$. At $A=A_0$, the score is $a$.\n- Salary vs. experience, learning curves, information theory.",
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
                "**Example 1:** $L(x) = a + b \\ln(x)$. Data: $x = 2 \\rightarrow L = 3$, $x = 5 \\rightarrow L = 7$.\n- Two equations: $3 = a + b \\ln(2)$ and $7 = a + b \\ln(5)$\n- Subtract: $4 = b(\\ln 5 - \\ln 2) = b \\ln(\\frac{5}{2})$\n- $b=4/\\ln(5/2)\\approx4.365$\n- $a=3-4\\ln(2)/\\ln(5/2)\\approx-0.026$\n\n**Example 2.** A sound model uses $\\beta(I)=a+b\\log(I)$. Let $I$ be the numerical intensity in watts per square meter. The sound levels are 70 decibels at $I=10^{-5}$ and 120 decibels at $I=1$. Find the model and predict the level at $I=10^{-3}$.\n\n- At $I=1$, use $\\log(1)=0$ to get $a=120$.\n- At $I=10^{-5}$, solve $70=120-5b$ to get $b=10$.\n- The model is $\\beta(I)=120+10\\log(I)$. At $I=10^{-3}$, the level is $120-30=90$ decibels.\n\n**Example 3:** $f(x) = a + b \\ln(x)$. Data: $x = 1 \\rightarrow f = 2$, $x = 6 \\rightarrow f = 10$.\n- $2 = a + b \\ln(1) = a + 0 \\to a = 2$\n- $10 = 2 + b \\ln(6) \\to b = \\frac{8}{\\ln(6)} \\approx 4.465$",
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
                "**Problem 1:** $g(x) = a + b \\ln(x)$. Data: $x = 3 \\rightarrow g = 11$, $x = 10 \\rightarrow g = 14.5$. Find $a$ and $b$.\n\n**Hint:** Write two equations, subtract to eliminate $a$, solve for $b$ using $b = \\frac{14.5 - 11}{\\ln(10) - \\ln(3)}$.\n\n**Problem 2:** A hypothetical displacement sensor uses the score $S(A)=a+b\\log(A/A_0)$. Use base 10. The reference displacement is $A_0=2$ micrometers. A displacement of 20 micrometers gives a score of 4. A displacement of 200 micrometers gives a score of 7. Write the two equations and find $a$ and $b$.\n\n**Hint:** Divide each displacement by the reference before you take the logarithm.\n\n**Problem 3:** A logarithmic model $S(p) = 25 + 18 \\ln(p)$ predicts salary in thousands of dollars from congregation size. Predict the salary for a church of 500 members.\n\n**Hint:** Substitute $p = 500$ and evaluate $S(500) = 25 + 18 \\ln(500)$.",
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
                "**Problem 1:** $f(x) = a + b \\ln(x)$. Data: $x = 1 \\rightarrow f = -2$, $x = 16 \\rightarrow f = 3$. Find $a$ and $b$.\n\n**Problem 2:** $h(x) = a + b \\log(x)$. Data: $x = 2 \\rightarrow h = 5$, $x = 20 \\rightarrow h = 12$. Find $a$ and $b$. Then predict $h(100)$.\n\n**Problem 3:** A learning model $L(t) = a + b \\ln(t)$ gives proficiency score from hours of practice. Given $L(5) = 40$ and $L(30) = 72$, find the model and predict $L(100)$.\n\n**Problem 4:** A second hypothetical sensor gives a signal score $S(d)=a+b\\ln(d)$ at a distance of $d$ meters. The score is 30 at 6 meters and 18 at 54 meters. Find the model. Predict the score at 18 meters. Explain why the score decreases as distance increases.",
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
                "**Exit Ticket:** Let $f(x)=a+b\\ln(x)$ with $f(1)=4$ and $f(9)=16$. Write two equations. Find $a$ and $b$. Compare logarithmic and exponential growth. Give one example of each.\n\n**Lesson Summary:** For a logarithmic model, multiplying positive inputs by the same factor gives equal output changes. Fit the model with two points or a logarithmic regression. Check the units and the input interval before using a prediction.",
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
