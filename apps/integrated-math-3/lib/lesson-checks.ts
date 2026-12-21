import type { LessonCheck } from "@math-platform/lesson-renderer/components";

export const lessonChecks: Record<string, LessonCheck[]> = {
  "1.1": [
    {
      title: "Domain and range of a flight",
      earlierLesson: "Integrated Math 2, Lesson 8.2",
      entry: {
        prompt:
          "A ball leaves a platform at t = 0. Its height in meters is h(t) = 20 − 5(t − 1)² until it hits the ground. Find the time interval in seconds and the height interval in meters, in that order.",
        choices: ["[−1, 3] and [0, 20]", "[0, 3] and [0, 20]", "[0, 3] and [0, 15]"],
        answer: "[0, 3] and [0, 20]",
        explanation:
          "At ground level, (t − 1)² = 4. The times are −1 and 3. Only 3 follows the launch. The ball reaches 20 m at t = 1 and lands at 0 m.",
      },
      step: {
        prompt:
          "An empty tank fills at 4 liters per minute for 8 minutes. Include the start and end. Which times t and volumes V occur during filling?",
        choices: ["t ≥ 0 and V ≥ 0", "0 ≤ t ≤ 8 and 0 ≤ V ≤ 32", "0 ≤ t ≤ 32 and 0 ≤ V ≤ 8"],
        answer: "0 ≤ t ≤ 8 and 0 ≤ V ≤ 32",
        explanation:
          "The time runs from 0 to 8 minutes. The volume V = 4t increases from 0 to 32 liters.",
      },
      retry: {
        prompt:
          "A candle starts at 18 cm and burns down 2 cm per hour. Stop the clock when the candle reaches 6 cm. Which times t and heights h occur, including both endpoints?",
        choices: [
          "0 ≤ t ≤ 6 and 6 ≤ h ≤ 18",
          "0 ≤ t ≤ 9 and 0 ≤ h ≤ 18",
          "0 ≤ t ≤ 6 and 0 ≤ h ≤ 12",
        ],
        answer: "0 ≤ t ≤ 6 and 6 ≤ h ≤ 18",
        explanation:
          "The candle loses 18 − 6 = 12 cm. That takes 12 ÷ 2 = 6 hours. The height stays between 6 and 18 cm.",
      },
      returnTask: {
        prompt:
          "A stone flies upward from a cliff at t = 0. Its height above the water is h(t) = 80 − 5(t − 3)² meters until water contact. Find the time interval in seconds and the height interval in meters, in that order.",
        choices: ["[0, 7] and [0, 35]", "[−1, 7] and [0, 80]", "[0, 7] and [0, 80]"],
        answer: "[0, 7] and [0, 80]",
        explanation:
          "Water contact gives (t − 3)² = 16. The positive solution is 7 seconds. The stone starts at 35 m, reaches 80 m at t = 3 and ends at 0 m.",
      },
    },
    {
      title: "Average rate from a graph",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt:
          "A graph shows liters of water against minutes. Its endpoints read about (2, 62) and (8, 39). Estimate the average rate to the nearest whole liter per minute. The exact volumes are 61.8 and 38.4 liters. Which pair gives the estimate and the exact rate?",
        choices: ["4 and 3.9", "−23 and −23.4", "−4 and −3.9"],
        answer: "−4 and −3.9",
        explanation:
          "The interval lasts 8 − 2 = 6 minutes. The estimate is −23/6, about −4. The exact rate is (38.4 − 61.8)/6 = −3.9 liters per minute.",
      },
      step: {
        prompt:
          "A line segment runs from (−1, 25) to (5, 7). What are the vertical change, horizontal change and slope from left to right?",
        choices: ["−18, 4, −4.5", "18, 6, 3", "−18, 6, −3"],
        answer: "−18, 6, −3",
        explanation:
          "The vertical change is 7 − 25 = −18. The horizontal change is 5 − (−1) = 6. The slope is −18/6 = −3.",
      },
      retry: {
        prompt:
          "A graph joins (4, −5) to (7, 19). Find the vertical change, horizontal change and slope from left to right.",
        choices: ["14, 3, 14/3", "24, 3, 1/8", "24, 3, 8"],
        answer: "24, 3, 8",
        explanation: "The changes are 19 − (−5) = 24 and 7 − 4 = 3. Divide 24 by 3 to get 8.",
      },
      returnTask: {
        prompt:
          "A graph shows distance in meters against seconds. The endpoints read about (3, 30) and (7, 51). Estimate the average rate to the nearest whole meter per second. The exact distances are 29.6 and 50.4 meters. Choose the estimate and the exact rate.",
        choices: ["5 and 5.2", "−5 and −5.2", "21 and 20.8"],
        answer: "5 and 5.2",
        explanation:
          "The elapsed time is 4 seconds. The graph gives 21/4, about 5. The exact rate is (50.4 − 29.6)/4 = 5.2 meters per second.",
      },
    },
  ],
  "1.5": [
    {
      title: "Solve a quadratic by completing the square",
      earlierLesson: "Integrated Math 2, Lesson 12.5",
      entry: {
        prompt:
          "Complete the square for 2x² − 16x + 50 = 0. Which squared equation and solutions are correct?",
        choices: [
          "(x + 4)² = −9 and x = −4 ± 3i",
          "(x − 4)² = 9 and x = 4 ± 3",
          "(x − 4)² = −9 and x = 4 ± 3i",
        ],
        answer: "(x − 4)² = −9 and x = 4 ± 3i",
        explanation:
          "Divide by 2 to get x² − 8x = −25. Add 16 to both sides. Then (x − 4)² = −9, so x − 4 = ±3i.",
      },
      step: {
        prompt: "Which constant c makes x² + 14x + c a perfect square?",
        choices: ["196", "49", "7"],
        answer: "49",
        explanation: "Half of 14 is 7. Square 7 to get 49. Then (x + 7)² = x² + 14x + 49.",
      },
      retry: {
        prompt: "Find c so that x² − 18x + c is the square of a binomial.",
        choices: ["81", "−9", "−81"],
        answer: "81",
        explanation: "Half of −18 is −9. The constant is (−9)² = 81. The trinomial is (x − 9)².",
      },
      returnTask: {
        prompt:
          "Solve 3x² + 30x + 87 = 0 by completing the square. Which squared equation and solutions match?",
        choices: [
          "(x + 5)² = −4 and x = −5 ± 4i",
          "(x + 5)² = −4 and x = −5 ± 2i",
          "(x − 5)² = −4 and x = 5 ± 2i",
        ],
        answer: "(x + 5)² = −4 and x = −5 ± 2i",
        explanation:
          "Divide by 3 and move 29 to get x² + 10x = −29. Add 25. Then (x + 5)² = −4 and x + 5 = ±2i.",
      },
    },
  ],
  "1.6": [
    {
      title: "Classify the roots of a quadratic",
      earlierLesson: "Integrated Math 2, Lesson 12.6",
      entry: {
        prompt: "What is the discriminant of 3x² − 4x − 2 = 0? Classify the roots.",
        choices: [
          "−8, two nonreal roots",
          "40, two irrational real roots",
          "40, two rational real roots",
        ],
        answer: "40, two irrational real roots",
        explanation:
          "D = (−4)² − 4(3)(−2) = 40. It is positive and lies between 6² and 7². Its square root is irrational.",
      },
      step: {
        prompt: "Use the discriminant of 4x² − 4x + 1 = 0 to count the distinct real roots.",
        choices: ["2", "1", "0"],
        answer: "1",
        explanation:
          "D = (−4)² − 4(4)(1) = 0. The two signs in the quadratic formula give the same root.",
      },
      retry: {
        prompt: "How many distinct real roots does x² + 3x − 10 = 0 have? Use its discriminant.",
        choices: ["2", "1", "0"],
        answer: "2",
        explanation:
          "D = 3² − 4(1)(−10) = 49. A positive discriminant gives two distinct real roots.",
      },
      returnTask: {
        prompt: "Find the discriminant of 2x² + 7x + 8 = 0. What types of roots does it have?",
        choices: [
          "−15, two irrational real roots",
          "15, two irrational real roots",
          "−15, two nonreal roots",
        ],
        answer: "−15, two nonreal roots",
        explanation:
          "D = 7² − 4(2)(8) = 49 − 64 = −15. The square root of D is nonreal, so both roots are nonreal.",
      },
    },
  ],
  "3.4": [
    {
      title: "Evaluate a polynomial by synthetic substitution",
      earlierLesson: "Integrated Math 1, Lesson 3.2",
      entry: {
        prompt:
          "Evaluate p(−2) by synthetic substitution for p(x) = 2x³ − 3x + 4. Choose the bottom row ending with the value of p(−2).",
        choices: ["2, −4, 5, −6", "2, 4, 5, 14", "2, −4, −11, 26"],
        answer: "2, −4, 5, −6",
        explanation:
          "Use coefficients 2, 0, −3, 4. Bring down 2. Multiply each new entry by −2 and add the next coefficient. This gives −4, 5 and p(−2) = −6.",
      },
      step: {
        prompt: "For f(t) = 3t² + 5t, what is f(−4)?",
        choices: ["68", "−68", "28"],
        answer: "28",
        explanation: "Substitute −4 in both terms. Then 3(−4)² + 5(−4) = 48 − 20 = 28.",
      },
      retry: {
        prompt: "Let g(u) = 3 − 4u². Evaluate g(−3).",
        choices: ["−33", "−9", "39"],
        answer: "−33",
        explanation: "First calculate (−3)² = 9. Then g(−3) = 3 − 4(9) = −33.",
      },
      returnTask: {
        prompt:
          "Use synthetic substitution for q(x) = −x³ + 2x² − 9 at x = 3. Which bottom row ends in q(3)?",
        choices: ["−1, −1, −3, −18", "−1, 5, −15, 36", "−1, −1, −12, −36"],
        answer: "−1, −1, −3, −18",
        explanation:
          "Use −1, 2, 0, −9. Bring down −1. Then 2 + 3(−1) = −1, 0 + 3(−1) = −3 and −9 + 3(−3) = −18.",
      },
    },
  ],
  "4.1": [
    {
      title: "Four operations on functions",
      earlierLesson: "Integrated Math 2, Lesson 12.9",
      entry: {
        prompt:
          "For f(x) = 2x + 1 and g(x) = x − 3, find f + g, f − g, f · g and f/g in order. Include the quotient restriction.",
        choices: [
          "3x − 2, x + 4, 2x² − 3, (2x + 1)/(x − 3) with x ≠ 3",
          "3x − 2, x − 2, 2x² − 5x − 3, (2x + 1)/(x − 3) with x ≠ 3",
          "3x − 2, x + 4, 2x² − 5x − 3, (2x + 1)/(x − 3) with x ≠ 3",
          "3x − 2, x + 4, 2x² − 5x − 3, (2x + 1)/(x − 3) with x ≠ −3",
        ],
        answer: "3x − 2, x + 4, 2x² − 5x − 3, (2x + 1)/(x − 3) with x ≠ 3",
        explanation:
          "Add like terms to get 3x − 2. Subtract x and add 3 to get x + 4. The product is 2x² − 6x + x − 3. The denominator x − 3 excludes 3.",
      },
      step: {
        prompt: "If a(x) = 2x − 7 and b(x) = x + 6, find (a + b)(x) and (a − b)(x), in order.",
        choices: ["3x − 1 and x − 1", "3x − 13 and x − 1", "3x − 1 and x − 13"],
        answer: "3x − 1 and x − 13",
        explanation:
          "Add the constants to get −7 + 6 = −1. For the difference, subtract both terms of b. This gives 2x − 7 − x − 6 = x − 13.",
      },
      retry: {
        prompt: "Let p(x) = 5x + 2 and q(x) = 2x − 8. Which pair gives p + q and p − q?",
        choices: ["7x + 10 and 3x + 10", "7x − 6 and 3x + 10", "7x − 6 and 3x − 6"],
        answer: "7x − 6 and 3x + 10",
        explanation:
          "The sum is 7x + 2 − 8 = 7x − 6. Subtracting q gives 5x + 2 − 2x + 8 = 3x + 10.",
      },
      returnTask: {
        prompt:
          "Take f(x) = 3x − 2 and g(x) = x + 4. Choose f + g, f − g, f · g and f/g, in order, with the quotient restriction.",
        choices: [
          "4x + 2, 2x − 6, 3x² + 10x − 8, (3x − 2)/(x + 4) with x ≠ −4",
          "4x + 2, 2x − 6, 3x² + 10x − 8, (3x − 2)/(x + 4) with x ≠ 4",
          "4x + 2, 2x − 6, 3x² + 14x − 8, (3x − 2)/(x + 4) with x ≠ −4",
          "4x + 2, 2x + 2, 3x² + 10x − 8, (3x − 2)/(x + 4) with x ≠ −4",
        ],
        answer: "4x + 2, 2x − 6, 3x² + 10x − 8, (3x − 2)/(x + 4) with x ≠ −4",
        explanation:
          "The sum is 4x + 2. Subtract x + 4 to get 2x − 6. Expand the product as 3x² + 12x − 2x − 8. The divisor x + 4 vanishes at −4.",
      },
    },
  ],
  "4.2": [
    {
      title: "Verify inverses in both orders",
      earlierLesson: "Integrated Math 2, Lesson 12.9",
      entry: {
        prompt:
          "Let f(x) = x² for all real x. Let g(x) = √x for x ≥ 0. Find f(g(x)) and g(f(x)) in order. Give each domain. Are f and g inverses?",
        choices: [
          "x for x ≥ 0, x for all real x. Yes.",
          "x for x ≥ 0, |x| for all real x. No.",
          "|x| for all real x, x for x ≥ 0. No.",
        ],
        answer: "x for x ≥ 0, |x| for all real x. No.",
        explanation:
          "Squaring √x returns x for x ≥ 0. But √(x²) = |x|. For example, g(f(−2)) = 2. The second composition fails to return −2.",
      },
      step: {
        prompt: "Let f(x) = x − 3 and g(x) = x² + 2. Find f(g(5)) and g(f(5)) in order.",
        choices: ["6 and 24", "54 and 54", "24 and 6"],
        answer: "24 and 6",
        explanation:
          "Use the inner output as the next input. First g(5) = 27, so f(27) = 24. In the other order, f(5) = 2, so g(2) = 6.",
      },
      retry: {
        prompt: "Let a(x) = x + 1 and b(x) = 3x. Find a(b(2)) and b(a(2)) in order.",
        choices: ["7 and 9", "9 and 7", "18 and 18"],
        answer: "7 and 9",
        explanation:
          "First b(2) = 6, so a(6) = 7. In the other order, a(2) = 3, so b(3) = 9. Multiplying the two outputs gives a different result.",
      },
      returnTask: {
        prompt:
          "Let p(t) = t² + 1 for t ≥ 0. Let q(s) = √(s − 1) for s ≥ 1. Find p(q(s)) and q(p(t)) in order. Give each domain. Are p and q inverses?",
        choices: [
          "s for s ≥ 0, t for t ≥ 1. Yes.",
          "s for s ≥ 1, −t for t ≥ 0. No.",
          "s for s ≥ 1, t for t ≥ 0. Yes.",
        ],
        answer: "s for s ≥ 1, t for t ≥ 0. Yes.",
        explanation:
          "For s ≥ 1, p(q(s)) = (s − 1) + 1 = s. For t ≥ 0, q(p(t)) = √(t²) = t. Each rule returns the original input on the required domain.",
      },
    },
  ],
  "4.3": [
    {
      title: "Evaluate a rational power",
      earlierLesson: "Integrated Math 2, Lesson 10.4",
      entry: {
        prompt: "Which radical expression and exact value equal 125^(−2/3)?",
        choices: ["−(∛125)² = −25", "1/(√125)³ = 1/(625√5)", "1/(∛125)² = 1/25"],
        answer: "1/(∛125)² = 1/25",
        explanation:
          "The negative exponent gives a reciprocal. The denominator 3 gives a cube root. Since ∛125 = 5, the value is 1/5² = 1/25.",
      },
      step: {
        prompt: "Which radical equals 7^(4/5)?",
        choices: ["4 × ⁵√7", "(⁴√7)⁵", "(⁵√7)⁴"],
        answer: "(⁵√7)⁴",
        explanation:
          "Use 5 as the root index. The numerator 4 raises that root to the fourth power.",
      },
      retry: {
        prompt: "Which rational power equals ∛(11²)?",
        choices: ["11^(2/3)", "11^(3/2)", "11^(1/6)"],
        answer: "11^(2/3)",
        explanation:
          "The cube root raises 11² to the power 1/3. Multiply the exponents to get 2/3.",
      },
      returnTask: {
        prompt: "Write 16^(−3/4) with a radical and evaluate it exactly.",
        choices: ["1/(⁴√16)³ = 1/8", "−(⁴√16)³ = −8", "1/(∛16)⁴ = 1/(32∛2)"],
        answer: "1/(⁴√16)³ = 1/8",
        explanation:
          "Take the reciprocal of 16^(3/4). Its denominator is the cube of the fourth root of 16, so the value is 1/2³ = 1/8.",
      },
    },
    {
      title: "Simplify a real square root",
      earlierLesson: "Integrated Math 2, Lesson 10.5",
      entry: {
        prompt: "Simplify (98x²)^(1/2) for every real x. Then find its value at x = −3.",
        choices: ["7|x|√2 and 21√2", "7x√2 and −21√2", "49|x|√2 and 147√2"],
        answer: "7|x|√2 and 21√2",
        explanation:
          "Factor 98 as 49 × 2. The principal square root of x² is |x|. The expression is 7|x|√2, which gives 21√2 at −3.",
      },
      step: {
        prompt: "Simplify √(45a²) for every real a.",
        choices: ["3|a|√5", "3a√5", "9|a|√5"],
        answer: "3|a|√5",
        explanation:
          "Write 45a² = 9a² × 5. The principal square root of 9a² is 3|a|, including when a is negative.",
      },
      retry: {
        prompt: "Which expression equals √(112b²) for all real b?",
        choices: ["4b√7", "4|b|√7", "16|b|√7"],
        answer: "4|b|√7",
        explanation:
          "The largest square factor of 112 is 16. The square root of 16b² is 4|b|. Keep 7 under the radical.",
      },
      returnTask: {
        prompt: "Simplify (75t²)^(1/2) for all real t. Evaluate the result at t = −4.",
        choices: ["5|t|√3 and 20√3", "5t√3 and −20√3", "25|t|√3 and 100√3"],
        answer: "5|t|√3 and 20√3",
        explanation:
          "Take the square root of 25t² to get 5|t|. The factor 3 stays inside the root. At t = −4, the result is 5(4)√3 = 20√3.",
      },
    },
  ],
  "4.5": [
    {
      title: "Simplify a radical expression with parentheses",
      earlierLesson: "Integrated Math 2, Lesson 10.6",
      entry: {
        prompt: "Simplify √5 × (√15 + √20) − √27.",
        choices: ["2 + 2√3", "10 + 2√3", "10 + 8√3"],
        answer: "10 + 2√3",
        explanation: "Distribute √5 to get √75 + √100 − √27. This is 5√3 + 10 − 3√3 = 10 + 2√3.",
      },
      step: {
        prompt: "Expand and simplify √7 × (√3 + 2√7).",
        choices: ["√21 + 14", "√21 + 2√7", "√21 + 7"],
        answer: "√21 + 14",
        explanation:
          "Multiply both terms by √7. The first product is √21. The second product is 2 × 7 = 14.",
      },
      retry: {
        prompt: "Which expression equals 2√3 × (√5 − √3)?",
        choices: ["2√15 − 3", "2√15 − √3", "2√15 − 6"],
        answer: "2√15 − 6",
        explanation: "The first product is 2√15. Multiply 2√3 by −√3 to get −2 × 3 = −6.",
      },
      returnTask: {
        prompt: "Find the exact simplified form of √2 × (√32 − √10) + √45.",
        choices: ["8 + 5√5", "8 − √5", "8 + √5"],
        answer: "8 + √5",
        explanation: "The expression becomes √64 − √20 + √45. Combine 8 − 2√5 + 3√5 to get 8 + √5.",
      },
    },
    {
      title: "Simplify a sum and difference of radicals",
      earlierLesson: "Integrated Math 2, Lesson 10.6",
      entry: {
        prompt: "Find the exact value of √112 − √63 + √2 × √14.",
        choices: ["√7", "9√7", "3√7"],
        answer: "3√7",
        explanation:
          "Multiply √2 by √14 to get √28. Simplify each root to get 4√7 − 3√7 + 2√7 = 3√7.",
      },
      step: {
        prompt: "Simplify √147 − √12.",
        choices: ["3√15", "5√3", "9√3"],
        answer: "5√3",
        explanation:
          "Factor 147 = 49 × 3 and 12 = 4 × 3. Subtract the coefficients to get 7√3 − 2√3 = 5√3.",
      },
      retry: {
        prompt: "Simplify √50 + √32.",
        choices: ["√82", "9√2", "9√4"],
        answer: "9√2",
        explanation: "Since 50 = 25 × 2 and 32 = 16 × 2, the sum is 5√2 + 4√2 = 9√2.",
      },
      returnTask: {
        prompt: "Simplify √125 + √3 × √15 − √80.",
        choices: ["12√5", "2√5", "4√5"],
        answer: "4√5",
        explanation:
          "The product is √45 = 3√5. The other roots are 5√5 and 4√5. The coefficient is 5 + 3 − 4 = 4.",
      },
    },
  ],
  "7.3": [
    {
      title: "Sketch a reciprocal function",
      earlierLesson: "Integrated Math 1, Lesson 3.2",
      entry: {
        prompt:
          "For f(x) = 6/(x − 2) − 1, make a table at x = −1, 1, 2, 3, 5. Sketch both branches on paper. Which ordered outputs and asymptotes match your graph?",
        choices: [
          "−3, −7, undefined, 5, 1 with x = 2 and y = 1",
          "1, 5, undefined, −7, −3 with x = 2 and y = −1",
          "−3, −7, undefined, 5, 1 with x = 2 and y = −1",
          "−3, −7, 0, 5, 1 with x = 2 and y = −1",
        ],
        answer: "−3, −7, undefined, 5, 1 with x = 2 and y = −1",
        explanation:
          "The denominators are −3, −1, 0, 1 and 3. Divide 6 by each nonzero value and subtract 1. Draw the branch left of x = 2 below y = −1 and the right branch above it.",
      },
      step: {
        prompt: "For h(x) = 7 − 3x, find h(−2).",
        choices: ["−8", "13", "1"],
        answer: "13",
        explanation: "Replace x with −2. Then 7 − 3(−2) = 7 + 6 = 13.",
      },
      retry: {
        prompt: "What is p(5) when p(x) = 12/(x − 2) + 1?",
        choices: ["5", "13/3", "4"],
        answer: "5",
        explanation: "The denominator at 5 is 5 − 2 = 3. Divide 12 by 3 and then add 1.",
      },
      returnTask: {
        prompt:
          "Make a table for g(x) = −8/(x + 3) + 2 at x = −7, −4, −3, −2, 1. Sketch the graph on paper. Choose its ordered outputs and asymptotes.",
        choices: [
          "4, 10, undefined, −6, 0 with x = −3 and y = 2",
          "4, 10, undefined, −6, 0 with x = 3 and y = 2",
          "4, 10, undefined, −6, 0 with x = −3 and y = −2",
          "0, −6, undefined, 10, 4 with x = −3 and y = 2",
        ],
        answer: "4, 10, undefined, −6, 0 with x = −3 and y = 2",
        explanation:
          "Use denominators −4, −1, 0, 1 and 4. The denominator vanishes at −3. The fraction approaches 0 far from −3. Draw the left branch above y = 2 and the right branch below it.",
      },
    },
  ],
  "8.1": [
    {
      title: "Review a school survey",
      earlierLesson: "Integrated Math 1, Lesson 9.3",
      entry: {
        prompt:
          "A school selects 40 students from its full roster. Each group of 40 is equally likely. All respond to “Should we protect our wonderful music program?” Identify the sampling method and the wording bias.",
        choices: [
          "Simple random sampling. The wording favors ending the program.",
          "Convenience sampling. The wording favors keeping the program.",
          "Simple random sampling. The wording favors keeping the program.",
        ],
        answer: "Simple random sampling. The wording favors keeping the program.",
        explanation:
          "All groups of 40 have equal chances. This is a simple random sample. “Wonderful” praises the program. Ask “Do you support or oppose keeping the music program?”",
      },
      step: {
        prompt:
          "Which word suggests a preferred response in “How would you rate our excellent cafeteria?”",
        choices: ["cafeteria", "excellent", "rate"],
        answer: "excellent",
        explanation:
          "“Excellent” gives a favorable opinion before the respondent answers. Remove that word to ask for a rating.",
      },
      retry: {
        prompt: "What makes “Should the town waste money on a skate park?” a leading question?",
        choices: [
          "“waste” suggests the expense is bad",
          "“town” describes a place",
          "“skate park” names the project",
        ],
        answer: "“waste” suggests the expense is bad",
        explanation:
          "“Waste” encourages a negative response. Ask whether residents support or oppose funding the park.",
      },
      returnTask: {
        prompt:
          "A school randomly selects 15 students from each grade. Every selected student answers “Should we end the unfair locker fee?” Identify the sampling method and choose a neutral replacement.",
        choices: [
          "Stratified sampling. Should students still pay this unfair fee?",
          "Cluster sampling. Should the school keep or end the locker fee?",
          "Stratified sampling. Should the school keep or end the locker fee?",
        ],
        answer: "Stratified sampling. Should the school keep or end the locker fee?",
        explanation:
          "The sample includes students from each grade, so it is stratified. “Unfair” favors ending the fee. The neutral question presents both options without a judgment.",
      },
    },
    {
      title: "Review a community survey",
      earlierLesson: "Integrated Math 1, Lesson 9.3",
      entry: {
        prompt:
          "A city wants all residents’ views on bus routes. A worker asks the first 50 riders at one stop, “Do you support or oppose adding a route?” Which method and risk apply?",
        choices: [
          "Convenience sampling. The question leads riders to support a new route.",
          "Convenience sampling. The sample misses residents who do not use that stop.",
          "Simple random sampling. Every resident has the same chance.",
        ],
        answer: "Convenience sampling. The sample misses residents who do not use that stop.",
        explanation:
          "The worker asks nearby riders. Residents who avoid that stop have no chance to respond. The wording presents both support and opposition.",
      },
      step: {
        prompt:
          "A school asks only team athletes about the sports interests of all students. Which group has no chance of selection?",
        choices: ["Students on one team", "Students on no team", "Students on two teams"],
        answer: "Students on no team",
        explanation:
          "The selection rule requires team membership. Students on no team may have different interests.",
      },
      retry: {
        prompt:
          "A shop estimates the views of all its customers by surveying only online buyers. Which customers does this rule exclude?",
        choices: [
          "Customers who buy only in stores",
          "Customers who buy only online",
          "Customers who buy online and in stores",
        ],
        answer: "Customers who buy only in stores",
        explanation:
          "Customers who never order online cannot enter the sample. Their views may differ from online buyers’ views.",
      },
      returnTask: {
        prompt:
          "A club emails all members an optional poll. Members decide whether to reply to “Do you prefer morning or evening meetings, or have no preference?” Which method and risk apply?",
        choices: [
          "Voluntary response sampling. Members with strong preferences may reply more often.",
          "Voluntary response sampling. The wording favors evening meetings.",
          "Simple random sampling. Every member receives an invitation.",
        ],
        answer:
          "Voluntary response sampling. Members with strong preferences may reply more often.",
        explanation:
          "Members select themselves by responding. Strong preferences can affect who replies. The question gives both times and a no-preference option.",
      },
    },
  ],
  "9.2": [
    {
      title: "Six trigonometric ratios",
      earlierLesson: "Integrated Math 2, Lesson 4.5",
      entry: {
        prompt:
          "Triangle ABC has a right angle at C. AC = 20 and BC = 21. For angle A, find sin, cos, tan, csc, sec and cot in order.",
        choices: [
          "20/29, 21/29, 20/21, 29/20, 29/21, 21/20",
          "21/29, 20/29, 20/21, 29/21, 29/20, 21/20",
          "21/29, 20/29, 21/20, 29/21, 29/20, 20/21",
        ],
        answer: "21/29, 20/29, 21/20, 29/21, 29/20, 20/21",
        explanation:
          "AB = √(20² + 21²) = 29. For A, BC is opposite and AC is adjacent. The first ratios are 21/29, 20/29 and 21/20. Invert each to get the last three.",
      },
      step: {
        prompt:
          "Triangle PQR has a right angle at Q. PQ = 9, QR = 12 and PR = 15. Name the opposite and adjacent legs for P. Find sin P, cos P and tan P.",
        choices: [
          "QR, PQ and 4/5, 3/5, 3/4",
          "QR, PQ and 4/5, 3/5, 4/3",
          "PQ, QR and 3/5, 4/5, 3/4",
        ],
        answer: "QR, PQ and 4/5, 3/5, 4/3",
        explanation:
          "QR lies across from P. PQ is the leg that meets P. Divide 12 and 9 by 15 for sine and cosine. Tangent is 12/9 = 4/3.",
      },
      retry: {
        prompt:
          "Triangle XYZ has a right angle at Y. XY = 12, YZ = 35 and XZ = 37. Give the opposite and adjacent legs for Z, then sin Z, cos Z and tan Z.",
        choices: [
          "YZ, XY and 35/37, 12/37, 35/12",
          "XY, YZ and 12/37, 35/37, 12/35",
          "XY, YZ and 12/37, 35/37, 35/12",
        ],
        answer: "XY, YZ and 12/37, 35/37, 12/35",
        explanation:
          "XY lies opposite Z. YZ is adjacent. Use the hypotenuse 37 for sine and cosine. Divide the opposite leg by the adjacent leg to get 12/35.",
      },
      returnTask: {
        prompt:
          "In triangle JKL, angle J is a right angle. JK = 28 and JL = 45. For angle K, give sin, cos, tan, csc, sec and cot in order.",
        choices: [
          "28/53, 45/53, 28/45, 53/28, 53/45, 45/28",
          "45/53, 28/53, 45/28, 53/28, 53/45, 28/45",
          "45/53, 28/53, 45/28, 53/45, 53/28, 28/45",
        ],
        answer: "45/53, 28/53, 45/28, 53/45, 53/28, 28/45",
        explanation:
          "KL = √(28² + 45²) = 53. For K, JL is opposite and JK is adjacent. Use 45/53, 28/53 and 45/28. Their reciprocals are 53/45, 53/28 and 28/45.",
      },
    },
  ],
};
