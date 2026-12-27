import { upsertLessonPhases } from "./lesson_phases";
import { internalMutation } from "../../_generated/server";
import type { Id } from "../../_generated/dataModel";

export const transitionModelSlug = "4-14-matrix-inverses";
export const transitionModelVersion = 3;

interface SeedLesson4_14Result {
  lessonId: Id<"lessons">;
  lessonVersionId: Id<"lesson_versions">;
  phasesCreated: number;
  activitiesCreated: number;
}

export const seedLesson4_14 = internalMutation({
  args: {},
  handler: async (ctx): Promise<SeedLesson4_14Result> => {
    const now = Date.now();
    const lessonSlug = transitionModelSlug;

    const existingLesson = await ctx.db
      .query("lessons")
      .withIndex("by_course_and_slug", (q) => q.eq("courseKey", "precalc").eq("slug", lessonSlug))
      .unique();

    const lessonId: Id<"lessons"> = existingLesson
      ? existingLesson._id
      : await ctx.db.insert("lessons", {
          courseKey: "precalc",
          unitNumber: 4,
          title: "Matrices Modeling Contexts",
          slug: lessonSlug,
          description: "AP Precalculus Topic 4.14: Matrices Modeling Contexts",
          orderIndex: 14,
          createdAt: now,
          updatedAt: now,
        });

    const existingLessonVersion = await ctx.db
      .query("lesson_versions")
      .withIndex("by_lesson_and_version", (q) =>
        q.eq("lessonId", lessonId).eq("version", transitionModelVersion),
      )
      .unique();

    const lessonVersionId: Id<"lesson_versions"> = existingLessonVersion
      ? existingLessonVersion._id
      : await ctx.db.insert("lesson_versions", {
          lessonId,
          version: transitionModelVersion,
          title: "Matrices Modeling Transitions Between Two States",
          description: "AP Precalculus Topic 4.14: Matrices Modeling Contexts",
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
                "Tank A holds 48 liters of water. Tank B holds 72 liters. Each hour, 25% of the water in A moves to B. At the same time, 50% of the water in B moves to A. Use the amounts at the start of the hour for both transfers. No water enters or leaves the system.\n\nDraw an arrow for each transfer. Label the amounts that move and the amounts that stay. How much water does each tank hold after one hour? What total should you get every hour?",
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
                "- A **state vector** lists the amount in each state at one time. Use a column with a fixed order.\n- A **transition matrix** gives the fraction that moves from each starting state to each destination in one step. Include the fraction that stays.\n- A **steady state** is a distribution that stays the same after one step. Transfers can still occur.\n- A **singular matrix** has determinant zero. It has no inverse.",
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
                "**Build a model.** Assume two states A and B, a fixed total and the same transfer rates at every step. Let $p$ be the fraction that moves from A to B. Let $q$ be the fraction that moves from B to A.\n\nPut A first in each vector. Each column represents a starting state. Each row represents a destination.\n\n$$v_k = \\begin{bmatrix} A_k \\\\ B_k \\end{bmatrix}, \\qquad T = \\begin{bmatrix} 1-p & q \\\\ p & 1-q \\end{bmatrix}$$\n\nRead the first column down. The fraction $1-p$ stays in A and $p$ moves to B. Check that each entry is between 0 and 1 and each column sums to 1.\n\n**Predict future and past states.** Multiply on the left. For any positive integer $n$ the same matrix applies at each step.\n\n$$v_{k+1} = Tv_k, \\qquad v_{k+n} = T^n v_k$$\n\nIf $\\det(T) \\ne 0$, apply the inverse once per step back.\n\n$$v_{k-n} = (T^{-1})^n v_k$$\n\nCheck that each result has the original total. Reject a negative amount as impossible in this model. Multiply forward to check a previous state.\n\n**Check a steady state.** Repeat the forward step to look for a pattern. A steady state $s$ must satisfy $Ts = s$ and have the original total. Equivalently, the amounts that move each way must match. A sequence need not settle. If all the water switches tanks each hour, unequal amounts alternate forever.",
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
                "**Build the tank model.** In one hour, 75% stays in A and 50% stays in B. The first row collects all water that ends in A.\n\n$$T = \\begin{bmatrix} 0.75 & 0.50 \\\\ 0.25 & 0.50 \\end{bmatrix}, \\qquad v_0 = \\begin{bmatrix} 48 \\\\ 72 \\end{bmatrix}$$\n\n**Step forward.** The first tank receives $0.75(48) + 0.50(72) = 72$ liters. Use the new amounts for the next hour.\n\n$$v_1 = Tv_0 = \\begin{bmatrix} 72 \\\\ 48 \\end{bmatrix}, \\qquad v_2 = Tv_1 = \\begin{bmatrix} 78 \\\\ 42 \\end{bmatrix}$$\n\n$$v_3 = Tv_2 = \\begin{bmatrix} 79.5 \\\\ 40.5 \\end{bmatrix}$$\n\n**Check the pattern.** The total stays at 120 liters. For equal transfers, $0.25A = 0.50B$. Thus $A = 2B$ and $3B = 120$. Check the proposed steady state.\n\n$$T\\begin{bmatrix} 80 \\\\ 40 \\end{bmatrix} = \\begin{bmatrix} 80 \\\\ 40 \\end{bmatrix}$$\n\nEach tank sends 20 liters to the other tank every hour.\n\n**Step back.** The determinant is $0.75(0.50)-0.50(0.25)=0.25$. Use the inverse twice to recover the starting amounts from hour 2.\n\n$$T^{-1} = \\begin{bmatrix} 2 & -2 \\\\ -1 & 3 \\end{bmatrix}$$\n\n$$T^{-1}\\begin{bmatrix} 78 \\\\ 42 \\end{bmatrix} = \\begin{bmatrix} 72 \\\\ 48 \\end{bmatrix}, \\qquad T^{-1}\\begin{bmatrix} 72 \\\\ 48 \\end{bmatrix} = \\begin{bmatrix} 48 \\\\ 72 \\end{bmatrix}$$\n\n**When can the past be ambiguous?** Suppose each tank sends half its water to the other. The two columns now match. The matrix is singular. Starting with 48 and 72 liters or 80 and 40 liters gives 60 liters in each tank after one hour. The new amounts cannot identify a unique starting pair.\n\n**Optional review of linear systems.** A bakery uses 2 cups of flour and 1 cup of sugar per batch of cookies. It uses 3 cups of flour and 2 cups of sugar per cake. It uses exactly 14 cups of flour and 9 cups of sugar. Solve for the number of batches $x$ and cakes $y$.\n\n$$\\begin{bmatrix} 2 & 3 \\\\ 1 & 2 \\end{bmatrix}\\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} 14 \\\\ 9 \\end{bmatrix}$$\n\nThe determinant is 1. Multiply by the inverse.\n\n$$\\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} 2 & -3 \\\\ -1 & 2 \\end{bmatrix}\\begin{bmatrix} 14 \\\\ 9 \\end{bmatrix} = \\begin{bmatrix} 1 \\\\ 4 \\end{bmatrix}$$\n\nOne batch of cookies and four cakes use all the ingredients. Here the matrix records ingredients per item. Its columns need not sum to 1.",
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
                "Two reservoirs share 90 cubic meters of water. Each day, 50% of the water in North moves to South. At the same time, 25% of the water in South moves to North. No water enters or leaves. Use North first.\n\n1. North starts with 62 cubic meters and South with 28. Build the transition matrix. Find the state after one day and after two days.\n2. On another day, North holds 28 cubic meters and South holds 62. Use the inverse to recover the state one day earlier. Check by moving forward.\n3. Find a steady state. Verify it by multiplication.\n\n**Hint.** Label each column with its starting reservoir. For the last question, set the two transfer amounts equal. Use the fixed total to find both amounts.",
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
                "Two stations share 200 bikes. No bikes enter or leave the system. Each day, 20% of the bikes at East move to West. At the same time, 30% of the bikes at West move to East. Use East first. Treat the rates as fixed for the model.\n\n**Problem 1.** Start with 40 bikes at East and 160 at West. Build a transition matrix. Explain what each entry means. Predict the number at each station for each of the next three days. Check the totals.\n\n**Problem 2.** A separate count gives 130 bikes at East and 70 at West. Find the inverse. Predict the counts two days earlier. Verify your answer by moving forward. Find and verify a steady state for the 200 bikes.\n\n**Problem 3.** Keep the East transfer rate at 20%. Change the West transfer rate to 80%. Write the new matrix. Show that two different starting distributions give the same result after one day. Explain why the determinant matters.\n\n**Optional systems practice.** Each acre of corn uses 4 hours of labor and 2 tons of water. Each acre of wheat uses 3 hours of labor and 3 tons of water. A farm uses exactly 24 hours of labor and 18 tons of water. Solve for both areas using a matrix. Check by substitution.",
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
                "**Exit ticket.** Account A holds 70 dollars. Account B holds 30 dollars. Each month, 10% of A moves to B and 40% of B moves to A. Both transfers use the starting balances. There are no other changes.\n\nUse A first. Write the transition matrix. Find the balances next month. Use the inverse to recover the balances last month. Would 80 dollars in A and 20 dollars in B form a steady state? Explain.",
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
