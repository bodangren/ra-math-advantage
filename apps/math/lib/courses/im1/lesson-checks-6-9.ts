import type { LessonCheck } from "@math-platform/lesson-renderer/components";

const highestEarnings = {
  earlierLesson: "Integrated Math 1, Lesson 6.5",
  step: {
    prompt:
      "A club earns $3 per pen and $7 per book. It sells four items. What is the most it can earn?",
    choices: ["$12", "$28", "$40"],
    answer: "$28",
    explanation:
      "Each item earns at most $7. Four books earn 4 × $7 = $28. Each pen that replaces a book reduces the total.",
  },
  retry: {
    prompt:
      "A shop earns $9 per hat and $6 per scarf. What is the most it can earn from five items?",
    choices: ["$45", "$30", "$75"],
    answer: "$45",
    explanation: "A hat earns more than a scarf. Five hats earn 5 × $9 = $45.",
  },
};

export const lessonChecks: Record<string, LessonCheck[]> = {
  "module-6-lesson-1": [
    // 173 → 172
    {
      title: "Graph the solution on a number line",
      savedPracticePath: "prerequisites?pair=173-172",
      earlierLesson: "Integrated Math 1, Lesson 6.1",
      entry: {
        prompt: "Solve 4x < 20. Which number line shows the solution?",
        choices: ["Closed at 5, left", "Open at 5, left", "Open at 5, right"],
        answer: "Open at 5, left",
        choiceChecks: {
          "Closed at 5, left": "Substitute 5 for x. Is 4 times 5 strictly less than 20?",
          "Open at 5, right": "Test 6 on the right of 5. Does it satisfy the inequality?",
        },
        explanation:
          "Divide by 4 to get x < 5. Draw an open circle at 5. Shade left for smaller values.",
      },
      step: {
        prompt: "Which ray represents x ≥ −3?",
        choices: ["Closed at −3, right", "Open at −3, right", "Closed at −3, left"],
        answer: "Closed at −3, right",
        explanation: "Include −3 because equality is allowed. Greater numbers lie to the right.",
      },
      retry: {
        prompt: "Which ray represents x > 2?",
        choices: ["Closed at 2, right", "Open at 2, left", "Open at 2, right"],
        answer: "Open at 2, right",
        explanation: "The solution excludes 2. Shade right from an open circle at 2.",
      },
      confirmation: {
        prompt: "Solve −4x < −28. Which number line shows the solution?",
        choices: ["Open at 7, left", "Closed at 7, right", "Open at 7, right"],
        answer: "Open at 7, right",
        explanation:
          "Divide by −4 and reverse the inequality to get x > 7. Exclude 7 with an open circle. Shade to the right.",
      },
      returnTask: {
        prompt: "Solve −3x ≥ 12. Which number line shows the solution?",
        choices: ["Closed at −4, right", "Closed at −4, left", "Open at −4, left"],
        answer: "Closed at −4, left",
        choiceChecks: {
          "Closed at −4, right":
            "What happens to the inequality sign when you divide both sides by −3?",
          "Open at −4, left": "At x = −4, does the original inequality allow equality?",
        },
        explanation:
          "Division by −3 reverses the inequality. The result is x ≤ −4. Include −4 and shade left.",
      },
    },
    // 181 → 182
    {
      title: "Write a constraint from a cost or sales limit",
      savedPracticePath: "prerequisites?pair=181-182",
      earlierLesson: "Integrated Math 1, Lesson 6.1",
      entry: {
        prompt:
          "A shop charges $7 for delivery and $3 per item. The total for n items can be at most $34. Which inequality models the budget?",
        choices: ["7 + 3n < 34", "7n + 3 ≤ 34", "7 + 3n ≤ 34"],
        answer: "7 + 3n ≤ 34",
        choiceChecks: {
          "7 + 3n < 34": "If the total is exactly $34, does it meet the limit of at most $34?",
          "7n + 3 ≤ 34": "Which charge repeats for every item, the delivery fee or the item price?",
        },
        explanation:
          "The fixed fee is $7. The items cost $3n. The words “at most” include a total of $34.",
      },
      step: {
        prompt: "Which inequality means w is at least 18?",
        choices: ["w > 18", "w ≤ 18", "w ≥ 18"],
        answer: "w ≥ 18",
        explanation: "The smallest allowed value is 18. All values above 18 also qualify.",
      },
      retry: {
        prompt: "Which inequality means d is fewer than 12?",
        choices: ["d < 12", "d ≤ 12", "d > 12"],
        answer: "d < 12",
        explanation: "The word “fewer” excludes 12 and allows smaller values.",
      },
      confirmation: {
        prompt:
          "A trip costs $13 for entry and $4 per ride. You can spend up to $65. Which inequality models the number n of rides?",
        choices: ["13n + 4 ≤ 65", "13 + 4n < 65", "13 + 4n ≤ 65"],
        answer: "13 + 4n ≤ 65",
        explanation:
          "Pay the entry fee once. Multiply 4 by the ride count. The words up to allow the total to equal $65.",
      },
      returnTask: {
        prompt:
          "A club sells t tickets for $9 each. Sales must exceed $135. Which inequality models the goal?",
        choices: ["9t ≥ 135", "9t > 135", "t + 9 > 135"],
        answer: "9t > 135",
        choiceChecks: {
          "9t ≥ 135": "Would a total of exactly $135 exceed the goal?",
          "t + 9 > 135": "If the club sells two tickets, do you add $9 to 2 or charge $9 twice?",
        },
        explanation:
          "Multiply the number of tickets by $9. Sales of exactly $135 fall short of the goal.",
      },
    },
  ],
  "module-6-lesson-3": [
    {
      title: "Check both endpoints of a compound inequality",
      earlierLesson: "Integrated Math 1, Lesson 6.1",
      entry: {
        prompt: "Which list gives all integers that satisfy −5 ≤ 2x + 1 < 3?",
        choices: ["−2, −1, 0, 1", "−3, −2, −1, 0, 1", "−3, −2, −1, 0", "−2, −1, 0"],
        answer: "−3, −2, −1, 0",
        choiceChecks: {
          "−2, −1, 0, 1": "Test −3 and 1 in the original inequality. Which end allows equality?",
          "−3, −2, −1, 0, 1": "At x = 1, is 3 less than 3?",
          "−2, −1, 0": "Does the lower bound allow 2x + 1 to equal −5?",
        },
        explanation:
          "Subtract 1 and divide by 2. The result is −3 ≤ x < 1. Include −3 and exclude 1.",
      },
      step: {
        prompt: "At x = −2, the expression 3x + 1 equals −5. What does 3x + 1 ≥ −5 tell you?",
        choices: ["Exclude −2", "Include −2", "Include only values below −2"],
        answer: "Include −2",
        explanation: "The symbol ≥ allows equality. At −2, the comparison is −5 ≥ −5.",
      },
      retry: {
        prompt: "For 2x − 1 < 9, what happens at x = 5?",
        choices: ["Exclude 5", "Include 5", "Include only values above 5"],
        answer: "Exclude 5",
        explanation: "At 5, the left side equals 9. The strict inequality 9 < 9 is false.",
      },
      returnTask: {
        prompt: "Which list gives all integers that satisfy −5 < 3n + 1 ≤ 7?",
        choices: ["−2, −1, 0, 1, 2", "−1, 0, 1, 2", "−2, −1, 0, 1", "−1, 0, 1"],
        answer: "−1, 0, 1, 2",
        choiceChecks: {
          "−2, −1, 0, 1": "Test n = −2 and n = 2. Is equality allowed on the left or the right?",
          "−2, −1, 0, 1, 2": "Does −5 < −5 hold at n = −2?",
          "−1, 0, 1": "Does 7 ≤ 7 hold at n = 2?",
        },
        explanation: "Subtract 1 and divide by 3 to get −2 < n ≤ 2. Start at −1 and end at 2.",
      },
      confirmation: {
        prompt: "Which list gives all integers that satisfy 5 < 2t + 1 ≤ 13?",
        choices: ["3, 4, 5, 6", "2, 3, 4, 5", "3, 4, 5", "2, 3, 4, 5, 6"],
        answer: "3, 4, 5, 6",
        explanation:
          "Subtract 1 and divide by 2 to get 2 < t ≤ 6. The first integer is 3. The last is 6.",
      },
    },
  ],
  "module-6-lesson-4": [
    // 200 → 210
    {
      title: "Find both exterior intervals for an absolute value",
      savedPracticePath: "prerequisites?pair=200-210",
      earlierLesson: "Integrated Math 1, Lesson 6.3",
      entry: {
        prompt: "Solve |x − 4| > 6. Which two conditions describe all solutions?",
        choices: ["x ≤ −2 or x ≥ 10", "x < −2 or x > 10", "x > −2 and x < 10"],
        answer: "x < −2 or x > 10",
        choiceChecks: {
          "x ≤ −2 or x ≥ 10": "At x = 10, is the distance from 4 greater than 6 or equal to 6?",
          "x > −2 and x < 10": "Try the center x = 4. Is its distance from 4 greater than 6?",
        },
        explanation:
          "The distance from 4 must exceed 6. Solve x − 4 < −6 or x − 4 > 6. Add 4 to each bound.",
      },
      step: {
        prompt: "Solve x + 3 ≤ −2 or 2x > 4.",
        choices: ["x ≤ −5 or x > 2", "x ≥ −5 and x < 2", "x < −5 or x ≥ 2"],
        answer: "x ≤ −5 or x > 2",
        explanation:
          "Subtract 3 in the first inequality and divide by 2 in the second. Either condition is enough. Include −5 and exclude 2.",
      },
      retry: {
        prompt: "Solve 5x < 5 or x − 4 ≥ 5.",
        choices: ["x ≤ 1 or x > 9", "x > 1 and x ≤ 9", "x < 1 or x ≥ 9"],
        answer: "x < 1 or x ≥ 9",
        explanation: "Divide by 5 to get x < 1. Add 4 to get x ≥ 9. Combine the two exterior rays.",
      },
      confirmation: {
        prompt: "Solve |2x − 6| > 8.",
        choices: ["x < −1 or x > 7", "−1 < x < 7", "x ≤ −1 or x ≥ 7"],
        answer: "x < −1 or x > 7",
        explanation:
          "Use 2x − 6 < −8 or 2x − 6 > 8. Add 6 and divide by 2 in each case. The strict sign excludes both endpoints.",
      },
      returnTask: {
        prompt: "Solve |2x + 4| ≥ 8.",
        choices: ["x ≤ −6 or x ≥ 2", "x < −6 or x > 2", "−6 ≤ x ≤ 2"],
        answer: "x ≤ −6 or x ≥ 2",
        choiceChecks: {
          "x < −6 or x > 2":
            "At x = −6, what is the absolute value of 2x + 4? Does the symbol allow equality?",
          "−6 ≤ x ≤ 2":
            "Test x = −2 inside this interval. Does the expression have magnitude at least 8?",
        },
        explanation:
          "Use 2x + 4 ≤ −8 or 2x + 4 ≥ 8. Subtract 4 and divide by 2 in each inequality. Both endpoints qualify.",
      },
    },
    // 199 → 211
    {
      title: "Find the interval inside an absolute value bound",
      savedPracticePath: "prerequisites?pair=199-211",
      earlierLesson: "Integrated Math 1, Lesson 6.3",
      entry: {
        prompt: "Solve |x + 3| ≤ 4.",
        choices: ["−1 ≤ x ≤ 7", "x ≤ −7 or x ≥ 1", "−7 ≤ x ≤ 1"],
        answer: "−7 ≤ x ≤ 1",
        choiceChecks: {
          "−1 ≤ x ≤ 7":
            "Which value makes x + 3 zero? Does the proposed interval contain that center?",
          "x ≤ −7 or x ≥ 1":
            "Try x = −3. Does it satisfy the inequality even though it lies outside the two proposed rays?",
        },
        explanation:
          "Write −4 ≤ x + 3 ≤ 4. Subtract 3 from all three parts. Both bounds apply at the same time.",
      },
      step: {
        prompt: "Solve 3x > −6 and x + 2 ≤ 6.",
        choices: ["−2 ≤ x < 4", "−2 < x ≤ 4", "x < −2 or x ≥ 4"],
        answer: "−2 < x ≤ 4",
        explanation: "Divide by 3 to get x > −2. Subtract 2 to get x ≤ 4. Keep only their overlap.",
      },
      retry: {
        prompt: "Solve x − 7 ≥ −4 and 2x < 16.",
        choices: ["3 ≤ x < 8", "3 < x ≤ 8", "x ≤ 3 or x > 8"],
        answer: "3 ≤ x < 8",
        explanation:
          "Add 7 to the first inequality. Divide the second by 2. The common interval includes 3 and excludes 8.",
      },
      confirmation: {
        prompt: "Solve |4x + 8| ≤ 16.",
        choices: ["x ≤ −6 or x ≥ 2", "−6 < x < 2", "−6 ≤ x ≤ 2"],
        answer: "−6 ≤ x ≤ 2",
        explanation:
          "Both bounds must hold. Start with −16 ≤ 4x + 8 ≤ 16. Subtract 8 throughout. Divide by 4 to get the closed interval from −6 to 2.",
      },
      returnTask: {
        prompt: "Solve |3x − 6| < 9.",
        choices: ["−5 < x < 1", "−1 ≤ x ≤ 5", "−1 < x < 5"],
        answer: "−1 < x < 5",
        choiceChecks: {
          "−5 < x < 1":
            "Find the input that makes 3x − 6 zero. Does it lie in the proposed interval?",
          "−1 ≤ x ≤ 5": "At x = 5, does the absolute value fall strictly below 9?",
        },
        explanation: "Write −9 < 3x − 6 < 9. Add 6 to get −3 < 3x < 15. Divide all parts by 3.",
      },
    },
    // 192 → 203
    {
      title: "Decide when to use both bounds and when to use either",
      savedPracticePath: "prerequisites?pair=192-203",
      earlierLesson: "Integrated Math 1, Lesson 6.3",
      entry: {
        prompt: "Solve |x − 1| < 3 and |x − 1| ≥ 3 separately. Which solutions match in order?",
        choices: [
          "x ≥ −2 and x ≤ 4, then x < −2 or x > 4",
          "x > −2 and x < 4, then x ≤ −2 or x ≥ 4",
          "x < −2 or x > 4, then x ≥ −2 and x ≤ 4",
        ],
        answer: "x > −2 and x < 4, then x ≤ −2 or x ≥ 4",
        choiceChecks: {
          "x ≥ −2 and x ≤ 4, then x < −2 or x > 4":
            "At x = 4, which of the two comparisons allows a distance of exactly 3?",
          "x < −2 or x > 4, then x ≥ −2 and x ≤ 4":
            "Test the center x = 1. Which of the two inequalities should include it?",
        },
        explanation:
          "For the first, use −3 < x − 1 < 3. Add 1 to get x > −2 and x < 4. For the second, use x − 1 ≤ −3 or x − 1 ≥ 3. Add 1 to get x ≤ −2 or x ≥ 4.",
      },
      step: {
        prompt: "Solve 2x > −10 and x − 3 ≤ 4. Which values meet both conditions?",
        choices: ["−5 < x ≤ 7", "x < −5 or x ≥ 7", "−5 ≤ x < 7"],
        answer: "−5 < x ≤ 7",
        explanation:
          "Divide by 2 in the first inequality to get x > −5. Add 3 in the second to get x ≤ 7. Keep their intersection. The endpoint 7 qualifies and −5 does not.",
      },
      retry: {
        prompt: "Solve x + 2 < 1 or 4x ≥ 12. Which values meet at least one condition?",
        choices: ["−1 < x ≤ 3", "x ≤ −1 or x > 3", "x < −1 or x ≥ 3"],
        answer: "x < −1 or x ≥ 3",
        explanation:
          "Subtract 2 to get x < −1. Divide by 4 to get x ≥ 3. The word “or” includes both rays. Include 3 and exclude −1.",
      },
      confirmation: {
        prompt: "Solve |2x + 2| ≥ 8 and |2x + 2| < 8 separately. Which answers fit in order?",
        choices: [
          "x < −5 or x > 3, then −5 ≤ x ≤ 3",
          "−5 ≤ x ≤ 3, then x < −5 or x > 3",
          "x ≤ −5 or x ≥ 3, then −5 < x < 3",
        ],
        answer: "x ≤ −5 or x ≥ 3, then −5 < x < 3",
        explanation:
          "The endpoints come from 2x + 2 = ±8. The first condition takes the exterior and both endpoints. The second takes only the interior.",
      },
      returnTask: {
        prompt: "Solve |3x + 3| > 9 and |3x + 3| ≤ 9 separately. Which solutions match in order?",
        choices: [
          "x < −4 or x > 2, then x ≥ −4 and x ≤ 2",
          "x ≤ −4 or x ≥ 2, then x > −4 and x < 2",
          "x > −4 and x < 2, then x ≤ −4 or x ≥ 2",
        ],
        answer: "x < −4 or x > 2, then x ≥ −4 and x ≤ 2",
        choiceChecks: {
          "x ≤ −4 or x ≥ 2, then x > −4 and x < 2":
            "At x = 2, which inequality accepts an absolute value of exactly 9?",
          "x > −4 and x < 2, then x ≤ −4 or x ≥ 2":
            "Try x = −1. Which comparison holds when 3x + 3 equals zero?",
        },
        explanation:
          "For the first, use 3x + 3 < −9 or 3x + 3 > 9. Subtract 3 and divide by 3 to get x < −4 or x > 2. For the second, solve −9 ≤ 3x + 3 ≤ 9. This gives x ≥ −4 and x ≤ 2.",
      },
    },
    {
      title: "Compare an absolute value with a negative bound",
      earlierLesson: "Integrated Math 1, Lesson 1.5",
      entry: {
        prompt: "Solve |2x − 8| ≤ −3.",
        choices: ["All real numbers", "No solution", "Only x = 4"],
        answer: "No solution",
        choiceChecks: {
          "All real numbers": "Can a distance from zero be negative?",
          "Only x = 4": "At x = 4, is the distance zero or negative?",
        },
        explanation:
          "An absolute value is a distance from zero. Its least possible value is 0. No distance is at most −3.",
      },
      step: {
        prompt: "What is the least possible value of |t| for real t?",
        choices: ["−1", "0", "1"],
        answer: "0",
        explanation: "A distance cannot be negative. At t = 0 the distance is 0.",
      },
      retry: {
        prompt: "Can |u + 7| equal −2 for a real number u?",
        choices: ["Yes, at u = −9", "Yes, at u = −5", "No"],
        answer: "No",
        explanation:
          "The expression inside the bars can be negative. Its absolute value is always at least zero.",
      },
      returnTask: {
        prompt: "Solve |3t + 6| > −4.",
        choices: ["All real numbers", "No solution", "All real numbers except −2"],
        answer: "All real numbers",
        choiceChecks: {
          "No solution": "Where is zero compared with the bound on the number line?",
          "All real numbers except −2":
            "At t = −2, does the absolute value satisfy the comparison?",
        },
        explanation:
          "Every absolute value is at least 0. Even at t = −2 the value is 0, which is greater than −4.",
      },
      confirmation: {
        prompt: "Solve |a − 9| ≥ −1 and |a − 9| < −1 separately. Which answers fit in order?",
        choices: [
          "No solution, then all real numbers",
          "All real numbers, then no solution",
          "Only 9, then all real numbers except 9",
        ],
        answer: "All real numbers, then no solution",
        explanation:
          "Even the smallest absolute value, 0, exceeds −1. Every real number works for the first inequality. None works for the second.",
      },
    },
  ],
  "module-6-lesson-5": [
    // 220 → 224
    {
      title: "Maximize a whole number under a limit",
      savedPracticePath: "prerequisites?pair=220-224",
      earlierLesson: "Integrated Math 1, Lesson 6.5",
      entry: {
        prompt:
          "A cart can carry 71 kg. It holds three bags of 8 kg each. How many 6 kg boxes can you add at most?",
        choices: ["8", "7", "11"],
        answer: "7",
        choiceChecks: {
          "8": "Add the mass of eight boxes to the mass of the bags. Is the total within 71 kg?",
          "11": "How much of the 71 kg capacity remains after loading the three bags?",
        },
        explanation:
          "The bags use 24 kg. Divide the remaining 47 kg by 6. Seven boxes give a total of 66 kg. Eight give 72 kg, above the limit.",
      },
      step: {
        prompt: "A cart can carry 44 kg. Can it hold five 5 kg boxes and three 6 kg bags?",
        choices: ["No, 45 kg", "Yes, 38 kg", "Yes, 43 kg"],
        answer: "Yes, 43 kg",
        explanation:
          "The boxes weigh 25 kg and the bags weigh 18 kg. Their total of 43 kg is within the limit.",
      },
      retry: {
        prompt: "A team can spend at most $50. Can it buy four $7 balls and three $8 nets?",
        choices: ["Yes, $49", "Yes, $50", "No, $52"],
        answer: "No, $52",
        explanation:
          "The balls cost $28 and the nets cost $24. The total is $52. The team needs $2 more.",
      },
      confirmation: {
        prompt:
          "A club has $67 for $5 books and $2 pens. It buys equal numbers of books and pens. What is the greatest number of books it can buy?",
        choices: ["13", "9", "10"],
        answer: "9",
        explanation:
          "Each book and pen together cost $7. Nine pairs cost $63. Ten pairs cost $70. The club can buy nine books and nine pens.",
      },
      returnTask: {
        prompt:
          "A club has $105. It buys four $7 posters. How many $9 banners can it also buy at most?",
        choices: ["8", "9", "11"],
        answer: "8",
        choiceChecks: {
          "9": "What is the total cost of nine banners and four posters? Does it fit the budget?",
          "11": "How much of the $105 remains for banners after the poster purchase?",
        },
        explanation:
          "After the posters, $77 remains. Eight banners cost $72 and nine cost $81. The greatest possible number is eight.",
      },
    },
    // 221 → 225
    {
      title: "Choose the boundary line and shaded side after rewriting",
      savedPracticePath: "prerequisites?pair=221-225",
      earlierLesson: "Integrated Math 1, Lesson 6.5",
      entry: {
        prompt: "Rewrite 6x + 3y ≥ 15 and graph it. Which description fits?",
        choices: [
          "y ≥ −2x + 5, dashed, above",
          "y ≥ −2x + 5, solid, above",
          "y ≥ −2x + 5, solid, below",
          "y ≥ −6x + 5, solid, above",
        ],
        answer: "y ≥ −2x + 5, solid, above",
        choiceChecks: {
          "y ≥ −2x + 5, dashed, above":
            "Does a point with 6x + 3y equal to 15 belong to the solution?",
          "y ≥ −2x + 5, solid, below":
            "Test (0, 0) in the original inequality. Should the region below the line contain this point?",
          "y ≥ −6x + 5, solid, above":
            "When you divide 3y by 3, what must you do to the term −6x on the other side?",
        },
        explanation:
          "Subtract 6x and divide by 3. The result is y ≥ −2x + 5. Draw a solid line through (0, 5) and (1, 3). Shade above it.",
      },
      step: {
        prompt: "How do you draw the line and shade for y < 4x − 7?",
        choices: ["Solid, below", "Dashed, below", "Dashed, above"],
        answer: "Dashed, below",
        explanation:
          "Draw a dashed line because equality is excluded. A smaller y lies below the line at the same x.",
      },
      retry: {
        prompt: "Which graph represents y ≤ −x + 2?",
        choices: ["Solid, below", "Dashed, below", "Solid, above"],
        answer: "Solid, below",
        explanation:
          "Points on y = −x + 2 qualify. Draw a solid line. Smaller outputs lie below it.",
      },
      confirmation: {
        prompt: "Rewrite −8x + 2y ≥ −12 and graph the solution. Which description fits?",
        choices: [
          "y ≥ 4x − 6, dashed, above",
          "y ≥ −4x − 6, solid, above",
          "y ≥ 4x − 6, solid, above",
          "y ≤ 4x − 6, solid, below",
        ],
        answer: "y ≥ 4x − 6, solid, above",
        explanation:
          "Add 8x and divide by positive 2 to get y ≥ 4x − 6. Equality includes the line. Larger y values are above it.",
      },
      returnTask: {
        prompt: "Rewrite −12x + 4y < −16 and graph it. Which description fits?",
        choices: [
          "y < 3x − 4, solid, below",
          "y < 3x − 4, dashed, above",
          "y < 3x − 4, dashed, below",
          "y < 12x − 4, dashed, below",
        ],
        answer: "y < 3x − 4, dashed, below",
        choiceChecks: {
          "y < 3x − 4, solid, below":
            "Try a point on the boundary. Can −16 be strictly less than −16?",
          "y < 3x − 4, dashed, above":
            "Test (0, 0) above the line. Is the value of −12x + 4y less than −16?",
          "y < 12x − 4, dashed, below":
            "After moving −12x to the other side, what happens to 12x when you divide by 4?",
        },
        explanation:
          "Add 12x and divide by 4. Draw a dashed line through (0, −4) and (1, −1). Shade below it because y < 3x − 4.",
      },
    },
    // 180 → 225
    {
      title: "Divide by a positive coefficient before graphing",
      savedPracticePath: "prerequisites?pair=180-225",
      earlierLesson: "Integrated Math 1, Lesson 6.1",
      entry: {
        prompt: "Solve −10x + 5y ≤ 15 for y. Which inequality and shaded side should you use?",
        choices: ["y ≤ 2x + 3, below", "y ≥ 2x + 3, above", "y ≤ 10x + 3, below"],
        answer: "y ≤ 2x + 3, below",
        choiceChecks: {
          "y ≥ 2x + 3, above": "Does dividing both sides by positive 5 reverse the comparison?",
          "y ≤ 10x + 3, below": "In 5y ≤ 10x + 15, which terms must you divide by 5?",
        },
        explanation:
          "Add 10x to obtain 5y ≤ 10x + 15. Divide both terms on the right by 5. Keep the direction. Draw the solid line and shade below.",
      },
      step: {
        prompt: "Solve 6z > −24.",
        choices: ["z < −4", "z > 4", "z > −4"],
        answer: "z > −4",
        explanation:
          "Divide both sides by positive 6. The direction stays the same. The quotient is −4.",
      },
      retry: {
        prompt: "Solve 8t ≤ 56.",
        choices: ["t ≥ 7", "t ≤ 7", "t < 7"],
        answer: "t ≤ 7",
        explanation: "Divide by 8. Keep the direction and include 7. Substituting 7 gives 56 ≤ 56.",
      },
      confirmation: {
        prompt: "Solve 8x + 4y < 28 for y. Which inequality and shaded side fit?",
        choices: ["y > −2x + 7, above", "y < 2x + 7, below", "y < −2x + 7, below"],
        answer: "y < −2x + 7, below",
        explanation:
          "Subtract 8x to get 4y < −8x + 28. Division by positive 4 keeps the sign. Shade below the dashed line.",
      },
      returnTask: {
        prompt: "Solve 6x + 2y > −4 for y. Which inequality and shaded side should you use?",
        choices: ["y > −3x − 2, above", "y < −3x − 2, below", "y > −6x − 2, above"],
        answer: "y > −3x − 2, above",
        choiceChecks: {
          "y < −3x − 2, below":
            "When you divide by 2, what happens to the direction of the greater-than sign?",
          "y > −6x − 2, above": "What coefficient remains on x after you divide −6x by 2?",
        },
        explanation:
          "Subtract 6x and divide all terms by positive 2. The result is y > −3x − 2. Draw the dashed line and shade above.",
      },
    },
    // 218 → 226
    {
      title: "Use a point off the line to select a half-plane",
      savedPracticePath: "prerequisites?pair=218-226",
      earlierLesson: "Integrated Math 1, Lesson 6.5",
      entry: {
        prompt: "Graph 3x − y ≥ 9. Test (0, 0). Which line and shaded side do you need?",
        choices: ["Dashed, away from (0, 0)", "Solid, toward (0, 0)", "Solid, away from (0, 0)"],
        answer: "Solid, away from (0, 0)",
        choiceChecks: {
          "Dashed, away from (0, 0)": "If 3x − y equals 9, should the boundary point be included?",
          "Solid, toward (0, 0)": "At (0, 0), does the left side reach the required minimum of 9?",
        },
        explanation:
          "Equality includes the line. At (0, 0), the inequality is 0 ≥ 9. This is false. Shade the side opposite the origin.",
      },
      step: {
        prompt: "Does (4, 2) satisfy 2x − y < 6?",
        choices: ["Yes, 6 ≤ 6 is true", "No, 6 < 6 is false", "Yes, 2 < 6 is true"],
        answer: "No, 6 < 6 is false",
        explanation:
          "Substitute both coordinates. The result is 2(4) − 2 = 6. A point on this line fails the strict test.",
      },
      retry: {
        prompt: "Does (−2, 3) satisfy 3x + y ≥ −5?",
        choices: ["No, −9 ≥ −5 is false", "No, −3 ≤ −5 is false", "Yes, −3 ≥ −5 is true"],
        answer: "Yes, −3 ≥ −5 is true",
        explanation: "The left side is 3(−2) + 3 = −3. This value exceeds −5. The point qualifies.",
      },
      confirmation: {
        prompt: "Graph 2x + 3y ≤ 5. Test (2, 1). Which boundary and shading fit?",
        choices: ["Solid, toward (2, 1)", "Dashed, away from (2, 1)", "Solid, away from (2, 1)"],
        answer: "Solid, away from (2, 1)",
        explanation:
          "Equality calls for a solid line. At (2, 1) the sum is 4 + 3 = 7. This exceeds 5, so shade the side opposite the point.",
      },
      returnTask: {
        prompt: "Graph x + 4y < 6. Test (1, 0). Which line and shaded side do you need?",
        choices: ["Solid, toward (1, 0)", "Dashed, away from (1, 0)", "Dashed, toward (1, 0)"],
        answer: "Dashed, toward (1, 0)",
        choiceChecks: {
          "Solid, toward (1, 0)":
            "At a boundary point, x + 4y equals 6. Does that satisfy the strict comparison?",
          "Dashed, away from (1, 0)": "Substitute (1, 0) into x + 4y. Is the result less than 6?",
        },
        explanation:
          "The line is dashed because equality is excluded. The point gives 1 + 4(0) = 1. Since 1 < 6, shade the side that contains (1, 0).",
      },
    },
    // 220 → 224, strict minimum
    {
      title: "Find the minimum count above a sales target",
      savedPracticePath: "prerequisites?pair=220-224",
      earlierLesson: "Integrated Math 1, Lesson 6.5",
      entry: {
        prompt:
          "A club earns $4 per card and $6 per bag. It needs more than $60. It can sell either item or both. What is the minimum number of items it can sell to meet the goal?",
        choices: ["10", "16", "11"],
        answer: "11",
        choicePractice: { "16": highestEarnings },
        choiceChecks: {
          "10": "Ten bags earn exactly $60. Does that exceed the target?",
          "16": "Which item earns the most per sale? How many of that item would be enough?",
        },
        explanation:
          "Each item earns at most $6. Ten items earn at most $60. Eleven bags earn $66. No smaller count can work.",
      },
      step: {
        prompt:
          "A booth must earn more than $42. Do two $5 maps and four $8 posters meet the goal?",
        choices: ["Yes, exactly $42", "No, exactly $42", "Yes, $52"],
        answer: "No, exactly $42",
        explanation:
          "Two maps earn $10. Four posters earn $32. The total equals $42. The booth needs a total above $42.",
      },
      retry: {
        prompt:
          "A team needs more than $52. Do three $7 tickets and four $8 tickets meet the goal?",
        choices: ["Yes, $53", "No, $52", "No, $49"],
        answer: "Yes, $53",
        explanation: "Three tickets earn $21. Four earn $32. The total is $53, which exceeds $52.",
      },
      returnTask: {
        prompt:
          "A stall earns $5 per cup and $8 per bottle. It can sell either item or both. How few items can earn more than $72?",
        choices: ["15", "10", "9"],
        answer: "10",
        choicePractice: { "15": highestEarnings },
        choiceChecks: {
          "9": "What is the most that nine items can earn? Does it exceed $72?",
          "15": "Could the stall reach its goal with fewer sales by selling only bottles?",
        },
        explanation:
          "Even 9 bottles earn only $72. No other set of nine items earns more. Selling 10 bottles earns $80. The minimum is ten items.",
      },
      confirmation: {
        prompt:
          "A shop earns $4 per card and $7 per poster. It must earn more than $70. It can sell either item or both. What is the minimum number of items? Which list gives all possible poster counts at that minimum?",
        choices: [
          "11 items with 10 or 11 posters",
          "10 items with 10 posters",
          "11 items with 9, 10 or 11 posters",
        ],
        answer: "11 items with 9, 10 or 11 posters",
        explanation:
          "Even 10 posters earn only $70. With 11 items, eight posters and three cards earn $68. Nine posters and two cards earn $71. Each poster that replaces a card adds $3. The possible poster counts are 9, 10 and 11.",
      },
    },
  ],
  "module-7-lesson-1": [
    // 230 → 237
    {
      title: "Use the input at a crossing to solve an equation",
      savedPracticePath: "prerequisites?pair=230-237",
      earlierLesson: "Integrated Math 1, Lesson 7.1",
      entry: {
        prompt: "Graph both sides of 2x + 1 = 13 − x. Which crossing and solution do you find?",
        choices: ["(4, 9), x = 4", "(4, 9), x = 9", "(9, 4), x = 9"],
        answer: "(4, 9), x = 4",
        choiceChecks: {
          "(4, 9), x = 9":
            "At the crossing, does the equation ask for the horizontal input or the common height?",
          "(9, 4), x = 9":
            "Substitute x = 9 in both expressions. Do both give the proposed height of 4?",
        },
        explanation:
          "Plot y = 2x + 1 through (0, 1) and (1, 3). Plot y = 13 − x through (0, 13) and (1, 12). At x = 4 both outputs equal 9. The input solves the equation.",
      },
      step: {
        prompt:
          "Plot y = x + 7 and y = 3 − x on the same grid. Which ordered pair gives the crossing?",
        choices: ["(5, −2)", "(−2, 5)", "(2, 5)"],
        answer: "(−2, 5)",
        explanation:
          "Draw the first line through (0, 7) and (1, 8). Draw the second through (0, 3) and (1, 2). Read the crossing at (−2, 5). Check that −2 + 7 = 5 and 3 − (−2) = 5.",
      },
      retry: {
        prompt: "Plot y = 2x − 10 and y = 2 − 2x on one grid. Where do the lines cross?",
        choices: ["(−4, 3)", "(3, −4)", "(3, 4)"],
        answer: "(3, −4)",
        explanation:
          "Draw the first line through (2, −6) and (5, 0). Draw the second through (0, 2) and (1, 0). They cross at (3, −4). Both 2(3) − 10 and 2 − 2(3) give −4.",
      },
      confirmation: {
        prompt: "Graph both sides of 3x − 7 = 18 − 2x. Which crossing and solution do you find?",
        choices: ["(8, 5), x = 8", "(5, 8), x = 5", "(5, 8), x = 8"],
        answer: "(5, 8), x = 5",
        explanation:
          "The lines pass through (0, −7) and (1, −4) for the left side and (0, 18) and (1, 16) for the right. They meet at (5, 8). The input 5 gives 8 on both sides.",
      },
      returnTask: {
        prompt: "Graph both sides of x + 5 = −2x − 4. Which crossing and solution do you find?",
        choices: ["(−3, 2), x = −3", "(−3, 2), x = 2", "(2, −3), x = 2"],
        answer: "(−3, 2), x = −3",
        choiceChecks: {
          "(−3, 2), x = 2": "Which coordinate of (−3, 2) is the input shared by both graphs?",
          "(2, −3), x = 2":
            "Set x = 2 in the first expression. Does x + 5 give the proposed height of −3?",
        },
        explanation:
          "Graph y = x + 5 through (0, 5) and (1, 6). Graph y = −2x − 4 through (0, −4) and (1, −6). They meet at (−3, 2). Both sides equal 2 when x = −3.",
      },
    },
    // 56 → 227
    {
      title: "Graph and classify three systems",
      savedPracticePath: "prerequisites?pair=56-227",
      earlierLesson: "Integrated Math 1, Lesson 4.3",
      entry: {
        prompt:
          "Graph y = 2x − 3 with each of these lines on separate grids. Use y = −x + 3, y = 2x + 4 and 4x − 2y = 6 in order. Classify each system. How many solutions does each have?",
        choices: [
          "None, one, infinitely many",
          "One, infinitely many, none",
          "One, none, infinitely many",
        ],
        answer: "One, none, infinitely many",
        choiceChecks: {
          "None, one, infinitely many":
            "Compare the slopes 2 and −1 in the first system. Could those lines be parallel?",
          "One, infinitely many, none":
            "Compare the intercepts of the two lines with slope 2 in the second system. Do they coincide?",
        },
        explanation:
          "Draw the first line through (0, −3) and (2, 1). The line through (0, 3) and (2, 1) crosses it once. This system is consistent and independent. The line through (0, 4) and (1, 6) is parallel. That system is inconsistent. Solving 4x − 2y = 6 for y gives the original line. The last system is consistent and dependent.",
      },
      step: {
        prompt: "Graph y = −3x + 5. Which two points lie on the line?",
        choices: ["(0, 5) and (1, 2)", "(0, 5) and (1, 8)", "(0, −3) and (1, 2)"],
        answer: "(0, 5) and (1, 2)",
        explanation:
          "Start at (0, 5). For a change of 1 in x, the change in y is −3. Move right 1 and down 3 to (1, 2). Draw the line through those points.",
      },
      retry: {
        prompt: "Plot 2x + 3y = 12 using the intercepts. Which points should you use?",
        choices: ["(0, 6) and (4, 0)", "(0, 4) and (6, 0)", "(0, 12) and (12, 0)"],
        answer: "(0, 4) and (6, 0)",
        explanation:
          "Set x = 0. Then 3y = 12 gives y = 4. Set y = 0. Then 2x = 12 gives x = 6. Draw the line through the two intercepts.",
      },
      confirmation: {
        prompt:
          "Graph y = 3x + 1 with each line on separate grids. Use y = 3x − 5, y = x + 5 and 6x − 2y = −2 in order. How many solutions does each system have?",
        choices: [
          "None, infinitely many, one",
          "None, one, infinitely many",
          "Infinitely many, one, none",
        ],
        answer: "None, one, infinitely many",
        explanation:
          "The first pair has equal slopes and different intercepts. The second pair crosses at (2, 7). The last equation reduces to y = 3x + 1, so the two lines coincide.",
      },
      returnTask: {
        prompt:
          "Graph 2x + y = 9 with each of these lines on separate grids. Use y = 9 − 2x, 2x + y = 1 and y = x + 3 in order. Classify each system. How many solutions does each have?",
        choices: [
          "None, infinitely many, one",
          "One, none, infinitely many",
          "Infinitely many, none, one",
        ],
        answer: "Infinitely many, none, one",
        choiceChecks: {
          "None, infinitely many, one":
            "Solve 2x + y = 9 for y. Does its graph differ from the first comparison line?",
          "One, none, infinitely many":
            "Compare the slopes in the last system. Can lines with those slopes coincide?",
        },
        explanation:
          "Rewrite the original as y = 9 − 2x. The first pair shares the line through (0, 9) and (2, 5). It is consistent and dependent. The line through (0, 1) and (1, −1) is parallel to it. The second pair is inconsistent. The last line through (0, 3) and (2, 5) crosses it once. The third pair is consistent and independent.",
      },
    },
  ],
  "module-7-lesson-3": [
    // 248 → 249
    {
      title: "Choose an operation and solve by elimination",
      savedPracticePath: "prerequisites?pair=248-249",
      earlierLesson: "Integrated Math 1, Lesson 7.3",
      entry: {
        prompt:
          "Use elimination on 5x + 3y = 17 and 2x + 3y = 5. Which equation and solution follow?",
        choices: ["3x = 12, (4, 1)", "7x = 22, (22/7, 0)", "3x = 12, (4, −1)"],
        answer: "3x = 12, (4, −1)",
        choiceChecks: {
          "3x = 12, (4, 1)": "Put x = 4 in 2x + 3y = 5. What sign must y have?",
          "7x = 22, (22/7, 0)":
            "If you add the equations, what happens to 3y + 3y? Does it cancel?",
        },
        explanation:
          "Subtract the second equation from the first. The equal y terms cancel. From 3x = 12, get x = 4. Then 8 + 3y = 5 gives y = −1.",
      },
      step: {
        prompt: "Which operation eliminates a variable directly in 7x − 4y = 8 and 3x − 4y = 12?",
        choices: ["Subtract to cancel y", "Add to cancel y", "Subtract to cancel x"],
        answer: "Subtract to cancel y",
        explanation:
          "The y coefficients match. Subtracting gives −4y − (−4y) = 0. The resulting equation is 4x = −4.",
      },
      retry: {
        prompt: "Which operation eliminates a variable directly in 6x + y = 5 and −6x + 4y = 10?",
        choices: ["Subtract to cancel x", "Add to cancel y", "Add to cancel x"],
        answer: "Add to cancel x",
        explanation:
          "The x coefficients are opposites. Addition gives 6x + (−6x) = 0. The resulting equation is 5y = 15.",
      },
      confirmation: {
        prompt:
          "Use elimination on 2x + 4y = −2 and 3x − 4y = 17. Which equation and ordered pair follow?",
        choices: ["5x = 19, (3.8, −2.4)", "5x = 15, (3, −2)", "5x = 15, (−2, 3)"],
        answer: "5x = 15, (3, −2)",
        explanation:
          "Add to cancel 4y and −4y. Then 5x = 15 gives x = 3. Substitute to get 6 + 4y = −2, so y = −2.",
      },
      returnTask: {
        prompt:
          "Use elimination on 4x + 2y = 14 and −4x + 5y = 7. Which equation and solution follow?",
        choices: ["7y = 21, (3, 2)", "7y = 21, (2, 3)", "3y = 7, (1, 7/3)"],
        answer: "7y = 21, (2, 3)",
        choiceChecks: {
          "7y = 21, (3, 2)":
            "In 7y = 21, which coordinate of the ordered pair must equal 21 divided by 7?",
          "3y = 7, (1, 7/3)":
            "Which operation cancels the opposite x terms, and what does it give when applied to 14 and 7?",
        },
        explanation:
          "Add the equations to cancel opposite x terms. Solve 7y = 21 to get y = 3. Then 4x + 6 = 14 gives x = 2.",
      },
    },
  ],
  "module-7-lesson-4": [
    // 255 → 256
    {
      title: "Choose scale factors before elimination",
      savedPracticePath: "prerequisites?pair=255-256",
      earlierLesson: "Integrated Math 1, Lesson 7.4",
      entry: {
        prompt:
          "Use elimination on 3x + 2y = 4 and 2x − 3y = 7. Multiply each equation by a positive integer to cancel y by addition. Which multipliers in order, combined equation and solution fit?",
        choices: [
          "2 and 3, 12x = 29, (2, −1)",
          "3 and 2, 13x = 26, (2, −1)",
          "3 and 2, 13x = 26, (2, 1)",
        ],
        answer: "3 and 2, 13x = 26, (2, −1)",
        choiceChecks: {
          "2 and 3, 12x = 29, (2, −1)":
            "With multipliers 2 and 3, do the new y coefficients add to zero?",
          "3 and 2, 13x = 26, (2, 1)": "At x = 2, what sign must 2y have for 3x + 2y to equal 4?",
        },
        explanation:
          "Multiply the first equation by 3 and the second by 2. Add 9x + 6y = 12 and 4x − 6y = 14 to get 13x = 26. Then x = 2. Substitute to get 6 + 2y = 4, so y = −1. Check that 6 − 2 = 4 and 4 + 3 = 7.",
      },
      step: {
        prompt:
          "The x terms of two equations are 2x and −5x in order. Which multipliers make them cancel by addition?",
        choices: ["5 and 2", "2 and 5", "5 and 1"],
        answer: "5 and 2",
        explanation:
          "Multiply the first equation by 5 and the second by 2. The resulting terms are 10x and −10x. Their sum is zero.",
      },
      retry: {
        prompt:
          "The y terms are 3y in the first equation and 4y in the second. Which multipliers make them cancel by subtraction?",
        choices: ["3 and 4", "4 and 1", "4 and 3"],
        answer: "4 and 3",
        explanation:
          "Multiply the first equation by 4 and the second by 3. Each y term becomes 12y. Their difference is zero.",
      },
      confirmation: {
        prompt:
          "Solve 4x + 3y = 11 and 3x − 2y = 4. Use positive integer multipliers to eliminate y by addition. Which multipliers in order, sum and solution fit?",
        choices: [
          "2 and 3, 17x = 34, (1, 2)",
          "3 and 2, 18x = 41, (2, 1)",
          "2 and 3, 17x = 34, (2, 1)",
        ],
        answer: "2 and 3, 17x = 34, (2, 1)",
        explanation:
          "Use 2 and 3 to make opposite y terms. Add 8x + 6y = 22 and 9x − 6y = 12. This gives 17x = 34. With x = 2, the first equation gives y = 1.",
      },
      returnTask: {
        prompt:
          "Solve 4x + 5y = 11 and 6x − y = −9. Scale both equations with positive integers. Subtract the second from the first to cancel x. Which multipliers in order, combined equation and solution fit?",
        choices: [
          "2 and 3, 13y = 49, (−1, 3)",
          "3 and 2, 17y = 51, (−1, 3)",
          "3 and 2, 13y = 15, (3, −1)",
        ],
        answer: "3 and 2, 17y = 51, (−1, 3)",
        choiceChecks: {
          "2 and 3, 13y = 49, (−1, 3)":
            "Compare 2 times 4x with 3 times 6x. Do these terms cancel when you subtract?",
          "3 and 2, 13y = 15, (3, −1)":
            "The scaled second equation has −2y on the left. What happens when you subtract that term?",
        },
        explanation:
          "Scale by 3 and 2 to get 12x + 15y = 33 and 12x − 2y = −18. Subtract to obtain 17y = 51, so y = 3. Then 4x + 15 = 11 gives x = −1. Check that −4 + 15 = 11 and −6 − 3 = −9.",
      },
    },
    // 249 → 256
    {
      title: "Combine the scaled equations and recover both coordinates",
      savedPracticePath: "prerequisites?pair=249-256",
      earlierLesson: "Integrated Math 1, Lesson 7.3",
      entry: {
        prompt:
          "Solve 2x − y = 8 and 5x + 3y = 9. Scale the first equation to cancel y by addition. Which sum and solution follow?",
        choices: ["11x = 33, (3, −2)", "11x = 17, (3, 2)", "11x = 33, (3, 2)"],
        answer: "11x = 33, (3, −2)",
        choiceChecks: {
          "11x = 17, (3, 2)":
            "When you multiply the first equation by 3, what happens to the 8 on the right?",
          "11x = 33, (3, 2)": "Put x = 3 in 2x − y = 8. Which sign must y have?",
        },
        explanation:
          "Multiply the first equation by 3 to get 6x − 3y = 24. Add 5x + 3y = 9 to get 11x = 33. Then x = 3 and 6 − y = 8 gives y = −2. Check that 6 + 2 = 8 and 15 − 6 = 9.",
      },
      step: {
        prompt: "Add 3x + y = 10 and 2x − y = 5. Which sum and solution follow?",
        choices: ["5x = 15, (3, −1)", "x = 5, (5, −5)", "5x = 15, (3, 1)"],
        answer: "5x = 15, (3, 1)",
        explanation:
          "The y terms cancel. Then 5x = 15 gives x = 3. Substitute to get 9 + y = 10, so y = 1. Check that 6 − 1 = 5.",
      },
      retry: {
        prompt:
          "The equations are 4x − 2y = −8 and 4x + y = −2. Subtract the first from the second. Which difference and solution follow?",
        choices: ["3y = 6, (−1, 2)", "3y = −6, (0, −2)", "3y = 6, (1, 2)"],
        answer: "3y = 6, (−1, 2)",
        explanation:
          "The x terms cancel. Subtract to get y − (−2y) = −2 − (−8), so 3y = 6. Then y = 2 and 4x + 2 = −2 gives x = −1. Check that −4 − 4 = −8.",
      },
      confirmation: {
        prompt:
          "Solve 2x + y = 5 and 8x − 3y = 27. Scale the first equation to cancel y by addition. Which sum and solution follow?",
        choices: ["14x = 32, (3, −1)", "14x = 42, (−1, 3)", "14x = 42, (3, −1)"],
        answer: "14x = 42, (3, −1)",
        explanation:
          "Triple every term in the first equation to get 6x + 3y = 15. Adding gives 14x = 42. Thus x = 3 and y = 5 − 6 = −1.",
      },
      returnTask: {
        prompt:
          "Solve 3x + 2y = 2 and x − 3y = −14. Scale the second equation. Subtract it from the first to cancel x. Which difference and solution follow?",
        choices: ["11y = 44, (2, 4)", "11y = 44, (−2, 4)", "−7y = −40, (−2, 4)"],
        answer: "11y = 44, (−2, 4)",
        choiceChecks: {
          "11y = 44, (2, 4)": "Substitute y = 4 in x − 3y = −14. What sign must x have?",
          "−7y = −40, (−2, 4)":
            "When you subtract the scaled second equation, how do you combine 2y and −9y?",
        },
        explanation:
          "Multiply the second equation by 3 to get 3x − 9y = −42. Subtract this from 3x + 2y = 2 to get 11y = 44. Then y = 4. Solve x − 12 = −14 for x = −2. Check that −6 + 8 = 2 and −2 − 12 = −14.",
      },
    },
  ],
  "module-7-lesson-5": [
    // 218 → 257
    {
      title: "Check each inequality in a system",
      savedPracticePath: "prerequisites?pair=218-257",
      earlierLesson: "Integrated Math 1, Lesson 6.5",
      entry: {
        prompt:
          "Test (3, 1) and (2, 3) in both x + y ≤ 5 and 2x − y > 1. Which points satisfy the system?",
        choices: ["Only (2, 3)", "Both points", "Only (3, 1)"],
        answer: "Only (3, 1)",
        choiceChecks: {
          "Only (2, 3)": "Substitute (3, 1) in both inequalities. Does either comparison fail?",
          "Both points": "At (2, 3), is 2x − y strictly greater than 1 or equal to 1?",
        },
        explanation:
          "At (3, 1), the tests give 4 ≤ 5 and 5 > 1. Both are true. At (2, 3), the sum is 5, but 2(2) − 3 = 1. Equality fails the strict test.",
      },
      step: {
        prompt: "Does (2, 5) satisfy 2x + y < 9?",
        choices: ["Yes, 9 ≤ 9 is true", "Yes, 7 < 9 is true", "No, 9 < 9 is false"],
        answer: "No, 9 < 9 is false",
        explanation: "Use x = 2 and y = 5. Then 2(2) + 5 = 9. The sign < excludes equality.",
      },
      retry: {
        prompt: "Does (−3, 5) satisfy 2x + y ≥ −1?",
        choices: ["Yes, −1 ≥ −1 is true", "No, −1 > −1 is false", "No, −11 ≥ −1 is false"],
        answer: "Yes, −1 ≥ −1 is true",
        explanation:
          "The sum is 2(−3) + 5 = −1. The sign ≥ includes equality, so the point satisfies the inequality.",
      },
      confirmation: {
        prompt:
          "Test (4, 3) and (5, 2) in both x + y ≤ 7 and y > 2. Which points satisfy the system?",
        choices: ["Both points", "Neither point", "Only (4, 3)", "Only (5, 2)"],
        answer: "Only (4, 3)",
        explanation:
          "Both sums equal 7, which satisfies the first inequality. Only 3 is greater than 2. A point must pass both tests.",
      },
      returnTask: {
        prompt:
          "Test (−2, 4) and (1, 5) in both 2x + y ≤ 0 and y > 3. Which points satisfy the system?",
        choices: ["Only (1, 5)", "Only (−2, 4)", "Both points"],
        answer: "Only (−2, 4)",
        choiceChecks: {
          "Only (1, 5)": "At (−2, 4), what is 2x + y? Does the first inequality allow equality?",
          "Both points":
            "Evaluate 2x + y at (1, 5). Does it meet the upper bound even though y exceeds 3?",
        },
        explanation:
          "At (−2, 4), the tests give 0 ≤ 0 and 4 > 3. Both hold. At (1, 5), the sum 2(1) + 5 = 7 exceeds 0. The second test passes because 5 > 3. Both tests must pass.",
      },
    },
    {
      title: "Find the integer values that satisfy both bounds",
      earlierLesson: "Integrated Math 1, Lesson 6.3",
      entry: {
        prompt:
          "Let x = 3. Which list gives all integers y that satisfy y ≥ x − 2 and 2x + y < 11?",
        choices: ["2, 3, 4, 5", "1, 2, 3, 4", "2, 3, 4", "1, 2, 3, 4, 5"],
        answer: "1, 2, 3, 4",
        choiceChecks: {
          "2, 3, 4, 5": "Substitute 1 and 5 for y. Which value satisfies both inequalities?",
          "2, 3, 4": "Does y = 1 satisfy y ≥ 1?",
          "1, 2, 3, 4, 5": "Does y = 5 make 6 + y less than 11?",
        },
        explanation:
          "Substitute 3 for x in both inequalities. The bounds are y ≥ 1 and y < 5. Include 1 and stop at 4.",
      },
      step: {
        prompt: "Does y = 4 satisfy y ≥ 1 and 6 + y < 10?",
        choices: ["Yes, 4 ≥ 1 is true", "Yes, 10 ≤ 10 is true", "No, 10 < 10 is false"],
        answer: "No, 10 < 10 is false",
        explanation: "The first inequality holds. The second excludes equality. Both must hold.",
      },
      retry: {
        prompt: "Does y = 3 satisfy y ≥ 3 and y < 8?",
        choices: ["Yes, 3 ≥ 3 is true", "No, 3 > 3 is false", "No, 3 < 8 is false"],
        answer: "Yes, 3 ≥ 3 is true",
        explanation: "The first inequality includes 3. The second also holds because 3 < 8.",
      },
      returnTask: {
        prompt: "Let x = 2. Which list gives all integers y that satisfy y > 2x − 5 and x + y ≤ 4?",
        choices: ["−1, 0, 1", "0, 1", "0, 1, 2", "−1, 0, 1, 2"],
        answer: "0, 1, 2",
        choiceChecks: {
          "−1, 0, 1": "Test the pairs (2, −1) and (2, 2). Which pair satisfies both conditions?",
          "0, 1": "Does the upper bound allow 2 + y to equal 4?",
          "−1, 0, 1, 2": "Can −1 be greater than −1?",
        },
        explanation:
          "At x = 2, the lower bound is y > −1. The upper bound is y ≤ 2. The integers are 0, 1 and 2.",
      },
      confirmation: {
        prompt:
          "Let x = −1. Which list gives all integers y that satisfy y ≥ x − 1 and y − 2x < 4?",
        choices: ["−1, 0, 1, 2", "−1, 0, 1", "−2, −1, 0, 1, 2", "−2, −1, 0, 1"],
        answer: "−2, −1, 0, 1",
        explanation:
          "Substitute −1 for x. The inequalities become y ≥ −2 and y + 2 < 4. Thus −2 ≤ y < 2.",
      },
    },
  ],
  "module-8-lesson-1": [
    // 33 → 271
    {
      title: "Interpret the value of an exponential model",
      savedPracticePath: "prerequisites?pair=33-271",
      earlierLesson: "Integrated Math 1, Lesson 3.2",
      entry: {
        prompt: "A culture has C(t) = 6 · 2ᵗ cells after t hours. What does C(4) tell you?",
        choices: ["96 cells after 4 hours", "48 cells after 4 hours", "4 cells after 96 hours"],
        answer: "96 cells after 4 hours",
        choiceChecks: {
          "48 cells after 4 hours":
            "Starting at 6, how many times should you double the count to reach hour 4?",
          "4 cells after 96 hours":
            "In C(4), does the 4 represent elapsed hours or the number of cells?",
        },
        explanation:
          "Substitute 4 for the time. The factor is 2⁴ = 16. The model predicts 6 · 16 = 96 cells.",
      },
      step: {
        prompt:
          "V(t) is a tank volume in liters t minutes after filling starts. What does V(7) = 45 mean?",
        choices: ["7 liters after 45 minutes", "45 liters per minute", "45 liters after 7 minutes"],
        answer: "45 liters after 7 minutes",
        explanation:
          "The input 7 gives elapsed minutes. The output 45 gives the volume in liters at that time.",
      },
      retry: {
        prompt: "M(d) gives mass in grams after d days. How do you interpret M(3) = 12?",
        choices: ["3 grams after 12 days", "12 grams after 3 days", "12 grams lost each day"],
        answer: "12 grams after 3 days",
        explanation:
          "The input is 3 days and the output is 12 grams. The value gives the mass at that time.",
      },
      confirmation: {
        prompt:
          "A greenhouse has P(t) = 5 · 3ᵗ plants after t whole weeks. What does P(3) represent?",
        choices: [
          "3 plants after 135 weeks",
          "135 plants after 3 weeks",
          "45 plants after 3 weeks",
        ],
        answer: "135 plants after 3 weeks",
        explanation:
          "The input 3 counts weeks. Multiply the starting count of 5 by 3 three times. The output is 5 × 27 = 135 plants.",
      },
      returnTask: {
        prompt:
          "A sample contains A(t) = 160 · (0.5)ᵗ mg of a substance after t hours. What does A(3) tell you?",
        choices: ["80 mg after 3 hours", "20 mg lost each hour", "20 mg after 3 hours"],
        answer: "20 mg after 3 hours",
        choiceChecks: {
          "80 mg after 3 hours": "How many times must you halve the sample by the end of hour 3?",
          "20 mg lost each hour":
            "Does A(3) measure the amount still present or the amount lost per hour?",
        },
        explanation:
          "At 3 hours the remaining fraction is (0.5)³ = 1/8. The sample contains 160/8 = 20 mg of the substance.",
      },
    },
  ],
  "module-8-lesson-4": [
    // 286 → 293
    {
      title: "Convert a repeated factor to a rate for the full interval",
      savedPracticePath: "prerequisites?pair=286-293",
      earlierLesson: "Integrated Math 1, Lesson 8.3",
      entry: {
        prompt:
          "A population grows by 12% each year. What is its effective rate of change over two years?",
        choices: ["24% growth", "125.44% growth", "25.44% growth"],
        answer: "25.44% growth",
        choiceChecks: {
          "24% growth": "In the second year, which population receives the 12% increase?",
          "125.44% growth":
            "Does 125.44% include the original population? Which part measures growth alone?",
        },
        explanation:
          "Apply the annual factor twice. The total factor is 1.12² = 1.2544. Subtract 1 and convert 0.2544 to 25.44%.",
      },
      step: {
        prompt: "A quantity has a monthly factor of 1.075. What is its monthly percent change?",
        choices: ["7.5% growth", "75% growth", "107.5% growth"],
        answer: "7.5% growth",
        explanation:
          "The increase is 1.075 − 1 = 0.075 of the starting amount. Multiply by 100 to get 7.5%.",
      },
      retry: {
        prompt: "A quantity has an annual factor of 1.16. What is its annual percent change?",
        choices: ["1.6% growth", "16% growth", "116% growth"],
        answer: "16% growth",
        explanation: "Subtract the original fraction 1. The extra fraction is 0.16, which is 16%.",
      },
      confirmation: {
        prompt: "A fund increases by 10% each year. What is the effective change over three years?",
        choices: ["33.1% growth", "133.1% growth", "30% growth"],
        answer: "33.1% growth",
        explanation:
          "The balance is multiplied by 1.1 each year. The factor is 1.1³ = 1.331. Subtract 1 to get an increase of 0.331, or 33.1%.",
      },
      returnTask: {
        prompt:
          "A machine loses 20% of its value each year. What is the effective change over three years?",
        choices: ["60% decay", "48.8% decay", "51.2% decay"],
        answer: "48.8% decay",
        choiceChecks: {
          "60% decay":
            "Does the machine lose 20% of its initial value or of its remaining value each year?",
          "51.2% decay":
            "Does the product of three factors of 0.8 measure the fraction lost or the fraction left?",
        },
        explanation:
          "The annual factor is 0.8. The remaining fraction is 0.8³ = 0.512. Subtract from 1 to get a loss of 0.488, or 48.8%.",
      },
    },
  ],
  "module-9-lesson-4": [
    // 329 → 358
    {
      title: "Find the range when some values are negative",
      savedPracticePath: "prerequisites?pair=329-358",
      earlierLesson: "Integrated Math 1, Lesson 9.2",
      entry: {
        prompt: "Find the range of −2, 4, 6, −8, 6, 1.",
        choices: ["14", "8", "−2"],
        answer: "14",
        choiceChecks: {
          "8": "Which value is farthest left on the number line, −2 or −8?",
          "−2": "What happens to the sign of the minimum when you subtract −8 from the maximum?",
        },
        explanation:
          "The maximum is 6 and the minimum is −8. Subtract the minimum to get 6 − (−8) = 14.",
      },
      step: {
        prompt: "Which value is greatest in −8, −3, −5, −8?",
        choices: ["−8", "−5", "−3"],
        answer: "−3",
        explanation:
          "The greatest value lies farthest right on the number line. Of these negative numbers, −3 is closest to zero.",
      },
      retry: {
        prompt: "Find the maximum of 4, 1, 9, 4, 7.",
        choices: ["9", "7", "4"],
        answer: "9",
        explanation:
          "In order the data are 1, 4, 4, 7, 9. The greatest value is 9, even though 4 occurs twice.",
      },
      confirmation: {
        prompt: "Find the range of 3, −17, −12, 9, −1 and 7.",
        choices: ["26", "8", "16"],
        answer: "26",
        explanation:
          "The maximum is 9 and the minimum is −17. Subtract the minimum to get 9 − (−17) = 26.",
      },
      returnTask: {
        prompt: "Find the range of −13, −4, −11, −9.",
        choices: ["17", "−9", "9"],
        answer: "9",
        choiceChecks: {
          "17": "Place −13 and −4 on a number line. Does the distance between them pass through zero?",
          "−9": "Which endpoint must you subtract from the other to get a nonnegative distance?",
        },
        explanation: "The maximum is −4 and the minimum is −13. Subtract to get −4 − (−13) = 9.",
      },
    },
    // 312 → 360
    {
      title: "Find the median and both quartiles",
      savedPracticePath: "prerequisites?pair=312-360",
      earlierLesson: "Integrated Math 1, Lesson 9.1",
      entry: {
        prompt:
          "Give the five-number summary in order for 12, 2, 18, 6, 4, 16, 8, 10. Use the median of each half for the quartiles.",
        choices: ["2, 4, 8, 12, 18", "2, 5, 9, 14, 18", "2, 6, 10, 16, 18"],
        answer: "2, 5, 9, 14, 18",
        choiceChecks: {
          "2, 4, 8, 12, 18":
            "After sorting the eight numbers, which two values share the middle positions?",
          "2, 6, 10, 16, 18":
            "In the upper half, should you take the larger middle value alone or average both middle values?",
        },
        explanation:
          "Order the data as 2, 4, 6, 8, 10, 12, 16, 18. Average 8 and 10 to get 9. Average 4 and 6 for 5 and 12 and 16 for 14. The endpoints are 2 and 18.",
      },
      step: {
        prompt: "What is the median of 9, 6, 1, 12, 7?",
        choices: ["7", "6", "9"],
        answer: "7",
        explanation: "In order the data are 1, 6, 7, 9, 12. The third value is 7.",
      },
      retry: {
        prompt: "What is the median of 10, 4, 1, 9, 7, 2?",
        choices: ["4", "7", "5.5"],
        answer: "5.5",
        explanation:
          "In order the data are 1, 2, 4, 7, 9, 10. Average the middle pair to get (4 + 7)/2 = 5.5.",
      },
      confirmation: {
        prompt:
          "Give the five-number summary of 7, −8, 11, −5, 4, 2, 13 and −1. Use the median of each half for the quartiles.",
        choices: ["−8, −5, 2, 7, 13", "−8, −1, 3, 7, 13", "−8, −3, 3, 9, 13"],
        answer: "−8, −3, 3, 9, 13",
        explanation:
          "Order the values as −8, −5, −1, 2, 4, 7, 11, 13. The median is 3. The lower middle pair averages −3. The upper middle pair averages 9.",
      },
      returnTask: {
        prompt:
          "Give the five-number summary in order for 9, 16, 3, 5, 10, 1, 7, 12. Use the median of each half for the quartiles.",
        choices: ["1, 3, 7, 10, 16", "1, 4, 8, 11, 16", "1, 5, 9, 12, 16"],
        answer: "1, 4, 8, 11, 16",
        choiceChecks: {
          "1, 3, 7, 10, 16":
            "Sort the lower four numbers. Which two must you average to find the first quartile?",
          "1, 5, 9, 12, 16":
            "The full list has eight values. What do you do with the fourth and fifth sorted values?",
        },
        explanation:
          "In order the data are 1, 3, 5, 7, 9, 10, 12, 16. The middle pair averages 8. The lower half has median 4. The upper half has median 11. Use 1 and 16 as the endpoints.",
      },
    },
  ],
  "module-9-lesson-7": [
    // 399 → 405
    {
      title: "Build a table of percentages for each group",
      savedPracticePath: "prerequisites?pair=399-405",
      earlierLesson: "Integrated Math 1, Lesson 9.7",
      entry: {
        prompt:
          "A table lists wins then losses. Team A has 12 and 8. Team B has 9 and 21. Use each team's total. Which rows give the percentages for A then B? A slash separates rows.",
        choices: ["24%, 16% / 18%, 42%", "40%, 60% / 70%, 30%", "60%, 40% / 30%, 70%"],
        answer: "60%, 40% / 30%, 70%",
        choiceChecks: {
          "24%, 16% / 18%, 42%":
            "If each row uses its own team total, what should the percentages in that row add to?",
          "40%, 60% / 70%, 30%":
            "Team A has more wins than losses. Which column should have the greater percentage in its row?",
        },
        explanation:
          "Team A has 20 games. Divide 12 and 8 by 20. Team B has 30 games. Divide 9 and 21 by 30. Each row totals 100%.",
      },
      step: {
        prompt:
          "Of 40 guests in Room A, 26 chose tea. Room B has 20 guests. What percent of Room A chose tea?",
        choices: ["26%", "40%", "65%"],
        answer: "65%",
        explanation:
          "Use the 40 guests in Room A as the denominator. The fraction is 26/40 = 0.65.",
      },
      retry: {
        prompt:
          "A club has 60 adults and 20 children. Seven children brought lunch. What percent of the children brought lunch?",
        choices: ["35%", "8.75%", "65%"],
        answer: "35%",
        explanation: "Divide 7 by the 20 children. The result is 0.35, or 35%.",
      },
      confirmation: {
        prompt:
          "A table lists yes then no votes. Class A has 12 and 18. Class B has 15 and 5. Use each class total. Which percentages give A then B? A slash separates rows.",
        choices: ["24%, 36% / 30%, 10%", "40%, 60% / 75%, 25%", "60%, 40% / 25%, 75%"],
        answer: "40%, 60% / 75%, 25%",
        explanation:
          "Divide the counts in A by 30 and those in B by 20. The yes rates are 40% and 75%. Each row must total 100%.",
      },
      returnTask: {
        prompt:
          "A table lists pass then fail. Class A has 6 and 18. Class B has 12 and 3. Use each class total. Which rows give the percentages for A then B? A slash separates rows.",
        choices: ["75%, 25% / 20%, 80%", "25%, 75% / 80%, 20%", "25%, 75% / 50%, 50%"],
        answer: "25%, 75% / 80%, 20%",
        choiceChecks: {
          "75%, 25% / 20%, 80%":
            "Which count goes in the first column of Class A, the 6 passes or the 18 failures?",
          "25%, 75% / 50%, 50%":
            "In Class B, can 12 passes and 3 failures each represent half the class?",
        },
        explanation:
          "Class A has 24 scores. Divide 6 and 18 by 24. Class B has 15 scores. Divide 12 and 3 by 15. Each row totals 100%.",
      },
    },
    // 401 → 406
    {
      title: "Build a table of percentages of the full sample",
      savedPracticePath: "prerequisites?pair=401-406",
      earlierLesson: "Integrated Math 1, Lesson 9.7",
      entry: {
        prompt:
          "A table lists red then white flowers. Garden A has 6 and 14. Garden B has 12 and 8. Use all flowers as the denominator. Which rows show A then B? A slash separates rows.",
        choices: ["30%, 70% / 60%, 40%", "15%, 35% / 30%, 20%", "35%, 15% / 20%, 30%"],
        answer: "15%, 35% / 30%, 20%",
        choiceChecks: {
          "30%, 70% / 60%, 40%":
            "If all four cells use the full sample, what should their four percentages add to?",
          "35%, 15% / 20%, 30%":
            "Garden A has fewer red flowers than white flowers. Which percentage should come first?",
        },
        explanation:
          "There are 40 flowers. Divide each count by 40. The four cells sum to 100%. Each garden contributes 50%.",
      },
      step: {
        prompt:
          "Of 75 tickets, 30 are for adults. Nine are adult tickets for the balcony. What percent of all tickets are adult balcony tickets?",
        choices: ["12%", "30%", "40%"],
        answer: "12%",
        explanation:
          "The adult balcony count is 9. Divide by all 75 tickets. The result is 9/75 = 12%.",
      },
      retry: {
        prompt:
          "Of 50 lamps, 20 are new. Nine are new desk lamps. What percent of all lamps are new desk lamps?",
        choices: ["45%", "40%", "18%"],
        answer: "18%",
        explanation:
          "Nine lamps meet both conditions. Use 50 for the full sample. The fraction 9/50 equals 18%.",
      },
      confirmation: {
        prompt:
          "A table lists small then large cups. Stand A has 8 and 16. Stand B has 10 and 6. Use all cups as the denominator. Which percentages give A then B? A slash separates rows.",
        choices: ["40%, 20% / 15%, 25%", "20%, 25% / 40%, 15%", "20%, 40% / 25%, 15%"],
        answer: "20%, 40% / 25%, 15%",
        explanation:
          "Divide each count by all 40 cups. Stand A has 8/40 = 20% and 16/40 = 40%. Stand B has 10/40 = 25% and 6/40 = 15%. The four percentages sum to 100%.",
      },
      returnTask: {
        prompt:
          "A table lists large then small shirts. Shop A has 16 and 8. Shop B has 20 and 36. Use all shirts as the denominator. Which rows show A then B? A slash separates rows.",
        choices: ["20%, 10% / 25%, 45%", "10%, 20% / 45%, 25%", "20%, 10% / 45%, 25%"],
        answer: "20%, 10% / 25%, 45%",
        choiceChecks: {
          "10%, 20% / 45%, 25%":
            "Shop A has twice as many large shirts as small shirts. Which entry should be larger in its row?",
          "20%, 10% / 45%, 25%":
            "In Shop B, should the percentage for the 20 large shirts exceed that for the 36 small shirts?",
        },
        explanation:
          "Divide each count by 80 shirts. The rows total 30% and 70%. Large shirts make up 45% and small shirts make up 55%.",
      },
    },
    // 414 → 407
    {
      title: "Identify the group for a row or column percentage",
      savedPracticePath: "prerequisites?pair=414-407",
      earlierLesson: "Integrated Math 1, Lesson 9.7",
      entry: {
        prompt:
          "A table lists riders then walkers. Group A has 15 and 5. Group B has 5 and 15. Make a row percentage table. Which statement describes the first cell?",
        choices: ["75% of all students are riders in A", "25% of A ride", "75% of A ride"],
        answer: "75% of A ride",
        choiceChecks: {
          "75% of all students are riders in A":
            "For a row percentage, does the denominator count only Group A or both groups?",
          "25% of A ride": "Which count in Group A refers to riders, 15 or 5?",
        },
        explanation:
          "Divide by each row total. A gives 75% and 25%. B gives 25% and 75%. The first cell describes riders among the 20 students in A.",
      },
      step: {
        prompt:
          "One row represents hikers in a visitor survey. The camping cell shows 40% of the row total. What does it mean?",
        choices: [
          "Of the campers, 40% hike",
          "Of the hikers, 40% camp",
          "Of all visitors, 40% hike and camp",
        ],
        answer: "Of the hikers, 40% camp",
        explanation: "The row includes all hikers. The cell identifies those hikers who camp.",
      },
      retry: {
        prompt:
          "A table uses campers as the column group. The hiking cell is 55% of that column total. What does it mean?",
        choices: [
          "Of the campers, 55% hike",
          "Of the hikers, 55% camp",
          "Of all visitors, 55% camp and hike",
        ],
        answer: "Of the campers, 55% hike",
        explanation:
          "The column total counts all campers. The cell gives the fraction of campers who hike.",
      },
      confirmation: {
        prompt:
          "A table lists swimmers then runners. Group A has 21 and 14. Group B has 9 and 6. Make a column percentage table. What does the first cell mean?",
        choices: [
          "42% of all athletes are swimmers in A",
          "70% of swimmers are in A",
          "60% of A are swimmers",
        ],
        answer: "70% of swimmers are in A",
        explanation:
          "The first column has 21 + 9 = 30 swimmers. Of these, 21 are in A. Use the column total of 30 instead of the group total of 35.",
      },
      returnTask: {
        prompt:
          "A table lists riders then walkers. Group A has 8 and 6. Group B has 12 and 18. Make a column percentage table. What does the rider cell for B mean?",
        choices: ["60% of B ride", "40% of riders are in B", "60% of riders are in B"],
        answer: "60% of riders are in B",
        choiceChecks: {
          "60% of B ride":
            "For a rider column percentage, is the denominator all riders or all members of B?",
          "40% of riders are in B":
            "Which count belongs in the numerator for riders in Group B, 8 or 12?",
        },
        explanation:
          "There are 20 riders and 24 walkers. Among riders, 40% are in A and 60% are in B. Among walkers, 25% are in A and 75% are in B. The requested fraction is 12/20.",
      },
    },
    // 415 → 407
    {
      title: "Separate a cell from a group total",
      savedPracticePath: "prerequisites?pair=415-407",
      earlierLesson: "Integrated Math 1, Lesson 9.7",
      entry: {
        prompt:
          "A table lists circles then triangles. The blue row has 6 and 10. The red row has 14 and 20. Make an overall percentage table. What do the first cell and the blue row total mean?",
        choices: [
          "12% are blue, 32% are blue circles",
          "12% are blue circles, 32% are blue",
          "37.5% are blue circles, 32% are blue",
        ],
        answer: "12% are blue circles, 32% are blue",
        choiceChecks: {
          "12% are blue, 32% are blue circles":
            "Which count is larger, the number of blue circles or the total number of blue shapes?",
          "37.5% are blue circles, 32% are blue":
            "Should the 6 blue circles be divided by all blue shapes or by all shapes?",
        },
        explanation:
          "Divide all cells by 50. Blue gives 12% and 20%. Red gives 28% and 40%. The first cell counts blue circles. The full blue row gives 32%.",
      },
      step: {
        prompt:
          "In an overall percentage table, the red row and star column meet at 18%. What does the cell tell you?",
        choices: [
          "18% of red cards have stars",
          "18% of all cards are red",
          "18% of all cards are red stars",
        ],
        answer: "18% of all cards are red stars",
        explanation:
          "This cell counts cards that meet both conditions. Its denominator includes every card.",
      },
      retry: {
        prompt:
          "In an overall percentage table, the star column total is 45%. What does the total tell you?",
        choices: [
          "45% of red cards are stars",
          "45% of stars are red",
          "45% of all cards are stars",
        ],
        answer: "45% of all cards are stars",
        explanation:
          "The column includes every color of star. Its total uses all cards as the denominator.",
      },
      confirmation: {
        prompt:
          "A table lists pens then markers. The red row has 14 and 10. The blue row has 4 and 12. Make an overall percentage table. What do the first cell and the red row total mean?",
        choices: [
          "35% are red pens, 60% are red",
          "60% are red pens, 35% are red",
          "35% are red pens, 45% are pens",
        ],
        answer: "35% are red pens, 60% are red",
        explanation:
          "There are 40 items. The first cell contains 14 red pens, or 35% of all items. The red row includes 10 markers, so 24/40 = 60% are red.",
      },
      returnTask: {
        prompt:
          "A table lists squares then circles. Green has 3 and 5. Yellow has 8 and 4. Make an overall percentage table. What do the first cell and the square column total mean?",
        choices: [
          "15% are green squares, 55% are squares",
          "15% are green, 55% are green squares",
          "15% are green squares, 40% are squares",
        ],
        answer: "15% are green squares, 55% are squares",
        choiceChecks: {
          "15% are green, 55% are green squares":
            "Does the first cell count all green shapes or just the green shapes that are squares?",
          "15% are green squares, 40% are squares":
            "Which two counts must you add for the square column across both colors?",
        },
        explanation:
          "Divide all counts by 20. Green gives 15% and 25%. Yellow gives 40% and 20%. The square column totals 15% + 40% = 55%.",
      },
    },
    // 416 → 408
    {
      title: "Complete a table and read a cell",
      savedPracticePath: "prerequisites?pair=416-408",
      earlierLesson: "Integrated Math 1, Lesson 9.7",
      entry: {
        prompt:
          "Two rooms have 25 and 18 seats. In Room A, 14 of 25 are occupied. In both rooms, 27 seats are occupied. Make a two-way table. How many occupied seats are in Room B?",
        choices: ["5", "13", "11"],
        answer: "13",
        choiceChecks: {
          "5": "If only 5 seats were occupied in Room B, would the two occupied counts add to 27?",
          "11": "Which room and occupancy category does 25 minus 14 describe?",
        },
        explanation:
          "Subtract 14 from 27 to get 13 occupied seats in B. Room A has 11 free seats and B has 5. The 27 occupied and 16 free seats total 43.",
      },
      step: {
        prompt:
          "The columns show cats then dogs. Shelter A has 11 and 6. Shelter B has 8 and 15. How many dogs are in Shelter A?",
        choices: ["11", "6", "21"],
        answer: "6",
        explanation:
          "Find the row for A. The second entry gives its dog count, 6. Adding both rows would give all 21 dogs.",
      },
      retry: {
        prompt:
          "The columns show jazz then rock. Band P plays 4 and 7 songs. Band Q plays 9 and 6 songs. How many jazz songs does Band Q play?",
        choices: ["9", "6", "13"],
        answer: "9",
        explanation:
          "Read the first entry in the row for Q. This cell counts 9 songs. The column total of 13 includes Band P.",
      },
      confirmation: {
        prompt:
          "A library has 31 novels and 28 atlases. Of the atlases, 23 are on loan. There are 42 books on loan in all. Complete a two-way table. How many novels are available if every book is either on loan or available?",
        choices: ["17", "12", "19"],
        answer: "12",
        explanation:
          "Subtract the 23 atlases from 42 loans to get 19 novels on loan. Of the 31 novels, 31 − 19 = 12 are available.",
      },
      returnTask: {
        prompt:
          "A store has 34 pens and 26 pencils. Of the pens, 25 are blue. There are 35 blue items in all. The others are black. Make a two-way table. How many black pencils are there?",
        choices: ["10", "9", "16"],
        answer: "16",
        choiceChecks: {
          "10": "After subtracting 25 from 35, which color of pencils have you counted?",
          "9": "Does 34 minus 25 give a count of black pens or black pencils?",
        },
        explanation:
          "There are 35 − 25 = 10 blue pencils. This leaves 26 − 10 = 16 black pencils. The 9 black pens and 16 black pencils give 25 black items. The totals give 60 items.",
      },
    },
    // 417 → 408
    {
      title: "Complete a table and read a margin",
      savedPracticePath: "prerequisites?pair=417-408",
      earlierLesson: "Integrated Math 1, Lesson 9.7",
      entry: {
        prompt:
          "A bakery sells 60 rolls in two batches. Each roll is either plain or seeded. The first batch has 14 plain and 17 seeded rolls. The second has 6 seeded rolls. Complete the table. What is the total number of plain rolls?",
        choices: ["37", "23", "31"],
        answer: "37",
        choiceChecks: {
          "23": "Which type of roll do you count when you add 17 and 6?",
          "31": "Does 14 plus 17 give the total for one batch or for one type of roll?",
        },
        explanation:
          "There are 23 seeded rolls. The second batch has 29 rolls, including 23 plain rolls. Add 14 and 23 for 37 plain rolls. Check that 37 + 23 = 60.",
      },
      step: {
        prompt:
          "The columns show keyboards then mice. Lab A has 11 and 13. Lab B has 9 and 8. What is the total number of devices in Lab A?",
        choices: ["20", "13", "24"],
        answer: "24",
        explanation: "The row for Lab A contains both types. Add 11 and 13 to get 24.",
      },
      retry: {
        prompt:
          "The columns show vans then cars. Lot A has 8 and 17. Lot B has 12 and 15. How many cars are in both lots combined?",
        choices: ["27", "32", "20"],
        answer: "32",
        explanation: "Add the entries in the car column. The total is 17 + 15 = 32 cars.",
      },
      confirmation: {
        prompt:
          "A store sold 87 hats in two sizes. It sold 26 black and 14 gray small hats. It sold 21 black large hats. All remaining hats were gray and large. Complete the table. How many large hats did the store sell?",
        choices: ["47", "40", "26"],
        answer: "47",
        explanation:
          "The small hats total 26 + 14 = 40. Subtract 40 from 87 to get 47 large hats. This includes both colors.",
      },
      returnTask: {
        prompt:
          "A class survey counts 72 students in two grades. Grade 9 has 18 riders and 13 walkers. Grade 10 has 16 walkers. All other students ride. Complete the table. How many students are in Grade 10?",
        choices: ["41", "25", "43"],
        answer: "41",
        choiceChecks: {
          "25": "If 25 counts the Grade 10 riders, which other group belongs in the Grade 10 total?",
          "43": "Does subtracting both walker counts from 72 group students by grade or by travel method?",
        },
        explanation:
          "Grade 9 has 31 students. Grade 10 has 72 − 31 = 41, including 25 riders. The columns give 43 riders and 29 walkers. Their sum is 72.",
      },
    },
    // 414 → 412
    {
      title: "Compare two percentages in percentage points",
      savedPracticePath: "prerequisites?pair=414-412",
      earlierLesson: "Integrated Math 1, Lesson 9.7",
      entry: {
        prompt:
          "In Class A, 18 of 24 students chose art. In Class B, 30 of 50 chose art. Which class had a higher percentage and by how many percentage points?",
        choices: [
          "B by 12 percentage points",
          "A by 25 percentage points",
          "A by 15 percentage points",
        ],
        answer: "A by 15 percentage points",
        choiceChecks: {
          "B by 12 percentage points":
            "Do 30 and 18 measure percentages or counts? Which class total belongs under each count?",
          "A by 25 percentage points":
            "After writing both rates as percentages, do you subtract them or divide the difference by the lower rate?",
        },
        explanation:
          "Class A has 18/24 = 75%. Class B has 30/50 = 60%. The difference is 75 − 60 = 15 percentage points. The larger count in B comes from a larger class.",
      },
      step: {
        prompt:
          "A survey table gives a value of 62% in the stretching column of the runners row. The row total is 100%. What does 62% mean?",
        choices: [
          "Of those who stretch, 62% run",
          "Of the runners, 62% stretch",
          "Of all people, 62% run and stretch",
        ],
        answer: "Of the runners, 62% stretch",
        explanation:
          "The group is all runners in the survey. The percentage describes how many in that group stretch.",
      },
      retry: {
        prompt:
          "In a table of column percentages, the swimmers column has 70% in the competition row. Which group does this describe?",
        choices: [
          "Of all competitors, 70% swim",
          "Of all athletes, 70% swim and compete",
          "Of the swimmers, 70% compete",
        ],
        answer: "Of the swimmers, 70% compete",
        explanation:
          "Use all swimmers as the denominator. The numerator counts swimmers who compete.",
      },
      confirmation: {
        prompt:
          "Team A has 27 returning players out of 36. Team B has 16 out of 20. Which team has a higher rate and by how many percentage points?",
        choices: [
          "B by 5 percentage points",
          "A by 11 percentage points",
          "A by 5 percentage points",
        ],
        answer: "B by 5 percentage points",
        explanation:
          "Use each team total. A has 27/36 = 75% and B has 16/20 = 80%. B has fewer returning players but a higher rate. The difference is 80 − 75 = 5 percentage points.",
      },
      returnTask: {
        prompt:
          "Club A has 36 volunteers among 60 members. Club B has 28 volunteers among 40 members. Which club has a higher volunteer rate and by how many percentage points?",
        choices: [
          "A by 8 percentage points",
          "A by 10 percentage points",
          "B by 10 percentage points",
        ],
        answer: "B by 10 percentage points",
        choiceChecks: {
          "A by 8 percentage points":
            "Does the difference of 8 count volunteers or compare percentages of each club?",
          "A by 10 percentage points":
            "Which is the larger fraction, 36 out of 60 or 28 out of 40?",
        },
        explanation:
          "Club A has 36/60 = 60%. Club B has 28/40 = 70%. Club B leads by 70 − 60 = 10 percentage points despite having fewer volunteers.",
      },
    },
  ],
};
