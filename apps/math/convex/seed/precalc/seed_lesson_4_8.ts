import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const vectorsSlug = "4-8-vectors";
export const vectorsVersion = 3;

interface SeedLesson4_8Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson4_8 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson4_8Result> => {
    const now = Date.now();
    const lessonSlug = vectorsSlug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 4,
          title: "Vectors",
          slug: lessonSlug,
          description: "AP Precalculus Topic 4.8: Vectors",
          orderIndex: 8,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", vectorsVersion),
      )
      .unique();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: vectorsVersion,
          title: "Vectors",
          description: "AP Precalculus Topic 4.8: Vectors",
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
                "A hiker walks 3 miles east and 4 miles north. How far is she from the starting point? The direct distance is 5 miles — but the *displacement* is more than a number. It has both magnitude (5 miles) and direction (about 53° north of east). A **vector** captures both of these quantities in a single mathematical object.",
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
                "- **Vector**: A quantity with both magnitude and direction, written as $\\langle a, b\\rangle$ (component form).\n- **Component**: The individual entries $a$ and $b$ of $\\langle a, b\\rangle$. $a$ is the horizontal component; $b$ is the vertical.\n- **Magnitude**: The length of the vector: $|\\langle a, b\\rangle| = \\sqrt{a^2 + b^2}$.\n- **Unit vector**: A vector with magnitude 1. The standard unit vectors are $\\mathbf{i} = \\langle 1, 0\\rangle$ and $\\mathbf{j} = \\langle 0, 1\\rangle$.\n- **Direction angle**: Measure $\\theta$ counterclockwise from the positive $x$-axis. Use $0° \\leq \\theta < 360°$. The zero vector has no direction.\n- The **dot product** of two vectors is a number. Multiply the corresponding components. Then add the products.",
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
                "A **vector** $\\mathbf{v} = \\langle a, b\\rangle$ has two components. Its **magnitude** is:\n\n$$|\\mathbf{v}| = \\sqrt{a^2 + b^2}$$\n\n**Find the direction angle in degrees**\n\nFor $a \\ne 0$, first find $\\alpha = \\arctan\\left(\\frac{b}{a}\\right)$ in degrees.\n\n- If $a > 0$ and $b \\geq 0$, use $\\theta = \\alpha$.\n- If $a > 0$ and $b < 0$, use $\\theta = \\alpha + 360°$.\n- If $a < 0$, use $\\theta = \\alpha + 180°$.\n- If $a = 0$ and $b > 0$, use $\\theta = 90°$.\n- If $a = 0$ and $b < 0$, use $\\theta = 270°$.\n\n**Find the components**\n\nFor a vector with magnitude $r > 0$ and direction angle $\\theta$, use $a = r\\cos\\theta$ and $b = r\\sin\\theta$. Check the signs. A leftward component is negative. A downward component is negative.\n\n**Find the angle between two vectors**\n\nPlace their tails together. For two nonzero vectors, find $d = |\\theta_1 - \\theta_2|$. If $d \\leq 180°$, use $d$. Otherwise, use $360° - d$. The angle between the vectors is undefined if either vector is the zero vector.\n\n**Operations**:\n- **Addition**: $\\langle a_1, b_1\\rangle + \\langle a_2, b_2\\rangle = \\langle a_1 + a_2, b_1 + b_2\\rangle$\n- **Scalar multiplication**: $c \\langle a, b\\rangle = \\langle ca, cb\\rangle$\n- **Subtraction**: $\\mathbf{u} - \\mathbf{v} = \\mathbf{u} + (-\\mathbf{v})$\n\n**Geometric meaning**. Place vectors tip-to-tail to add them. Multiplying a vector by a scalar $c$ gives a vector. Its length is $|c|$ times the original length. A negative scalar reverses the direction of a nonzero vector.\n\n**Calculate a dot product**\n\nLet $\\mathbf{u} = \\langle a_1, b_1\\rangle$ and $\\mathbf{v} = \\langle a_2, b_2\\rangle$. Multiply the horizontal components. Add the product of the vertical components.\n\n$$\\mathbf{u}\\cdot\\mathbf{v} = a_1a_2 + b_1b_2$$\n\nFor two nonzero vectors, let $\\phi$ be the angle between them, from $0°$ to $180°$. The dot product also satisfies\n\n$$\\mathbf{u}\\cdot\\mathbf{v} = |\\mathbf{u}||\\mathbf{v}|\\cos\\phi.$$\n\nDivide by both magnitudes. Use the inverse cosine in degree mode to find $\\phi$.\n\n$$\\phi = \\arccos\\left(\\frac{\\mathbf{u}\\cdot\\mathbf{v}}{|\\mathbf{u}||\\mathbf{v}|}\\right)$$\n\nTwo nonzero vectors are perpendicular if and only if their dot product is zero. This follows from $\\cos 90° = 0$. The zero vector has a dot product of zero with every vector. Its magnitude is zero, so the angle formula would divide by zero.\n\n**Unit vector in the direction of a nonzero vector $\\mathbf{v}$**: $\\frac{\\mathbf{v}}{|\\mathbf{v}|}$ — same direction, magnitude 1.",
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
                "**Example 1:** Given $\\mathbf{u} = \\langle 3, -4\\rangle$ and $\\mathbf{v} = \\langle -1, 7\\rangle$:\n\n**(a)** Find $\\mathbf{u} + \\mathbf{v}$:\n$$\\langle 3 + (-1), -4 + 7\\rangle = \\langle 2, 3\\rangle$$\n\n**(b)** Find $|\\mathbf{u}|$:\n$$\\sqrt{3^2 + (-4)^2} = \\sqrt{9 + 16} = \\sqrt{25} = 5$$\n\n**(c)** Find the unit vector in the direction of $\\mathbf{v}$:\n$$|\\mathbf{v}| = \\sqrt{(-1)^2 + 7^2} = \\sqrt{50} = 5\\sqrt{2}$$\n$$\\frac{\\mathbf{v}}{|\\mathbf{v}|} = \\left\\langle \\frac{-1}{5\\sqrt{2}}, \\frac{7}{5\\sqrt{2}}\\right\\rangle = \\left\\langle \\frac{-\\sqrt{2}}{10}, \\frac{7\\sqrt{2}}{10}\\right\\rangle$$\n\n**(d)** Is $\\mathbf{u}$ perpendicular to $\\mathbf{w} = \\langle 4, 3\\rangle$?\n\nBoth vectors have length 5. Calculate $\\mathbf{u}\\cdot\\mathbf{w} = 3(4) + (-4)(3) = 0$. Their angle is $90°$, so they are perpendicular.\n\n**Example 2.** Two vectors each have magnitude 4. Their direction angles are $300°$ and $60°$. Find their components, their dot product, the angle between them and the magnitude of their sum.\n\n- At $300°$, the vector points right and down. Calculate $4\\cos 300° = 2$ and $4\\sin 300° = -2\\sqrt{3}$. The vector is $\\langle 2, -2\\sqrt{3}\\rangle$.\n- At $60°$, the vector points right and up. Calculate $4\\cos 60° = 2$ and $4\\sin 60° = 2\\sqrt{3}$. The vector is $\\langle 2, 2\\sqrt{3}\\rangle$.\n- The dot product is $2(2) + (-2\\sqrt{3})(2\\sqrt{3}) = -8$.\n- Divide by the product of the magnitudes. This gives $\\cos\\phi = \\frac{-8}{4(4)} = -\\frac{1}{2}$. Thus $\\phi = \\arccos(-1/2) = 120°$.\n- Check the angle. The directions differ by $300° - 60° = 240°$. The smaller angle is $360° - 240° = 120°$.\n- The sum is $\\langle 4, 0\\rangle$. Its magnitude is $\\sqrt{4^2 + 0^2} = 4$.",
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
                "**Problem 1:** Find $\\mathbf{u} + \\mathbf{v}$ and $|\\mathbf{u} + \\mathbf{v}|$ for $\\mathbf{u} = \\langle 5, 2\\rangle$ and $\\mathbf{v} = \\langle -3, 4\\rangle$.\n\n**Hint:** Add components, then compute the magnitude of the result.\n\n**Problem 2:** Find $3\\mathbf{u} - 2\\mathbf{v}$ for $\\mathbf{u} = \\langle 1, -1\\rangle$ and $\\mathbf{v} = \\langle 4, 3\\rangle$. Then find $\\mathbf{u}\\cdot\\mathbf{v}$. Are the vectors perpendicular?\n\n**Hint.** Multiply the corresponding components and add the two products. Check whether the sum is zero.",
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
                "**Problem 1:** A displacement vector has magnitude 10 and direction angle $\\theta = 60°$. Find its component form.\n\n**Problem 2:** Find the magnitude and direction angle of $\\langle -6, 8\\rangle$.\n\n**Problem 3.** Let $\\mathbf{v} = \\langle 3, -1\\rangle$ and $\\mathbf{w} = \\langle 1, 3\\rangle$. Find the unit vector in the direction of $\\mathbf{v}$. Calculate $2\\mathbf{v}$ and $\\mathbf{v}\\cdot\\mathbf{w}$. Which product is a vector? Use the other product to decide whether the two vectors are perpendicular. Explain.\n\n**Problem 4.** One vector has magnitude $4\\sqrt{2}$ and direction angle $225°$. A second vector has magnitude 4 and direction angle $0°$. Find both vectors in component form. Show the products of the corresponding components. Use the dot product and cosine to find the angle between the vectors. Find the magnitude of their sum. Can you still find the angle if the second vector is the zero vector? Explain.",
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
                "**Exit Ticket:** Find the magnitude of $\\langle 7, -24\\rangle$ and the direction angle.\n\n**Lesson Summary.** A unit vector has length 1. Scalar multiplication gives a vector. A dot product gives a number. Use it to find the angle between two nonzero vectors or test whether they are perpendicular.",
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
