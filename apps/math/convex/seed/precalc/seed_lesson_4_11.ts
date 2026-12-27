import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const determinantSlug = "4-11-matrix-transformations";
export const determinantVersion = 3;

interface SeedLesson4_11Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson4_11 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson4_11Result> => {
    const now = Date.now();
    const lessonSlug = determinantSlug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 4,
          title: "The Inverse and Determinant of a Matrix",
          slug: lessonSlug,
          description: "AP Precalculus Topic 4.11: The Inverse and Determinant of a Matrix",
          orderIndex: 11,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", determinantVersion),
      )
      .unique();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: determinantVersion,
          title: "The Inverse and Determinant of a Matrix",
          description: "AP Precalculus Topic 4.11: The Inverse and Determinant of a Matrix",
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
                "Multiplying by $1/5$ reverses multiplication by $5$. Can a matrix reverse the action of another matrix?\n\nConsider the matrix $\\begin{bmatrix} 1 & 2 \\\\ 2 & 4 \\end{bmatrix}$. Multiply it by $\\begin{bmatrix} 2 \\\\ 0 \\end{bmatrix}$ and by $\\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix}$. Compare the outputs. Could you recover the original input from the output alone?",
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
                "- The **identity matrix** $I=\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}$ leaves each vector unchanged.\n- An **inverse matrix** $A^{-1}$ satisfies $AA^{-1}=A^{-1}A=I$.\n- The **determinant** $\\det(A)$ is a number calculated from a square matrix.\n- A **singular matrix** is a square matrix with no inverse.\n- Two vectors are **linearly dependent** if a combination $s\\mathbf{u}+t\\mathbf{v}=\\mathbf{0}$ is possible with at least one nonzero coefficient.",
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
                "**Use the columns**\n\nLet $A=\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}$. Its columns are $\\mathbf{u}=\\begin{bmatrix} a \\\\ c \\end{bmatrix}$ and $\\mathbf{v}=\\begin{bmatrix} b \\\\ d \\end{bmatrix}$. Compute $\\det(A)=ad-bc$.\n\nThe determinant is zero if and only if the two columns are **linearly dependent**. One column is then a scalar multiple of the other. This includes any pair with a zero vector. For two nonzero columns, $ad=bc$ means the vectors point along the same line through the origin.\n\nThe product $A\\begin{bmatrix} s \\\\ t \\end{bmatrix}$ equals $s\\mathbf{u}+t\\mathbf{v}$. With dependent columns, some nonzero input and the zero input both give the zero output. No inverse can recover a unique input.\n\n**Find the inverse**\n\nIf $\\det(A)\\ne 0$, the columns are **linearly independent**. The matrix has an inverse. Swap the diagonal entries. Change the signs of the other two entries. Divide each entry by the determinant.\n\n$$A^{-1}=\\frac{1}{ad-bc}\\begin{bmatrix} d & -b \\\\ -c & a \\end{bmatrix}$$\n\nCheck that $AA^{-1}=I$. For two square matrices of the same size, $\\det(AB) = \\det(A)\\det(B)$.",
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
                "**Example 1:** Find the determinant and inverse of $A=\\begin{bmatrix} 3 & 1 \\\\ 2 & 4 \\end{bmatrix}$.\n\n$$\\det(A) = 3(4) - 1(2) = 12 - 2 = 10$$\n\nThe determinant is nonzero. The columns are independent. Use the inverse formula.\n\n$$A^{-1}=\\frac{1}{10}\\begin{bmatrix} 4 & -1 \\\\ -2 & 3 \\end{bmatrix}$$\n\nCheck the product.\n\n$$AA^{-1}=\\frac{1}{10}\\begin{bmatrix} 12-2 & -3+3 \\\\ 8-8 & -2+12 \\end{bmatrix}=\\begin{bmatrix} 1 & 0 \\\\ 0 & 1 \\end{bmatrix}$$\n\n**Example 2:** Does $B=\\begin{bmatrix} 6 & 3 \\\\ 4 & 2 \\end{bmatrix}$ have an inverse?\n\n$$\\det(B) = 6(2) - 3(4) = 12 - 12 = 0$$\n\nThe first column is twice the second column. Subtract twice the second column from the first. The result is the zero vector.\n\n$$B\\begin{bmatrix} 1 \\\\ -2 \\end{bmatrix}=\\begin{bmatrix} 0 \\\\ 0 \\end{bmatrix}$$\n\nThe columns are linearly dependent. The matrix has no inverse.",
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
                "**Problem 1:** Find the determinant of $\\begin{bmatrix} 5 & -2 \\\\ 3 & 1 \\end{bmatrix}$. Are the columns dependent or independent? Explain.\n\n**Hint.** Compare $ad$ with $bc$. Check the sign of $bc$.\n\n**Problem 2:** Find the inverse of $\\begin{bmatrix} 2 & 0 \\\\ 1 & 3 \\end{bmatrix}$, if it exists.\n\n**Hint.** Check the determinant before you divide.\n\n**Problem 3:** The matrix $\\begin{bmatrix} 0 & 3 \\\\ 0 & -5 \\end{bmatrix}$ has a zero column. Explain how this affects dependence and invertibility.\n\n**Hint.** Multiply the matrix by $\\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}$. Compare the result with the output for the zero vector.",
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
                "**Problem 1:** Determine whether $\\begin{bmatrix} 4 & -1 \\\\ -8 & 2 \\end{bmatrix}$ has an inverse. Calculate the determinant. Use a scalar multiple to explain whether the columns are linearly dependent.\n\n**Problem 2:** Find $A^{-1}$ for $A=\\begin{bmatrix} 1 & 2 \\\\ 3 & 7 \\end{bmatrix}$. Verify the result by computing $AA^{-1}$.\n\n**Problem 3:** Let $A$ and $B$ be $2 \\times 2$ matrices with $\\det(A)=5$ and $\\det(B)=-2$. Find $\\det(AB)$. Are the columns of $AB$ independent? Explain.",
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
                "**Exit Ticket:** A matrix has columns $\\begin{bmatrix} 7 \\\\ -3 \\end{bmatrix}$ and $\\begin{bmatrix} 2 \\\\ 5 \\end{bmatrix}$. Find its determinant. Explain what it tells you about column dependence and the existence of an inverse.\n\n**Lesson Summary:** For a $2 \\times 2$ matrix, a zero determinant means the columns are linearly dependent. Such a matrix has no inverse. A nonzero determinant means the columns are independent and the inverse exists.",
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
