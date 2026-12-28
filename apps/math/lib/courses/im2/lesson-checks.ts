import type { LessonCheck } from "@math-platform/lesson-renderer/components";

const height = {
  earlierLesson: "This lesson, height above the ground",
  step: {
    prompt:
      "Your eyes are 1.6 m above level ground. A roof is 12.4 m above your eyes. What is its height above the ground?",
    choices: ["12.4 m", "14 m", "10.8 m"],
    answer: "14 m",
    explanation:
      "Add the distance from the ground to your eyes to the rise above your eyes. The total is 1.6 + 12.4 = 14 m.",
  },
  retry: {
    prompt:
      "A lookout is 23 m above a lake. A sailboat mast reaches 4 m above the water. What is the vertical drop from the lookout to the top of the mast?",
    choices: ["27 m", "23 m", "19 m"],
    answer: "19 m",
    explanation:
      "Both heights start at the water. Subtract the mast height to get a drop of 23 − 4 = 19 m.",
  },
};

const overlap = {
  earlierLesson: "Integrated Math 2, Lesson 7.2, counting the overlap once",
  step: {
    prompt:
      "List A contains 1, 2, 3 and 4. List B contains 3, 4 and 5. How many different numbers appear on at least one list?",
    choices: ["7", "5", "2"],
    answer: "5",
    explanation:
      "Both lists contain 3 and 4. Count each number once. The combined list is 1, 2, 3, 4 and 5.",
  },
  retry: {
    prompt:
      "Four students play chess. Five play tennis. Three play both. How many students play at least one of these games?",
    choices: ["3", "9", "6"],
    answer: "6",
    explanation:
      "The sum 4 + 5 counts three students twice. Subtract the extra three to get 6 students.",
  },
};

const numerator = {
  earlierLesson: "This lesson, the numerator of a conditional probability",
  step: {
    prompt:
      "Among 15 dancers, 8 do not sing. For the probability of singing given that a person dances, what count goes over 15?",
    choices: ["7", "8", "15"],
    answer: "7",
    explanation:
      "Count dancers who sing. Remove the 8 who do not sing from the 15 dancers. This leaves 7.",
  },
  retry: {
    prompt:
      "A jar holds 11 round red beads and 9 square red beads. For the probability of a square bead given a red bead, what count goes over 20?",
    choices: ["11", "9", "20"],
    answer: "9",
    explanation:
      "Count the beads that are both red and square. There are 9 such beads among the 20 red beads.",
  },
};

const toleranceEndpoints = {
  earlierLesson: "Integrated Math 1, Lesson 6.4, including endpoints",
  step: {
    prompt: "Which endpoints of −3 ≤ x ≤ 7 belong to the solution set?",
    choices: ["Neither", "Both", "Only −3", "Only 7"],
    answer: "Both",
    explanation: "Each ≤ allows equality. Use a filled circle at −3 and at 7.",
  },
  retry: {
    prompt: "Which endpoints of 2 < y < 9 belong to the solution set?",
    choices: ["Only 2", "Only 9", "Both", "Neither"],
    answer: "Neither",
    explanation: "The strict inequalities exclude 2 and 9. Use two open circles.",
  },
};

const toleranceDistance = {
  earlierLesson: "Integrated Math 1, Lesson 6.4, distance from the target",
  step: {
    prompt:
      "A value can be from 7 through 15. What is the greatest allowed distance from the target of 11?",
    choices: ["8", "4", "11"],
    answer: "4",
    explanation: "Each endpoint is 4 units from 11. The distance between the endpoints is 8.",
  },
  retry: {
    prompt:
      "A strip can be from 19 through 25 cm long. The target is 22 cm. What is the tolerance in centimeters?",
    choices: ["3", "6", "22"],
    answer: "3",
    explanation: "Subtract 19 from 22 or 22 from 25. Each difference is 3 cm.",
  },
};

const reverseSign = {
  earlierLesson: "This lesson, division by a negative number",
  step: {
    prompt: "Solve −6x ≤ −30.",
    choices: ["x ≤ 5", "x ≥ −5", "x ≥ 5"],
    answer: "x ≥ 5",
    explanation: "Divide both sides by −6. Reverse ≤ to ≥. The quotient of −30 and −6 is 5.",
  },
  retry: {
    prompt: "Solve −7y > 21.",
    choices: ["y < −3", "y > −3", "y < 3"],
    answer: "y < −3",
    explanation:
      "Divide by −7 and reverse the inequality. This gives y < −3. For example, −7 times −4 is 28, which exceeds 21.",
  },
};

const testPoint = {
  earlierLesson: "This lesson, testing a point on both lines",
  step: {
    prompt:
      "The first line is y = 3x + 1. The second is y = 8 − x. Which lines pass through (2, 7)?",
    choices: ["Both lines", "First line only", "Second line only", "Neither line"],
    answer: "First line only",
    explanation:
      "At x = 2 the first output is 3(2) + 1 = 7. The second is 8 − 2 = 6. Only the first line passes through (2, 7).",
  },
  retry: {
    prompt: "The first line is y = x + 6. The second is y = 1 − 2x. Which lines contain (−2, 5)?",
    choices: ["Neither line", "Second line only", "First line only", "Both lines"],
    answer: "Second line only",
    explanation:
      "At x = −2 the first line gives −2 + 6 = 4. The second gives 1 − 2(−2) = 5. The point lies only on the second line.",
  },
};

const multipliers = {
  earlierLesson: "Integrated Math 1, Lesson 7.4, choosing multipliers",
  step: {
    prompt:
      "The first equation has 6y. The second has −10y. Which least positive integer multipliers, in order, cancel y by addition?",
    choices: ["3 and 5", "10 and 6", "5 and 3"],
    answer: "5 and 3",
    explanation:
      "The least common multiple of 6 and 10 is 30. Multiply the first equation by 5 and the second by 3. Then 30y + (−30y) = 0.",
  },
  retry: {
    prompt:
      "The first equation has 8x. The second has 14x. Which least positive integer multipliers, in order, cancel x by subtraction?",
    choices: ["7 and 4", "4 and 7", "14 and 8"],
    answer: "7 and 4",
    explanation:
      "The least common multiple of 8 and 14 is 56. Divide 56 by each coefficient to get 7 and 4. Then 56x − 56x = 0.",
  },
};

const constantTerm = {
  earlierLesson: "Integrated Math 2, Lesson 11.3, finding the constant term",
  step: {
    prompt: "What is the constant term of (2x − 7)(3x + 4)?",
    choices: ["28", "−3", "−28"],
    answer: "−28",
    explanation: "Set x equal to zero. The remaining factors are −7 and 4. Their product is −28.",
  },
  retry: {
    prompt: "What is the constant term of (5t − 3)(t − 8)?",
    choices: ["−11", "24", "−24"],
    answer: "24",
    explanation:
      "Multiply the two constants. The product of −3 and −8 is positive, so the constant term is 24.",
  },
};

const coordinates = {
  earlierLesson: "This lesson, finding both coordinates after elimination",
  step: {
    prompt: "Elimination gives 4x = −12. Use x + 2y = 7 to find the solution (x, y).",
    choices: ["(5, −3)", "(−3, 5)", "(3, 2)"],
    answer: "(−3, 5)",
    explanation:
      "Divide by 4 to get x = −3. Then −3 + 2y = 7 gives 2y = 10 and y = 5. Write x first in (−3, 5).",
  },
  retry: {
    prompt: "Elimination gives −5x = −20. Use 2x − 3y = 14 to find (x, y).",
    choices: ["(4, 2)", "(−2, 4)", "(4, −2)"],
    answer: "(4, −2)",
    explanation:
      "Divide by −5 to get x = 4. Substitute to get 8 − 3y = 14. Thus −3y = 6 and y = −2. The pair is (4, −2).",
  },
};

const compositionOrder = {
  earlierLesson: "This lesson, the order of the functions",
  step: {
    prompt:
      "A pump fills a tank. The function s converts minutes to liters. The function d converts liters to water depth. Which expression gives the depth after 6 minutes?",
    choices: ["s(d(6))", "d(s(6))", "s(6)"],
    answer: "d(s(6))",
    explanation:
      "Start with 6 minutes. The output s(6) is in liters. Use that volume as the input to d to get the depth.",
  },
  retry: {
    prompt:
      "The function m converts volume in liters to mass in kilograms. The function v converts a number of bottles to their total volume in liters. Which expression gives the mass of the contents of 8 bottles?",
    choices: ["v(8)", "v(m(8))", "m(v(8))"],
    answer: "m(v(8))",
    explanation:
      "Start with the number of bottles. The volume v(8) in liters is the input to m. The result is the mass in kilograms.",
  },
};

const composition = {
  earlierLesson: "This lesson, composition and multiplication",
  step: {
    prompt: "Suppose f(2) = 3, g(2) = 5 and g(3) = 7. What is g(f(2))?",
    choices: ["15", "7", "5"],
    answer: "7",
    explanation:
      "Use f(2) = 3 as the input to g. Then g(3) = 7. Multiplying the two outputs at 2 gives 15.",
  },
  retry: {
    prompt: "Suppose u(4) = 6, v(4) = 3 and v(6) = 9. What is v(u(4))?",
    choices: ["9", "3", "18"],
    answer: "9",
    explanation:
      "Start with u(4) = 6. Use 6 as the input to v to get 9. The product u(4) × v(4) is 18.",
  },
};

const outputSign = {
  earlierLesson: "Integrated Math 2, Lesson 8.7, reflection across the x-axis",
  step: {
    prompt: "A point has height 6 on the graph of f. What is its height on the graph of −3f?",
    choices: ["18", "−18", "−6"],
    answer: "−18",
    explanation:
      "Multiply the output by −3. The distance from the x-axis triples and the point moves below it.",
  },
  retry: {
    prompt: "Suppose f(7) = −5. What is the value of −4f(7)?",
    choices: ["−20", "5", "20"],
    answer: "20",
    explanation: "Multiplying −5 by −4 gives 20. The new point lies above the x-axis.",
  },
};

const outputOrder = {
  earlierLesson: "Integrated Math 2, Lesson 8.7, order of the output changes",
  step: {
    prompt: "Suppose f(3) = 5. Find −4f(3) + 5.",
    choices: ["−40", "−15", "−25"],
    answer: "−15",
    explanation: "Multiply 5 by −4 to get −20. Add 5 to get −15.",
  },
  retry: {
    prompt: "Suppose f(1) = −7. Find −2f(1) − 1.",
    choices: ["13", "16", "15"],
    answer: "13",
    explanation: "First multiply −7 by −2. Then subtract 1 from 14.",
  },
};

const opening = {
  earlierLesson: "Integrated Math 2, Lesson 8.7, opening after a reflection",
  step: {
    prompt: "How does the graph of y = −5x² open?",
    choices: ["Upward", "Downward", "To the left"],
    answer: "Downward",
    explanation: "The negative sign reflects the graph of y = 5x² across the x-axis.",
  },
  retry: {
    prompt: "How does the graph of y = 0.25x² open?",
    choices: ["To the right", "Downward", "Upward"],
    answer: "Upward",
    explanation:
      "The positive factor reduces the heights. It keeps each point on the same side of the x-axis.",
  },
};

const verticalFactor = {
  earlierLesson: "Integrated Math 2, Lesson 8.7, vertical factor",
  step: {
    prompt: "A point on y = f(x) has output 4. Its new output on y = af(x) is 12. Find a.",
    choices: ["8", "3", "12"],
    answer: "3",
    explanation: "Divide the new output by the old output. The factor is 12 ÷ 4 = 3.",
  },
  retry: {
    prompt: "At the same input, f has output 9 and af has output −36. Find a.",
    choices: ["−4", "4", "−36"],
    answer: "−4",
    explanation:
      "Solve 9a = −36. The negative factor reflects the graph and multiplies each distance from the x-axis by 4.",
  },
};

const squareShift = {
  earlierLesson: "This lesson, the sign of the shift in a square",
  step: {
    prompt: "Which square expands to x² − 12x + 36?",
    choices: ["(x + 6)²", "(x − 12)²", "(x − 6)²"],
    answer: "(x − 6)²",
    explanation:
      "Half of −12 is −6. Expanding (x − 6)² gives the middle term 2(−6)x = −12x and the constant 36.",
  },
  retry: {
    prompt: "Which square has middle term 10y and constant term 25?",
    choices: ["(y + 5)²", "(y − 5)²", "(y + 10)²"],
    answer: "(y + 5)²",
    explanation: "Half of 10 is 5. Expanding (y + 5)² gives y² + 10y + 25.",
  },
};

const multiplyPowers = {
  earlierLesson: "Integrated Math 2, Lesson 10.1, multiplying powers",
  step: {
    prompt: "Write m² · m³ as one power of m.",
    choices: ["m³", "m⁶", "m⁵"],
    answer: "m⁵",
    explanation:
      "The first factor contains two copies of m. The second contains three. Add the exponents to get m⁵.",
  },
  retry: {
    prompt: "Which power of p multiplies 8 in the product p² · 8p?",
    choices: ["p³", "p²", "p"],
    answer: "p³",
    explanation:
      "Write 8p as 8 times p. There are two factors of p in p² and one more in 8p. The product is 8p³.",
  },
};

const signedCoefficients = {
  earlierLesson: "Entry skill, multiplying signed coefficients",
  step: {
    prompt: "Find the coefficient of x² in (−4x)(−7x).",
    choices: ["−28", "28", "−11"],
    answer: "28",
    explanation: "Two negative factors have a positive product. Multiply 4 by 7 to get 28.",
  },
  retry: {
    prompt: "Find the coefficient of t³ in (−6t³)(−5).",
    choices: ["−30", "−11", "30"],
    answer: "30",
    explanation: "Both coefficients are negative. Their product is positive. The term is 30t³.",
  },
};

const coordinateOrder = {
  earlierLesson: "Integrated Math 1, Lesson 7.2, coordinate order",
  step: {
    prompt: "Substitution gives y = 2 and x = −3. Which ordered pair gives the solution (x, y)?",
    choices: ["(2, −3)", "(−3, 2)", "(3, −2)"],
    answer: "(−3, 2)",
    explanation: "Write x first and y second. Keep the negative sign on x. The pair is (−3, 2).",
  },
  retry: {
    prompt: "You find y = −5 first. Then you find x = 6. Which point is the solution (x, y)?",
    choices: ["(6, −5)", "(−5, 6)", "(−6, 5)"],
    answer: "(6, −5)",
    explanation:
      "The order of the calculations does not change the order of the coordinates. Write (6, −5).",
  },
};

const findY = {
  earlierLesson: "Integrated Math 1, Lesson 7.2, finding y",
  step: {
    prompt: "Substitution gives x = 5. Use y = 2x − 7 to find y.",
    choices: ["17", "10", "3"],
    answer: "3",
    explanation: "Replace x with 5. Multiply before you subtract. This gives y = 2(5) − 7 = 3.",
  },
  retry: {
    prompt: "Substitution gives x = −4. Use y = 3 − 2x to find y.",
    choices: ["−5", "11", "−8"],
    answer: "11",
    explanation: "The product 2(−4) is −8. Subtract that product to get y = 3 − (−8) = 11.",
  },
};

const checkBothEquations = {
  earlierLesson: "Integrated Math 1, Lesson 7.2, checking both equations",
  step: {
    prompt: "The equations are y = 2x − 3 and x + y = 7. Which equations does (3, 3) satisfy?",
    choices: ["Both equations", "Neither equation", "First equation only", "Second equation only"],
    answer: "First equation only",
    explanation:
      "The first equation gives 3 = 2(3) − 3. But 3 + 3 = 6, so the pair fails the second equation.",
  },
  retry: {
    prompt: "The equations are y = 5 − 2x and 3x + y = 9. Which equations does (4, −3) satisfy?",
    choices: ["Second equation only", "Both equations", "First equation only", "Neither equation"],
    answer: "Both equations",
    explanation:
      "The first equation gives −3 = 5 − 2(4). The second gives 3(4) + (−3) = 9. The pair solves the system.",
  },
};

const substitution: LessonCheck = {
  title: "Solve a system by substitution",
  savedPracticePath: "prerequisites?pair=246-655",
  earlierLesson: "Integrated Math 1, Lesson 7.2",
  entry: {
    prompt:
      "Use substitution to solve y = 3x − 4 and 2x + y = 11. Which ordered pair is the solution?",
    choices: ["(5, 3)", "(3, 5)", "(3, 7)", "(1, −1)"],
    answer: "(3, 5)",
    choicePractice: { "(5, 3)": coordinateOrder, "(3, 7)": findY, "(1, −1)": checkBothEquations },
    choiceChecks: {
      "(5, 3)":
        "Read the pair in (x, y) order. Does 3 times the first coordinate minus 4 give the second?",
      "(3, 7)": "At x = 3, calculate 3x − 4 again. Compare the result with 7.",
      "(1, −1)": "Substitute x = 1 and y = −1 into 2x + y. Does the sum equal 11?",
    },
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
  confirmation: {
    prompt: "Use substitution to solve y = 2x − 1 and 3x − 2y = −4. Find (x, y).",
    choices: ["(2, 3)", "(6, 11)", "(11, 6)", "(3, 5)"],
    answer: "(6, 11)",
    explanation:
      "Substitute the whole expression. Then 3x − 2(2x − 1) = −4 gives −x + 2 = −4. So x = 6 and y = 2(6) − 1 = 11.",
  },
  returnTask: {
    prompt:
      "Use substitution to solve y = 2 − 3x and 4x + 2y = 12. Which ordered pair is the solution?",
    choices: ["(4, −10)", "(14, −4)", "(−4, −10)", "(−4, 14)"],
    answer: "(−4, 14)",
    choicePractice: {
      "(14, −4)": coordinateOrder,
      "(−4, −10)": findY,
      "(4, −10)": checkBothEquations,
    },
    choiceChecks: {
      "(4, −10)": "Substitute 4 and −10 into 4x + 2y. Check the sign of the sum.",
      "(14, −4)":
        "Which variable did you solve for after replacing y? Check where it belongs in the pair.",
      "(−4, −10)": "In 2 − 3(−4), what sign does the product of −3 and −4 have?",
    },
    explanation:
      "Use 4x + 2(2 − 3x) = 12. Then −2x + 4 = 12, so x = −4. Substitution gives y = 2 − 3(−4) = 14. Check that −16 + 28 = 12.",
  },
};

const isolatedPoints = {
  earlierLesson: "Integrated Math 2, Lesson 8.1",
  step: {
    prompt: "A graph has only the points (1, 3) and (4, 9). Is 6 in the range?",
    choices: ["Yes", "No", "There is too little information."],
    answer: "No",
    explanation: "The only outputs are 3 and 9. No point has height 6.",
  },
  retry: {
    prompt: "A graph is the entire line segment from (2, −4) to (7, 6). Is 1 in the range?",
    choices: ["Yes", "No", "Only if 1 is also in the domain."],
    answer: "Yes",
    explanation: "The segment includes every height from −4 to 6. It crosses y = 1.",
  },
};

const rootOutput = {
  earlierLesson: "Integrated Math 2, Lesson 8.1",
  step: {
    prompt: "What is the least possible value of √u for real u ≥ 0?",
    choices: ["−1", "0", "1"],
    answer: "0",
    explanation: "The square root is nonnegative. It equals zero when u = 0.",
  },
  retry: {
    prompt: "What is the least value of √v + 3 for v ≥ 0?",
    choices: ["3", "0", "−3"],
    answer: "3",
    explanation: "At v = 0 the output is 0 + 3. Every positive v gives a larger output.",
  },
};

const remainingBalance = {
  earlierLesson: "Integrated Math 1, Lesson 3.2",
  step: {
    prompt: "A lunch account has B(n) = 14 − 3n dollars after n lunches. Find B(2).",
    choices: ["2", "6", "8"],
    answer: "8",
    explanation: "The two lunches cost 6 dollars. Subtract 6 from 14 to find the balance.",
  },
  retry: {
    prompt: "A card has C(r) = 17 − 4r dollars after r rides. Find C(3).",
    choices: ["12", "5", "3"],
    answer: "5",
    explanation: "The input is 3 rides. The output is 17 − 4 × 3 = 5 dollars.",
  },
};

const equalExpressions = {
  earlierLesson: "Integrated Math 1, Lesson 2.4",
  step: {
    prompt: "Solve 2t + 8 = 5t − 10. What is t?",
    choices: ["6", "2/3", "18"],
    answer: "6",
    explanation:
      "Subtract 2t from both sides to get 8 = 3t − 10. Add 10 to both sides. Then 18 = 3t, so t = 6.",
  },
  retry: {
    prompt: "Solve 7u − 9 = 3u + 7. What is u?",
    choices: ["16", "4", "1/2"],
    answer: "4",
    explanation:
      "Subtract 3u from both sides. Add 9 to both sides to get 4u = 16. Divide by 4 to get u = 4.",
  },
};

const thirdCoordinate = {
  earlierLesson: "This lesson, the third coordinate of a midpoint",
  step: {
    prompt:
      "The endpoints of a segment have z-coordinates −8 and 4. What is the z-coordinate of the midpoint?",
    choices: ["6", "−4", "−2"],
    answer: "−2",
    explanation:
      "Average the signed coordinates. The sum is −4. Half of −4 is −2. On the z-axis, −2 is 6 units from both −8 and 4.",
  },
  retry: {
    prompt: "A segment starts at z = −1 and ends at z = 7. At what value of z is its midpoint?",
    choices: ["3", "4", "6"],
    answer: "3",
    explanation:
      "The change in z is 8. Add half that change to the starting coordinate. This gives −1 + 4 = 3.",
  },
};

const rootDomain = {
  earlierLesson: "This lesson, real domain of a radical",
  step: {
    prompt: "For which real v does √v have a real value?",
    choices: ["v > 0", "v ≥ 0", "All real v"],
    answer: "v ≥ 0",
    explanation: "A real square cannot be negative. Zero works because 0² = 0.",
  },
  retry: {
    prompt: "For which real w does ∛w have a real value?",
    choices: ["All real w", "w ≥ 0", "w > 0"],
    answer: "All real w",
    explanation:
      "A cube can be negative, zero or positive. For example, (−2)³ = −8, so ∛(−8) = −2.",
  },
};

const computeDiscriminant = {
  earlierLesson: "This lesson, calculating the discriminant",
  step: {
    prompt: "For x² − 5x + 8 = 0, find b² − 4ac.",
    choices: ["57", "−7", "−57"],
    answer: "−7",
    explanation:
      "Square the signed coefficient. Subtract 4ac to get (−5)² − 4(1)(8) = 25 − 32 = −7.",
  },
  retry: {
    prompt: "For 2t² + 3t − 4 = 0, find b² − 4ac.",
    choices: ["−23", "23", "41"],
    answer: "41",
    explanation: "Here c = −4. Subtracting the negative product gives 9 − (−32) = 41.",
  },
};

export const lessonChecks: Record<string, LessonCheck[]> = {
  "module-1-lesson-2": [
    {
      title: "Rebuild the whole angle from equal halves",
      savedPracticePath: "prerequisites?pair=448-530",
      earlierLesson: "Integrated Math 1, Lesson 11.1",
      entry: {
        prompt:
          "Ray BD bisects angle ABC. Angle ABD measures (3x + 5)°. Angle DBC measures (5x − 11)°. Find x and the measure of angle ABC.",
        choices: ["x = 8, 29°", "x = 8, 58°", "x = 3, 28°"],
        answer: "x = 8, 58°",
        choicePractice: { "x = 3, 28°": equalExpressions },
        choiceChecks: {
          "x = 8, 29°": "Does 29° measure angle ABD or the entire angle from BA to BC?",
          "x = 3, 28°":
            "Substitute 3 into both expressions. Do the two angles have equal measures?",
        },
        explanation:
          "The bisector makes the two angles equal. Solve 3x + 5 = 5x − 11 to get 16 = 2x, so x = 8. Each half measures 29°. Add both halves to get 58°.",
      },
      step: {
        prompt:
          "Ray PQ bisects angle RPS. Angle RPQ measures 31°. What is the measure of angle RPS?",
        choices: ["62°", "31°", "15.5°"],
        answer: "62°",
        explanation:
          "The bisector makes angle QPS equal to angle RPQ. Add the two measures to get 31° + 31° = 62°.",
      },
      retry: {
        prompt:
          "Ray VM bisects angle UVW. Angle MVW measures 42°. How many degrees are in angle UVW?",
        choices: ["21°", "42°", "84°"],
        answer: "84°",
        explanation: "Angle UVM also measures 42°. The whole angle measures 42° + 42° = 84°.",
      },
      returnTask: {
        prompt:
          "Point I is the incenter of triangle KLM. Angle LKI measures (4x + 3)°. Angle IKM measures (6x − 7)°. Find x and the measure of angle LKM.",
        choices: ["x = 2, 22°", "x = 5, 23°", "x = 5, 46°"],
        answer: "x = 5, 46°",
        choicePractice: { "x = 2, 22°": equalExpressions },
        choiceChecks: {
          "x = 2, 22°":
            "Ray KI bisects the angle. What must you add to both sides of 4x + 3 = 6x − 7 to remove −7?",
          "x = 5, 23°": "Trace the angle from KL to KM. How many angles of 23° do you cross?",
        },
        explanation:
          "The incenter lies on the angle bisector from K. Set 4x + 3 = 6x − 7. Then 10 = 2x, so x = 5. Each part measures 23°. The sum is 46°.",
      },
      confirmation: {
        prompt:
          "The angle bisector from C in triangle CDE meets side DE at F. Angle DCF measures (3x + 7)°. Angle FCE measures (5x − 15)°. Find x and the measure of angle DCE.",
        choices: ["x = 11, 80°", "x = 4, 38°", "x = 11, 40°"],
        answer: "x = 11, 80°",
        explanation:
          "Set 3x + 7 = 5x − 15. This gives 22 = 2x, so x = 11. Both expressions give 40°. The whole angle measures 80°.",
      },
    },
  ],
  "module-4-lesson-3": [
    {
      title: "Find a midpoint in three dimensions",
      savedPracticePath: "prerequisites?pair=445-574",
      earlierLesson: "Integrated Math 1, Lesson 10.7",
      entry: {
        prompt:
          "A segment has endpoints A = (−6, 2, −5) and B = (4, 8, 9). What is the midpoint of AB?",
        choices: ["(−2, 10, 4)", "(−1, 5, 7)", "(−1, 5, 2)"],
        answer: "(−1, 5, 2)",
        choicePractice: { "(−1, 5, 7)": thirdCoordinate },
        choiceChecks: {
          "(−2, 10, 4)":
            "You added each pair of coordinates. What converts each sum to an average?",
          "(−1, 5, 7)": "The change in z is 14. From which z-coordinate do you move 7 units?",
        },
        explanation:
          "Average the two x-coordinates, then the two y-coordinates and the two z-coordinates. The sums are −2, 10 and 4. Divide each by 2 to get (−1, 5, 2).",
      },
      step: {
        prompt: "In the coordinate plane, find the midpoint between (−4, 6) and (10, −2).",
        choices: ["(6, 4)", "(3, 2)", "(7, −4)"],
        answer: "(3, 2)",
        explanation:
          "The average of the x-coordinates is (−4 + 10)/2 = 3. The average of the y-coordinates is (6 − 2)/2 = 2.",
      },
      retry: {
        prompt: "Segment PQ has endpoints P = (2, −10) and Q = (8, −4). Find its midpoint.",
        choices: ["(5, −7)", "(10, −14)", "(3, 3)"],
        answer: "(5, −7)",
        explanation:
          "Average each pair. The x-coordinate is (2 + 8)/2 = 5. The y-coordinate is (−10 − 4)/2 = −7.",
      },
      returnTask: {
        prompt:
          "A box has opposite vertices (3, −8, −12) and (9, 4, −2). Find the midpoint of the diagonal that joins them.",
        choices: ["(6, −2, 5)", "(6, −2, −7)", "(12, −4, −14)"],
        answer: "(6, −2, −7)",
        choicePractice: { "(6, −2, 5)": thirdCoordinate },
        choiceChecks: {
          "(6, −2, 5)": "Both z-coordinates are negative. Can a positive value lie between them?",
          "(12, −4, −14)":
            "The midpoint lies halfway along the diagonal. How do you use the sum of the two x-coordinates?",
        },
        explanation:
          "The x-coordinate is (3 + 9)/2 = 6. The y-coordinate is (−8 + 4)/2 = −2. The z-coordinate is (−12 − 2)/2 = −7.",
      },
      confirmation: {
        prompt:
          "A straight beam runs from (−5, 4, 6) to (2, −8, 12). What are the coordinates of its midpoint?",
        choices: ["(−1.5, −2, 9)", "(−3, −4, 18)", "(3.5, −6, 3)"],
        answer: "(−1.5, −2, 9)",
        explanation:
          "Add matching coordinates to get −3, −4 and 18. Divide each sum by 2. The midpoint is (−1.5, −2, 9).",
      },
    },
  ],
  "module-8-lesson-1": [
    {
      title: "Find the range of a table or graph",
      earlierLesson: "Integrated Math 1, Lesson 3.1",
      entry: {
        prompt:
          "A table lists all the pairs of a function. The pairs are (−4, 5), (0, −3) and (7, 5). What is the range?",
        choices: ["{−4, 0, 7}", "{−3, 5}", "−3 ≤ y ≤ 5"],
        answer: "{−3, 5}",
        choicePractice: { "−3 ≤ y ≤ 5": isolatedPoints },
        choiceChecks: {
          "{−4, 0, 7}": "Which coordinate gives the output of each pair?",
          "−3 ≤ y ≤ 5": "Does any row give an output of 1?",
        },
        explanation: "The outputs are 5, −3 and 5. List 5 once. No other outputs occur.",
      },
      step: {
        prompt: "A relation consists of (3, 7), (6, −1) and (8, 7). Which set lists its outputs?",
        choices: ["{−1, 7}", "{3, 6, 8}", "{−1, 3, 6, 7, 8}"],
        answer: "{−1, 7}",
        explanation:
          "Read the second coordinate of each pair. The two different outputs are 7 and −1.",
      },
      retry: {
        prompt:
          "A mapping has only these arrows. They are −5 → 2, 0 → 2 and 3 → 6. What is the range?",
        choices: ["{−5, 0, 3}", "{2}", "{2, 6}"],
        answer: "{2, 6}",
        explanation: "The arrows end at 2 and 6. Two arrows end at 2, so list it only once.",
      },
      returnTask: {
        prompt:
          "A graph consists of three isolated points at (−1, −2), (3, 4) and (5, −2). What is the range?",
        choices: ["−2 ≤ y ≤ 4", "{−1, 3, 5}", "{−2, 4}"],
        answer: "{−2, 4}",
        choicePractice: { "−2 ≤ y ≤ 4": isolatedPoints },
        choiceChecks: {
          "−2 ≤ y ≤ 4": "Is there a point at every height between the two levels?",
          "{−1, 3, 5}": "Read the height of each point. Which points have the same height?",
        },
        explanation: "The three points have only two heights, −2 and 4. No segment connects them.",
      },
      confirmation: {
        prompt:
          "A graph is the line segment from (−3, 2) to (8, −6). Both endpoints are included. What is the range?",
        choices: ["{−6, 2}", "−6 ≤ y ≤ 2", "−3 ≤ x ≤ 8"],
        answer: "−6 ≤ y ≤ 2",
        explanation: "The segment contains every height from −6 to 2, including both endpoints.",
      },
    },
    {
      title: "Find the domain and range of a square root function",
      earlierLesson: "Integrated Math 1, Lesson 6.1",
      entry: {
        prompt: "What are the real domain and range of y = √(x + 6)?",
        choices: ["x ≥ 6 and y ≥ 0", "x ≥ −6 and y ≤ 0", "x ≥ −6 and y ≥ 0"],
        answer: "x ≥ −6 and y ≥ 0",
        choicePractice: { "x ≥ −6 and y ≤ 0": rootOutput },
        choiceChecks: {
          "x ≥ 6 and y ≥ 0": "Which input makes x + 6 equal to zero?",
          "x ≥ −6 and y ≤ 0": "Try x = 3. What sign does the square root of 9 have?",
        },
        explanation:
          "Solve x + 6 ≥ 0 to get x ≥ −6. At x = −6 the root is zero. It takes every nonnegative value.",
      },
      step: {
        prompt: "Solve x + 8 ≥ 0.",
        choices: ["x ≥ 8", "x ≥ −8", "x < −8"],
        answer: "x ≥ −8",
        explanation: "Subtract 8 from both sides. The sign stays the same. Equality is allowed.",
      },
      retry: {
        prompt: "Which inputs make x − 9 nonnegative?",
        choices: ["x ≥ 9", "x > 9", "x ≥ −9"],
        answer: "x ≥ 9",
        explanation: "Add 9 to both sides of x − 9 ≥ 0. Include 9 because it gives zero.",
      },
      returnTask: {
        prompt: "What are the real domain and range of y = √(x − 4) + 1?",
        choices: ["x ≥ 4 and y ≥ 1", "x ≥ −4 and y ≥ 1", "x ≥ 4 and y ≤ 1"],
        answer: "x ≥ 4 and y ≥ 1",
        choicePractice: { "x ≥ 4 and y ≤ 1": rootOutput },
        choiceChecks: {
          "x ≥ −4 and y ≥ 1": "At x = −4, can you take the real square root of x − 4?",
          "x ≥ 4 and y ≤ 1": "Compare the outputs at x = 4 and x = 8. Which is larger?",
        },
        explanation:
          "The condition x − 4 ≥ 0 gives x ≥ 4. The root takes every value from zero up. Adding 1 gives y ≥ 1.",
      },
      confirmation: {
        prompt: "Find the real domain and range of y = √(x + 3) − 2.",
        choices: ["x ≥ −3 and y ≤ −2", "x ≥ −3 and y ≥ −2", "x ≥ 3 and y ≥ −2"],
        answer: "x ≥ −3 and y ≥ −2",
        explanation:
          "The root requires x + 3 ≥ 0. The least output is −2 at x = −3. All larger outputs occur.",
      },
    },
  ],
  "module-8-lesson-2": [
    {
      title: "Use the context to restrict the domain and range",
      earlierLesson: "Integrated Math 2, Lesson 8.1",
      entry: {
        prompt:
          "A lunch card starts with 15 dollars. Each lunch costs 5 dollars. The balance B(n) = 15 − 5n cannot be negative. Include zero purchases. What are the domain of lunch counts and the range of balances, in that order?",
        choices: [
          "0 ≤ n ≤ 3 and 0 ≤ B ≤ 15 for all real values",
          "{0, 1, 2, 3} and {0, 5, 10, 15}",
          "{0, 1, 2, 3} and {0, 1, 2, 3}",
        ],
        answer: "{0, 1, 2, 3} and {0, 5, 10, 15}",
        choicePractice: { "{0, 1, 2, 3} and {0, 1, 2, 3}": remainingBalance },
        choiceChecks: {
          "0 ≤ n ≤ 3 and 0 ≤ B ≤ 15 for all real values": "Can the number of lunches be 1.5?",
          "{0, 1, 2, 3} and {0, 1, 2, 3}": "Which unit describes the balance after one lunch?",
        },
        explanation:
          "The card pays for at most 3 whole lunches. At counts 0, 1, 2 and 3, the balances are 15, 10, 5 and 0 dollars.",
      },
      step: {
        prompt:
          "A group can buy up to 3 whole tickets. It can buy none. Which counts are possible?",
        choices: ["Any real number from 0 to 3", "1, 2 or 3", "0, 1, 2 or 3"],
        answer: "0, 1, 2 or 3",
        explanation: "Zero tickets are allowed. A count of tickets cannot include a fraction.",
      },
      retry: {
        prompt: "A box holds 5 books. It can be empty. Which numbers of books can it contain?",
        choices: [
          "Whole numbers from 0 to 5",
          "All real numbers from 0 to 5",
          "Whole numbers from 1 to 5",
        ],
        answer: "Whole numbers from 0 to 5",
        explanation:
          "An empty box contains zero books. Add one whole book at a time until the box holds 5.",
      },
      returnTask: {
        prompt:
          "A bus card starts with 10 dollars. Each ride costs 4 dollars. The balance B(r) = 10 − 4r cannot be negative. Include zero rides. What are the domain of ride counts and the range of balances, in that order?",
        choices: [
          "{0, 1, 2} and {0, 4, 8}",
          "0 ≤ r ≤ 2.5 and 0 ≤ B ≤ 10 for all real values",
          "{0, 1, 2} and {2, 6, 10}",
        ],
        answer: "{0, 1, 2} and {2, 6, 10}",
        choicePractice: { "{0, 1, 2} and {0, 4, 8}": remainingBalance },
        choiceChecks: {
          "{0, 1, 2} and {0, 4, 8}": "Do those outputs give the amount spent or the amount left?",
          "0 ≤ r ≤ 2.5 and 0 ≤ B ≤ 10 for all real values":
            "How many complete rides can the card pay for?",
        },
        explanation:
          "Only 0, 1 and 2 rides are possible. The balances are 10, 6 and 2 dollars. A third ride would cost more than 2 dollars.",
      },
      confirmation: {
        prompt:
          "A tank drains continuously from 18 liters to empty at 3 liters per minute. Include the start and finish. What are the domain of time t in minutes and the range of volume V in liters?",
        choices: [
          "0 ≤ t ≤ 6 and 0 ≤ V ≤ 18",
          "Whole minutes from 0 to 6 and only multiples of 3 from 0 to 18 liters",
          "0 ≤ t ≤ 18 and 0 ≤ V ≤ 6",
        ],
        answer: "0 ≤ t ≤ 6 and 0 ≤ V ≤ 18",
        explanation:
          "The tank empties in 18 ÷ 3 = 6 minutes. Time varies continuously. The volume takes every value from 18 liters down to zero.",
      },
    },
  ],
  "module-8-lesson-3": [
    {
      title: "Compare local and absolute extrema",
      savedPracticePath: "prerequisites?pair=41-640",
      earlierLesson: "Integrated Math 1, Lesson 3.5",
      entry: {
        prompt:
          "A graph consists of line segments joining (−5, 9), (−2, −4), (1, 6) and (4, 0) in order. What are the interior local maximum value and the absolute maximum value, in that order?",
        choices: ["9 and 6", "6 and 6", "6 and 9", "1 and −5"],
        answer: "6 and 9",
        choiceChecks: {
          "9 and 6": "Is the point with height 9 an interior turn or an endpoint?",
          "6 and 6": "Compare the peak at x = 1 with the left endpoint. Which is higher?",
          "1 and −5":
            "Do 1 and −5 give horizontal positions or heights? Which coordinate gives a maximum value?",
        },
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
          "Join (−6, 7), (−3, −4), (0, 5) and (3, 2) in order with line segments. Which point is an interior local minimum?",
        choices: ["(0, 5)", "(−4, −3)", "(−3, −4)", "(3, 2)"],
        answer: "(−3, −4)",
        explanation:
          "The graph falls to (−3, −4) and then rises to (0, 5). Nearby points on both sides have greater heights. The input is −3 and the output is −4.",
      },
      confirmation: {
        prompt:
          "Join (−7, 1), (−3, 8), (2, −6) and (6, 11) in order with line segments. Give the interior local maximum value first and the absolute maximum value second.",
        choices: ["−3 and 6", "11 and 8", "8 and 11"],
        answer: "8 and 11",
        explanation:
          "At x = −3 the graph turns from rising to falling. Its value is 8. The right endpoint has the greatest value, 11. Compare heights, not inputs.",
      },
      returnTask: {
        prompt:
          "Join (−6, −9), (−2, 4), (2, −5) and (5, 3) in order with line segments. Give the coordinates of the interior local minimum first and the absolute minimum second.",
        choices: [
          "(2, −5) and (−6, −9)",
          "(−6, −9) and (2, −5)",
          "(2, −5) and (2, −5)",
          "(−5, 2) and (−9, −6)",
        ],
        answer: "(2, −5) and (−6, −9)",
        choiceChecks: {
          "(−6, −9) and (2, −5)":
            "Can the left endpoint be the interior turn where the graph starts to rise?",
          "(2, −5) and (2, −5)": "Compare the height at x = 2 with the height at the far left.",
          "(−5, 2) and (−9, −6)": "In each ordered pair, which coordinate gives the height?",
        },
        explanation:
          "The graph falls to (2, −5) and then rises. This gives the interior local minimum. The left endpoint (−6, −9) gives the absolute minimum because −9 is the lowest height.",
      },
    },
  ],
  "module-8-lesson-7": [
    {
      title: "Map a point after a shift and a change of scale",
      earlierLesson: "Integrated Math 1, Lesson 13.2",
      entry: {
        prompt:
          "The graph of f contains (2, 4). Which point corresponds to it on y = −3f(x + 5) + 2?",
        choices: ["(7, −10)", "(−3, 14)", "(−3, −10)", "(−3, −18)"],
        answer: "(−3, −10)",
        choicePractice: { "(−3, 14)": outputSign, "(−3, −18)": outputOrder },
        choiceChecks: {
          "(7, −10)": "Which new x makes x + 5 equal the original input 2?",
          "(−3, 14)":
            "Which side of the x-axis contains the point after multiplying its height by −3?",
          "(−3, −18)": "Does the factor −3 multiply the added 2?",
        },
        explanation: "Solve x + 5 = 2 to get x = −3. The new height is −3 × 4 + 2 = −10.",
      },
      step: {
        prompt: "A graph moves left 9 units and up 8 units. Where does (7, −3) move?",
        choices: ["(16, 5)", "(−2, −11)", "(−2, 5)"],
        answer: "(−2, 5)",
        explanation: "Subtract 9 from the first coordinate. Add 8 to the second coordinate.",
      },
      retry: {
        prompt: "Move (−8, 4) right 6 units and down 7 units. Find the new point.",
        choices: ["(−2, −3)", "(−14, −3)", "(−2, 11)"],
        answer: "(−2, −3)",
        explanation: "The new coordinates are −8 + 6 = −2 and 4 − 7 = −3.",
      },
      returnTask: {
        prompt:
          "The graph of f contains (−1, −5). Which point corresponds to it on y = −2f(x − 4) − 3?",
        choices: ["(3, −13)", "(3, 7)", "(−5, 7)", "(3, 16)"],
        answer: "(3, 7)",
        choicePractice: { "(3, −13)": outputSign, "(3, 16)": outputOrder },
        choiceChecks: {
          "(−5, 7)": "Set x − 4 equal to −1. Which way does the point move?",
          "(3, −13)": "What sign results when you multiply −5 by −2?",
          "(3, 16)": "Which operation comes last when you evaluate −2f(x − 4) − 3?",
        },
        explanation: "Solve x − 4 = −1 to get x = 3. The new height is −2 × (−5) − 3 = 7.",
      },
      confirmation: {
        prompt:
          "The graph of f contains (8, −6). Which point corresponds to it on y = 0.5f(x + 3) − 5?",
        choices: ["(11, −8)", "(5, −17)", "(5, −8)", "(5, −5.5)"],
        answer: "(5, −8)",
        explanation: "Solve x + 3 = 8. The input is 5. Halve −6 and subtract 5 to get −8.",
      },
    },
  ],
  "module-9-lesson-1": [
    {
      title: "Solve and graph a linear inequality",
      savedPracticePath: "prerequisites?pair=173-652",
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
        choicePractice: { "Closed circle at −4, shade left": reverseSign },
        choiceChecks: {
          "Closed circle at −4, shade left":
            "After subtracting 3, what happens to the inequality sign when you divide by −4?",
          "Open circle at −4, shade right":
            "Substitute −4 for x. Does the symbol ≤ allow equality?",
          "Open circle at −4, shade left":
            "Test −4 and a point to its right, such as 0. Does the graph include each value that works?",
        },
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
      confirmation: {
        prompt: "Which number line gives the solution of 8 − 5x ≥ 23?",
        choices: [
          "Closed circle at −3, shade left",
          "Open circle at −3, shade left",
          "Closed circle at −3, shade right",
          "Closed circle at 3, shade right",
        ],
        answer: "Closed circle at −3, shade left",
        explanation:
          "Subtract 8 to get −5x ≥ 15. Divide by −5 and reverse the sign to get x ≤ −3. Include −3 and shade smaller numbers.",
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
        choicePractice: { "Open circle at 6, shade right": reverseSign },
        choiceChecks: {
          "Open circle at 6, shade right":
            "Test 7 in the original inequality. Does the shaded side contain values that fail?",
          "Closed circle at 6, shade left":
            "At x = 6, compare the two sides. Does > allow them to be equal?",
          "Closed circle at 6, shade right":
            "Try x = 6 and x = 5. Check the circle and the shaded side separately.",
        },
        explanation:
          "Subtract 5 to get −3x > −18. Divide by −3 and reverse the inequality to get x < 6. Exclude 6 with an open circle and shade left.",
      },
    },
  ],
  "module-9-lesson-2": [
    {
      title: "Use a tolerance to find all acceptable measurements",
      earlierLesson: "Integrated Math 1, Lesson 6.4",
      entry: {
        prompt:
          "A disk diameter d can differ from 12.5 mm by at most 0.3 mm. Which set gives all acceptable diameters in millimeters?",
        choices: ["12.2 or 12.8 only", "12.2 < d < 12.8", "12.2 ≤ d ≤ 12.8", "11.9 ≤ d ≤ 13.1"],
        answer: "12.2 ≤ d ≤ 12.8",
        choicePractice: {
          "12.2 < d < 12.8": toleranceEndpoints,
          "11.9 ≤ d ≤ 13.1": toleranceDistance,
        },
        choiceChecks: {
          "12.2 or 12.8 only": "Does a diameter of 12.5 mm satisfy the condition?",
          "12.2 < d < 12.8":
            "The diameter is 12.8 mm. Does “at most” allow an error of exactly 0.3 mm?",
          "11.9 ≤ d ≤ 13.1": "Find the distance from 13.1 to 12.5. Does it exceed 0.3 mm?",
        },
        explanation:
          "Use |d − 12.5| ≤ 0.3. Subtract and add 0.3 to get 12.2 and 12.8. Include both endpoints and all values between them.",
      },
      step: {
        prompt: "Does x = 6 satisfy |x − 8| ≤ 5?",
        choices: [
          "No. The distance must equal 5.",
          "Yes. The distance is 2.",
          "No. The distance is 14.",
        ],
        answer: "Yes. The distance is 2.",
        explanation: "The distance from 6 to 8 is 2. A distance of 2 is less than 5.",
      },
      retry: {
        prompt: "Does x = 9 satisfy the equation |x − 10| = 3?",
        choices: [
          "Yes. The distance is less than 3.",
          "No. The distance is 19.",
          "No. The distance is 1.",
        ],
        answer: "No. The distance is 1.",
        explanation:
          "The distance from 9 to 10 is 1. The equation requires a distance of exactly 3.",
      },
      returnTask: {
        prompt:
          "A packet has a target mass of 20.4 g. The tolerance is 0.6 g in either direction. Which set gives all acceptable masses m in grams?",
        choices: ["19.8 ≤ m ≤ 21", "19.2 ≤ m ≤ 21.6", "19.8 or 21 only", "19.8 < m < 21"],
        answer: "19.8 ≤ m ≤ 21",
        choicePractice: {
          "19.8 < m < 21": toleranceEndpoints,
          "19.2 ≤ m ≤ 21.6": toleranceDistance,
        },
        choiceChecks: {
          "19.8 or 21 only":
            "What is the error at the target mass of 20.4 g? Is this error allowed?",
          "19.8 < m < 21":
            "A mass of 19.8 g is 0.6 g below the target. Does the tolerance include that mass?",
          "19.2 ≤ m ≤ 21.6":
            "How far below the target is 19.2 g? Compare this distance with 0.6 g.",
        },
        explanation:
          "Use |m − 20.4| ≤ 0.6. The two limits are 20.4 − 0.6 = 19.8 and 20.4 + 0.6 = 21. Include both limits and the masses between them.",
      },
      confirmation: {
        prompt:
          "A length L in centimeters must be from 31 through 37, including both limits. Which model gives this set?",
        choices: ["|L − 34| = 3", "|L − 34| < 3", "|L − 34| ≤ 6", "|L − 34| ≤ 3"],
        answer: "|L − 34| ≤ 3",
        explanation:
          "The midpoint is (31 + 37)/2 = 34. Each endpoint is 3 cm from 34. Use ≤ to include the endpoints and the interior.",
      },
    },
  ],
  "module-9-lesson-4": [
    {
      title: "Find the intersection of two lines",
      savedPracticePath: "prerequisites?pair=230-655",
      earlierLesson: "Integrated Math 1, Lesson 7.1",
      entry: {
        prompt:
          "Graph the line through (0, −2) and (2, 2). On the same grid, graph the line through (0, 7) and (5, 2). Which point solves the system?",
        choices: ["(3, 4)", "(4, 3)", "(2, 2)", "(5, 2)"],
        answer: "(3, 4)",
        choicePractice: { "(2, 2)": testPoint, "(5, 2)": testPoint },
        choiceChecks: {
          "(4, 3)": "At the crossing, which number do you read on the horizontal axis first?",
          "(2, 2)":
            "Trace the second line from (0, 7) to x = 2. Does it pass through the chosen point?",
          "(5, 2)": "Extend the first line to x = 5 using its slope. Compare its height with 2.",
        },
        explanation:
          "The first line rises 2 units per unit to the right. The second falls 1. They cross at (3, 4). At x = 3, both 2x − 2 and 7 − x give 4.",
      },
      step: {
        prompt:
          "On a grid, draw the line through (−6, 1) and (−2, 5). Draw the line through (−6, 5) and (−2, 1). Read the ordered pair where the lines cross.",
        choices: ["(4, 3)", "(3, −4)", "(−4, −3)", "(−4, 3)"],
        answer: "(−4, 3)",
        explanation:
          "The first line rises one unit for each unit to the right. The second falls one unit. At x = −4, both lines reach y = 3. Read x first to get (−4, 3).",
      },
      retry: {
        prompt:
          "Draw two lines on one grid. One passes through (0, −5) and (5, −5). The other passes through (0, −7) and (5, −2). Which ordered pair gives their crossing?",
        choices: ["(−5, 2)", "(2, −5)", "(2, 5)", "(−2, 5)"],
        answer: "(2, −5)",
        explanation:
          "The horizontal line has y = −5. The second line rises from (0, −7) by one unit per unit to the right. It reaches y = −5 at x = 2. The lines cross at (2, −5).",
      },
      confirmation: {
        prompt: "Graph y = 2x + 9 and y = 3 − x. At which point do the lines meet?",
        choices: ["(2, 5)", "(−2, 5)", "(5, −2)", "(−3, 3)"],
        answer: "(−2, 5)",
        explanation:
          "Plot (0, 9) and (−2, 5) for the first line. Plot (0, 3) and (−2, 5) for the second. Both outputs equal 5 when x = −2.",
      },
      returnTask: {
        prompt: "Graph y = x − 2 and y = −2x + 10 on the same grid. Which point solves the system?",
        choices: ["(2, 4)", "(0, −2)", "(4, 2)", "(5, 0)"],
        answer: "(4, 2)",
        choicePractice: { "(0, −2)": testPoint, "(5, 0)": testPoint },
        choiceChecks: {
          "(2, 4)":
            "Use the first coordinate as x. Does subtracting 2 from it give the second coordinate?",
          "(0, −2)":
            "Find both y-intercepts. Does the second line also cross the vertical axis at −2?",
          "(5, 0)":
            "Set y = 0 in the first equation. Does its x-intercept match the one on the second line?",
        },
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
        choicePractice: {
          "3 and 2. (1, 2)": coordinates,
          "2 and 3. (2, 1)": multipliers,
          "2 and 3. (1, 2)": multipliers,
        },
        choiceChecks: {
          "2 and 3. (2, 1)": "Multiply 2y by 2 and −3y by 3. Do their coefficients add to zero?",
          "3 and 2. (1, 2)": "Substitute x = 1 and y = 2 into 3x + 2y. Compare the result with 8.",
          "2 and 3. (1, 2)":
            "Add the proposed multiples. Does y disappear? Then check (1, 2) in the second equation.",
        },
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
      confirmation: {
        prompt:
          "Solve 2x + 4y = 4 and 5x − 6y = 26. Eliminate y by addition. Choose the least positive integer multipliers in equation order and the solution (x, y).",
        choices: ["2 and 3. (4, −1)", "3 and 2. (−1, 4)", "3 and 2. (4, 1)", "3 and 2. (4, −1)"],
        answer: "3 and 2. (4, −1)",
        explanation:
          "Multiply the first equation by 3 and the second by 2. The y terms are 12y and −12y. Addition gives 16x = 64. Then x = 4 and 8 + 4y = 4 gives y = −1.",
      },
      returnTask: {
        prompt:
          "Solve 4x + 3y = 2 and 3x + 2y = 1. Eliminate y by subtraction. Choose the least positive integer multipliers in equation order and the solution (x, y).",
        choices: ["2 and 3. (−1, 2)", "3 and 2. (−1, 2)", "3 and 2. (1, −1)", "2 and 3. (1, −1)"],
        answer: "2 and 3. (−1, 2)",
        choicePractice: {
          "2 and 3. (1, −1)": coordinates,
          "3 and 2. (−1, 2)": multipliers,
          "3 and 2. (1, −1)": multipliers,
        },
        choiceChecks: {
          "3 and 2. (−1, 2)":
            "Compare 3 times the first y-coefficient with 2 times the second. Would subtraction cancel y?",
          "3 and 2. (1, −1)":
            "Subtract the proposed multiples. Does either variable cancel? Test the proposed pair in 4x + 3y = 2.",
          "2 and 3. (1, −1)":
            "Subtract the scaled equations in the same order on both sides. What sign does x have?",
        },
        explanation:
          "Multiply the first equation by 2 and the second by 3. This gives 8x + 6y = 4 and 9x + 6y = 3. Subtract the second equation from the first to get −x = 1. Then x = −1 and −4 + 3y = 2 gives y = 2. Check that −3 + 4 = 1.",
      },
    },
  ],
  "module-9-lesson-6": [
    {
      title: "Test a point in a system of inequalities",
      savedPracticePath: "prerequisites?pair=218-658",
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
        choiceChecks: {
          "No. Only the first inequality holds.":
            "Compare the symbols > and ≤. Which one includes a point on its boundary?",
          "No. Neither inequality holds.":
            "Compute 2 + (−1). Does the result satisfy the second inequality at its boundary?",
          "Yes. Both inequalities hold.":
            "Compare −1 with 2(2) − 5. Is equality enough for the strict inequality?",
        },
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
      confirmation: {
        prompt: "Does (3, −2) satisfy both x − 2y ≥ 7 and x + y > 1?",
        choices: [
          "Yes. Both inequalities hold.",
          "No. Neither inequality holds.",
          "No. Only the first inequality holds.",
          "No. Only the second inequality holds.",
        ],
        answer: "No. Only the first inequality holds.",
        explanation:
          "The first left side is 3 − 2(−2) = 7, which meets the inclusive bound. The second is 3 + (−2) = 1. The strict inequality excludes 1.",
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
        choiceChecks: {
          "No. Only the second inequality holds.":
            "Compare 3(−2) + 3 with −3. Does the symbol ≥ include the boundary?",
          "No. Neither inequality holds.":
            "Check equality in the first inequality. Then evaluate the subtraction in 3 − (−2).",
          "No. Only the first inequality holds.":
            "Rewrite 3 − (−2) as an addition. How does that result compare with 6?",
        },
        explanation:
          "The first test gives 3(−2) + 3 = −3, and ≥ permits equality. The second gives 3 − (−2) = 5, which is less than 6. Both inequalities hold.",
      },
    },
  ],
  "module-9-lesson-9": [
    {
      title: "Classify the solutions of an absolute value inequality",
      savedPracticePath: "prerequisites?pair=205-667",
      earlierLesson: "Integrated Math 1, Lesson 6.4",
      entry: {
        prompt: "Which real numbers solve 2|x + 3| + 5 ≤ 1?",
        choices: ["−5 ≤ x ≤ −1", "All real numbers", "x ≤ −5 or x ≥ −1", "No real numbers"],
        answer: "No real numbers",
        choiceChecks: {
          "−5 ≤ x ≤ −1":
            "Try the midpoint −3 in the original inequality. How small can the left side get?",
          "All real numbers":
            "Try a value far from −3, such as 10. Does it satisfy the proposed rule?",
          "x ≤ −5 or x ≥ −1":
            "Check x = −5 in the original inequality. Can an absolute value be negative?",
        },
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
      confirmation: {
        prompt:
          "Solve 7 − 3|x + 8| ≥ 1, 7 − 3|x + 8| ≥ 13 and 7 − 3|x + 8| = 13 separately. Which solution sets are correct, in order?",
        choices: [
          "−10 ≤ x ≤ −6, then all real numbers, then no real numbers",
          "−10 ≤ x ≤ −6, then no real numbers, then −10 and −6",
          "−10 ≤ x ≤ −6, then no real numbers for either remaining condition",
          "x ≤ −10 or x ≥ −6, then no real numbers for either remaining condition",
        ],
        answer: "−10 ≤ x ≤ −6, then no real numbers for either remaining condition",
        explanation:
          "Subtract 7 and divide by −3. Reverse each inequality. The first gives |x + 8| ≤ 2, so −10 ≤ x ≤ −6. The other conditions give |x + 8| ≤ −2 and |x + 8| = −2. Both are impossible because an absolute value cannot be negative.",
      },
      returnTask: {
        prompt:
          "Solve 6 − 2|x − 4| < 10 and 6 − 2|x − 4| = 10 separately. Which solution sets are correct, in order?",
        choices: [
          "x < 2 or x > 6, then no real numbers",
          "No real numbers for either",
          "All real numbers, then no real numbers",
          "All real numbers, then 2 and 6",
        ],
        answer: "All real numbers, then no real numbers",
        choiceChecks: {
          "x < 2 or x > 6, then no real numbers":
            "Test x = 4 in the inequality. Does the solution include the center?",
          "No real numbers for either":
            "At x = 4 the absolute value is zero. Compare the remaining expression with 10.",
          "All real numbers, then 2 and 6":
            "Substitute 2 in the equation. Can subtracting twice a distance from 6 give 10?",
        },
        explanation:
          "Subtract 6 and divide by −2. Reverse the inequality to get |x − 4| > −2. Every real number works. The equation gives |x − 4| = −2. No real number works because a distance cannot be negative.",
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
        choiceChecks: {
          "6m¹³":
            "Cancel matching factors of m above and below the fraction bar. Should the exponents add?",
          "15m³": "Check the numerical factors alone. What operation connects 18 and 3?",
          "6/m³":
            "After canceling five factors of m, which side of the fraction bar still has factors of m?",
        },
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
      confirmation: {
        prompt: "For r ≠ 0, simplify 45r⁴ ÷ (9r⁷). Use positive exponents.",
        choices: ["5r³", "5/r³", "1/(5r³)", "5/r¹¹"],
        answer: "5/r³",
        explanation:
          "Divide the coefficients to get 5. Subtract the exponents in order. Since 4 − 7 = −3, the result is 5r⁻³ = 5/r³.",
      },
      returnTask: {
        prompt: "For p ≠ 0, simplify 28p³ ÷ (7p⁵). Use positive exponents.",
        choices: ["4p²", "4p⁸", "21/p²", "4/p²"],
        answer: "4/p²",
        choiceChecks: {
          "4p²":
            "Cross out three factors of p in each part of the fraction. Where do the remaining factors belong?",
          "4p⁸": "Write p³ over p⁵. Does a quotient use the same exponent rule as a product?",
          "21/p²": "Evaluate the numerical quotient 28 ÷ 7 before simplifying the powers.",
        },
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
        choicePractice: {
          "−6x² + 12x − 15": multiplyPowers,
          "−6x³ − 12x² − 15x": signedCoefficients,
        },
        choiceChecks: {
          "−6x³ − 12x² − 15x":
            "Check the sign of the product (−3x)(−4x). How many negative factors does it contain?",
          "−6x² + 12x − 15": "Track the x in −3x. What power of x results when it multiplies x²?",
          "−6x³ − 4x + 5": "Write a separate product of −3x with each of the last two terms.",
        },
        explanation:
          "Multiply every term by −3x. The coefficients are −6, 12 and −15. Multiplication by x increases each exponent by 1, giving −6x³ + 12x² − 15x.",
      },
      step: {
        prompt: "Distribute and combine like terms in −½(8t − 6) + t. What is the result?",
        choices: ["−3t − 3", "−5t + 3", "−3t − 6", "−3t + 3"],
        answer: "−3t + 3",
        explanation:
          "Multiply both terms by −½. The products are −4t and +3. Combine −4t + t to get −3t. The result is −3t + 3.",
      },
      retry: {
        prompt: "Distribute and combine like terms in −⅔(15m + 12) + 3m. What is the result?",
        choices: ["−7m + 8", "−7m − 8", "−13m − 8", "−7m + 12"],
        answer: "−7m − 8",
        explanation:
          "Divide 15m and 12 by 3. Multiply each result by −2 to get −10m and −8. Combine −10m + 3m to get −7m. The result is −7m − 8.",
      },
      confirmation: {
        prompt: "Expand −5a³(2a² − 3a + 4) + 4a⁴. Combine like terms.",
        choices: [
          "−10a⁵ − 11a⁴ − 20a³",
          "−10a⁶ + 19a⁴ − 20a³",
          "−10a⁵ + 19a⁴ − 20a³",
          "−10a⁵ + 15a⁴ − 20a³",
        ],
        answer: "−10a⁵ + 19a⁴ − 20a³",
        explanation:
          "Multiply each term in parentheses by −5a³. Add the exponents in each product to get −10a⁵ + 15a⁴ − 20a³. Combine 15a⁴ and 4a⁴ to get 19a⁴.",
      },
      returnTask: {
        prompt: "Expand −2t²(4t² + 3t − 6). Which polynomial is the product?",
        choices: ["−8t⁴ − 6t³ − 12t²", "−8t⁴ − 6t² + 12", "−8t⁴ − 6t³ + 12t²", "−8t⁴ + 3t − 6"],
        answer: "−8t⁴ − 6t³ + 12t²",
        choicePractice: {
          "−8t⁴ − 6t² + 12": multiplyPowers,
          "−8t⁴ − 6t³ − 12t²": signedCoefficients,
        },
        choiceChecks: {
          "−8t⁴ − 6t³ − 12t²":
            "Look at the last product, (−2t²)(−6). What sign should its coefficient have?",
          "−8t⁴ − 6t² + 12":
            "Count the factors of t in t² times t. Then check what happens to t² times a constant.",
          "−8t⁴ + 3t − 6": "Which factor must multiply both 3t and −6 as well as 4t²?",
        },
        explanation:
          "Multiply the coefficients by −2 to get −8, −6 and 12. Add 2 to the exponents 2, 1 and 0. The product is −8t⁴ − 6t³ + 12t².",
      },
    },
    {
      title: "Solve a polynomial equation by expanding the product",
      savedPracticePath: "prerequisites?pair=954-960",
      earlierLesson: "This lesson, multiplication by a monomial",
      entry: {
        prompt: "Solve x(3x + 4) − 6 = 3x² + 14. What is x?",
        choices: ["2", "−5", "5", "20"],
        answer: "5",
        choiceChecks: {
          "2": "After the squared terms cancel, test x = 2 in the remaining equation. Do both sides agree?",
          "20": "After adding 6 to both sides, does 20 represent x or a multiple of x?",
          "−5": "Check the sign of the term from x times 4. What sign must x have to make that term positive?",
        },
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
      confirmation: {
        prompt: "Expand the product and solve x(6x + 7) − 11 = 6x² + 38. Find x.",
        choices: ["7", "−7", "27/7", "49"],
        answer: "7",
        explanation:
          "Expand to get 6x² + 7x − 11 = 6x² + 38. Subtract 6x² from both sides and add 11. Then 7x = 49 and x = 7.",
      },
      returnTask: {
        prompt: "Solve y(4y − 5) + 3 = 4y² + 18. What is y?",
        choices: ["3", "−3", "−15", "15"],
        answer: "−3",
        choiceChecks: {
          "3": "When y is positive, can the term −5y equal the positive difference 18 − 3?",
          "15": "Does the difference 18 − 3 give y itself or the product −5y?",
          "−15":
            "Write the equation after removing 4y² and 3 from both sides. What coefficient still multiplies y?",
        },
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
        choiceChecks: {
          "2": "After canceling the squares, which operation removes the term −8 from the left side?",
          "4": "Does 9 − 5 give the value of u or its coefficient?",
          "−6": "Move the variable terms to the left and the constants to the right. Compare the signs on both sides.",
        },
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
      confirmation: {
        prompt: "Solve y(3y + 2) + 8 = 3y² + 7y − 17. Find y.",
        choices: ["−5", "5", "25/9", "9/5"],
        answer: "5",
        explanation:
          "Both sides have 3y² after expansion. Subtract it to get 2y + 8 = 7y − 17. Subtract 2y and add 17. Then 25 = 5y, so y = 5.",
      },
      returnTask: {
        prompt: "Solve v(5v − 4) + 7 = 5v² + 2v + 31. What is v?",
        choices: ["4", "−12", "12", "−4"],
        answer: "−4",
        choiceChecks: {
          "4": "Subtract 2v from both sides. Then subtract 7 from both sides. Do the coefficient of v and the constant have the same sign?",
          "12": "Substitute 12 after canceling the squared terms. Does the left side reach the right side?",
          "−12":
            "Combine the two linear terms on one side. Which coefficient must divide the difference 31 − 7?",
        },
        explanation:
          "Expand the product and subtract 5v² from both sides. This gives −4v + 7 = 2v + 31. Subtract 2v and then 7 to get −6v = 24. Divide by −6 to get v = −4.",
      },
    },
  ],
  "module-11-lesson-3": [
    {
      title: "Multiply two polynomials and combine like terms",
      savedPracticePath: "prerequisites?pair=8-690",
      earlierLesson: "Integrated Math 1, Lesson 1.4",
      entry: {
        prompt: "Expand (3x − 4)(2x + 5). Show all four products. Then combine like terms.",
        choices: ["6x² + 23x − 20", "6x² + 7x − 20", "6x² + 15x − 20", "6x² + 7x + 20"],
        answer: "6x² + 7x − 20",
        choiceChecks: {
          "6x² + 23x − 20": "What sign does the product of −4 and 2x have?",
          "6x² + 15x − 20": "You have the product of 3x and 5. Which other product contains one x?",
          "6x² + 7x + 20": "Multiply the two constants. How many negative factors are there?",
        },
        explanation:
          "Distribute 3x and then −4. The four products give 6x² + 15x − 8x − 20. Combine 15x and −8x to get 6x² + 7x − 20.",
      },
      step: {
        prompt: "Distribute and combine like terms in −3(2t − 5) + 8t.",
        choices: ["2t − 15", "−14t + 15", "2t + 15", "2t − 5"],
        answer: "2t + 15",
        explanation:
          "Multiply each term by −3. The products are −6t and +15. Add 8t to −6t to get 2t. The result is 2t + 15.",
      },
      retry: {
        prompt: "Distribute and combine like terms in 5m − 2(4m + 7).",
        choices: ["−3m − 14", "−3m + 14", "13m − 14", "−3m + 7"],
        answer: "−3m − 14",
        explanation:
          "Multiply 4m and 7 by −2 to get −8m and −14. Combine 5m and −8m. The result is −3m − 14.",
      },
      returnTask: {
        prompt: "Expand (x − 3)(2x² + 5x − 4). Show all six products. Then combine like terms.",
        choices: [
          "2x³ + 11x² − 19x + 12",
          "2x³ − x² − 4x + 12",
          "2x³ − x² − 19x − 12",
          "2x³ − x² − 19x + 12",
        ],
        answer: "2x³ − x² − 19x + 12",
        choiceChecks: {
          "2x³ + 11x² − 19x + 12":
            "Compare the signs of x times 5x and −3 times 2x². Do the two coefficients have the same sign?",
          "2x³ − x² − 4x + 12":
            "Which term from the product of −3 and the trinomial combines with −4x?",
          "2x³ − x² − 19x − 12": "Check the sign of the product of −3 and −4.",
        },
        explanation:
          "Multiply by x to get 2x³ + 5x² − 4x. Multiply by −3 to get −6x² − 15x + 12. Add terms with the same power to get 2x³ − x² − 19x + 12.",
      },
      confirmation: {
        prompt: "Expand (2y + 3)(y² − 4y + 5). Show the products and combine like terms.",
        choices: [
          "2y³ − 5y² + 22y + 15",
          "2y³ − 5y² − 2y + 15",
          "2y³ − 8y² − 2y + 15",
          "2y³ − 11y² − 2y + 15",
        ],
        answer: "2y³ − 5y² − 2y + 15",
        explanation:
          "Multiply by 2y to get 2y³ − 8y² + 10y. Multiply by 3 to get 3y² − 12y + 15. Add the two polynomials to get 2y³ − 5y² − 2y + 15.",
      },
    },
  ],
  "module-11-lesson-6": [
    {
      title: "Factor a quadratic trinomial by grouping",
      savedPracticePath: "prerequisites?pair=955-956",
      earlierLesson: "Integrated Math 2, Lesson 11.5",
      entry: {
        prompt:
          "Split 7x into 9x − 2x. Which factors result when you group the terms of 6x² + 7x − 3?",
        choices: ["(3x + 1)(2x − 3)", "(3x − 1)(2x + 3)", "(3x + 1)(2x + 3)", "(6x − 1)(x + 3)"],
        answer: "(3x − 1)(2x + 3)",
        choicePractice: { "(3x + 1)(2x + 3)": constantTerm },
        choiceChecks: {
          "(3x + 1)(2x − 3)":
            "Add the two cross products −9x and 2x. Does the sign match the middle term?",
          "(3x + 1)(2x + 3)":
            "Multiply the constant terms. Does their product match the sign of −3?",
          "(6x − 1)(x + 3)": "Compare the cross product (6x)(3) with the 9x in the given split.",
        },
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
      confirmation: {
        prompt: "Factor 8x² − 14x − 15 by grouping. Which product is correct?",
        choices: ["(4x − 3)(2x + 5)", "(4x + 5)(2x − 3)", "(4x + 3)(2x − 5)", "(8x + 3)(x − 5)"],
        answer: "(4x + 3)(2x − 5)",
        explanation:
          "Split −14x into −20x + 6x. Group to obtain 4x(2x − 5) + 3(2x − 5). Both groups have the factor 2x − 5.",
      },
      returnTask: {
        prompt: "Which product gives the factorization of 6x² − 13x + 5 by grouping?",
        choices: ["(3x + 5)(2x + 1)", "(3x − 1)(2x − 5)", "(3x − 5)(2x + 1)", "(3x − 5)(2x − 1)"],
        answer: "(3x − 5)(2x − 1)",
        choicePractice: { "(3x − 5)(2x + 1)": constantTerm },
        choiceChecks: {
          "(3x + 5)(2x + 1)":
            "What sign do the two cross products have? Compare their sum with −13x.",
          "(3x − 1)(2x − 5)": "Expand just the middle terms. Do −15x and −2x combine to give −13x?",
          "(3x − 5)(2x + 1)":
            "Check the product of −5 and 1 against the constant term in the trinomial.",
        },
        explanation:
          "The coefficients −3 and −10 have sum −13 and product 30. Split the middle term to get 6x² − 3x − 10x + 5. Group the terms to get 3x(2x − 1) − 5(2x − 1). The common binomial gives (3x − 5)(2x − 1).",
      },
    },
  ],
  "module-7-lesson-6": [
    {
      title: "Find the probability of either event or both",
      savedPracticePath: "prerequisites?pair=1012-630",
      earlierLesson: "Integrated Math 2, Lesson 7.2",
      entry: {
        prompt:
          "Of 20 cards, 8 are red, 10 show a star and 3 are red with a star. Choose one card at random with equal chances. What is the probability that it is red or shows a star or both?",
        choices: ["9/10", "1/5", "3/4"],
        answer: "3/4",
        choicePractice: { "9/10": overlap },
        choiceChecks: {
          "9/10":
            "Draw two circles for red cards and cards with stars. Which cards did 8 + 10 count twice?",
          "1/5":
            "If you multiply the two fractions, do you include cards that are red without a star?",
        },
        explanation:
          "Count each red card with a star once. The number of favorable cards is 8 + 10 − 3 = 15. The probability is 15/20 = 3/4.",
      },
      step: {
        prompt:
          "A bag holds 2 blue, 3 green and 5 white beads. Each bead has one color. Draw one bead at random with equal chances. What is the probability of blue or green?",
        choices: ["3/50", "1/2", "1/5"],
        answer: "1/2",
        explanation:
          "Either color qualifies. No bead has both colors. Add the counts to get 2 + 3 = 5 favorable beads out of 10.",
      },
      retry: {
        prompt:
          "A fair spinner has 8 equal sections. Two show a moon, three show a sun and three show a cloud. What is the probability of a moon or a sun on one spin?",
        choices: ["5/8", "3/32", "3/8"],
        answer: "5/8",
        explanation: "A moon and a sun occupy separate sections. Add 2/8 and 3/8 to get 5/8.",
      },
      confirmation: {
        prompt:
          "A box holds 30 tokens. Of these, 14 are numbered, 13 are gold and 7 are both. Draw one token at random with equal chances. What is the probability that it is numbered or gold or both?",
        choices: ["9/10", "2/3", "7/30"],
        answer: "2/3",
        explanation:
          "All 14 numbered tokens qualify. Add the 13 − 7 = 6 gold tokens without numbers. The probability is 20/30 = 2/3.",
      },
      returnTask: {
        prompt:
          "A basket holds 24 apples. Twelve are red, 8 are large and 5 are both red and large. Choose one apple at random with equal chances. What is the probability that it is red or large or both?",
        choices: ["5/8", "5/6", "1/6"],
        answer: "5/8",
        choicePractice: { "5/6": overlap },
        choiceChecks: {
          "5/6":
            "The two counts include each large red apple twice. How many extra counts does that give?",
          "1/6":
            "Before you multiply, check the event. Does a small red apple qualify? Does a large green apple qualify?",
        },
        explanation:
          "The 12 red apples already include 5 large apples. Add only the other 3 large apples. The probability is 15/24 = 5/8.",
      },
    },
  ],
  "module-7-lesson-7": [
    {
      title: "Find the group that sets the denominator",
      savedPracticePath: "prerequisites?pair=634-631",
      earlierLesson: "Integrated Math 2, Lesson 7.7",
      entry: {
        prompt:
          "Of 40 people, 20 swim, 18 run and 12 do both. Draw a Venn diagram. Choose one person at random. Given that the person swims, what is the probability that the person runs?",
        choices: ["3/10", "2/3", "3/5", "2/5"],
        answer: "3/5",
        choicePractice: { "2/5": numerator },
        choiceChecks: {
          "3/10":
            "Does the condition leave all 40 people eligible, or only the people in one circle?",
          "2/3":
            "Would a denominator of 18 restrict the group to runners or swimmers? Which group is given?",
          "2/5":
            "Mark the people who do both activities. Should the numerator count the overlap or the swimmers outside it?",
        },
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
      confirmation: {
        prompt:
          "A club has 17 adults and 13 children. Of these, 10 adults and 5 children cycle. Make a two-way table. Choose one member at random with equal chances. Given that the member cycles, what is the probability that the member is an adult?",
        choices: ["10/17", "1/3", "17/30", "2/3"],
        answer: "2/3",
        explanation:
          "The cycling group contains 10 adults and 5 children. Use the 15 cyclists as the denominator. Of these, 10 are adults, so the probability is 10/15 = 2/3.",
      },
      returnTask: {
        prompt:
          "Make a two-way table for a class of 30 students. Of 12 walkers, 8 carry lunch. Of 18 bus riders, 6 carry lunch. Choose one student at random. Given that the student carries lunch, what is the probability that the student walks?",
        choices: ["2/3", "4/15", "3/7", "4/7"],
        answer: "4/7",
        choicePractice: { "3/7": numerator },
        choiceChecks: {
          "2/3":
            "Does 8 out of 12 describe carrying lunch given walking, or walking given carrying lunch?",
          "4/15":
            "Cross out students who do not carry lunch. How many of the original 30 remain eligible?",
          "3/7":
            "Of the students who carry lunch, which count represents walkers and which represents bus riders?",
        },
        explanation:
          "The walker row has 8 with lunch and 4 without. The bus row has 6 with lunch and 12 without. Of the 14 who carry lunch, 8 walk. Divide to get 8/14 = 4/7.",
      },
    },
  ],
  "module-9-lesson-7": [
    {
      title: "Graph the boundaries and find the corner",
      savedPracticePath: "prerequisites?pair=656-662",
      earlierLesson: "Integrated Math 2, Lesson 9.6",
      entry: {
        prompt:
          "Graph x ≥ 0, y ≥ 0, y ≤ 4 and x + y ≤ 7. Which vertex of the feasible region lies off both axes?",
        choices: ["(4, 3)", "(3, 4)", "(7, 4)", "(4, 4)"],
        answer: "(3, 4)",
        choiceChecks: {
          "(4, 3)":
            "A point on the sloping line can lie between corners. Does this point also lie on y = 4?",
          "(7, 4)": "At x = 7, how much room does x + y ≤ 7 leave for a positive y?",
          "(4, 4)": "Add the proposed coordinates. Is the sum within the limit of 7?",
        },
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
      confirmation: {
        prompt:
          "Graph x ≥ 0, y ≥ 0, y ≤ 5 and 2x + y ≤ 13. Which vertex of the feasible region lies off both axes?",
        choices: ["(4, 5)", "(5, 4)", "(8, 5)", "(0, 5)"],
        answer: "(4, 5)",
        explanation:
          "The corner off the axes lies on y = 5 and 2x + y = 13. Substitution gives 2x = 8, so x = 4. The point (4, 5) meets all four inequalities.",
      },
      returnTask: {
        prompt:
          "Graph x ≥ 0, y ≥ 0, x ≤ 5 and x + 2y ≤ 11. Which feasible vertex lies off both axes?",
        choices: ["(3, 5)", "(5, 6)", "(5, 3)", "(5, 5.5)"],
        answer: "(5, 3)",
        choiceChecks: {
          "(3, 5)":
            "Which coordinate must equal 5 on the vertical boundary? Check the order of the pair.",
          "(5, 6)":
            "Substitute x = 5 into x + 2y = 11. Does the remaining 6 represent y or twice y?",
          "(5, 5.5)":
            "The sloping line reaches 5.5 on the y-axis. Does it keep that height when x increases to 5?",
        },
        explanation:
          "Shade the first quadrant to the left of x = 5 and below y = (11 − x)/2. Include all boundaries. At x = 5, the sloping boundary gives y = 3. The other vertices are (0, 0), (5, 0) and (0, 5.5).",
      },
    },
  ],
  "module-10-lesson-4": [
    {
      title: "Convert between radicals and rational powers",
      earlierLesson: "Integrated Math 2, Lesson 10.4",
      entry: {
        prompt: "Write x^(5/6) as a radical. Give its full real domain.",
        choices: ["⁵√(x⁶), x ≥ 0", "⁶√(x⁵), all real x", "⁶√(x⁵), x ≥ 0", "⁶√x, x ≥ 0"],
        answer: "⁶√(x⁵), x ≥ 0",
        choicePractice: { "⁶√(x⁵), all real x": rootDomain },
        choiceChecks: {
          "⁵√(x⁶), x ≥ 0": "Which number in the fraction gives the root index?",
          "⁶√(x⁵), all real x": "If x = −1, can a real sixth power equal x⁵?",
          "⁶√x, x ≥ 0": "Where did you use the numerator 5?",
        },
        explanation:
          "The denominator 6 gives the root index. The numerator 5 gives the power. The sixth root of x⁵ is real when x⁵ ≥ 0, so x ≥ 0.",
      },
      step: {
        prompt: "Write ∛(m⁵) as a power of m. Which exponent do you need?",
        choices: ["3/5", "1/3", "5/3"],
        answer: "5/3",
        explanation: "Put the power 5 in the numerator. Put the root index 3 in the denominator.",
      },
      retry: {
        prompt: "For p ≥ 0, which radical equals p^(9/2) for every p?",
        choices: ["√(p⁹)", "⁹√(p²)", "√p"],
        answer: "√(p⁹)",
        explanation: "The denominator 2 means square root. The numerator 9 means ninth power.",
      },
      returnTask: {
        prompt: "Write the fifth root of t³ as a power of t. Give its full real domain.",
        choices: ["t^(3/5), t ≥ 0", "t^(3/5), all real t", "t^(5/3), all real t"],
        answer: "t^(3/5), all real t",
        choicePractice: { "t^(3/5), t ≥ 0": rootDomain },
        choiceChecks: {
          "t^(3/5), t ≥ 0": "What is the fifth root of −1?",
          "t^(5/3), all real t":
            "Which number tells you how many times to multiply t inside the radical?",
        },
        explanation:
          "The power is 3 and the root index is 5. This gives t^(3/5). A fifth root accepts negative inputs because its index is odd.",
      },
      confirmation: {
        prompt: "Write x^(−7/2) as a radical with a positive power. Give its full real domain.",
        choices: ["1/√(x⁷), x ≥ 0", "√(x⁷), x ≥ 0", "1/⁷√(x²), x ≠ 0", "1/√(x⁷), x > 0"],
        answer: "1/√(x⁷), x > 0",
        explanation:
          "The negative exponent gives a reciprocal. Take the square root of x⁷ in the denominator. This root must be real and nonzero, so x > 0.",
      },
    },
  ],
  "module-10-lesson-6": [
    {
      title: "Combine like radicals after subtraction",
      savedPracticePath: "prerequisites?pair=678-677",
      earlierLesson: "Integrated Math 2, Lesson 10.6",
      entry: {
        prompt: "Simplify (8√3 + 5√5) − (2√3 + 3√5).",
        choices: ["6√3 + 8√5", "6√3 + 2√5", "8√8"],
        answer: "6√3 + 2√5",
        choiceChecks: {
          "6√3 + 8√5": "Check the sign of 3√5 after removing the second pair of parentheses.",
          "8√8": "Compare the numbers under the radical signs. Which coefficients can you combine?",
        },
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
      confirmation: {
        prompt: "Simplify (4√5 + 3√7) − (6√5 − 4√7).",
        choices: ["−2√5 − √7", "−2√5 + 7√7", "10√5 + 7√7"],
        answer: "−2√5 + 7√7",
        explanation:
          "Subtract both terms in the second group. Combine like radicals to get (4 − 6)√5 + (3 + 4)√7 = −2√5 + 7√7.",
      },
      returnTask: {
        prompt: "Simplify (5√2 − 4√3) − (3√2 − 3√3).",
        choices: ["2√2 − 7√3", "8√2 − √3", "2√2 + √3", "2√2 − √3"],
        answer: "2√2 − √3",
        choiceChecks: {
          "2√2 − 7√3":
            "Check the second √3 term. What happens when you subtract a negative coefficient?",
          "8√2 − √3":
            "Check the operation between the two parentheses. What sign does 3√2 have after distribution?",
          "2√2 + √3":
            "Mark −4 on a number line. Which side of zero do you reach after subtracting −3?",
        },
        explanation:
          "Change both signs in the second group. The coefficients are 5 − 3 = 2 and −4 + 3 = −1. This gives 2√2 − √3.",
      },
    },
    {
      title: "Distribute a radical across two terms",
      savedPracticePath: "prerequisites?pair=680-677",
      earlierLesson: "Integrated Math 2, Lesson 10.6",
      entry: {
        prompt: "Simplify 3√2(√2 + √5).",
        choices: ["6 + √5", "3√14", "6 + 3√10"],
        answer: "6 + 3√10",
        choiceChecks: {
          "6 + √5": "Write out the product of the outside factor and the second term √5.",
          "3√14":
            "Does the addition sign allow you to put both terms under one radical? Try two separate products.",
        },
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
      confirmation: {
        prompt: "Simplify 3√7(√7 + 2√2).",
        choices: ["21 + 2√2", "3√7 + 6√14", "21 + 6√14", "21 + 6√9"],
        answer: "21 + 6√14",
        explanation:
          "Distribute 3√7 to both terms. The first product is 3 × 7 = 21. The second product is 6√(7 × 2) = 6√14.",
      },
      returnTask: {
        prompt: "Simplify 2√5(√5 − 2√3).",
        choices: ["10 − 2√3", "10 − 4√15", "5 − 4√15", "10 + 4√15"],
        answer: "10 − 4√15",
        choiceChecks: {
          "10 − 2√3": "Which factor multiplies the term −2√3 when you remove the parentheses?",
          "5 − 4√15":
            "After evaluating √5 times √5, what happens to the coefficient 2 outside the radical?",
          "10 + 4√15": "Count the negative factors in the product of 2√5 and −2√3.",
        },
        explanation:
          "The first product is 2 × 5 = 10. The second product is −4√15 because the coefficients multiply to −4 and 5 × 3 = 15.",
      },
    },
    {
      title: "Simplify each radical before combining terms",
      savedPracticePath: "prerequisites?pair=678-681",
      earlierLesson: "Integrated Math 2, Lesson 10.6",
      entry: {
        prompt: "Simplify √50 + √8.",
        choices: ["√58", "7√2", "3√2"],
        answer: "7√2",
        choiceChecks: {
          "√58": "Square the sum of the two roots. What term appears besides 50 and 8?",
          "3√2":
            "Factor 50 and 8 into a perfect square times 2. Which operation joins the two coefficients?",
        },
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
      confirmation: {
        prompt: "Simplify √72 + √8.",
        choices: ["8√2", "√80", "4√2", "8√4"],
        answer: "8√2",
        explanation:
          "Use 72 = 36 × 2 and 8 = 4 × 2. The sum is 6√2 + 2√2 = 8√2. Add the coefficients only after the radicals match.",
      },
      returnTask: {
        prompt: "Simplify √75 − √12.",
        choices: ["√63", "7√3", "3√3"],
        answer: "3√3",
        choiceChecks: {
          "√63":
            "Check whether subtracting two roots is the same as taking the root of a difference. Try √9 − √4.",
          "7√3":
            "After extracting the square factors from both radicals, which operation connects their coefficients?",
        },
        explanation:
          "Since 75 = 25 × 3 and 12 = 4 × 3, the expression is 5√3 − 2√3. Subtract to get 3√3.",
      },
    },
  ],
  "module-12-lesson-2": [
    {
      title: "Write a quadratic rule from the vertex and a second point",
      earlierLesson: "Integrated Math 2, Lesson 8.7",
      entry: {
        prompt:
          "A parabola has vertex (−4, 3) and passes through (−2, −5). Which rule fits both points?",
        choices: [
          "y = −8(x + 4)² + 3",
          "y = −2(x − 4)² + 3",
          "y = −2(x + 4)² + 3",
          "y = 2(x + 4)² + 3",
        ],
        answer: "y = −2(x + 4)² + 3",
        choicePractice: { "y = −8(x + 4)² + 3": verticalFactor, "y = 2(x + 4)² + 3": opening },
        choiceChecks: {
          "y = −8(x + 4)² + 3":
            "The height changes by −8. What is the square of the horizontal distance from the vertex?",
          "y = −2(x − 4)² + 3": "Which expression equals zero when x = −4?",
          "y = 2(x + 4)² + 3":
            "The second point is below the vertex. Which sign makes the parabola open downward?",
        },
        explanation:
          "The vertex gives y = a(x + 4)² + 3. Substitute the second point to get −5 = 4a + 3. Thus a = −2.",
      },
      step: {
        prompt:
          "The graph of f has a turning point at (0, 0). Where is that point on y = f(x + 7) + 1?",
        choices: ["(7, 1)", "(−7, 1)", "(−7, −1)"],
        answer: "(−7, 1)",
        explanation: "Set x + 7 equal to zero. The point moves 7 units left and 1 unit up.",
      },
      retry: {
        prompt:
          "A graph has a vertex at (0, 0). Find its new position on y = f(x − 6) − 5 if the original rule is y = f(x).",
        choices: ["(6, 5)", "(−6, −5)", "(6, −5)"],
        answer: "(6, −5)",
        explanation: "Solve x − 6 = 0 to get 6. The vertical shift takes the height from 0 to −5.",
      },
      returnTask: {
        prompt:
          "A parabola has vertex (5, −2) and contains (8, 7). Which rule gives this parabola?",
        choices: ["y = (x − 5)² − 2", "y = 9(x − 5)² − 2", "y = −(x − 5)² − 2", "y = (x + 5)² − 2"],
        answer: "y = (x − 5)² − 2",
        choicePractice: { "y = 9(x − 5)² − 2": verticalFactor, "y = −(x − 5)² − 2": opening },
        choiceChecks: {
          "y = 9(x − 5)² − 2":
            "Divide the vertical change by the square of 8 − 5. What is the multiplier?",
          "y = (x + 5)² − 2": "What value does the squared term have at the vertex input 5?",
          "y = −(x − 5)² − 2": "Is 7 above or below the vertex height of −2?",
        },
        explanation:
          "The vertex gives y = a(x − 5)² − 2. Substituting (8, 7) gives 7 = 9a − 2. The factor is 1.",
      },
      confirmation: {
        prompt: "A parabola has vertex (1, 7) and passes through (3, −5). Find its equation.",
        choices: [
          "y = −3(x + 1)² + 7",
          "y = 3(x − 1)² + 7",
          "y = −12(x − 1)² + 7",
          "y = −3(x − 1)² + 7",
        ],
        answer: "y = −3(x − 1)² + 7",
        explanation:
          "Use y = a(x − 1)² + 7. The point (3, −5) gives 4a = −12. Divide by 4 to get −3.",
      },
    },
  ],
  "module-12-lesson-5": [
    {
      title: "Find a maximum by completing the square",
      savedPracticePath: "prerequisites?pair=708-709",
      earlierLesson: "Integrated Math 2, Lesson 12.5",
      entry: {
        prompt:
          "The height of a ball in meters is h(t) = −5t² + 20t + 1 for time t in seconds during flight. Complete the square. When does the ball reach its greatest height and what is that height?",
        choices: ["2 s, 21 m", "4 s, 1 m", "2 s, 5 m", "−2 s, 21 m"],
        answer: "2 s, 21 m",
        choiceChecks: {
          "4 s, 1 m": "Compare h(4) with h(1). Could the ball have been higher earlier?",
          "2 s, 5 m":
            "Evaluate each term at t = 2. Did the factor −5 multiply the constant added to complete the square?",
          "−2 s, 21 m":
            "Which time makes the squared term zero? Check that the time falls within the flight.",
        },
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
      confirmation: {
        prompt:
          "A ball has height h(t) = −5t² + 30t + 2 meters during flight. Time t is in seconds after launch. Complete the square. When does the ball reach its maximum height and what is that height?",
        choices: ["6 s, 2 m", "3 s, 47 m", "3 s, 11 m", "3 s, 45 m"],
        answer: "3 s, 47 m",
        explanation:
          "Write h(t) = −5[(t − 3)² − 9] + 2 = −5(t − 3)² + 47. The squared term is zero at 3 s. The height cannot exceed 47 m.",
      },
      returnTask: {
        prompt:
          "A rectangle has perimeter 24 m. Let its width be w meters. Complete the square in the area formula. Which width gives the greatest area and what is that area?",
        choices: ["12 m, 144 m²", "6 m, 36 m²", "4 m, 32 m²", "6 m, 72 m²"],
        answer: "6 m, 36 m²",
        choiceChecks: {
          "12 m, 144 m²":
            "If the width is 12 m, how much of the perimeter remains for both lengths?",
          "4 m, 32 m²":
            "Compare the area at width 4 m with the area at width 5 m. Does the area still increase?",
          "6 m, 72 m²":
            "Use the perimeter to find one length when w = 6. Does area use one length or both?",
        },
        explanation:
          "The length is 12 − w and 0 < w < 12. The area is −w² + 12w = −(w − 6)² + 36. The maximum is 36 m² when w = 6.",
      },
    },
    {
      title: "Add the same constant on both sides",
      savedPracticePath: "prerequisites?pair=708-710",
      earlierLesson: "Integrated Math 2, Lesson 12.5",
      entry: {
        prompt: "Complete the square to solve x² − 8x = 9. Which pair gives all solutions?",
        choices: ["1 and 7", "−9 and 1", "−1 and 9"],
        answer: "−1 and 9",
        choiceChecks: {
          "1 and 7":
            "When you add 16 on the left, what must happen to the 9 on the right before taking roots?",
          "−9 and 1":
            "Expand (x + 4)² and (x − 4)². Which gives the required negative linear term?",
        },
        choicePractice: { "−9 and 1": squareShift },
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
      confirmation: {
        prompt: "Complete the square in t² − 14t = −24. Which pair gives both roots?",
        choices: ["−12 and −2", "−5 and 5", "2 and 12"],
        answer: "2 and 12",
        explanation:
          "Add 49 to both sides to get (t − 7)² = 25. Then t − 7 = ±5. Add 7 to both values to get 2 and 12.",
      },
      returnTask: {
        prompt: "Complete the square to solve x² + 16x = 36. What are both roots?",
        choices: ["−2 and 18", "−18 and 2", "−14 and −2"],
        answer: "−18 and 2",
        choiceChecks: {
          "−2 and 18": "Which sign inside the square gives +16x when you expand it?",
          "−14 and −2": "If you add 64 on the left, what must you add to 36 on the right?",
        },
        choicePractice: { "−2 and 18": squareShift },
        explanation:
          "Add 64 to both sides. Then (x + 8)² = 100 and x + 8 = ±10. Subtract 8 to get −18 and 2.",
      },
    },
    {
      title: "Keep both signs after completing the square",
      savedPracticePath: "prerequisites?pair=706-710",
      earlierLesson: "Integrated Math 2, Lesson 12.4",
      entry: {
        prompt: "Complete the square in x² + 6x = 7. What is the full solution set?",
        choices: ["1 only", "−7 and 1", "−1 and 7", "−7 only"],
        answer: "−7 and 1",
        choicePractice: { "−1 and 7": squareShift },
        choiceChecks: {
          "1 only":
            "After completing the square, what solution comes from the negative square root?",
          "−1 and 7": "Check the sign of the shift by expanding (x + 3)². How do you isolate x?",
          "−7 only": "What value of x comes from the positive square root of the new right side?",
        },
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
      confirmation: {
        prompt: "Solve p² + 12p = −20 by completing the square. Give every solution.",
        choices: ["−10 and −2", "−2 only", "2 and 10", "−4 and 4"],
        answer: "−10 and −2",
        explanation:
          "Add 36 to both sides. Then (p + 6)² = 16. Both 4 and −4 square to 16, so p = −6 ± 4.",
      },
      returnTask: {
        prompt: "Use completing the square to solve z² − 4z = 21. Which list is complete?",
        choices: ["7 only", "−7 and 3", "−3 only", "−3 and 7"],
        answer: "−3 and 7",
        choicePractice: { "−7 and 3": squareShift },
        choiceChecks: {
          "7 only": "Use the negative square root as a second case. What value of z follows?",
          "−7 and 3": "Expand (z + 2)² and (z − 2)². Which square contains −4z?",
          "−3 only":
            "Set the expression inside the square equal to the positive square root. What value of z follows?",
        },
        explanation: "Add 4 to get (z − 2)² = 25. Use z − 2 = ±5. Add 2 to get 7 and −3.",
      },
    },
    {
      title: "Find the vertex and axis by completing the square",
      savedPracticePath: "prerequisites?pair=708-711",
      earlierLesson: "Integrated Math 2, Lesson 12.5",
      entry: {
        prompt:
          "Complete the square for y = x² − 6x + 13. What are the vertex and axis of symmetry?",
        choices: ["(3, 4), x = 3", "(−3, 4), x = −3", "(3, 13), x = 3"],
        answer: "(3, 4), x = 3",
        choiceChecks: {
          "(−3, 4), x = −3":
            "Which input makes x − 3 equal to zero? Use that input to locate the axis.",
          "(3, 13), x = 3": "Compare the value at x = 3 with the y-intercept. Are they the same?",
        },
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
      confirmation: {
        prompt: "Complete the square for y = x² − 14x + 45. Give the vertex and axis of symmetry.",
        choices: ["(−7, −4), x = −7", "(7, 45), x = 7", "(7, −4), y = −4", "(7, −4), x = 7"],
        answer: "(7, −4), x = 7",
        explanation:
          "Write y = (x − 7)² − 49 + 45 = (x − 7)² − 4. The square is zero at x = 7. The vertex is (7, −4) and the axis is vertical.",
      },
      returnTask: {
        prompt:
          "Complete the square for y = x² + 10x + 27. Which pair gives the vertex and the axis?",
        choices: ["(5, 2), x = 5", "(−5, 2), x = −5", "(−5, 52), x = −5"],
        answer: "(−5, 2), x = −5",
        choiceChecks: {
          "(5, 2), x = 5": "Set x + 5 equal to zero. Check the sign of the solution.",
          "(−5, 52), x = −5":
            "Expand (x + 5)². How must you adjust 27 to keep the original constant term?",
        },
        explanation:
          "Write y = (x + 5)² − 25 + 27 = (x + 5)² + 2. The square is zero at x = −5. The vertex is (−5, 2) and the axis is x = −5.",
      },
    },
  ],
  "module-12-lesson-6": [
    {
      title: "Use the discriminant to count real roots",
      earlierLesson: "Integrated Math 2, Lesson 12.6",
      entry: {
        prompt:
          "For x² − 6x + 10 = 0, give the discriminant and the number of distinct real roots.",
        choices: ["−4, two", "76, two", "−4, none"],
        answer: "−4, none",
        choicePractice: { "76, two": computeDiscriminant },
        choiceChecks: {
          "−4, two": "Can you take the square root of −4 in the real numbers?",
          "76, two": "Does the formula add or subtract the product 4ac?",
        },
        explanation:
          "The discriminant is (−6)² − 4(1)(10) = −4. Its square root is not real. The equation has no real roots.",
      },
      step: {
        prompt:
          "A quadratic equation has discriminant −9. How many distinct real roots does it have?",
        choices: ["Two distinct real roots", "One distinct real root", "No real roots"],
        answer: "No real roots",
        explanation:
          "No real number has a negative square. The quadratic formula gives no real roots.",
      },
      retry: {
        prompt:
          "A quadratic equation has discriminant 0. How many distinct real roots does it have?",
        choices: ["One distinct real root", "No real roots", "Two distinct real roots"],
        answer: "One distinct real root",
        explanation:
          "Adding or subtracting √0 gives the same result. Count the repeated root once.",
      },
      returnTask: {
        prompt:
          "For 4y² + 12y + 9 = 0, give the discriminant and the number of distinct real roots.",
        choices: ["0, none", "0, one", "0, two", "288, two"],
        answer: "0, one",
        choicePractice: { "288, two": computeDiscriminant },
        choiceChecks: {
          "0, none": "Is zero a possible value of a real square root?",
          "0, two": "Does adding √0 give a different value from subtracting √0?",
          "288, two": "Compare 12² with 4(4)(9). What is their difference?",
        },
        explanation:
          "The discriminant is 12² − 4(4)(9) = 0. Both signs in the formula give −12/8 = −3/2. This is one distinct real root.",
      },
      confirmation: {
        prompt: "For y² + 3y − 1 = 0, give the discriminant and the number of distinct real roots.",
        choices: ["5, two", "13, none", "13, two", "13, one"],
        answer: "13, two",
        explanation:
          "The discriminant is 3² − 4(1)(−1) = 13. Its square root is positive. Adding and subtracting √13 give different real roots even though 13 is not a perfect square.",
      },
    },
  ],
  "module-12-lesson-9": [
    {
      title: "Choose a sum or a difference for a model",
      savedPracticePath: "prerequisites?pair=721-723",
      earlierLesson: "Integrated Math 2, Lesson 12.9",
      entry: {
        prompt:
          "A club sells n tickets at $11 each. Costs are $30 plus $4 per ticket. For whole numbers n from 0 to 80, which rule gives profit in dollars?",
        choices: ["15n + 30", "7n + 30", "7n − 30", "11n − 30"],
        answer: "7n − 30",
        choiceChecks: {
          "15n + 30": "Should each dollar spent on costs increase or decrease the profit?",
          "7n + 30": "At zero sales, does the club receive the fixed fee of 30 dollars or pay it?",
          "11n − 30": "Where does the cost of 4 dollars for each ticket appear in this rule?",
        },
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
        prompt: "If u(x) = 3x² + 2x + 7 and v(x) = 6x − 5, what is (u − v)(x)?",
        choices: ["3x² + 8x + 2", "3x² − 4x + 12", "3x² − 4x + 2"],
        answer: "3x² − 4x + 12",
        explanation:
          "Subtract both terms of v. Subtracting −5 adds 5. Combine like terms in 3x² + 2x + 7 − 6x + 5 to get 3x² − 4x + 12.",
      },
      confirmation: {
        prompt:
          "A shop sells n posters for $15 each. Printing costs $52 plus $6 per poster. For whole numbers n from 0 to 40, which rule gives the profit in dollars?",
        choices: ["21n + 52", "9n − 52", "9n + 52", "15n − 52"],
        answer: "9n − 52",
        explanation:
          "Subtract the entire cost from revenue. Profit is 15n − (52 + 6n) = 9n − 52. The fixed cost reduces profit even when no posters sell.",
      },
      returnTask: {
        prompt:
          "A club sells n kits for 18 dollars each. Materials cost 5n + 20 dollars. Shipping costs 2n + 8 dollars. For whole numbers n from 1 to 25, which rule gives the profit in dollars?",
        choices: ["25n + 28", "11n + 28", "15n − 12", "11n − 28"],
        answer: "11n − 28",
        choiceChecks: {
          "25n + 28": "Do you add the costs to revenue or subtract them to find profit?",
          "11n + 28": "Does the club pay or receive the fixed charges of 20 and 8 dollars?",
          "15n − 12": "Does the shipping cost increase or decrease the profit?",
        },
        explanation:
          "Add the two costs to get 5n + 20 + 2n + 8 = 7n + 28. Subtract the entire cost from revenue. Profit is 18n − (7n + 28) = 11n − 28.",
      },
    },
    {
      title: "Choose between multiplication and composition",
      earlierLesson: "Integrated Math 1, Lesson 3.2",
      entry: {
        prompt:
          "A printer makes p(t) = 3t labels in t minutes. Packing n labels costs c(n) = 2n + 5 cents. Which expression gives the packing cost in cents after 4 minutes?",
        choices: ["p(4) × c(4) = 156", "p(c(4)) = 39", "c(p(4)) = 29"],
        answer: "c(p(4)) = 29",
        choicePractice: { "p(4) × c(4) = 156": composition, "p(c(4)) = 39": compositionOrder },
        choiceChecks: {
          "p(4) × c(4) = 156":
            "The product uses 4 as both a time and a label count. Which output gives the number of labels to pack?",
          "p(c(4)) = 39":
            "Which function takes minutes as its input? Start with the time on the printer.",
        },
        explanation:
          "The printer makes p(4) = 12 labels. Use 12 as the input to the cost function. Packing costs c(12) = 29 cents.",
      },
      step: {
        prompt: "If g(x) = 2x + 1, what input does f receive in f(g(3))?",
        choices: ["3", "7", "6"],
        answer: "7",
        explanation:
          "Evaluate the inner function first. Its output g(3) = 2 × 3 + 1 = 7 goes into f.",
      },
      retry: {
        prompt: "If a(x) = 3x − 2, what input does b receive in b(a(5))?",
        choices: ["13", "5", "15"],
        answer: "13",
        explanation: "The inner function gives a(5) = 3 × 5 − 2 = 13. The next step is b(13).",
      },
      confirmation: {
        prompt:
          "A rectangular print of size n has width w(n) = n + 2 cm and height h(n) = 2n + 1 cm. Which expression gives the area in square centimeters for size 4?",
        choices: ["h(w(4)) = 13", "w(4) × h(4) = 54", "w(h(4)) = 11"],
        answer: "w(4) × h(4) = 54",
        explanation:
          "Both dimensions use size 4. The width is 6 cm and the height is 9 cm. Multiply the lengths to get 54 square centimeters.",
      },
      returnTask: {
        prompt:
          "A lift reaches height h(t) = 5t meters after t seconds. At height x meters, a sensor gives the reading r(x) = 2x + 3. Which expression gives the reading after 2 seconds?",
        choices: ["r(h(2)) = 23", "h(2) × r(2) = 70", "h(r(2)) = 35"],
        answer: "r(h(2)) = 23",
        choicePractice: { "h(2) × r(2) = 70": composition, "h(r(2)) = 35": compositionOrder },
        choiceChecks: {
          "h(2) × r(2) = 70":
            "The factor r(2) gives the reading at 2 meters. How high is the lift after 2 seconds?",
          "h(r(2)) = 35":
            "The sensor takes height as its input. Which rule converts seconds to meters first?",
        },
        explanation:
          "After 2 seconds the lift reaches h(2) = 10 meters. Use 10 as the sensor input to get r(10) = 23.",
      },
    },
  ],
  "module-4-lesson-6": [
    {
      title: "Use a horizontal line to measure elevation and depression",
      savedPracticePath: "prerequisites?pair=578-579",
      earlierLesson: "Integrated Math 2, Lesson 4.5",
      entry: {
        prompt:
          "A student stands 24 m from a vertical pole on level ground. The student’s eyes are 1.5 m above the ground. The angle of elevation to the top is 35°. Sketch the sight line. How tall is the pole to the nearest tenth of a meter?",
        choices: ["16.8 m", "18.3 m", "15.3 m", "35.8 m"],
        answer: "18.3 m",
        choicePractice: { "16.8 m": height, "15.3 m": height },
        choiceChecks: {
          "16.8 m": "Does 24 tan(35°) measure from eye level or from the ground?",
          "15.3 m":
            "Draw the 1.5 m segment below eye level. Does it increase or decrease the total height?",
          "35.8 m":
            "With 35° at the student’s eyes, is 24 m the adjacent side or the opposite side?",
        },
        explanation:
          "Draw a horizontal line at eye level. The rise above that line is 24 tan(35°), about 16.8 m. Add the eye height of 1.5 m. The pole is about 18.3 m tall.",
      },
      step: {
        prompt:
          "In a right triangle, the leg adjacent to a 40° angle is 17 cm long. Find the length of the opposite leg to the nearest tenth of a centimeter.",
        choices: ["20.3 cm", "14.3 cm", "10.9 cm"],
        answer: "14.3 cm",
        explanation:
          "Tangent is the opposite length divided by the adjacent length. Multiply 17 by tan(40°) to get about 14.3 cm.",
      },
      retry: {
        prompt:
          "The opposite and adjacent legs for an acute angle are 7 cm and 15 cm. Find the angle to the nearest tenth of a degree.",
        choices: ["25.0°", "65.0°", "27.8°"],
        answer: "25.0°",
        explanation:
          "Divide the opposite length by the adjacent length. Use inverse tangent in degree mode. The angle is arctan(7/15), about 25.0°.",
      },
      confirmation: {
        prompt:
          "A window is 21 m above level ground. A sign is 3 m above the same ground and 31 m away horizontally. Draw the horizontal at the window. Find the angle of depression to the sign to the nearest tenth of a degree.",
        choices: ["59.9°", "34.1°", "30.1°", "35.5°"],
        answer: "30.1°",
        explanation:
          "The vertical drop is 21 − 3 = 18 m. Measure from the horizontal. The tangent of the angle is 18/31. Use inverse tangent in degree mode to get 30.1°.",
      },
      returnTask: {
        prompt:
          "A camera 32 m above level ground points at a marker 2 m above the same ground. Their horizontal separation is 42 m. Draw the horizontal through the camera. Find the angle of depression to the nearest tenth of a degree.",
        choices: ["37.3°", "54.5°", "35.5°", "45.6°"],
        answer: "35.5°",
        choicePractice: { "37.3°": height },
        choiceChecks: {
          "37.3°":
            "Does the sight line end at ground level or at the marker? Compare their heights.",
          "54.5°":
            "Draw the angle from the horizontal. Would measuring from the vertical give the same angle?",
          "45.6°":
            "Is the 42 m distance a horizontal leg or the hypotenuse? Which ratio uses the two legs?",
        },
        explanation:
          "Measure down from the horizontal. The drop is 32 − 2 = 30 m. The adjacent leg is 42 m. Use arctan(30/42) to get about 35.5°.",
      },
    },
  ],
};
