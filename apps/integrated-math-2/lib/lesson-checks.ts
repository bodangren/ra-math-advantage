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
  ],
  "module-9-lesson-5": [
    substitution,
    {
      title: "Solve a system by elimination",
      earlierLesson: "Integrated Math 1, Lessons 7.3 and 7.4",
      entry: {
        prompt:
          "Solve 3x + 2y = 8 and 2x − 3y = 1. Eliminate y by addition. Choose the least positive integer multipliers in equation order and the solution (x, y).",
        choices: ["2 and 3. (2, 1)", "3 and 2. (1, 2)", "3 and 2. (2, 1)", "2 and 3. (1, 2)"],
        answer: "3 and 2. (2, 1)",
        explanation:
          "Multiply the first equation by 3 and the second by 2. Add 9x + 6y = 24 and 4x − 6y = 2. Then 13x = 26, so x = 2. Use 6 + 2y = 8 to get y = 1. Check that 4 − 3 = 1.",
      },
      step: {
        prompt: "Add 5x − 4y = −6 and 3x + 4y = 22. Which equation remains?",
        choices: ["8x = 28", "8x = 16", "2x = −28", "8x − 8y = 16"],
        answer: "8x = 16",
        explanation:
          "The opposite terms −4y and 4y cancel. Add 5x and 3x to get 8x. Add −6 and 22 to get 16.",
      },
      retry: {
        prompt:
          "Multiply 2x + 3y = 7 by 2. Multiply 5x + 2y = −10 by −3. Add the new equations. Which equation remains?",
        choices: ["−11x = −16", "19x = 44", "−11x = 4", "−11x = 44"],
        answer: "−11x = 44",
        explanation:
          "Multiply every term on both sides. The equations become 4x + 6y = 14 and −15x − 6y = 30. The product of −3 and −10 is positive. Add to get −11x = 44.",
      },
      returnTask: {
        prompt:
          "Solve 4x + 3y = 2 and 3x + 2y = 1. Eliminate y by subtraction. Choose the least positive integer multipliers in equation order and the solution (x, y).",
        choices: ["2 and 3. (−1, 2)", "3 and 2. (−1, 2)", "3 and 2. (1, −1)", "2 and 3. (1, −1)"],
        answer: "2 and 3. (−1, 2)",
        explanation:
          "Multiply the first equation by 2 and the second by 3. This gives 8x + 6y = 4 and 9x + 6y = 3. Subtract the second equation from the first to get −x = 1. Then x = −1 and −4 + 3y = 2 gives y = 2. Check that −3 + 4 = 1.",
      },
    },
  ],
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
  "module-10-lesson-2": [
    {
      title: "Divide powers with the same base",
      earlierLesson: "Integrated Math 2, Lesson 10.1",
      entry: {
        prompt: "For m ≠ 0, simplify 18m⁸ ÷ (3m⁵).",
        choices: ["6m¹³", "6m³", "15m³", "6/m³"],
        answer: "6m³",
        explanation:
          "Divide 18 by 3 to get 6. Write m⁸ as m⁵ · m³. Cancel the common factor m⁵ to get 6m³.",
      },
      step: {
        prompt: "Write t⁶ · t³ as one power of t.",
        choices: ["t¹⁸", "t³", "t⁹", "2t⁹"],
        answer: "t⁹",
        explanation:
          "The first power has six factors of t. The second has three. Multiply the powers by adding their exponents. The result is t⁹.",
      },
      retry: {
        prompt: "Which power equals a² · a⁶ for every real a?",
        choices: ["a⁸", "a⁴", "a¹²", "2a⁸"],
        answer: "a⁸",
        explanation:
          "The bases are the same. Count the factors of a. There are 2 + 6 = 8, so the product is a⁸.",
      },
      returnTask: {
        prompt: "For p ≠ 0, simplify 28p³ ÷ (7p⁵). Use positive exponents.",
        choices: ["4p²", "4p⁸", "21/p²", "4/p²"],
        answer: "4/p²",
        explanation:
          "Divide 28 by 7 to get 4. Write the denominator power as p³ · p². Cancel p³ from the numerator and denominator. The factor p² stays in the denominator.",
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
    {
      title: "Solve a polynomial equation by expanding the product",
      earlierLesson: "This lesson, multiplication by a monomial",
      entry: {
        prompt: "Solve x(3x + 4) − 6 = 3x² + 14. What is x?",
        choices: ["2", "−5", "5", "20"],
        answer: "5",
        explanation:
          "Multiply both terms by x. The equation becomes 3x² + 4x − 6 = 3x² + 14. Subtract 3x² from both sides. Then 4x = 20, so x = 5.",
      },
      step: {
        prompt: "Expand −2t(4t − 5). Which expression gives the product?",
        choices: ["−8t² + 10t", "−8t² − 10t", "−8t² − 5", "−8t + 10"],
        answer: "−8t² + 10t",
        explanation:
          "Multiply −2t by 4t to get −8t². Multiply −2t by −5 to get 10t. Add the products to get −8t² + 10t.",
      },
      retry: {
        prompt: "Expand 3m(2m + 7). Which expression gives the product?",
        choices: ["6m² + 7", "6m + 21", "6m² + 21", "6m² + 21m"],
        answer: "6m² + 21m",
        explanation:
          "Distribute 3m to both terms. The first product is 6m². The second product is 3m · 7 = 21m. Add the two products to get 6m² + 21m.",
      },
      returnTask: {
        prompt: "Solve y(4y − 5) + 3 = 4y² + 18. What is y?",
        choices: ["3", "−3", "−15", "15"],
        answer: "−3",
        explanation:
          "Expand y(4y − 5) to get 4y² − 5y. Subtract 4y² from both sides. Then −5y + 3 = 18, so −5y = 15. Divide by −5 to get y = −3.",
      },
    },
    {
      title: "Solve for the variable after the squared terms cancel",
      earlierLesson: "Integrated Math 1, Lesson 2.4",
      entry: {
        prompt: "Solve u(2u + 9) − 8 = 2u² + 5u + 16. What is u?",
        choices: ["6", "2", "−6", "4"],
        answer: "6",
        explanation:
          "Expand the product to get 2u² + 9u. Subtract 2u² from both sides to get 9u − 8 = 5u + 16. Subtract 5u and add 8. Then 4u = 24, so u = 6.",
      },
      step: {
        prompt: "Solve 7a − 9 = 4a + 3. What is a?",
        choices: ["−2", "4", "12", "−4"],
        answer: "4",
        explanation:
          "Subtract 4a from both sides. Then 3a − 9 = 3. Add 9 to get 3a = 12. Divide by 3 to get a = 4.",
      },
      retry: {
        prompt: "Solve 3b + 5 = 8b + 15. What is b?",
        choices: ["2", "−4", "−2", "−10"],
        answer: "−2",
        explanation:
          "Subtract 3b from both sides to get 5 = 5b + 15. Subtract 15 to get −10 = 5b. Divide by 5 to get b = −2.",
      },
      returnTask: {
        prompt: "Solve v(5v − 4) + 7 = 5v² + 2v + 31. What is v?",
        choices: ["4", "−12", "12", "−4"],
        answer: "−4",
        explanation:
          "Expand the product and subtract 5v² from both sides. This gives −4v + 7 = 2v + 31. Subtract 2v and then 7 to get −6v = 24. Divide by −6 to get v = −4.",
      },
    },
  ],
  "module-11-lesson-6": [
    {
      title: "Factor a quadratic trinomial by grouping",
      earlierLesson: "Integrated Math 2, Lesson 11.5",
      entry: {
        prompt:
          "Split 7x into 9x − 2x. Which factors result when you group the terms of 6x² + 7x − 3?",
        choices: ["(3x + 1)(2x − 3)", "(3x − 1)(2x + 3)", "(3x + 1)(2x + 3)", "(6x − 1)(x + 3)"],
        answer: "(3x − 1)(2x + 3)",
        explanation:
          "Group the terms as (6x² + 9x) + (−2x − 3). Factor each group to get 3x(2x + 3) − (2x + 3). Factor out 2x + 3 to get (3x − 1)(2x + 3).",
      },
      step: {
        prompt: "Factor the greatest common monomial out of 8t² − 12t. Which product results?",
        choices: ["4t(2t − 12)", "4t(2 − 3t)", "4t(2t − 3)", "4t(2t + 3)"],
        answer: "4t(2t − 3)",
        explanation:
          "The greatest common factor of 8 and 12 is 4. Both terms also have a factor of t. Remove 4t from each term to get 2t and −3.",
      },
      retry: {
        prompt: "Factor out the common binomial in 5a(a − 2) + 3(a − 2). Which product results?",
        choices: ["(5a + 3)(a − 2)", "(5a − 3)(a − 2)", "(5a + 3)(a + 2)", "8a(a − 2)"],
        answer: "(5a + 3)(a − 2)",
        explanation:
          "The two terms share the factor a − 2. The remaining factors are 5a and 3. Add them to obtain (5a + 3)(a − 2).",
      },
      returnTask: {
        prompt: "Which product gives the factorization of 6x² − 13x + 5 by grouping?",
        choices: ["(3x + 5)(2x + 1)", "(3x − 1)(2x − 5)", "(3x − 5)(2x + 1)", "(3x − 5)(2x − 1)"],
        answer: "(3x − 5)(2x − 1)",
        explanation:
          "The coefficients −3 and −10 have sum −13 and product 30. Split the middle term to get 6x² − 3x − 10x + 5. Group the terms to get 3x(2x − 1) − 5(2x − 1). The common binomial gives (3x − 5)(2x − 1).",
      },
    },
  ],
  "module-7-lesson-7": [
    {
      title: "Find the group that sets the denominator",
      earlierLesson: "Integrated Math 2, Lesson 7.7",
      entry: {
        prompt:
          "Of 40 people, 20 swim, 18 run and 12 do both. Draw a Venn diagram. Choose one person at random. Given that the person swims, what is the probability that the person runs?",
        choices: ["3/10", "2/3", "3/5", "1/5"],
        answer: "3/5",
        explanation:
          "Place 12 in both circles, 8 in swimming only and 6 in running only. That leaves 14 outside. Of the 20 swimmers, 12 run. The probability is 12/20 = 3/5.",
      },
      step: {
        prompt:
          "A group has 14 cyclists and 6 other people. Four cyclists wear blue. Choose one person at random. Given that the person cycles, what is the probability that the person wears blue?",
        choices: ["2/7", "1/5", "3/7"],
        answer: "2/7",
        explanation:
          "Use only the 14 cyclists. Four of them wear blue. Divide 4 by 14 and simplify to 2/7.",
      },
      retry: {
        prompt:
          "A box holds 12 red blocks and 8 green blocks. Nine blocks are cubes. Five of those cubes are green. Choose one block at random. Given that the block is a cube, what is the probability that it is green?",
        choices: ["5/8", "5/9", "1/4"],
        answer: "5/9",
        explanation:
          "The condition leaves nine cubes. Five of them are green. The denominator is 9, even though there are 8 green blocks.",
      },
      returnTask: {
        prompt:
          "Make a two-way table for a class of 30 students. Of 12 walkers, 8 carry lunch. Of 18 bus riders, 6 carry lunch. Choose one student at random. Given that the student carries lunch, what is the probability that the student walks?",
        choices: ["2/3", "4/15", "3/7", "4/7"],
        answer: "4/7",
        explanation:
          "The walker row has 8 with lunch and 4 without. The bus row has 6 with lunch and 12 without. Of the 14 who carry lunch, 8 walk. Divide to get 8/14 = 4/7.",
      },
    },
  ],
  "module-9-lesson-7": [
    {
      title: "Graph the boundaries and find the corner",
      earlierLesson: "Integrated Math 2, Lesson 9.6",
      entry: {
        prompt:
          "Graph x ≥ 0, y ≥ 0, y ≤ 4 and x + y ≤ 7. Which vertex of the feasible region lies off both axes?",
        choices: ["(4, 3)", "(3, 4)", "(7, 4)", "(4, 4)"],
        answer: "(3, 4)",
        explanation:
          "Draw solid boundaries in the first quadrant. Shade below both upper bounds. The two upper boundaries meet where y = 4 and x + 4 = 7. The vertices are (0, 0), (7, 0), (3, 4) and (0, 4).",
      },
      step: {
        prompt: "Graph 2x + y ≤ 8 and y ≥ 1. What describes the overlap?",
        choices: ["1 < y < 8 − 2x", "8 − 2x ≤ y ≤ 1", "1 ≤ y ≤ 8 − 2x"],
        answer: "1 ≤ y ≤ 8 − 2x",
        explanation:
          "Solve for y to get y ≤ 8 − 2x. Shade on or below this line and on or above y = 1. Include both boundaries where they meet the other condition.",
      },
      retry: {
        prompt: "Graph x − 2y < 6 and y ≤ 4. What describes the overlap?",
        choices: ["x/2 − 3 < y ≤ 4", "4 ≤ y < x/2 − 3", "x/2 − 3 ≤ y < 4"],
        answer: "x/2 − 3 < y ≤ 4",
        explanation:
          "Divide −2y < 6 − x by −2 and reverse the inequality. Then y > x/2 − 3. Shade above the dashed line and on or below the solid line y = 4.",
      },
      returnTask: {
        prompt:
          "Graph x ≥ 0, y ≥ 0, x ≤ 5 and x + 2y ≤ 11. Which feasible vertex lies off both axes?",
        choices: ["(3, 5)", "(5, 6)", "(5, 3)", "(5, 5.5)"],
        answer: "(5, 3)",
        explanation:
          "Shade the first quadrant to the left of x = 5 and below y = (11 − x)/2. Include all boundaries. At x = 5, the sloping boundary gives y = 3. The other vertices are (0, 0), (5, 0) and (0, 5.5).",
      },
    },
  ],
  "module-10-lesson-6": [
    {
      title: "Combine like radicals after subtraction",
      earlierLesson: "Integrated Math 2, Lesson 10.6",
      entry: {
        prompt: "Simplify (8√3 + 5√5) − (2√3 + 3√5).",
        choices: ["6√3 + 8√5", "6√3 + 2√5", "8√8"],
        answer: "6√3 + 2√5",
        explanation:
          "Subtract both terms in the second group. The coefficients of √3 give 8 − 2 = 6. The coefficients of √5 give 5 − 3 = 2. Keep the two radicals separate.",
      },
      step: {
        prompt: "Simplify 9√7 − 4√7.",
        choices: ["5√7", "5", "13√7"],
        answer: "5√7",
        explanation:
          "Both terms have the same radical factor. Subtract the coefficients to get (9 − 4)√7 = 5√7.",
      },
      retry: {
        prompt: "Combine −8√2 + 5√2.",
        choices: ["−13√2", "3√2", "−3√2"],
        answer: "−3√2",
        explanation: "Add the signed coefficients. Since −8 + 5 = −3, the result is −3√2.",
      },
      returnTask: {
        prompt: "Simplify (5√2 − 4√3) − (3√2 − 3√3).",
        choices: ["2√2 − 7√3", "8√2 − √3", "2√2 + √3", "2√2 − √3"],
        answer: "2√2 − √3",
        explanation:
          "Change both signs in the second group. The coefficients are 5 − 3 = 2 and −4 + 3 = −1. This gives 2√2 − √3.",
      },
    },
    {
      title: "Distribute a radical across two terms",
      earlierLesson: "Integrated Math 2, Lesson 10.6",
      entry: {
        prompt: "Simplify 3√2(√2 + √5).",
        choices: ["6 + √5", "3√14", "6 + 3√10"],
        answer: "6 + 3√10",
        explanation:
          "Multiply both terms by 3√2. The first product is 3 × 2 = 6. The second is 3√10.",
      },
      step: {
        prompt: "Multiply 2√3 by 3√2.",
        choices: ["5√5", "6√6", "6√5"],
        answer: "6√6",
        explanation:
          "The coefficients give 2 × 3 = 6. For the radical factor, multiply 3 by 2 inside the square root.",
      },
      retry: {
        prompt: "Expand √7(√7 − 2).",
        choices: ["7 − 2√7", "7 − 2", "√7 − 2√7"],
        answer: "7 − 2√7",
        explanation: "The product √7 × √7 is 7. Multiply −2 by √7 as well to get −2√7.",
      },
      returnTask: {
        prompt: "Simplify 2√5(√5 − 2√3).",
        choices: ["10 − 2√3", "10 − 4√15", "5 − 4√15", "10 + 4√15"],
        answer: "10 − 4√15",
        explanation:
          "The first product is 2 × 5 = 10. The second product is −4√15 because the coefficients multiply to −4 and 5 × 3 = 15.",
      },
    },
    {
      title: "Simplify each radical before combining terms",
      earlierLesson: "Integrated Math 2, Lesson 10.6",
      entry: {
        prompt: "Simplify √50 + √8.",
        choices: ["√58", "7√2", "3√2"],
        answer: "7√2",
        explanation:
          "Factor out perfect squares. Use √50 = 5√2 and √8 = 2√2. Add the coefficients to get 7√2.",
      },
      step: {
        prompt: "Simplify 4√3 − 6√3.",
        choices: ["2√3", "−2", "−2√3"],
        answer: "−2√3",
        explanation: "Keep the common factor √3. The difference of the coefficients is 4 − 6 = −2.",
      },
      retry: {
        prompt: "What is 2√5 + 7√5?",
        choices: ["9√5", "9√10", "14√5"],
        answer: "9√5",
        explanation: "Factor out √5. Add 2 and 7 to obtain the coefficient 9.",
      },
      returnTask: {
        prompt: "Simplify √75 − √12.",
        choices: ["√63", "7√3", "3√3"],
        answer: "3√3",
        explanation:
          "Since 75 = 25 × 3 and 12 = 4 × 3, the expression is 5√3 − 2√3. Subtract to get 3√3.",
      },
    },
  ],
  "module-12-lesson-5": [
    {
      title: "Find a maximum by completing the square",
      earlierLesson: "Integrated Math 2, Lesson 12.5",
      entry: {
        prompt:
          "The height of a ball in meters is h(t) = −5t² + 20t + 1 for time t in seconds during flight. Complete the square. When does the ball reach its greatest height and what is that height?",
        choices: ["2 s, 21 m", "4 s, 1 m", "2 s, 5 m", "−2 s, 21 m"],
        answer: "2 s, 21 m",
        explanation:
          "Factor −5 from the variable terms. Write t² − 4t = (t − 2)² − 4. Then h(t) = −5(t − 2)² + 21. The square is zero at 2 seconds, so the maximum is 21 meters.",
      },
      step: {
        prompt: "Which constant completes t² − 8t + c as a perfect square?",
        choices: ["−4", "4", "16"],
        answer: "16",
        explanation: "Half of −8 is −4. Its square is 16. The complete square is (t − 4)².",
      },
      retry: {
        prompt: "Which constant must you add to x² + 14x to make a perfect square?",
        choices: ["7", "49", "196"],
        answer: "49",
        explanation: "Half of 14 is 7. Square 7 to obtain 49. The trinomial equals (x + 7)².",
      },
      returnTask: {
        prompt:
          "A rectangle has perimeter 24 m. Let its width be w meters. Complete the square in the area formula. Which width gives the greatest area and what is that area?",
        choices: ["12 m, 144 m²", "6 m, 36 m²", "4 m, 32 m²", "6 m, 72 m²"],
        answer: "6 m, 36 m²",
        explanation:
          "The length is 12 − w and 0 < w < 12. The area is −w² + 12w = −(w − 6)² + 36. The maximum is 36 m² when w = 6.",
      },
    },
    {
      title: "Add the same constant on both sides",
      earlierLesson: "Integrated Math 2, Lesson 12.5",
      entry: {
        prompt: "Complete the square to solve x² − 8x = 9. Which pair gives all solutions?",
        choices: ["1 and 7", "−9 and 1", "−1 and 9"],
        answer: "−1 and 9",
        explanation:
          "Add 16 to both sides to get (x − 4)² = 25. Then x − 4 = ±5, so x = −1 or x = 9.",
      },
      step: {
        prompt: "What number must you add to both sides of x² + 10x = 6 to complete the square?",
        choices: ["25", "5", "100"],
        answer: "25",
        explanation:
          "Half of 10 is 5. Its square is 25. Add 25 on both sides to get (x + 5)² = 31.",
      },
      retry: {
        prompt: "For t² − 12t = 4, what is the new right side after you complete the square?",
        choices: ["10", "36", "40"],
        answer: "40",
        explanation: "Half of −12 is −6. Add 36 to both sides. The equation becomes (t − 6)² = 40.",
      },
      returnTask: {
        prompt: "Complete the square to solve x² + 8x = 9. What are both roots?",
        choices: ["−1 and 9", "−9 and 1", "−7 and −1"],
        answer: "−9 and 1",
        explanation:
          "Add 16 to both sides. Then (x + 4)² = 25 and x + 4 = ±5. Subtract 4 to obtain −9 and 1.",
      },
    },
    {
      title: "Keep both signs after completing the square",
      earlierLesson: "Integrated Math 2, Lesson 12.4",
      entry: {
        prompt: "Complete the square in x² + 6x = 7. What is the full solution set?",
        choices: ["1 only", "−7 and 1", "−1 and 7", "−7 only"],
        answer: "−7 and 1",
        explanation:
          "Add 9 to obtain (x + 3)² = 16. Both 4 and −4 have square 16. Subtract 3 from each value to get 1 and −7.",
      },
      step: {
        prompt: "Find all real solutions of (x − 3)² = 49.",
        choices: ["10 only", "−10 and 4", "−4 and 10"],
        answer: "−4 and 10",
        explanation:
          "Use x − 3 = 7 or x − 3 = −7. Add 3 to each value. The two solutions are 10 and −4.",
      },
      retry: {
        prompt: "Find all real solutions of (y + 2)² = 36.",
        choices: ["−8 and 4", "4 only", "−4 and 8"],
        answer: "−8 and 4",
        explanation:
          "The numbers 6 and −6 both give 36 when squared. Subtract 2 from each to get 4 and −8.",
      },
      returnTask: {
        prompt: "Use completing the square to solve z² − 4z = 21. Which list is complete?",
        choices: ["7 only", "−7 and 3", "−3 only", "−3 and 7"],
        answer: "−3 and 7",
        explanation: "Add 4 to get (z − 2)² = 25. Use z − 2 = ±5. Add 2 to get 7 and −3.",
      },
    },
    {
      title: "Find the vertex and axis by completing the square",
      earlierLesson: "Integrated Math 2, Lesson 12.5",
      entry: {
        prompt:
          "Complete the square for y = x² − 6x + 13. What are the vertex and axis of symmetry?",
        choices: ["(3, 4), x = 3", "(−3, 4), x = −3", "(3, 13), x = 3"],
        answer: "(3, 4), x = 3",
        explanation:
          "Write y = (x − 3)² − 9 + 13 = (x − 3)² + 4. At x = 3, the square is zero. The vertex is (3, 4) and the axis is x = 3.",
      },
      step: {
        prompt: "What constant makes x² − 12x + c a perfect square?",
        choices: ["−6", "36", "144"],
        answer: "36",
        explanation: "Divide −12 by 2 and square the result. The constant is (−6)² = 36.",
      },
      retry: {
        prompt: "Which expression equals x² + 16x?",
        choices: ["(x + 8)² + 64", "(x + 8)² − 8", "(x + 8)² − 64"],
        answer: "(x + 8)² − 64",
        explanation: "Squaring x + 8 adds 64 to x² + 16x. Subtract 64 to preserve the expression.",
      },
      returnTask: {
        prompt:
          "Complete the square for y = x² + 10x + 27. Which pair gives the vertex and the axis?",
        choices: ["(5, 2), x = 5", "(−5, 2), x = −5", "(−5, 52), x = −5"],
        answer: "(−5, 2), x = −5",
        explanation:
          "Write y = (x + 5)² − 25 + 27 = (x + 5)² + 2. The square is zero at x = −5. The vertex is (−5, 2) and the axis is x = −5.",
      },
    },
  ],
  "module-12-lesson-9": [
    {
      title: "Choose a sum or a difference for a model",
      earlierLesson: "Integrated Math 2, Lesson 12.9",
      entry: {
        prompt:
          "A club sells n tickets at $11 each. Costs are $30 plus $4 per ticket. For whole numbers n from 0 to 80, which rule gives profit in dollars?",
        choices: ["15n + 30", "7n + 30", "7n − 30", "11n − 30"],
        answer: "7n − 30",
        explanation:
          "Revenue is 11n. Subtract the entire cost, 4n + 30. Profit is 11n − (4n + 30) = 7n − 30. Only whole ticket counts from 0 to 80 apply.",
      },
      step: {
        prompt: "If f(x) = 8x + 2 and g(x) = 5x − 7, what is (f − g)(x)?",
        choices: ["3x + 9", "3x − 5", "13x − 5"],
        answer: "3x + 9",
        explanation: "Subtract both terms of g. The result is 8x + 2 − 5x + 7 = 3x + 9.",
      },
      retry: {
        prompt: "If u(x) = 2x² + x − 1 and v(x) = 3 − 4x, what is (u + v)(x)?",
        choices: ["2x² + 5x − 4", "2x² − 3x + 2", "−x² + 2"],
        answer: "2x² − 3x + 2",
        explanation:
          "Add the rules at the same input. Combine x − 4x = −3x and −1 + 3 = 2. Keep the quadratic term.",
      },
      returnTask: {
        prompt:
          "For n kits, materials cost 4n + 10 dollars and shipping costs 2n + 8 dollars. Orders contain 1 to 25 whole kits. Which rule gives the total cost in dollars?",
        choices: ["2n + 2", "6n + 10", "8n + 42", "6n + 18"],
        answer: "6n + 18",
        explanation:
          "Use the same number of kits for both costs. Add 4n + 10 and 2n + 8 to get 6n + 18 for whole n from 1 to 25.",
      },
    },
  ],
  "module-4-lesson-6": [
    {
      title: "Use a horizontal line to measure elevation and depression",
      earlierLesson: "Integrated Math 2, Lesson 4.5",
      entry: {
        prompt:
          "A student stands 24 m from a vertical pole on level ground. The student’s eyes are 1.5 m above the ground. The angle of elevation to the top is 35°. Sketch the sight line. How tall is the pole to the nearest tenth of a meter?",
        choices: ["16.8 m", "18.3 m", "15.3 m", "35.8 m"],
        answer: "18.3 m",
        explanation:
          "Draw a horizontal line at eye level. The rise above that line is 24 tan(35°), about 16.8 m. Add the eye height of 1.5 m. The pole is about 18.3 m tall.",
      },
      step: {
        prompt:
          "A right triangle has a hypotenuse of 17 cm. Find the length of the side opposite the 40° angle to the nearest tenth of a centimeter.",
        choices: ["13.0 cm", "14.3 cm", "10.9 cm"],
        answer: "10.9 cm",
        explanation:
          "Sine is the opposite length divided by the hypotenuse. Multiply 17 by sin(40°) to get about 10.9 cm.",
      },
      retry: {
        prompt:
          "The opposite and adjacent legs for an acute angle are 7 cm and 15 cm. Find the angle to the nearest tenth of a degree.",
        choices: ["25.0°", "65.0°", "27.8°"],
        answer: "25.0°",
        explanation:
          "Divide the opposite length by the adjacent length. Use inverse tangent in degree mode. The angle is arctan(7/15), about 25.0°.",
      },
      returnTask: {
        prompt:
          "A camera 32 m above level ground points at a marker 2 m above the same ground. Their horizontal separation is 42 m. Draw the horizontal through the camera. Find the angle of depression to the nearest tenth of a degree.",
        choices: ["37.3°", "54.5°", "35.5°", "45.6°"],
        answer: "35.5°",
        explanation:
          "Measure down from the horizontal. The drop is 32 − 2 = 30 m. The adjacent leg is 42 m. Use arctan(30/42) to get about 35.5°.",
      },
    },
  ],
};
