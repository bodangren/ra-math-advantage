import type { LessonCheck } from "@math-platform/lesson-renderer/components";

const squareSign = {
  earlierLesson: "Integrated Math 1, Lesson 1.1",
  step: {
    prompt: "Calculate (−6)². Write the two factors first.",
    choices: ["−36", "36", "−12"],
    answer: "36",
    explanation: "Both factors are negative. Their product is (−6)(−6) = 36.",
  },
  retry: {
    prompt: "What is the square of −8?",
    choices: ["64", "−16", "−64"],
    answer: "64",
    explanation: "The square is (−8)(−8). The two negative factors give a positive product of 64.",
  },
};

const exponentScope = {
  earlierLesson: "Integrated Math 1, Lesson 1.1",
  step: {
    prompt: "Evaluate 2 × 5².",
    choices: ["100", "20", "50"],
    answer: "50",
    explanation: "The exponent applies to 5. Multiply 2 by 5 × 5 to get 50.",
  },
  retry: {
    prompt: "What is the value of 6 × 3²?",
    choices: ["324", "54", "36"],
    answer: "54",
    explanation:
      "Square only 3. Then multiply 6 by 9 to get 54. Squaring the whole product would require parentheses.",
  },
};

const distance = {
  earlierLesson: "Integrated Math 1, Lesson 1.5",
  step: {
    prompt: "Find |−12|. How far is −12 from zero?",
    choices: ["12", "−12", "0"],
    answer: "12",
    explanation: "Moving from −12 to zero takes 12 units. The distance is 12.",
  },
  retry: {
    prompt: "The expression inside the absolute value bars equals −16. What is the absolute value?",
    choices: ["−16", "0", "16"],
    answer: "16",
    explanation: "The point −16 is 16 units to the left of zero. Its distance from zero is 16.",
  },
};

const isolateIntercept = {
  earlierLesson: "Integrated Math 1, Lesson 2.2",
  step: {
    prompt: "Solve 9 = −8 + b for b.",
    choices: ["1", "−1", "17"],
    answer: "17",
    explanation: "Add 8 to both sides. Then 9 + 8 = b, so b = 17.",
  },
  retry: {
    prompt: "Find b in −13 = −18 + b.",
    choices: ["5", "−31", "−5"],
    answer: "5",
    explanation: "Adding 18 to both sides gives b = −13 + 18 = 5.",
  },
};

const interceptPoint = {
  earlierLesson: "Integrated Math 1, Lesson 4.3",
  step: {
    prompt: "A line contains (−3, 0), (0, 6) and (1, 8). Which point is the y-intercept?",
    choices: ["(1, 8)", "(−3, 0)", "(0, 6)"],
    answer: "(0, 6)",
    explanation: "Every point on the y-axis has x = 0. The line crosses it at (0, 6).",
  },
  retry: {
    prompt: "Which point on y = 7x − 7 lies on the y-axis?",
    choices: ["(1, 0)", "(0, −7)", "(2, 7)"],
    answer: "(0, −7)",
    explanation: "Set x = 0. Then y = 7(0) − 7 = −7. The intercept is (0, −7).",
  },
};

const trendException = {
  earlierLesson: "Integrated Math 1, Lesson 5.3",
  step: {
    prompt:
      "A plot trends upward. Which pair disproves the claim that y increases every time x increases?",
    choices: ["(1, 4) and (2, 8)", "(2, 8) and (3, 7)", "(3, 7) and (4, 12)"],
    answer: "(2, 8) and (3, 7)",
    explanation:
      "As x increases from 2 to 3, y falls from 8 to 7. One exception disproves the claim.",
  },
  retry: {
    prompt: "A plot trends downward. Which pair shows an exception to that trend?",
    choices: ["(5, 3) and (6, 5)", "(3, 9) and (4, 7)", "(4, 7) and (5, 3)"],
    answer: "(5, 3) and (6, 5)",
    explanation:
      "As x increases from 5 to 6, y rises from 3 to 5. The overall trend can still be downward.",
  },
};

const fitPoint = {
  earlierLesson: "Integrated Math 1, Lesson 5.3",
  step: {
    prompt: "A data point is (4, 11). The line of fit y = 2x + b passes through (4, 13). Find b.",
    choices: ["3", "13", "5"],
    answer: "5",
    explanation: "Use the point on the line. Solve 13 = 2(4) + b to get b = 5.",
  },
  retry: {
    prompt: "At x = 2 the observed value is 6. The fitted line y = −2x + b predicts 8. Find b.",
    choices: ["12", "10", "8"],
    answer: "12",
    explanation: "Use the predicted value for the line. Then 8 = −2(2) + b, so b = 12.",
  },
};

const recoverInput = {
  earlierLesson: "Integrated Math 1, Lesson 2.3",
  step: {
    prompt: "Find h when 5h + 8 = 53.",
    choices: ["9", "12.2", "45"],
    answer: "9",
    explanation: "Subtract 8 to get 5h = 45. Divide by 5 to obtain h = 9.",
  },
  retry: {
    prompt: "Find t when 39 − 7t = 11.",
    choices: ["28", "4", "−4"],
    answer: "4",
    explanation: "Subtract 39 to get −7t = −28. Divide by −7 to get t = 4.",
  },
};

const combineTerms = {
  earlierLesson: "Integrated Math 1, Lesson 1.4",
  step: {
    prompt: "Simplify −9p + 5p.",
    choices: ["−14p", "−4p", "4p"],
    answer: "−4p",
    explanation: "Both terms contain p. Add the coefficients. The sum of −9 and 5 is −4.",
  },
  retry: {
    prompt: "Simplify −4a + 7a.",
    choices: ["3a", "−3a", "−11a"],
    answer: "3a",
    explanation: "Keep the factor a. Add −4 and 7 to get the coefficient 3.",
  },
};

const countChanges = {
  earlierLesson: "Integrated Math 1, Lesson 4.5",
  step: {
    prompt: "How many changes of one index occur from term 4 to term 6?",
    choices: ["1", "3", "2"],
    answer: "2",
    explanation: "Move from 4 to 5 and then from 5 to 6. The two moves give two changes.",
  },
  retry: {
    prompt: "In an arithmetic sequence, term 2 is 3 and term 5 is −9. Find the change per step.",
    choices: ["−12", "−4", "4"],
    answer: "−4",
    explanation: "The total change is −9 − 3 = −12. Divide by 5 − 2 = 3 steps to get −4.",
  },
};

export const lessonChecks: Record<string, LessonCheck[]> = {
  "module-1-lesson-2": [
    // 2 → 4
    {
      title: "Substitute a negative number before squaring",
      savedPracticePath: "prerequisites?pair=2-4",
      earlierLesson: "Integrated Math 1, Lesson 1.1",
      entry: {
        prompt: "Find 4x² − 7 when x = −3.",
        choices: ["−43", "137", "29", "−19"],
        answer: "29",
        choicePractice: { "−43": squareSign, "137": exponentScope, "−19": squareSign },
        choiceChecks: {
          "137": "Does the exponent in 4x² apply to the coefficient 4 or only to x?",
          "−43": "Write (−3)² as a product. What sign do two negative factors give?",
          "−19": "Count the factors of −3 in the power. How many does the exponent require?",
        },
        explanation: "Replace x with (−3). Square first. Then 4(−3)² − 7 = 4 × 9 − 7 = 29.",
      },
      step: {
        prompt: "Calculate 21 − 12 ÷ 3 × 2.",
        choices: ["13", "6", "19", "27"],
        answer: "13",
        explanation:
          "Divide and multiply from left to right. The product is 4 × 2 = 8. Subtract 8 from 21.",
      },
      retry: {
        prompt: "Evaluate 5 × (−2)² − 6.",
        choices: ["−26", "94", "−16", "14"],
        answer: "14",
        explanation:
          "The exponent applies to (−2) only. Its square is 4. Calculate 5 × 4 − 6 = 14.",
      },
      confirmation: {
        prompt: "Evaluate 2a² − 11 when a = −6.",
        choices: ["−83", "61", "133"],
        answer: "61",
        explanation:
          "Square the input before multiplying by 2. The square of −6 is 36, so 2(36) − 11 = 61.",
      },
      returnTask: {
        prompt: "When t = −4, what is 8 − 3t²?",
        choices: ["56", "−40", "80", "−136"],
        answer: "−40",
        choicePractice: { "56": squareSign, "−136": exponentScope },
        choiceChecks: {
          "56": "What sign does (−4)² have before you multiply it by 3 and subtract?",
          "80": "Which operation comes first in 8 − 3t², the subtraction or the power?",
          "−136": "Compare 3t² with (3t)². Does the original expression square the 3?",
        },
        explanation: "Use 8 − 3(−4)². The square is 16. Subtract 3 × 16 from 8 to get −40.",
      },
    },
  ],
  "module-1-lesson-4": [
    // 2 → 7
    {
      title: "Distribute and evaluate a numerical product",
      savedPracticePath: "prerequisites?pair=2-7",
      earlierLesson: "Integrated Math 1, Lesson 1.1",
      entry: {
        prompt: "Rewrite 1¼ as 1 + ¼. Which sum gives the value of 7 × 1¼ after distribution?",
        choices: ["7 + 0.25 = 7.25", "7 + 1.75 = 8.75", "7 + 0.75 = 7.75"],
        answer: "7 + 1.75 = 8.75",
        choiceChecks: {
          "7 + 0.25 = 7.25": "After distributing 7, which factor must also multiply the quarter?",
          "7 + 0.75 = 7.75": "How many quarters make 0.75? Compare that count with seven quarters.",
        },
        explanation:
          "Multiply each part by 7. The second product is 7 × ¼ = 1.75. Add it to 7 to get 8.75.",
      },
      step: {
        prompt: "Evaluate 2 × 7 + 6 × 0.5.",
        choices: ["17", "10", "20"],
        answer: "17",
        explanation: "Find both products before adding. They are 14 and 3, so the sum is 17.",
      },
      retry: {
        prompt: "Find 3 × 2 − 5 × 0.3.",
        choices: ["0.3", "5.7", "4.5"],
        answer: "4.5",
        explanation: "Compute 3 × 2 = 6 and 5 × 0.3 = 1.5. Subtract to obtain 4.5.",
      },
      confirmation: {
        prompt: "Write 8.6 as 8 + 0.6. Which sum gives 3 × 8.6 by distribution?",
        choices: ["24 + 18 = 42", "24 + 0.6 = 24.6", "24 + 1.8 = 25.8"],
        answer: "24 + 1.8 = 25.8",
        explanation:
          "Multiply both terms by 3. Three groups of six tenths give 18 tenths. Add 1.8 to 24 to get 25.8.",
      },
      returnTask: {
        prompt: "Use 4.6 = 5 − 0.4. Which difference gives 3 × 4.6 after distribution?",
        choices: ["15 − 0.4 = 14.6", "15 − 1.2 = 13.8", "15 − 12 = 3"],
        answer: "15 − 1.2 = 13.8",
        choiceChecks: {
          "15 − 0.4 = 14.6": "Write 3(5 − 0.4) as two products. What multiplies 0.4?",
          "15 − 12 = 3":
            "Count three groups of four tenths. Is the result in tenths or whole units?",
        },
        explanation:
          "Distribute 3 to both numbers in the difference. The products are 15 and 1.2. Their difference is 13.8.",
      },
    },
    {
      title: "Distribute a negative factor and combine like terms",
      earlierLesson: "Integrated Math 1, Lesson 1.4",
      entry: {
        prompt: "Simplify −4(2x − 3) + 5x.",
        choices: ["−3x − 12", "−3x + 12", "−13x + 12"],
        answer: "−3x + 12",
        choicePractice: { "−13x + 12": combineTerms },
        choiceChecks: {
          "−3x − 12": "What sign does the product of −4 and −3 have?",
          "−13x + 12": "What is the sum of the coefficients −8 and 5?",
        },
        explanation:
          "Multiply both terms by −4. The result is −8x + 12 + 5x. Combine −8x and 5x to get −3x + 12.",
      },
      step: {
        prompt: "Find the constant term in −3(y − 5).",
        choices: ["−15", "−5", "15"],
        answer: "15",
        explanation: "Multiply −3 by each term. The constant term is (−3)(−5) = 15.",
      },
      retry: {
        prompt: "Find the constant term after expanding −2(3m − 4).",
        choices: ["8", "−8", "−4"],
        answer: "8",
        explanation: "Multiply −2 by −4 to get 8. The full expression is −6m + 8.",
      },
      returnTask: {
        prompt: "Simplify −2(5t + 5) + 6t.",
        choices: ["−16t − 10", "−4t + 10", "−4t − 10"],
        answer: "−4t − 10",
        choicePractice: { "−16t − 10": combineTerms },
        choiceChecks: {
          "−16t − 10": "Is the term outside the parentheses positive or negative?",
          "−4t + 10": "What is the sign of a negative factor times a positive constant?",
        },
        explanation:
          "Distribute −2 to get −10t − 10 + 6t. Add the coefficients −10 and 6. The result is −4t − 10.",
      },
      confirmation: {
        prompt: "Simplify 8a − 3(2a − 6).",
        choices: ["2a − 18", "2a + 18", "14a − 18"],
        answer: "2a + 18",
        explanation:
          "Multiply by −3 to obtain 8a − 6a + 18. Combine the terms in a to get 2a + 18.",
      },
    },
  ],
  "module-1-lesson-5": [
    // 4 → 10
    {
      title: "Find the value inside the absolute value bars",
      savedPracticePath: "prerequisites?pair=4-10",
      earlierLesson: "Integrated Math 1, Lesson 1.2",
      entry: {
        prompt: "Find |3x + 4| − 2 when x = −5.",
        choices: ["−13", "13", "17", "9"],
        answer: "9",
        choicePractice: { "−13": distance },
        choiceChecks: {
          "13": "Where is the subtraction of 2 relative to the absolute value bars?",
          "17": "Check the sign of the 4 inside the bars. Does adding 4 move −15 toward zero or away from it?",
          "−13": "Evaluate 3(−5) + 4. Can its distance from zero be negative?",
        },
        explanation:
          "Inside the bars, 3(−5) + 4 = −11. The absolute value is 11. Subtract 2 to get 9.",
      },
      step: {
        prompt: "What is 2b + 5 when b = −7?",
        choices: ["9", "19", "−9", "−4"],
        answer: "−9",
        explanation: "Replace b with (−7). Then 2(−7) + 5 = −14 + 5 = −9.",
      },
      retry: {
        prompt: "Evaluate 6 − 3a² at a = −2.",
        choices: ["−6", "6", "18", "−30"],
        answer: "−6",
        explanation: "Squaring (−2) gives 4. Then 6 − 3 × 4 = −6.",
      },
      confirmation: {
        prompt: "Find 3|4r + 7| − 5 when r = −4.",
        choices: ["64", "−32", "22"],
        answer: "22",
        explanation:
          "The expression inside the bars is −16 + 7 = −9. Its absolute value is 9. Multiply by 3 and subtract 5 to get 22.",
      },
      returnTask: {
        prompt: "Find 4 + 2|5p + 8| when p = −3.",
        choices: ["−10", "18", "10", "50"],
        answer: "18",
        choicePractice: { "−10": distance },
        choiceChecks: {
          "10": "After doubling the absolute value, check whether the outside 4 is added or subtracted.",
          "50": "Combine 5(−3) and 8 before taking the absolute value. How does the 8 change the distance from zero?",
          "−10": "Find the distance of 5(−3) + 8 from zero before multiplying by 2.",
        },
        explanation:
          "First calculate 5(−3) + 8 = −7. Its absolute value is 7. Then 4 + 2 × 7 = 18.",
      },
    },
  ],
  "module-2-lesson-2": [
    // 15 → 16
    {
      title: "Write and solve a one-step model",
      savedPracticePath: "prerequisites?pair=15-16",
      earlierLesson: "Integrated Math 1, Lesson 2.2",
      entry: {
        prompt:
          "Nine identical tickets cost $108 in total. Let p be the price of one ticket. Which equation and price are correct?",
        choices: ["9p = 108, p = $12", "p + 9 = 108, p = $99", "p ÷ 9 = 108, p = $972"],
        answer: "9p = 108, p = $12",
        choiceChecks: {
          "p + 9 = 108, p = $99":
            "Write the cost as nine copies of p. Does adding 9 represent nine tickets?",
          "p ÷ 9 = 108, p = $972":
            "Should one ticket cost more than all nine together? Compare the proposed price with 108 dollars.",
        },
        explanation:
          "The total is 9 times the price. Divide both sides of 9p = 108 by 9. The check is 9 × 12 = 108 dollars.",
      },
      step: {
        prompt: "Solve −7u = 56. Which value of u makes the equation true?",
        choices: ["8", "−49", "−8", "63"],
        answer: "−8",
        explanation: "Divide both sides by −7. Then u = −8. Check that (−7)(−8) = 56.",
      },
      retry: {
        prompt: "Which value of w satisfies w − 12 = −5?",
        choices: ["−17", "17", "7", "−7"],
        answer: "7",
        explanation: "Add 12 to both sides. Then w = 7. Check that 7 − 12 = −5.",
      },
      confirmation: {
        prompt:
          "Six identical lamps cost $102 in all. Let p be the price of one lamp in dollars. Which equation and price fit?",
        choices: ["p + 6 = 102, p = $96", "6p = 102, p = $17", "p/6 = 102, p = $612"],
        answer: "6p = 102, p = $17",
        explanation:
          "The total is six times the price of one lamp. Divide 102 by 6 to get 17. Check that 6 × 17 = 102.",
      },
      returnTask: {
        prompt:
          "After cycling 16 km of a route, Mia has 39 km left. Let d be the full distance in kilometers. Which equation and distance fit?",
        choices: ["d + 16 = 39, d = 23 km", "d − 16 = 39, d = 55 km", "16d = 39, d = 2.4375 km"],
        answer: "d − 16 = 39, d = 55 km",
        choiceChecks: {
          "d + 16 = 39, d = 23 km":
            "Can the full route be shorter than the 39 km still left to travel?",
          "16d = 39, d = 2.4375 km":
            "Is 16 a distance already traveled or a number of copies of the route?",
        },
        explanation:
          "Subtract the distance traveled from the full distance. Add 16 to both sides of d − 16 = 39. Check that 55 − 16 = 39 kilometers.",
      },
    },
  ],
  "module-2-lesson-3": [
    // 4 → 17
    {
      title: "Check a linear equation by substitution",
      savedPracticePath: "prerequisites?pair=4-17",
      earlierLesson: "Integrated Math 1, Lesson 1.2",
      entry: {
        prompt: "Solve 4x + 7 = −13. Which solution and check are correct?",
        choices: [
          "x = 5, 4(5) + 7 = −13",
          "x = −5, 4(−5) + 7 = −13",
          "x = −1.5, 4(−1.5) + 7 = −13",
        ],
        answer: "x = −5, 4(−5) + 7 = −13",
        choiceChecks: {
          "x = 5, 4(5) + 7 = −13": "Check the sign of 4(5) + 7. Could two positive terms give −13?",
          "x = −1.5, 4(−1.5) + 7 = −13":
            "Calculate 4(−1.5) first. After adding 7, does the result equal −13?",
        },
        explanation:
          "Subtract 7 from both sides to get 4x = −20. Divide by 4. With x = −5 the left side is −20 + 7 = −13.",
      },
      step: {
        prompt: "Find 6x + 1 for x = −3.",
        choices: ["19", "−12", "−19", "−17"],
        answer: "−17",
        explanation: "Replace x with (−3). Multiply to get −18. Add 1 to get −17.",
      },
      retry: {
        prompt: "Calculate 7(t − 2) when t = 5.",
        choices: ["21", "33", "−21", "49"],
        answer: "21",
        explanation:
          "Substitute 5 for t. Find the difference inside the parentheses. Then 7(5 − 2) = 7 × 3 = 21.",
      },
      confirmation: {
        prompt: "Solve 7x + 9 = −19. Which solution and substitution are correct?",
        choices: ["x = −2, 7(−2) + 9 = −19", "x = −4, 7(−4) + 9 = −19", "x = 4, 7(4) + 9 = −19"],
        answer: "x = −4, 7(−4) + 9 = −19",
        explanation:
          "Subtract 9 to get 7x = −28. Divide by 7 to get x = −4. The original left side is −28 + 9 = −19.",
      },
      returnTask: {
        prompt: "Solve 3(x − 4) = 6. Which substitution confirms the solution?",
        choices: ["x = −2, 3(−2 − 4) = 6", "x = 10, 3(10 − 4) = 6", "x = 6, 3(6 − 4) = 6"],
        answer: "x = 6, 3(6 − 4) = 6",
        choiceChecks: {
          "x = −2, 3(−2 − 4) = 6":
            "Check the sign inside the parentheses at x = −2. What happens when you multiply by 3?",
          "x = 10, 3(10 − 4) = 6":
            "Evaluate 10 − 4. Does that value represent the whole left side or just one factor?",
        },
        explanation:
          "Divide both sides by 3 to get x − 4 = 2. Add 4 to get x = 6. The original left side becomes 3(6 − 4) = 6.",
      },
    },
    // 15 → 17
    {
      title: "Undo one operation at a time",
      savedPracticePath: "prerequisites?pair=15-17",
      earlierLesson: "Integrated Math 1, Lesson 2.2",
      entry: {
        prompt: "Solve 5x − 8 = 17. Which solution and check are correct?",
        choices: ["x = 1.8, 5(1.8) − 8 = 17", "x = −5, 5(−5) − 8 = 17", "x = 5, 5(5) − 8 = 17"],
        answer: "x = 5, 5(5) − 8 = 17",
        choiceChecks: {
          "x = 1.8, 5(1.8) − 8 = 17": "Which operation on both sides cancels the subtraction of 8?",
          "x = −5, 5(−5) − 8 = 17":
            "Try a negative value for x. Could subtracting 8 from a negative product give 17?",
        },
        explanation:
          "Add 8 to both sides to get 5x = 25. Divide both sides by 5. At x = 5, the left side is 25 − 8 = 17.",
      },
      step: {
        prompt: "Solve m + 9 = 2. Which operation on both sides isolates m?",
        choices: ["Add 9, m = 11", "Subtract 9, m = −7", "Subtract 2, m = 7"],
        answer: "Subtract 9, m = −7",
        explanation: "Subtract 9 from both sides. Then m = 2 − 9 = −7. Check that −7 + 9 = 2.",
      },
      retry: {
        prompt: "Solve t/6 = −4. Which operation on both sides isolates t?",
        choices: ["Multiply by 6, t = −24", "Divide by 6, t = −2/3", "Multiply by −6, t = 24"],
        answer: "Multiply by 6, t = −24",
        explanation:
          "Multiply both sides by 6 to undo division by 6. Then t = 6(−4) = −24. Check that −24/6 = −4.",
      },
      confirmation: {
        prompt: "Solve −5(x − 7) = 20. Which solution and check are correct?",
        choices: ["x = 11, −5(11 − 7) = 20", "x = 3, −5(3 − 7) = 20", "x = −11, −5(−11 − 7) = 20"],
        answer: "x = 3, −5(3 − 7) = 20",
        explanation:
          "Divide by −5 first. This gives x − 7 = −4. Add 7 to get 3. Substitution gives −5(−4) = 20.",
      },
      returnTask: {
        prompt: "Solve 3(x + 1) = −21. Which solution and check are correct?",
        choices: ["x = −6, 3(−6 + 1) = −21", "x = −8, 3(−8 + 1) = −21", "x = −7, 3(−7 + 1) = −21"],
        answer: "x = −8, 3(−8 + 1) = −21",
        choiceChecks: {
          "x = −6, 3(−6 + 1) = −21":
            "After dividing by 3, which operation undoes the addition of 1?",
          "x = −7, 3(−7 + 1) = −21":
            "Does the quotient −21 ÷ 3 give x alone or the value of the entire group?",
        },
        explanation:
          "Divide both sides by 3 to get x + 1 = −7. Subtract 1 from both sides to get x = −8. Then 3(−8 + 1) = 3(−7) = −21.",
      },
    },
  ],
  "module-2-lesson-4": [
    // 17 → 19
    {
      title: "Collect variables on one side of an equation",
      savedPracticePath: "prerequisites?pair=17-19",
      earlierLesson: "Integrated Math 1, Lesson 2.3",
      entry: {
        prompt: "Solve 3(x − 4) = x + 8. Which equation and solution follow?",
        choices: ["2x = 20, x = 10", "2x = 12, x = 6", "4x = 20, x = 5"],
        answer: "2x = 20, x = 10",
        choiceChecks: {
          "2x = 12, x = 6":
            "After expanding, keep the 8 on the right. What happens to it when you remove −12 on the left?",
          "4x = 20, x = 5":
            "Which operation removes the x on the right? Apply it to 3x on the left too.",
        },
        explanation:
          "Distribute to get 3x − 12 = x + 8. Subtract x from both sides. Add 12 to both sides to get 2x = 20. Divide by 2. At x = 10 both sides of the original equation equal 18.",
      },
      step: {
        prompt: "Solve 2(y − 3) = 18. Substitute your answer to check it.",
        choices: ["6", "9", "12"],
        answer: "12",
        explanation:
          "Divide both sides by 2. This gives y − 3 = 9. Add 3 to both sides. Check that 2(12 − 3) = 18.",
      },
      retry: {
        prompt: "Solve 4x + 11 = 3. Check the original equation.",
        choices: ["2", "−2", "3.5"],
        answer: "−2",
        explanation:
          "Subtract 11 from both sides to obtain 4x = −8. Divide both sides by 4 to get x = −2. Check that 4(−2) + 11 = 3.",
      },
      confirmation: {
        prompt: "Solve 5(x + 3) = 2x − 9. Which expanded equation and solution fit?",
        choices: ["5x + 15 = 2x − 9, x = 2", "5x + 3 = 2x − 9, x = −4", "5x + 15 = 2x − 9, x = −8"],
        answer: "5x + 15 = 2x − 9, x = −8",
        explanation:
          "Multiply both x and 3 by 5. Subtract 2x and then 15 to get 3x = −24. Divide by 3 to get −8.",
      },
      returnTask: {
        prompt:
          "Solve (x + 4)/3 = (x − 1)/2. Which equation after clearing the fractions and which solution are correct?",
        choices: ["3x + 12 = 2x − 2, x = −14", "2x + 8 = 3x − 3, x = 11", "2x + 4 = 3x − 1, x = 5"],
        answer: "2x + 8 = 3x − 3, x = 11",
        choiceChecks: {
          "3x + 12 = 2x − 2, x = −14":
            "Multiply both sides by 6. What factor remains on the left after you cancel the denominator 3?",
          "2x + 4 = 3x − 1, x = 5":
            "After clearing each denominator, does the remaining factor multiply the constant as well as x?",
        },
        explanation:
          "Multiply both sides by 6 to get 2(x + 4) = 3(x − 1). Expand to obtain 2x + 8 = 3x − 3. Subtract 2x and add 3 on both sides to get x = 11. Check that 15/3 and 10/2 both equal 5.",
      },
    },
  ],
  "module-3-lesson-2": [
    // 4 → 32
    {
      title: "Evaluate a function at a negative input",
      savedPracticePath: "prerequisites?pair=4-32",
      earlierLesson: "Integrated Math 1, Lesson 1.2",
      entry: {
        prompt: "Let f(x) = x² + 3x + 4. Find f(−5).",
        choices: ["14", "44", "−44", "−36"],
        answer: "14",
        choiceChecks: {
          "44": "Check 3(−5) separately. What sign should this term have?",
          "−44": "Evaluate (−5)² and 3(−5) separately. Then check the sign of the final constant.",
          "−36": "Write (−5)² as (−5)(−5). What is the sign of this product?",
        },
        explanation:
          "Use (−5) in both places. Then f(−5) = (−5)² + 3(−5) + 4 = 25 − 15 + 4 = 14. Negating f(5) would give −44.",
      },
      step: {
        prompt: "What is 9 − 4a when a = −2?",
        choices: ["1", "17", "−17", "−1"],
        answer: "17",
        explanation: "Use 9 − 4(−2). The product is −8, so subtracting it gives 9 + 8 = 17.",
      },
      retry: {
        prompt: "For r = −6, find 2r² + r.",
        choices: ["78", "−78", "138", "66"],
        answer: "66",
        explanation: "Square (−6) to get 36. Then 2 × 36 + (−6) = 66.",
      },
      confirmation: {
        prompt: "Let h(n) = 3n² + 6n − 8. Find h(−5).",
        choices: ["97", "37", "−113"],
        answer: "37",
        explanation:
          "The square is 25, but the linear term is 6(−5) = −30. Combine 75 − 30 − 8 to get 37.",
      },
      returnTask: {
        prompt: "For g(s) = 7 − s² + 4s, what is g(−3)?",
        choices: ["−14", "10", "−10", "4"],
        answer: "−14",
        choiceChecks: {
          "4": "Compare 7 − (−3)² with 7 + (−3)². Which expression matches the rule?",
          "10": "Find the sign of 4(−3). Does this term increase or decrease the value of 7 − (−3)²?",
          "−10":
            "Separate the constant 7 from the terms containing s. Which terms have a minus sign after substitution?",
        },
        explanation: "Use g(−3) = 7 − (−3)² + 4(−3). The result is 7 − 9 − 12 = −14.",
      },
    },
  ],
  "module-4-lesson-3": [
    // 59 → 57
    {
      title: "Model the starting amount and rate",
      savedPracticePath: "prerequisites?pair=59-57",
      earlierLesson: "Integrated Math 1, Lesson 4.3",
      entry: {
        prompt:
          "A printer charges $25 to set up a design and $8 per shirt. Which rule gives the total cost C in dollars for n shirts?",
        choices: ["C = 25n + 8", "C = 33n", "C = 8n + 25"],
        answer: "C = 8n + 25",
        choiceChecks: {
          "C = 25n + 8":
            "Which charge changes with the number of shirts? Check the coefficient of n.",
          "C = 33n":
            "Compare the setup fees for one shirt and two shirts. Does the printer charge for setup twice?",
        },
        explanation:
          "The fixed cost of $25 is the intercept. Each shirt adds $8, so the slope is 8 dollars per shirt. The cost is C = 8n + 25.",
      },
      step: {
        prompt: "Which equation has slope −6 and y-intercept (0, 11)?",
        choices: ["y = 11x − 6", "y = −6x + 11", "y = 6x + 11"],
        answer: "y = −6x + 11",
        explanation:
          "The slope multiplies x. The y-intercept gives the constant term. Put −6 and 11 into y = mx + b.",
      },
      retry: {
        prompt: "Choose the line with slope 4 and y-intercept (0, −9).",
        choices: ["y = −9x + 4", "y = 4x + 9", "y = 4x − 9"],
        answer: "y = 4x − 9",
        explanation:
          "Write the slope as the coefficient of x. Add the initial value −9 to get y = 4x − 9.",
      },
      confirmation: {
        prompt:
          "A tank starts with 136 L of water. It drains at 8 L per minute. Which model gives the volume V in liters after t minutes until the tank is empty?",
        choices: ["V = 8 − 136t", "V = 136 − 8t", "V = 136 + 8t"],
        answer: "V = 136 − 8t",
        explanation:
          "At t = 0 the volume is 136 L. Every minute removes 8 L, so the coefficient of t must be −8.",
      },
      returnTask: {
        prompt:
          "A feeder starts with 74 kg of grain. It releases 5 kg each hour. Which model gives the mass M in kilograms left after t whole hours, before it empties?",
        choices: ["M = −5t + 74", "M = 5t + 74", "M = −74t + 5"],
        answer: "M = −5t + 74",
        choiceChecks: {
          "M = 5t + 74":
            "After one hour, should the feeder have more or less grain than it started with?",
          "M = −74t + 5": "Set t = 0. Does the model give the initial mass of grain?",
        },
        explanation:
          "The initial mass is 74 kg. The change each hour is −5 kg. Therefore M = −5t + 74.",
      },
    },
  ],
  "module-4-lesson-5": [
    {
      title: "Find the signed common difference",
      earlierLesson: "Integrated Math 1, Lesson 4.5",
      entry: {
        prompt:
          "Consecutive terms of an arithmetic sequence are 6, 1 and −4. Find the common difference.",
        choices: ["5", "−10", "−5"],
        answer: "−5",
        choicePractice: { "−10": countChanges },
        choiceChecks: {
          "5": "Does the sequence increase or decrease?",
          "−10": "How many steps separate the first and third terms?",
        },
        explanation: "Subtract an earlier term from the next term. Both 1 − 6 and −4 − 1 equal −5.",
      },
      step: {
        prompt: "A value changes from 9 to 2. What is the signed change?",
        choices: ["−7", "7", "11"],
        answer: "−7",
        explanation: "Subtract the first value from the last value. The change is 2 − 9 = −7.",
      },
      retry: {
        prompt:
          "A temperature changes from 3 °C to −6 °C. What is the signed change in degrees Celsius?",
        choices: ["−3", "−9", "9"],
        answer: "−9",
        explanation:
          "The temperature drops 3 degrees to zero and then 6 degrees more. The change is −6 − 3 = −9.",
      },
      returnTask: {
        prompt:
          "The first three terms of an arithmetic sequence are −12, −8 and −4. Find the common difference.",
        choices: ["−4", "8", "4"],
        answer: "4",
        choicePractice: { "8": countChanges },
        choiceChecks: {
          "−4": "Which number is greater, the first term or the second?",
          "8": "Did you subtract consecutive terms or the two outside terms?",
        },
        explanation:
          "Each term increases by 4. Subtract the first term from the second to get −8 − (−12) = 4.",
      },
      confirmation: {
        prompt: "An arithmetic sequence starts 1.5, −1, −3.5. Find the common difference.",
        choices: ["−2.5", "2.5", "−5"],
        answer: "−2.5",
        explanation:
          "The first change is −1 − 1.5 = −2.5. Check the next change. It is −3.5 − (−1) = −2.5.",
      },
    },
  ],
  "module-5-lesson-1": [
    // 59 → 106
    {
      title: "Use a given slope and point to find the intercept",
      savedPracticePath: "prerequisites?pair=59-106",
      earlierLesson: "Integrated Math 1, Lesson 4.3",
      entry: {
        prompt:
          "A line passes through (−2, 7) with slope 4. Which equation gives this line in slope-intercept form?",
        choices: ["y = 4x − 1", "y = 4x + 15", "y = 4x + 7"],
        answer: "y = 4x + 15",
        choicePractice: { "y = 4x − 1": isolateIntercept, "y = 4x + 7": interceptPoint },
        choiceChecks: {
          "y = 4x − 1":
            "Substitute (−2, 7) into y = 4x + b. Which operation isolates b after you evaluate 4(−2)?",
          "y = 4x + 7":
            "At what x-coordinate does a line cross the y-axis? Compare it with the given input −2.",
        },
        explanation:
          "Substitute into y = 4x + b. Then 7 = −8 + b, so b = 15. Check that 4(−2) + 15 = 7.",
      },
      step: {
        prompt: "Write the equation in slope-intercept form for slope 3 and y-intercept (0, −11).",
        choices: ["y = −11x + 3", "y = 3x + 11", "y = 3x − 11"],
        answer: "y = 3x − 11",
        explanation: "Use m = 3 and b = −11 in y = mx + b. The result is y = 3x − 11.",
      },
      retry: {
        prompt: "Which line has slope −2 and crosses the y-axis at −8?",
        choices: ["y = −2x − 8", "y = −8x − 2", "y = −2x + 8"],
        answer: "y = −2x − 8",
        explanation:
          "Use −2 for the coefficient of x and −8 for the constant term. The equation is y = −2x − 8.",
      },
      confirmation: {
        prompt:
          "A line has slope 5 and passes through (−3, −2). Choose its slope-intercept equation.",
        choices: ["y = 5x − 2", "y = 5x + 13", "y = 5x − 17"],
        answer: "y = 5x + 13",
        explanation:
          "Substitute into y = 5x + b. The equation −2 = −15 + b gives b = 13. The point has x = −3, so it is not the intercept.",
      },
      returnTask: {
        prompt: "The slope is −3. The line contains (5, −8). Choose its slope-intercept equation.",
        choices: ["y = −3x − 23", "y = −3x + 7", "y = −3x − 8"],
        answer: "y = −3x + 7",
        choicePractice: { "y = −3x − 23": isolateIntercept, "y = −3x − 8": interceptPoint },
        choiceChecks: {
          "y = −3x − 23": "Write −8 = −3(5) + b. How do you undo the negative product to find b?",
          "y = −3x − 8":
            "Does the point with height −8 have input 0 or input 5? Check where the intercept occurs.",
        },
        explanation: "Use −8 = −3(5) + b. Add 15 to get b = 7. Check that −3(5) + 7 = −8.",
      },
    },
    // 52 → 107
    {
      title: "Find the slope and intercept from two points",
      savedPracticePath: "prerequisites?pair=52-107",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt: "Which slope-intercept equation fits both (1, −3) and (6, 7)?",
        choices: ["y = 2x − 5", "y = 2x − 3", "y = x/2 − 3.5"],
        answer: "y = 2x − 5",
        choicePractice: { "y = 2x − 3": interceptPoint },
        choiceChecks: {
          "y = 2x − 3":
            "At x = 1 the output must be −3. Does the proposed equation give that output?",
          "y = x/2 − 3.5":
            "Compute the vertical change and horizontal change separately. Which goes in the numerator of slope?",
        },
        explanation:
          "The slope is (7 + 3)/(6 − 1) = 2. Solve −3 = 2(1) + b to get b = −5. At x = 6, the rule gives 12 − 5 = 7.",
      },
      step: {
        prompt: "Find the slope from (−3, 10) to (1, −2).",
        choices: ["3", "−1/3", "−3"],
        answer: "−3",
        explanation: "The change in y is −12. The change in x is 4. Divide −12 by 4 to obtain −3.",
      },
      retry: {
        prompt: "Find the slope of the line through (6, 3) and (−2, −1).",
        choices: ["2", "1/2", "−1/2"],
        answer: "1/2",
        explanation:
          "Subtract in the same point order. The slope is (−1 − 3)/(−2 − 6) = (−4)/(−8) = 1/2.",
      },
      confirmation: {
        prompt: "Which line in slope-intercept form passes through (−2, 8) and (4, −10)?",
        choices: ["y = −3x + 8", "y = 3x + 14", "y = −3x + 2"],
        answer: "y = −3x + 2",
        explanation:
          "The slope is (−10 − 8)/(4 + 2) = −3. Use 8 = (−3)(−2) + b to get b = 2. At x = 4 the line gives −10.",
      },
      returnTask: {
        prompt:
          "A line contains (−1, 13) and (3, −3). Which equation gives the line in slope-intercept form?",
        choices: ["y = 4x + 17", "y = −4x + 9", "y = −4x + 13"],
        answer: "y = −4x + 9",
        choicePractice: { "y = −4x + 13": interceptPoint },
        choiceChecks: {
          "y = 4x + 17":
            "As x increases from −1 to 3, does y rise or fall? Compare that direction with the slope.",
          "y = −4x + 13": "Move from x = −1 to x = 0 using the slope. Does the height stay at 13?",
        },
        explanation:
          "The slope is (−3 − 13)/(3 + 1) = −4. Then 13 = −4(−1) + b, so b = 9. Check that −4(3) + 9 = −3.",
      },
    },
  ],
  "module-5-lesson-2": [
    // 116 → 113
    {
      title: "Use a known measurement and rate in point-slope form",
      savedPracticePath: "prerequisites?pair=116-113",
      earlierLesson: "Integrated Math 1, Lesson 5.2",
      entry: {
        prompt:
          "A candle is 46 cm tall after 3 hours. It burns at a constant rate of 2 cm per hour. Which equation models height H in centimeters at hour t while it burns?",
        choices: ["H − 46 = −2(t − 3)", "H − 3 = −2(t − 46)", "H − 46 = 2(t − 3)"],
        answer: "H − 46 = −2(t − 3)",
        choiceChecks: {
          "H − 3 = −2(t − 46)":
            "Match each number to its unit. Which number belongs with time and which belongs with height?",
          "H − 46 = 2(t − 3)":
            "Try hour 4. Does the model predict a shorter or a taller candle than at hour 3?",
        },
        explanation:
          "The known point is (3, 46). Height decreases, so the slope is −2. The height change H − 46 equals −2 times the time change t − 3.",
      },
      step: {
        prompt: "Choose the point-slope equation for (−3, 8) and slope 6.",
        choices: ["y + 8 = 6(x − 3)", "y − 8 = 6(x − 3)", "y − 8 = 6(x + 3)"],
        answer: "y − 8 = 6(x + 3)",
        explanation:
          "Subtract 8 from y. Subtract −3 from x to get x + 3. Multiply that difference by 6.",
      },
      retry: {
        prompt: "Choose the point-slope equation for (5, −1) and slope −4.",
        choices: ["y − 1 = −4(x − 5)", "y + 1 = −4(x − 5)", "y + 1 = 4(x − 5)"],
        answer: "y + 1 = −4(x − 5)",
        explanation: "Write y − (−1) = −4(x − 5). The left side is y + 1.",
      },
      confirmation: {
        prompt:
          "At minute 5 a swimmer has 56 m left. The remaining distance falls by 7 m each minute. Which point-slope equation gives the distance D in meters at minute t until the finish?",
        choices: ["D − 5 = −7(t − 56)", "D − 56 = 7(t − 5)", "D − 56 = −7(t − 5)"],
        answer: "D − 56 = −7(t − 5)",
        explanation:
          "Use the point (5, 56) with time first. The distance decreases, so the rate is −7. The change in distance is −7 times the change in time.",
      },
      returnTask: {
        prompt:
          "After 4 weeks a club has saved $70. It saves another $9 per week. Which model gives savings S in dollars after w weeks in point-slope form?",
        choices: ["S − 70 = 9(w + 4)", "S − 4 = 9(w − 70)", "S − 70 = 9(w − 4)"],
        answer: "S − 70 = 9(w − 4)",
        choiceChecks: {
          "S − 70 = 9(w + 4)":
            "At week 4 the change in savings is zero. Does the expression w + 4 also equal zero then?",
          "S − 4 = 9(w − 70)": "Check the units in S − 4. Does 4 measure dollars or weeks?",
        },
        explanation:
          "The point (4, 70) gives a known week and amount. Each extra week adds $9. Multiply the week difference w − 4 by 9 to get S − 70.",
      },
    },
    // 52 → 117
    {
      title: "Calculate the slope before writing a point-slope equation",
      savedPracticePath: "prerequisites?pair=52-117",
      earlierLesson: "Integrated Math 1, Lesson 4.2",
      entry: {
        prompt: "Which point-slope equation fits (−3, 5) and (1, −3)?",
        choices: ["y − 5 = −2(x + 3)", "y − 5 = 2(x + 3)", "y − 5 = −(x + 3)/2"],
        answer: "y − 5 = −2(x + 3)",
        choiceChecks: {
          "y − 5 = 2(x + 3)":
            "Compare the heights from left to right. Does the line rise as x moves from −3 to 1?",
          "y − 5 = −(x + 3)/2":
            "Calculate −3 − 5 and 1 − (−3). Which change belongs on top in the slope formula?",
        },
        explanation:
          "The slope is (−3 − 5)/(1 + 3) = −2. Use (−3, 5) as the known point. At (1, −3), both sides equal −8.",
      },
      step: {
        prompt: "Which slope connects (−4, −9) and (2, 9)?",
        choices: ["−3", "3", "1/3"],
        answer: "3",
        explanation:
          "The vertical change is 9 − (−9) = 18. The horizontal change is 2 − (−4) = 6. The slope is 18/6 = 3.",
      },
      retry: {
        prompt: "Calculate the slope from (8, −4) to (−2, 1).",
        choices: ["1/2", "−2", "−1/2"],
        answer: "−1/2",
        explanation: "Use (1 + 4)/(−2 − 8). The ratio is 5/(−10) = −1/2.",
      },
      confirmation: {
        prompt: "Which point-slope equation fits (2, 3) and (5, 18)?",
        choices: ["y − 3 = 5(x − 2)", "y − 3 = (x − 2)/5", "y + 3 = 5(x + 2)"],
        answer: "y − 3 = 5(x − 2)",
        explanation:
          "Divide the change in y by the change in x. The slope is 15/3 = 5. Subtract 3 from y and 2 from x to use the first point.",
      },
      returnTask: {
        prompt: "Which line in point-slope form passes through (1, −5) and (4, 7)?",
        choices: ["y + 5 = 4(x − 1)", "y + 5 = (x − 1)/4", "y + 5 = −4(x − 1)"],
        answer: "y + 5 = 4(x − 1)",
        choiceChecks: {
          "y + 5 = (x − 1)/4":
            "The vertical change is 12 and the horizontal change is 3. Which belongs below the fraction bar?",
          "y + 5 = −4(x − 1)":
            "Find both changes in the same order. What sign does the slope have when both are positive?",
        },
        explanation:
          "The slope is (7 + 5)/(4 − 1) = 4. Use (1, −5) for the differences. At (4, 7), both sides equal 12.",
      },
    },
    // 116 → 117
    {
      title: "Use the correct coordinate signs in a two-point problem",
      savedPracticePath: "prerequisites?pair=116-117",
      earlierLesson: "Integrated Math 1, Lesson 5.2",
      entry: {
        prompt:
          "Use (−2, −7) and (2, 5) to write a point-slope equation. Which equation fits both points?",
        choices: ["y − 7 = 3(x + 2)", "y + 7 = 3(x − 2)", "y + 7 = 3(x + 2)"],
        answer: "y + 7 = 3(x + 2)",
        choiceChecks: {
          "y − 7 = 3(x + 2)":
            "Use y = −7 in the left side. Does that side become zero at the given point?",
          "y + 7 = 3(x − 2)":
            "At the first point, x = −2. Does the expression x − 2 become zero there?",
        },
        explanation:
          "The slope is (5 + 7)/(2 + 2) = 3. Subtract the negative coordinates to get y + 7 and x + 2. At (2, 5), both sides equal 12.",
      },
      step: {
        prompt:
          "A line of slope 2 goes through (−4, −8). Which equation uses this point correctly?",
        choices: ["y − 8 = 2(x + 4)", "y + 8 = 2(x + 4)", "y + 8 = 2(x − 4)"],
        answer: "y + 8 = 2(x + 4)",
        explanation:
          "Subtract each coordinate from the matching variable. The differences are y − (−8) and x − (−4). Both simplify to sums.",
      },
      retry: {
        prompt: "Select the point-slope form for slope −3 through (7, 9).",
        choices: ["y − 9 = −3(x − 7)", "y + 9 = −3(x − 7)", "y − 9 = −3(x + 7)"],
        answer: "y − 9 = −3(x − 7)",
        explanation:
          "The point gives y − 9 and x − 7. The negative sign of the slope stays with the factor −3.",
      },
      confirmation: {
        prompt: "Write a point-slope equation through (−3, −4) and (2, −14).",
        choices: ["y + 4 = 2(x + 3)", "y + 4 = −2(x + 3)", "y − 4 = −2(x − 3)"],
        answer: "y + 4 = −2(x + 3)",
        explanation:
          "The slope is (−14 + 4)/(2 + 3) = −2. Subtracting the negative coordinates of the first point gives y + 4 and x + 3.",
      },
      returnTask: {
        prompt: "Use (−1, 6) and (2, −9). Which point-slope equation fits both points?",
        choices: ["y + 6 = −5(x + 1)", "y − 6 = −5(x − 1)", "y − 6 = −5(x + 1)"],
        answer: "y − 6 = −5(x + 1)",
        choiceChecks: {
          "y + 6 = −5(x + 1)":
            "Substitute y = 6 into y + 6. Does the result match the right side at x = −1?",
          "y − 6 = −5(x − 1)":
            "Use the first x-coordinate in x − (−1). What sign results when you subtract −1?",
        },
        explanation:
          "The slope is (−9 − 6)/(2 + 1) = −5. The point (−1, 6) gives y − 6 and x + 1. At (2, −9), both sides equal −15.",
      },
    },
  ],
  "module-5-lesson-3": [
    // 121 → 129
    {
      title: "Describe the direction of an association in context",
      savedPracticePath: "prerequisites?pair=121-129",
      earlierLesson: "Integrated Math 1, Lesson 5.3",
      entry: {
        prompt:
          "A scatter plot shows tree height in meters and trunk width in centimeters. The points are (3, 8), (5, 13), (6, 12), (8, 19) and (10, 22). What trend do they show?",
        choices: [
          "Taller trees tend to have narrower trunks.",
          "Taller trees tend to have wider trunks.",
          "Every taller tree has a wider trunk.",
        ],
        answer: "Taller trees tend to have wider trunks.",
        choicePractice: { "Every taller tree has a wider trunk.": trendException },
        choiceChecks: {
          "Taller trees tend to have narrower trunks.":
            "Compare the widths of the two shortest trees and the two tallest. What is the overall trend?",
          "Every taller tree has a wider trunk.":
            "Compare the trees at 5 m and 6 m. Does the word “every” hold for that pair?",
        },
        explanation:
          "The points generally rise from left to right. The 6 m tree has a narrower trunk than the 5 m tree. A trend allows exceptions.",
      },
      step: {
        prompt:
          "Classify the correlation in a plot with points (1, 14), (2, 9), (3, 10), (4, 6) and (5, 3).",
        choices: ["Positive", "Negative", "No clear trend"],
        answer: "Negative",
        explanation:
          "As x increases, y falls overall. The small rise from 9 to 10 does not reverse the trend.",
      },
      retry: {
        prompt:
          "Plot (2, 3), (4, 7), (6, 6), (8, 11) and (10, 15). What is the direction of correlation?",
        choices: ["Negative", "No clear trend", "Positive"],
        answer: "Positive",
        explanation:
          "The points generally rise from left to right. The dip at x = 6 is an exception.",
      },
      confirmation: {
        prompt:
          "A plot shows elevation in hundreds of meters and temperature in °C. The points are (1, 23), (3, 19), (5, 20), (7, 14) and (9, 12). Which statement describes the trend?",
        choices: [
          "Higher elevations tend to have lower temperatures.",
          "Temperature decreases at every step.",
          "Higher elevations tend to have higher temperatures.",
        ],
        answer: "Higher elevations tend to have lower temperatures.",
        explanation:
          "The temperature falls from 23 °C to 12 °C overall. The increase from 19 °C to 20 °C rules out a decrease at every step.",
      },
      returnTask: {
        prompt:
          "An electric bike starts each trip fully charged. The plot of trip length in kilometers and percent charge left shows (4, 88), (8, 77), (12, 80), (16, 59) and (20, 47). What trend do the points show?",
        choices: [
          "Longer trips tend to leave less charge.",
          "Longer trips tend to leave more charge.",
          "Every longer trip leaves less charge.",
        ],
        answer: "Longer trips tend to leave less charge.",
        choicePractice: { "Every longer trip leaves less charge.": trendException },
        choiceChecks: {
          "Longer trips tend to leave more charge.":
            "Compare the charge left after the shortest trips and the longest trips. Which group usually has more?",
          "Every longer trip leaves less charge.":
            "Check the trips of 8 km and 12 km. Does the charge decrease for this pair?",
        },
        explanation:
          "The overall direction is downward. After 12 km the charge is higher than after 8 km. The downward trend allows this exception.",
      },
    },
    // 107 → 132
    {
      title: "Write a line of fit through two selected points",
      savedPracticePath: "prerequisites?pair=107-132",
      earlierLesson: "Integrated Math 1, Lesson 5.1",
      entry: {
        prompt:
          "A scatter plot contains (1, 6), (3, 14) and (6, 21). The marked points on the line of fit are (2, 10) and (5, 19). Which equation gives that line in slope-intercept form?",
        choices: ["y = 3x + 4", "y = 3x + 3", "y = x/3 + 4"],
        answer: "y = 3x + 4",
        choicePractice: { "y = 3x + 3": fitPoint },
        choiceChecks: {
          "y = 3x + 3":
            "Test the marked point (2, 10). Does the equation fit that point or the data point (1, 6)?",
          "y = x/3 + 4":
            "Between the marked points, y changes by 9 and x by 3. Which change is the numerator of slope?",
        },
        explanation:
          "Use the two marked points. The slope is (19 − 10)/(5 − 2) = 3. Then 10 = 3(2) + b, so b = 4. At x = 5 the line gives 19.",
      },
      step: {
        prompt: "Choose the slope-intercept equation through (1, 6) and (4, 0).",
        choices: ["y = −2x + 6", "y = 2x + 4", "y = −2x + 8"],
        answer: "y = −2x + 8",
        explanation:
          "The slope is (0 − 6)/(4 − 1) = −2. Use 6 = −2(1) + b to find b = 8. At x = 4 the line gives 0.",
      },
      retry: {
        prompt: "Write a line in slope-intercept form through (−1, −6) and (3, 14).",
        choices: ["y = 5x − 1", "y = 5x + 1", "y = x/5 − 1"],
        answer: "y = 5x − 1",
        explanation:
          "The slope is (14 + 6)/(3 + 1) = 5. Solve −6 = −5 + b to obtain b = −1. The line gives 14 at x = 3.",
      },
      confirmation: {
        prompt:
          "A scatter plot contains (1, 2), (3, 8) and (6, 22). Use the marked points (2, 5) and (7, 25) on a line of fit. Which slope-intercept equation gives that line?",
        choices: ["y = 4x − 2", "y = 5x − 5", "y = 4x − 3"],
        answer: "y = 4x − 3",
        explanation:
          "Use the marked points. The slope is (25 − 5)/(7 − 2) = 4. The equation 5 = 4(2) + b gives b = −3.",
      },
      returnTask: {
        prompt:
          "A scatter plot includes (2, 24), (4, 16) and (7, 9). Use the marked fit points (3, 20) and (8, 5). Which slope-intercept equation represents the line of fit?",
        choices: ["y = −3x + 30", "y = −3x + 29", "y = −3x + 20"],
        answer: "y = −3x + 29",
        choicePractice: { "y = −3x + 30": fitPoint, "y = −3x + 20": interceptPoint },
        choiceChecks: {
          "y = −3x + 30":
            "Use the marked point (8, 5). Compare the predicted height with 5 before choosing the intercept.",
          "y = −3x + 20":
            "At x = 3 the line reaches 20. Would it have that same height at x = 0 with a negative slope?",
        },
        explanation:
          "Use the points on the line. The slope is (5 − 20)/(8 − 3) = −3. Then 20 = −9 + b gives b = 29. At x = 8 the line gives 5.",
      },
    },
  ],
  "module-5-lesson-4": [
    // 137 → 135
    {
      title: "Evaluate a claim about cause and effect",
      savedPracticePath: "prerequisites?pair=137-135",
      earlierLesson: "Integrated Math 1, Lesson 5.4",
      entry: {
        prompt:
          "At stadium games, higher sales of programs tend to occur with higher snack sales. A vendor claims that selling programs makes people buy snacks. Which response fits the data?",
        choices: [
          "Buying a program must make people hungry.",
          "Buying snacks must cause people to buy programs.",
          "Both counts tend to rise together. A larger crowd could increase both.",
        ],
        answer: "Both counts tend to rise together. A larger crowd could increase both.",
        choiceChecks: {
          "Buying a program must make people hungry.":
            "Did the vendor measure hunger or only sales? What other factor could affect both totals?",
          "Buying snacks must cause people to buy programs.":
            "Do game totals show who bought both items or which purchase came first?",
        },
        explanation:
          "The sales records show an association. More spectators could buy both items. The records cannot establish a direct cause in either direction.",
      },
      step: {
        prompt:
          "A town uses more heating fuel on days with higher sales of gloves. Which explanation gives a possible common cause?",
        choices: [
          "Buying gloves forces people to use more fuel.",
          "A colder day could increase both.",
          "Burning fuel forces people to buy gloves.",
        ],
        answer: "A colder day could increase both.",
        explanation:
          "Cold weather can increase the need for both heat and gloves. The pattern alone cannot show that one purchase causes the other.",
      },
      retry: {
        prompt:
          "Towns with more schools tend to have more grocery stores. What could explain the pattern without a direct effect between the two counts?",
        choices: [
          "A larger town could have more of both.",
          "Opening a school must create a store.",
          "Opening a store must create a school.",
        ],
        answer: "A larger town could have more of both.",
        explanation:
          "A larger population can increase demand for both schools and stores. Neither count must cause the other to increase.",
      },
      confirmation: {
        prompt:
          "A museum records more map requests on days with more gift sales. A manager says that asking for a map causes a purchase. What does the evidence allow?",
        choices: [
          "Gift sales must cause map requests.",
          "A larger crowd could increase both counts.",
          "Map requests must cause sales.",
        ],
        answer: "A larger crowd could increase both counts.",
        explanation:
          "The data show an association. A larger crowd could lead to more map requests and more sales. The counts alone cannot establish either causal direction.",
      },
      returnTask: {
        prompt:
          "A city records more taxi trips on days with more raincoat sales. A shop owner claims that selling raincoats causes people to take taxis. Which conclusion is justified?",
        choices: [
          "Raincoat purchases must cause taxi trips.",
          "Taxi trips must cause raincoat purchases.",
          "The counts are related. More rain could increase both.",
        ],
        answer: "The counts are related. More rain could increase both.",
        choiceChecks: {
          "Raincoat purchases must cause taxi trips.":
            "Could the weather affect taxi use even on days when nobody buys a raincoat?",
          "Taxi trips must cause raincoat purchases.":
            "Do the daily counts show that taxi riders later bought raincoats?",
        },
        explanation:
          "The records show a positive association. Rain could increase demand for both. These data alone cannot show which action causes the other.",
      },
    },
  ],
  "module-5-lesson-5": [
    {
      title: "Find a signed residual",
      earlierLesson: "Integrated Math 1, Lesson 5.5",
      entry: {
        prompt: "A model predicts 3. The observed value is −2. Find the residual.",
        choices: ["5", "−5", "−2"],
        answer: "−5",
        choiceChecks: {
          "5": "Is the observed point above or below the model?",
          "−2": "Which value must you subtract from the observation?",
        },
        explanation:
          "Subtract the prediction from the observation. The residual is −2 − 3 = −5. The point is below the line.",
      },
      step: {
        prompt: "A line predicts 11. The observed value is 7. What is the residual?",
        choices: ["4", "18", "−4"],
        answer: "−4",
        explanation: "Use observed minus predicted. The residual is 7 − 11 = −4.",
      },
      retry: {
        prompt: "A point lies 6 units vertically below the line of fit. What is its residual?",
        choices: ["−6", "0", "6"],
        answer: "−6",
        explanation: "The observation is 6 less than the prediction. The residual is −6.",
      },
      returnTask: {
        prompt: "A model predicts −3. The observed value is 4. Find the residual.",
        choices: ["1", "−7", "7"],
        answer: "7",
        choiceChecks: {
          "1": "How does subtracting a negative prediction change the observation?",
          "−7": "Which quantity comes first in the subtraction?",
        },
        explanation:
          "Subtract the prediction from the observation. The residual is 4 − (−3) = 7. The point is above the line.",
      },
      confirmation: {
        prompt: "A line of fit is y = 2x − 5. The point (4, 8) was observed. Find the residual.",
        choices: ["3", "5", "−5"],
        answer: "5",
        explanation: "At x = 4, the line predicts 2(4) − 5 = 3. The residual is 8 − 3 = 5.",
      },
    },
  ],
  "module-5-lesson-6": [
    // 158 → 164
    {
      title: "Use an inverse rule to recover time",
      savedPracticePath: "prerequisites?pair=158-164",
      earlierLesson: "Integrated Math 1, Lesson 5.6",
      entry: {
        prompt:
          "A boat rental costs C(h) = 12h + 19 dollars for h hours. What does C⁻¹(103) equal?",
        choices: ["7 hours", "7 dollars", "10 hours"],
        answer: "7 hours",
        choicePractice: { "10 hours": recoverInput },
        choiceChecks: {
          "7 dollars":
            "The inverse takes the cost as its input. Which unit measures the original input h?",
          "10 hours":
            "Does a ten-hour rental cost 103 dollars after including the fixed fee of 19 dollars?",
        },
        explanation:
          "The input to the inverse is the cost in dollars. Solve 12h + 19 = 103. Subtract 19 and divide 84 by 12 to obtain 7 hours.",
      },
      step: {
        prompt:
          "A runner moves forward at a constant positive speed. D(s) gives distance in meters after s seconds. Which units does D⁻¹ use?",
        choices: ["Seconds in, meters out", "Meters in, seconds out", "Meters in, meters out"],
        answer: "Meters in, seconds out",
        explanation:
          "D converts time to distance. Its inverse uses a distance to find the time in seconds.",
      },
      retry: {
        prompt:
          "A price rule P(k) = 6k gives the cost in dollars for k kilograms of fruit. Which units does P⁻¹ use?",
        choices: [
          "Kilograms in, dollars out",
          "Dollars in, dollars out",
          "Dollars in, kilograms out",
        ],
        answer: "Dollars in, kilograms out",
        explanation:
          "The original input is mass in kilograms. The inverse takes a cost in dollars and returns that mass.",
      },
      confirmation: {
        prompt:
          "A pump fills a pool. The volume after t minutes is V(t) = 23 + 12t liters. Find V⁻¹(131).",
        choices: ["9 minutes", "1595 liters", "9 liters"],
        answer: "9 minutes",
        explanation:
          "The inverse gives time from volume. Solve 23 + 12t = 131. Subtract 23 and divide 108 by 12 to get 9 minutes.",
      },
      returnTask: {
        prompt:
          "A diver rises from a depth of 42 meters. The depth after t minutes is D(t) = 42 − 5t until the diver reaches the surface. Find D⁻¹(12).",
        choices: ["6 minutes", "6 meters", "10.8 minutes"],
        answer: "6 minutes",
        choicePractice: { "10.8 minutes": recoverInput },
        choiceChecks: {
          "6 meters": "In D(t), which quantity does t measure? What unit does the inverse return?",
          "10.8 minutes":
            "Check D(10.8). Is the diver still below the surface at the proposed time?",
        },
        explanation:
          "The inverse takes a depth in meters and gives time in minutes. Solve 12 = 42 − 5t. The diver rises 30 meters at 5 meters per minute. This takes 6 minutes.",
      },
    },
    // 154 → 166
    {
      title: "Check every pair in an inverse relation",
      savedPracticePath: "prerequisites?pair=154-166",
      earlierLesson: "Integrated Math 1, Lesson 5.6",
      entry: {
        prompt:
          "A relation is {(−5, 8), (3, 8), (2, 7)}. A student gives {(8, −5), (7, 2)} as the inverse. Is the answer complete?",
        choices: ["No. Add (3, 8).", "No. Add (8, 3).", "Yes. Each output needs only one pair."],
        answer: "No. Add (8, 3).",
        choiceChecks: {
          "No. Add (3, 8).":
            "Compare (3, 8) with the original pair. Which coordinates must change places?",
          "Yes. Each output needs only one pair.":
            "Find both original pairs with output 8. Can you match each to a pair in the proposed inverse?",
        },
        explanation:
          "Reverse each pair to get (8, −5), (8, 3) and (7, 2). Both pairs with first coordinate 8 belong in the inverse relation.",
      },
      step: {
        prompt: "Find the inverse relation of {(−1, 6), (4, 6), (9, 3)}.",
        choices: ["{(6, −1), (3, 9)}", "{(−1, 6), (4, 6), (9, 3)}", "{(6, −1), (6, 4), (3, 9)}"],
        answer: "{(6, −1), (6, 4), (3, 9)}",
        explanation:
          "Switch the two coordinates of each pair. Both −1 and 4 gave the output 6. Keep (6, −1) and (6, 4) along with (3, 9).",
      },
      retry: {
        prompt: "Which set reverses every pair in {(7, −2), (0, 4), (1, 4)}?",
        choices: ["{(2, 7), (4, 0), (4, 1)}", "{(−2, 7), (4, 0), (4, 1)}", "{(−2, 7), (4, 1)}"],
        answer: "{(−2, 7), (4, 0), (4, 1)}",
        explanation:
          "Keep the negative sign when reversing (7, −2). Both pairs with output 4 give a pair with input 4.",
      },
      confirmation: {
        prompt:
          "A relation is {(1, 7), (−2, 7), (5, 0)}. Is {(7, 1), (−2, 7), (0, 5)} its inverse?",
        choices: [
          "No. Replace (−2, 7) with (7, −2).",
          "Yes. All the pairs match.",
          "No. Remove (−2, 7) and keep only two pairs.",
        ],
        answer: "No. Replace (−2, 7) with (7, −2).",
        explanation:
          "Exchange the coordinates in every pair. Both 1 and −2 have output 7, so the inverse relation needs both (7, 1) and (7, −2).",
      },
      returnTask: {
        prompt:
          "A relation is {(6, 2), (−3, 9), (4, 2)}. Is {(2, 4), (9, −3), (2, 6)} its inverse relation?",
        choices: [
          "Yes. All three pairs are reversed.",
          "No. The input 2 cannot occur twice in a relation.",
          "No. The reversed pairs must appear in the original order.",
        ],
        answer: "Yes. All three pairs are reversed.",
        choiceChecks: {
          "No. The input 2 cannot occur twice in a relation.":
            "Does the rule that each input has only one output apply to every relation or only to a function?",
          "No. The reversed pairs must appear in the original order.":
            "Match each original pair with its reversal. Does changing the order of a set change its members?",
        },
        explanation:
          "Reversing each pair gives (2, 6), (9, −3) and (2, 4). The order in a set does not matter. A relation can have more than one output for the same input.",
      },
    },
  ],
};
