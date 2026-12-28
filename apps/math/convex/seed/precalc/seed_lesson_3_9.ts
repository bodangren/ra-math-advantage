import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const inverseTrigSlug = "3-9-inverse-trig-functions";
// Earlier responses refer to their own version. Keep their phase IDs separate.
export const inverseTrigVersion = 4;

interface SeedLesson3_9Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson3_9 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson3_9Result> => {
    const now = Date.now();
    const lessonSlug = inverseTrigSlug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 3,
          title: "Inverse Trigonometric Functions",
          slug: lessonSlug,
          description: "AP Precalculus Topic 3.9: Inverse Trigonometric Functions",
          orderIndex: 9,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", inverseTrigVersion),
      )
      .unique();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: inverseTrigVersion,
          title: "Inverse Trigonometric Functions and Graphs",
          description: "AP Precalculus Topic 3.9: Inverse Trigonometric Functions",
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
                "Find both angles in $[0,2\\pi)$ with sine $1/2$. Plot each angle against its sine. Switch the coordinates. Why do the new points fail the vertical line test? Which angle lies in $[-\\pi/2,\\pi/2]$?",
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
                "- A **one-to-one function** has a different output for each distinct input.\n- A **domain restriction** limits the inputs of a function. We choose one part of each periodic graph that passes the horizontal line test.\n- An **inverse function** exchanges inputs and outputs. Its domain is the range of the restricted function. Its range is the restricted domain.\n- **Arcsine**, **arccosine**, and **arctangent** have two common forms of notation. We write $\\arcsin x=\\sin^{-1}(x)$, $\\arccos x=\\cos^{-1}(x)$, and $\\arctan x=\\tan^{-1}(x)$. Here the exponent $-1$ indicates an inverse function. The reciprocal of $\\sin x$ is $1/\\sin x$ where $\\sin x\\ne 0$.",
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
                "Use radians. First restrict the original angle inputs.\n\n- Use $\\sin$ on $[-\\pi/2,\\pi/2]$. Sine increases from $-1$ to $1$.\n- Use $\\cos$ on $[0,\\pi]$. Cosine decreases from $1$ to $-1$.\n- Use $\\tan$ on $(-\\pi/2,\\pi/2)$. Tangent increases through all real values. It is undefined at both ends.\n\nEach branch takes each value in its range once. For $y=f(x)$ on that branch, exchange $x$ and $y$. Write $x=f(y)$ and solve for the unique angle $y$. For example, $x=\\sin y$ gives $y=\\arcsin x$. The equation $\\sin y=1/2$ has many solutions. Only $\\pi/6$ lies on the chosen branch.\n\nUse equal scales on both axes. Reflect the branch across $y=x$ to map $(a,b)$ to $(b,a)$. Reflect the endpoints or asymptotes too. The inverse graph has the original output on the horizontal axis and the angle on the vertical axis.\n\n**Start outside the chosen branch.** An inverse always gives an angle on its chosen branch. This angle can differ from the angle at the start. For example, $\\arcsin(\\sin(5\\pi/6))=\\arcsin(1/2)=\\pi/6$. The answer is not $5\\pi/6$, because $5\\pi/6$ is greater than $\\pi/2$.\n\n**Find the inverse of a shifted function.** Let $f(x)=2\\sin(x-\\pi)+3$. Restrict the argument $x-\\pi$ to $[-\\pi/2,\\pi/2]$. Then $x$ lies in $[\\pi/2,3\\pi/2]$.\n\n- Exchange $x$ and $y$ to get $x=2\\sin(y-\\pi)+3$.\n- Subtract 3 and divide by 2 to get $\\sin(y-\\pi)=(x-3)/2$.\n- Use arcsine and add $\\pi$. The inverse rule is $y=\\pi+\\arcsin((x-3)/2)$.\n\nThe outputs of $f$ go from 1 to 5, so the domain of the inverse is $[1,5]$. Its range is $[\\pi/2,3\\pi/2]$.",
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
                "**Example 1:** Construct the inverse sine graph.\n\nRestrict $y=\\sin x$ to $[-\\pi/2,\\pi/2]$. Then $x=\\sin y$ gives $y=\\arcsin x$. Its domain is $[-1,1]$. Its range is $[-\\pi/2,\\pi/2]$.\n\nReflect $(-\\pi/2,-1)$, $(0,0)$, and $(\\pi/2,1)$ across $y=x$. Plot $(-1,-\\pi/2)$, $(0,0)$, and $(1,\\pi/2)$. Since $\\sin(\\pi/4)=\\sqrt{2}/2$, add $(\\sqrt{2}/2,\\pi/4)$. Draw a smooth increasing curve. It gets steeper near both closed endpoints.\n\n![The restricted sine curve reflects across y = x. Its inverse increases from (−1, −π/2) to (1, π/2).](/inverse-sin.svg)\n\n**Example 2:** Construct the inverse cosine graph.\n\nRestrict $y=\\cos x$ to $[0,\\pi]$. Then $x=\\cos y$ gives $y=\\arccos x$. Its domain is $[-1,1]$. Its range is $[0,\\pi]$.\n\nReflect $(0,1)$, $(\\pi/2,0)$, and $(\\pi,-1)$ across $y=x$. From left to right, plot $(-1,\\pi)$, $(0,\\pi/2)$, and $(1,0)$. Add $(-\\sqrt{2}/2,3\\pi/4)$ because $\\cos(3\\pi/4)=-\\sqrt{2}/2$. Draw a smooth decreasing curve with closed endpoints.\n\n![The restricted cosine and its inverse both decrease. The inverse starts at (−1, π) and ends at (1, 0).](/inverse-cos.svg)\n\nFor a composition, let $\\theta=\\arccos(3/5)$. The angle lies in the first quadrant. A right triangle with adjacent leg 3 and hypotenuse 5 has opposite leg 4. Thus $\\sin(\\arccos(3/5))=4/5$.\n\n**Example 3:** Construct the inverse tangent graph.\n\nRestrict $y=\\tan x$ to $(-\\pi/2,\\pi/2)$. Then $x=\\tan y$ gives $y=\\arctan x$. Its domain is all real numbers. Its range is $(-\\pi/2,\\pi/2)$.\n\nReflect $(-\\pi/4,-1)$, $(0,0)$, and $(\\pi/4,1)$ across $y=x$. Plot $(-1,-\\pi/4)$, $(0,0)$, and $(1,\\pi/4)$. The vertical asymptotes $x=\\pm\\pi/2$ become horizontal asymptotes $y=\\pm\\pi/2$. Draw a smooth increasing curve. It approaches $-\\pi/2$ to the left and $\\pi/2$ to the right. It reaches neither limit.\n\n![The tangent branch has two vertical asymptotes. Its inverse passes through the origin and approaches two horizontal asymptotes.](/inverse-tan.svg)",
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
                "**Problem 1:** Sketch the restricted $\\sin$ graph and its inverse. Write the inverse rule, domain, and range. Use $\\pi/6$ to find an interior point on the inverse. Mark both endpoints.\n\n**Hint:** Start with $(\\pi/6,\\sin(\\pi/6))$. Exchange the coordinates. Which original inputs give the greatest and least sine values?\n\n**Problem 2:** Repeat for $\\cos$ using $\\pi/3$. Write the rule, domain, and range. Explain which endpoint of the inverse graph is higher.\n\n**Hint:** Compare the outputs at $0$ and $\\pi$ before you reflect the points.\n\n**Problem 3:** Repeat for $\\tan$ using $\\pi/3$. Write the rule, domain, and range. Label the asymptotes of both graphs. Explain why the inverse has no endpoints.\n\n**Hint:** Trace a vertical line as you reflect it across $y=x$. What happens to a fixed input coordinate?",
            },
          },
        ],
      },
      {
        phaseNumber: 6,
        title: "Independent Practice",
        phaseType: "independent_practice",
        estimatedMinutes: 35,
        sections: [
          {
            sequenceOrder: 1,
            sectionType: "text",
            content: {
              markdown:
                "**Problem 1:** On paper, make a separate graph for each pair of functions below. Work in radians without a calculator.\n\n- Use $\\sin x$ and its inverse. Include the original input $-\\pi/3$.\n- Use $\\cos x$ and its inverse. Include the original input $5\\pi/6$.\n- Use $\\tan x$ and its inverse. Include the original input $-\\pi/6$.\n\nChoose the standard one-to-one restriction for each original function. Derive each inverse rule. State its domain and range. Draw the restricted graph and its inverse on the same axes. Label at least three corresponding pairs of points, including the specified input. Mark all endpoints or asymptotes. Explain the direction of each inverse curve.\n\nShow the three drawings to your teacher. Enter the rules, intervals, point pairs, and explanations in your response.\n\n**Problem 2:** Point $P=(x,y)$ lies anywhere on the unit circle. Give the coordinates of the point on the unit circle at angle $\\cos^{-1}(-x)$. Justify both coordinates. Check your rule for $P=(3/5,-4/5)$.\n\n**Problem 3:** Find $\\cos(\\arcsin(2/3))$ exactly. Explain how the inverse range determines the sign.",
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
                "**Exit ticket.** A student draws a closed endpoint at $(1,\\pi/2)$ on the inverse tangent graph. Which of the three inverse graphs contains this point? Explain what happens to inverse tangent as its input increases without bound. Why is $\\arcsin(2)$ undefined over the real numbers?\n\n**Reflection.** Which part of your restricted graph helped you check the inverse range?",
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
