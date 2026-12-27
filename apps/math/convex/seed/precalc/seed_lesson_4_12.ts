import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const linearTransformationsSlug = "4-12-matrix-systems";
export const linearTransformationsVersion = 3;

interface SeedLesson4_12Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson4_12 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson4_12Result> => {
    const now = Date.now();
    const lessonSlug = linearTransformationsSlug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 4,
          title: "Linear Transformations and Matrices",
          slug: lessonSlug,
          description: "AP Precalculus Topic 4.12: Linear Transformations and Matrices",
          orderIndex: 12,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", linearTransformationsVersion),
      )
      .unique();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: linearTransformationsVersion,
          title: "Linear Transformations and Matrices",
          description: "AP Precalculus Topic 4.12: Linear Transformations and Matrices",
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
                "Draw a rectangle with corners $(0,0)$, $(4,0)$, $(4,2)$ and $(0,2)$. Double each horizontal coordinate. Halve each vertical coordinate. Compare the original and new areas. Can the shape change while the area stays the same?",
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
                "- A **linear transformation** of the plane preserves vector addition and scalar multiplication. It sends the origin to the origin.\n- An **image** is the output of a transformation. The original figure is the **pre-image**.\n- The **standard matrix** has the images of the two standard unit vectors as its columns.\n- The **area scale factor** multiplies the original area to give the image area.",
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
                "**Transform a vector**\n\nMultiply the matrix by the input column. Each row gives one coordinate of the output.\n\n$$\\begin{bmatrix} x' \\\\ y' \\end{bmatrix}=\\begin{bmatrix} a & b \\\\ c & d \\end{bmatrix}\\begin{bmatrix} x \\\\ y \\end{bmatrix}=\\begin{bmatrix} ax+by \\\\ cx+dy \\end{bmatrix}$$\n\nThe first column is the image of $(1,0)$. The second column is the image of $(0,1)$. Use these images to construct the matrix of a linear transformation.\n\n| Transformation | Matrix | Image of $(x,y)$ |\n|---|---|---|\n| Reflect across the $x$-axis | $\\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix}$ | $(x,-y)$ |\n| Reflect across the $y$-axis | $\\begin{bmatrix} -1 & 0 \\\\ 0 & 1 \\end{bmatrix}$ | $(-x,y)$ |\n| Scale horizontally by $k$ | $\\begin{bmatrix} k & 0 \\\\ 0 & 1 \\end{bmatrix}$ | $(kx,y)$ |\n| Scale vertically by $k$ | $\\begin{bmatrix} 1 & 0 \\\\ 0 & k \\end{bmatrix}$ | $(x,ky)$ |\n| Rotate counterclockwise by $\\theta$ about the origin | $\\begin{bmatrix} \\cos\\theta & -\\sin\\theta \\\\ \\sin\\theta & \\cos\\theta \\end{bmatrix}$ | $(x\\cos\\theta-y\\sin\\theta,x\\sin\\theta+y\\cos\\theta)$ |\n\n**Transform an area**\n\nThe columns of $A$ give two sides of the image of the unit square. The area of this parallelogram is $|\\det(A)|$. Multiply the area of any plane figure by this scale factor. A negative determinant reverses orientation. A zero determinant maps the plane to a line or to the origin. The image then has zero area.",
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
                "**Example 1:** Reflect the triangle with vertices $(1,2)$, $(3,1)$ and $(2,4)$ across the $x$-axis.\n\nUse the reflection matrix. For the first vertex, calculate the output vector.\n\n$$\\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix}\\begin{bmatrix} 1 \\\\ 2 \\end{bmatrix}=\\begin{bmatrix} 1 \\\\ -2 \\end{bmatrix}$$\n\nThe rule is $(x,y)\\mapsto(x,-y)$. The image vertices are $(1,-2)$, $(3,-1)$ and $(2,-4)$.\n\nPut the vertex coordinates in columns of a $2 \\times 3$ matrix. One product reflects all three vertices. Each output column corresponds to the input column in the same position.\n\n$$\\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix}\\begin{bmatrix} 1 & 3 & 2 \\\\ 2 & 1 & 4 \\end{bmatrix}=\\begin{bmatrix} 1 & 3 & 2 \\\\ -2 & -1 & -4 \\end{bmatrix}$$\n\n**Example 2:** Describe the action of $A=\\begin{bmatrix} 2 & 0 \\\\ 0 & -3 \\end{bmatrix}$ on a figure of area 5 square units.\n\nThe rule is $(x,y)\\mapsto(2x,-3y)$. Stretch horizontally by 2 and vertically by 3. Reflect across the $x$-axis.\n\nThe determinant is $\\det(A) = -6$. The area scale factor is $|-6|=6$. The image has 6 times the original area. Its area is $6(5)=30$ square units.",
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
                "**Problem 1:** Apply $\\begin{bmatrix} 0 & -1 \\\\ 1 & 0 \\end{bmatrix}$ to $(3,1)$. Name the transformation and its center.\n\n**Hint.** Compare the entries with the rotation matrix at $\\theta=90°$.\n\n**Problem 2:** Find the image of $(2,-1)$ under $\\begin{bmatrix} 4 & 1 \\\\ 2 & 3 \\end{bmatrix}$. Find the area scale factor.\n\n**Hint.** Use the rows to find the coordinates. Use the determinant to find the scale factor.",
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
                "**Problem 1:** A square has vertices $(0,0)$, $(1,0)$, $(1,1)$ and $(0,1)$. Use one matrix product with four input columns to find the image vertices under $A=\\begin{bmatrix} 2 & 0 \\\\ 0 & 1 \\end{bmatrix}$. Find the new area and check it using the determinant.\n\n**Problem 2:** Write the matrix for a reflection across $y=x$. Use the images of $(1,0)$ and $(0,1)$ to justify your matrix. Apply it to $(3,-2)$.\n\n**Problem 3:** Suppose $\\det(A) = 0$ for a $2 \\times 2$ matrix $A$. What is the area of the image of a triangle? Explain using the column vectors of $A$.",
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
                "**Exit Ticket:** Apply $\\begin{bmatrix} 1 & 2 \\\\ 2 & 1 \\end{bmatrix}$ to $(3,-1)$. Find the image area of a figure with original area 4 square units. Explain why you use the absolute value of the determinant.\n\n**Lesson Summary:** The rows of a matrix give the output coordinates. The columns show the images of the standard unit vectors. The absolute value of the determinant gives the area scale factor.",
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
