import type { LessonCheck } from "@math-platform/lesson-renderer/components";

const substitution: LessonCheck = {
  title: "Solve a system by substitution",
  earlierLesson: "Integrated Math 1, Lesson 7.2",
  entry: {
    prompt:
      "Use substitution to solve y = 3x − 4 and 2x + y = 11. Which ordered pair is the solution?",
    choices: ["(5, 3)", "(3, 5)", "(3, 7)", "(1, −1)"],
    answer: "(3, 5)",
    explanation:
      "Replace y in the second equation. Then 2x + (3x − 4) = 11, so 5x = 15 and x = 3. Use y = 3(3) − 4 = 5. Check that 2(3) + 5 = 11.",
  },
  step: {
    prompt: "Use y = 2x + 3 to replace y in 5x − 2y = −4. Which equation results?",
    choices: [
      "5x − 2(2x) + 3 = −4",
      "5x − (2x + 3) = −4",
      "5x − 2(2x + 3) = −4",
      "5x + 2(2x + 3) = −4",
    ],
    answer: "5x − 2(2x + 3) = −4",
    explanation:
      "The factor −2 multiplies all of y. Put 2x + 3 in parentheses. The term −2y becomes −2(2x + 3).",
  },
  retry: {
    prompt: "Use y = 4 − x to replace y in 2x + 3y = 7. Which equation results?",
    choices: ["2x + 3(4 − x) = 7", "2x + 12 − x = 7", "2x + 3(x − 4) = 7", "2x + 4 − x = 7"],
    answer: "2x + 3(4 − x) = 7",
    explanation:
      "Replace the whole variable y with 4 − x. The term 3y becomes 3(4 − x). Both terms inside the parentheses have a factor of 3 after distribution.",
  },
  returnTask: {
    prompt:
      "Use substitution to solve y = 2 − 3x and 4x + 2y = 12. Which ordered pair is the solution?",
    choices: ["(4, −10)", "(14, −4)", "(−4, −10)", "(−4, 14)"],
    answer: "(−4, 14)",
    explanation:
      "Use 4x + 2(2 − 3x) = 12. Then −2x + 4 = 12, so x = −4. Substitution gives y = 2 − 3(−4) = 14. Check that −16 + 28 = 12.",
  },
};

export const lessonChecks: Record<string, LessonCheck[]> = {
  "module-8-lesson-3": [
    {
      title: "Compare local and absolute extrema",
      earlierLesson: "Integrated Math 1, Lesson 3.5",
      entry: {
        prompt:
          "A graph consists of line segments joining (−5, 9), (−2, −4), (1, 6) and (4, 0) in order. What are the interior local maximum value and the absolute maximum value, in that order?",
        choices: ["9 and 6", "6 and 6", "6 and 9", "1 and −5"],
        answer: "6 and 9",
        explanation:
          "The graph rises to (1, 6) and then falls. The local maximum value there is 6. Compare all turns and both endpoints. The left endpoint gives the highest value, 9.",
      },
      step: {
        prompt:
          "A graph rises from (−4, −6) to (−1, 3) and then falls to (3, 1). What is the local maximum value at the turn?",
        choices: ["−1", "3", "1", "−6"],
        answer: "3",
        explanation:
          "At (−1, 3), the graph changes from rising to falling. Nearby points on both sides are lower. The output 3 is the maximum value at this turn.",
      },
      retry: {
        prompt:
          "A graph joins (−6, 7), (−3, −4), (0, 5) and (3, 2) with straight segments in order. What is the local maximum value at an interior turn?",
        choices: ["7", "−4", "0", "5"],
        answer: "5",
        explanation:
          "The graph rises from (−3, −4) to (0, 5) and falls from there to (3, 2). The peak has value 5. The higher point at the left endpoint is not an interior turn.",
      },
      returnTask: {
        prompt:
          "A graph consists of line segments joining (−6, −9), (−2, 4), (2, −5) and (5, 3) in order. What are the interior local minimum value and the absolute minimum value, in that order?",
        choices: ["−5 and −9", "−9 and −5", "−5 and −5", "2 and −6"],
        answer: "−5 and −9",
        explanation:
          "The graph falls to (2, −5) and rises after that point. The local minimum value there is −5. The lowest value on the whole graph is −9 at the left endpoint.",
      },
    },
  ],
  "module-9-lesson-1": [
    {
      title: "Solve and graph a linear inequality",
      earlierLesson: "Integrated Math 1, Lesson 6.1",
      entry: {
        prompt: "Solve −4x + 3 ≤ 19. Which number line shows the solution?",
        choices: [
          "Closed circle at −4, shade left",
          "Open circle at −4, shade right",
          "Open circle at −4, shade left",
          "Closed circle at −4, shade right",
        ],
        answer: "Closed circle at −4, shade right",
        explanation:
          "Subtract 3 to get −4x ≤ 16. Divide by −4 and reverse the inequality to get x ≥ −4. Include −4 with a closed circle and shade right.",
      },
      step: {
        prompt: "Which number line shows t < −6?",
        choices: [
          "Open circle at −6, shade left",
          "Closed circle at −6, shade left",
          "Open circle at −6, shade right",
          "Closed circle at −6, shade right",
        ],
        answer: "Open circle at −6, shade left",
        explanation:
          "The sign < excludes −6. Draw an open circle there. Smaller numbers, such as −7, lie to the left.",
      },
      retry: {
        prompt: "Which number line shows z ≥ 7?",
        choices: [
          "Open circle at 7, shade right",
          "Closed circle at 7, shade left",
          "Closed circle at 7, shade right",
          "Open circle at 7, shade left",
        ],
        answer: "Closed circle at 7, shade right",
        explanation:
          "The sign ≥ includes 7. Draw a closed circle there. Larger numbers, such as 8, lie to the right.",
      },
      returnTask: {
        prompt: "Solve −3x + 5 > −13. Which number line shows the solution?",
        choices: [
          "Open circle at 6, shade right",
          "Open circle at 6, shade left",
          "Closed circle at 6, shade left",
          "Closed circle at 6, shade right",
        ],
        answer: "Open circle at 6, shade left",
        explanation:
          "Subtract 5 to get −3x > −18. Divide by −3 and reverse the inequality to get x < 6. Exclude 6 with an open circle and shade left.",
      },
    },
  ],
  "module-9-lesson-4": [
    {
      title: "Find the intersection of two lines",
      earlierLesson: "Integrated Math 1, Lesson 7.1",
      entry: {
        prompt:
          "Graph the line through (0, −2) and (2, 2). On the same grid, graph the line through (0, 7) and (5, 2). Which point solves the system?",
        choices: ["(3, 4)", "(4, 3)", "(2, 2)", "(5, 2)"],
        answer: "(3, 4)",
        explanation:
          "The first line rises 2 units per unit to the right. The second falls 1. They cross at (3, 4). At x = 3, both 2x − 2 and 7 − x give 4.",
      },
      step: {
        prompt:
          "Two lines cross at one point. From the origin, move 4 units left and 3 units up to reach it. Which ordered pair solves the system?",
        choices: ["(4, 3)", "(3, −4)", "(−4, −3)", "(−4, 3)"],
        answer: "(−4, 3)",
        explanation:
          "Both lines contain their crossing point. Read the horizontal coordinate first. Moving left gives x = −4. Moving up gives y = 3.",
      },
      retry: {
        prompt:
          "The only crossing of two lines is 2 units right and 5 units down from the origin. Which ordered pair solves the system?",
        choices: ["(−5, 2)", "(2, −5)", "(2, 5)", "(−2, 5)"],
        answer: "(2, −5)",
        explanation:
          "The crossing is the common solution. Moving right gives x = 2. Moving down gives y = −5. Write the coordinates as (2, −5).",
      },
      returnTask: {
        prompt: "Graph y = x − 2 and y = −2x + 10 on the same grid. Which point solves the system?",
        choices: ["(2, 4)", "(0, −2)", "(4, 2)", "(5, 0)"],
        answer: "(4, 2)",
        explanation:
          "Draw the first line through (0, −2) and (2, 0). Draw the second through (0, 10) and (5, 0). At the crossing, x = 4 and both outputs equal 2.",
      },
    },
    substitution,
  ],
  "module-9-lesson-5": [substitution],
  "module-9-lesson-6": [
    {
      title: "Test a point in a system of inequalities",
      earlierLesson: "Integrated Math 1, Lesson 6.5",
      entry: {
        prompt: "Does (2, −1) satisfy the system y > 2x − 5 and x + y ≤ 1?",
        choices: [
          "No. Only the first inequality holds.",
          "No. Only the second inequality holds.",
          "No. Neither inequality holds.",
          "Yes. Both inequalities hold.",
        ],
        answer: "No. Only the second inequality holds.",
        explanation:
          "The first test gives −1 > 2(2) − 5, or −1 > −1. This is false. The second gives 2 + (−1) ≤ 1, which is true. A solution must satisfy both.",
      },
      step: {
        prompt: "Where is (1, −1) on the graph of 3x − y ≤ 4?",
        choices: [
          "On the boundary and excluded",
          "Inside the region, off the boundary",
          "On the boundary and included",
          "Outside the region, off the boundary",
        ],
        answer: "On the boundary and included",
        explanation:
          "Substitute both coordinates. The result is 3(1) − (−1) = 4. Equality puts the point on the boundary. The sign ≤ includes it.",
      },
      retry: {
        prompt: "Where is (−1, 7) on the graph of y < −2x + 5?",
        choices: [
          "Inside the region, off the boundary",
          "Outside the region, off the boundary",
          "On the boundary and included",
          "On the boundary and excluded",
        ],
        answer: "On the boundary and excluded",
        explanation:
          "At x = −1, the boundary height is −2(−1) + 5 = 7. The point lies on this line. The strict sign < excludes it because 7 < 7 is false.",
      },
      returnTask: {
        prompt: "Does (−2, 3) satisfy the system 3x + y ≥ −3 and y − x < 6?",
        choices: [
          "No. Only the second inequality holds.",
          "No. Neither inequality holds.",
          "Yes. Both inequalities hold.",
          "No. Only the first inequality holds.",
        ],
        answer: "Yes. Both inequalities hold.",
        explanation:
          "The first test gives 3(−2) + 3 = −3, and ≥ permits equality. The second gives 3 − (−2) = 5, which is less than 6. Both inequalities hold.",
      },
    },
  ],
  "module-9-lesson-9": [
    {
      title: "Classify the solutions of an absolute value inequality",
      earlierLesson: "Integrated Math 1, Lesson 6.4",
      entry: {
        prompt: "Which real numbers solve 2|x + 3| + 5 ≤ 1?",
        choices: ["−5 ≤ x ≤ −1", "All real numbers", "x ≤ −5 or x ≥ −1", "No real numbers"],
        answer: "No real numbers",
        explanation:
          "Subtract 5 and divide by 2 to get |x + 3| ≤ −2. The graph of y = |x + 3| never falls below zero. No point lies at or below height −2.",
      },
      step: {
        prompt: "Which real numbers solve |x − 7| > −4?",
        choices: ["All real numbers", "3 < x < 11", "No real numbers", "x < 3 or x > 11"],
        answer: "All real numbers",
        explanation:
          "The distance from x to 7 is at least zero. Even its smallest value, zero, is greater than −4.",
      },
      retry: {
        prompt: "Which real numbers solve |x + 2| < −3?",
        choices: ["−5 < x < 1", "No real numbers", "All real numbers", "x < −5 or x > 1"],
        answer: "No real numbers",
        explanation: "The distance from x to −2 cannot be negative. No distance is less than −3.",
      },
      returnTask: {
        prompt: "Which real numbers solve 6 − 2|x − 4| < 10?",
        choices: ["x < 2 or x > 6", "No real numbers", "All real numbers", "2 < x < 6"],
        answer: "All real numbers",
        explanation:
          "Subtract 6 and divide by −2. Reverse the sign to get |x − 4| > −2. Every absolute value is at least zero, so every real input works.",
      },
    },
  ],
  "module-11-lesson-2": [
    {
      title: "Multiply a polynomial by a monomial",
      earlierLesson: "Integrated Math 1, Lesson 1.4",
      entry: {
        prompt: "Expand −3x(2x² − 4x + 5). Which polynomial is the product?",
        choices: ["−6x³ + 12x² − 15x", "−6x³ − 12x² − 15x", "−6x² + 12x − 15", "−6x³ − 4x + 5"],
        answer: "−6x³ + 12x² − 15x",
        explanation:
          "Multiply every term by −3x. The coefficients are −6, 12 and −15. Multiplication by x increases each exponent by 1, giving −6x³ + 12x² − 15x.",
      },
      step: {
        prompt: "Distribute and combine like terms in −4(2t − 3) + 5t. What is the result?",
        choices: ["−3t − 12", "−13t + 12", "−3t − 3", "−3t + 12"],
        answer: "−3t + 12",
        explanation:
          "Multiply both terms by −4. The product (−4)(−3) is positive. Combine −8t + 12 + 5t to get −3t + 12.",
      },
      retry: {
        prompt: "Distribute and combine like terms in −2(5m + 4) + 3m. What is the result?",
        choices: ["−7m + 8", "−7m − 8", "−13m − 8", "−7m + 4"],
        answer: "−7m − 8",
        explanation:
          "Distribute −2 to get −10m − 8 + 3m. Combine the m terms. Their coefficient is −10 + 3 = −7, so the result is −7m − 8.",
      },
      returnTask: {
        prompt: "Expand −2t²(4t² + 3t − 6). Which polynomial is the product?",
        choices: ["−8t⁴ − 6t³ − 12t²", "−8t⁴ − 6t² + 12", "−8t⁴ − 6t³ + 12t²", "−8t⁴ + 3t − 6"],
        answer: "−8t⁴ − 6t³ + 12t²",
        explanation:
          "Multiply the coefficients by −2 to get −8, −6 and 12. Add 2 to the exponents 2, 1 and 0. The product is −8t⁴ − 6t³ + 12t².",
      },
    },
  ],
};
