import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const matrixOperationsSlug = "4-10-matrix-operations";
export const matrixOperationsVersion = 3;

interface SeedLesson4_10Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson4_10 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson4_10Result> => {
    const now = Date.now();
    const lessonSlug = matrixOperationsSlug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 4,
          title: "Matrices",
          slug: lessonSlug,
          description: "AP Precalculus Topic 4.10: Matrices",
          orderIndex: 10,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", matrixOperationsVersion),
      )
      .unique();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: matrixOperationsVersion,
          title: "Matrices",
          description: "AP Precalculus Topic 4.10: Matrices",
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
                "A school records the number of students in each sport.\n\n| Sport | Freshmen | Sophomores |\n|---|---|---|\n| Soccer | 24 | 31 |\n| Track | 18 | 27 |\n| Swim | 12 | 15 |\n\nWrite the numbers as a matrix $E$. Keep the row and column order from the table. State the dimensions of $E$. Find the total enrollment in each sport. Which entries do you add?",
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
                "- A **matrix** is a rectangular array of numbers.\n- The **dimensions** $m \\times n$ give the number of rows first and columns second.\n- An **entry** $a_{ij}$ is in row $i$ and column $j$.\n- A **scalar** is a number that multiplies every entry of a matrix.\n- A **column vector** is a matrix with one column.",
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
                "**Add or subtract matrices**\n\nCheck that both matrices have the same dimensions. Add or subtract entries in matching positions.\n\n**Multiply by a scalar**\n\nMultiply every entry by the same number.\n\n$$3\\begin{bmatrix} 2 & -1 \\\\ 0 & 4 \\end{bmatrix} = \\begin{bmatrix} 6 & -3 \\\\ 0 & 12 \\end{bmatrix}$$\n\n**Multiply two matrices**\n\nIf $A$ has dimensions $m \\times n$ and $B$ has dimensions $n \\times p$, then $AB$ has dimensions $m \\times p$. The number of columns in $A$ must equal the number of rows in $B$.\n\nTo find entry $(i,j)$ of $AB$, use row $i$ of $A$ and column $j$ of $B$. Multiply the matching entries. Add the products. This sum is the **dot product**.\n\nFor the sports table, $E$ has dimensions $3 \\times 2$. Multiply it by $\\begin{bmatrix} 1 \\\\ 1 \\end{bmatrix}$ to get a $3 \\times 1$ column of totals. The first entry is $24(1)+31(1)=55$.\n\n**Check the order**\n\nMatrix multiplication is not commutative. Even when both products exist, $AB$ can differ from $BA$. The associative law $(AB)C=A(BC)$ lets you regroup factors without changing their order. The distributive law gives $A(B+C)=AB+AC$ and $(A+B)C=AC+BC$. Use these laws when the dimensions match.",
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
                "**Example 1:** Let $A = \\begin{bmatrix} 2 & -1 \\\\ 0 & 3 \\end{bmatrix}$ and $B = \\begin{bmatrix} 4 & 1 \\\\ -2 & 5 \\end{bmatrix}$.\n\nAdd the matching entries to get $A+B$. For $2A-B$, double each entry of $A$ before you subtract.\n\n$$A+B=\\begin{bmatrix} 6 & 0 \\\\ -2 & 8 \\end{bmatrix},\\qquad 2A-B=\\begin{bmatrix} 0 & -3 \\\\ 2 & 1 \\end{bmatrix}$$\n\n**Example 2:** Let $A = \\begin{bmatrix} 1 & 3 \\\\ 2 & -1 \\end{bmatrix}$ and $B = \\begin{bmatrix} 4 & 0 \\\\ 5 & 1 \\end{bmatrix}$.\n\nBoth products have dimensions $2 \\times 2$. The first row of $AB$ comes from row 1 of $A$ and the two columns of $B$. Its entries are $1(4)+3(5)=19$ and $1(0)+3(1)=3$.\n\n$$AB=\\begin{bmatrix} 19 & 3 \\\\ 3 & -1 \\end{bmatrix},\\qquad BA=\\begin{bmatrix} 4 & 12 \\\\ 7 & 14 \\end{bmatrix}$$\n\nFor example, the top left entry of $BA$ is $4(1)+0(2)=4$. These products are different.",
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
                "**Problem 1:** Let $A=\\begin{bmatrix} 3 & 0 \\\\ -1 & 2 \\end{bmatrix}$ and $B=\\begin{bmatrix} -1 & 5 \\\\ 4 & -3 \\end{bmatrix}$. Find $A+B$ and $A-B$.\n\n**Hint.** Match each entry by row and column. Check the sign when you subtract a negative number.\n\n**Problem 2:** Compute $\\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix}\\begin{bmatrix} 0 & 1 \\\\ -1 & 2 \\end{bmatrix}$.\n\n**Hint.** Use $1(0)+2(-1)$ and $1(1)+2(2)$ for the first row of the product.",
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
                "**Problem 1:** Let $A=\\begin{bmatrix} 1 & -2 \\\\ 3 & 0 \\end{bmatrix}$. Find $3A$.\n\n**Problem 2:** Let $A=\\begin{bmatrix} 2 & 1 \\\\ 0 & -1 \\end{bmatrix}$ and $B=\\begin{bmatrix} 3 & -1 \\\\ 4 & 2 \\end{bmatrix}$. Find $AB$ and $BA$. Explain what the results show about the order of multiplication.\n\n**Problem 3:** Explain why $\\begin{bmatrix} 1 & 2 & 3 \\\\ 0 & 1 & 4 \\end{bmatrix}\\begin{bmatrix} 4 & 5 \\\\ 6 & 7 \\end{bmatrix}$ is undefined. Can you reverse the order? Give the dimensions of the reversed product if it exists.",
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
                "**Exit Ticket:** Compute $\\begin{bmatrix} 2 & -3 \\\\ 1 & 4 \\end{bmatrix}\\begin{bmatrix} 5 \\\\ -2 \\end{bmatrix}$. Show the products for each entry.\n\n**Lesson Summary:** Addition and subtraction require matching dimensions. For $AB$, the number of columns of $A$ must match the number of rows of $B$. Use a row of $A$ and a column of $B$ for each entry.",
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
