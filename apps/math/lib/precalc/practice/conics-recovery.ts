import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { circleRecovery } from "./circle-recovery";
import { compositionRecovery } from "./composition-recovery";

type Recovery = Omit<LessonCheck, "entry">;
function ask(
  prompt: string,
  choices: string[],
  answer: string,
  explanation: string,
  choiceChecks?: Record<string, string>,
): Recovery["step"] {
  return { prompt, choices, answer, explanation, ...(choiceChecks && { choiceChecks }) };
}
const evaluation = "Integrated Math 1, Lesson 3.2";
const conic = "AP Precalculus, Topic 4.6";
const point: Recovery = {
  title: "Substitute a pair into both squared terms",
  earlierLesson: evaluation,
  step: ask(
    "Evaluate f(x) = 4x² at x = −3.",
    ["−36", "144", "36"],
    "36",
    "Square −3 first. Multiply 9 by 4.",
  ),
  retry: ask(
    "When x = −2 and y = 3, what is x² + 2y²?",
    ["22", "14", "40"],
    "22",
    "Add 4 to twice 9.",
  ),
  returnTask: ask(
    "At (3, −2), what is 4x² + y²?",
    ["25", "40", "32"],
    "40",
    "The coefficient multiplies the square of 3. Add the square of −2.",
    {
      "25": "Which coordinate carries the factor of four?",
      "32": "What sign does a negative number have after squaring?",
    },
  ),
};
const relation: Recovery = {
  title: "Check the number of outputs for a fixed input",
  earlierLesson: evaluation,
  step: ask(
    "Which pair of points rules out a function of x?",
    ["(1, 2) and (2, 2)", "(3, 4) and (3, 5)", "(2, 1) and (1, 2)"],
    "(3, 4) and (3, 5)",
    "One input of 3 gives two outputs.",
  ),
  retry: ask(
    "Which line can test whether a graph gives y as a function of x?",
    ["Horizontal", "Vertical", "Diagonal"],
    "Vertical",
    "A vertical line fixes the input x. Count the points on this line.",
  ),
  returnTask: ask(
    "Why does y² = x fail the function test for y as a function of x?",
    ["No output at −1", "Two outputs at 4", "One output at 0"],
    "Two outputs at 4",
    "At x = 4, the outputs are 2 and −2.",
    {
      "No output at −1": "May a function exclude an input from its domain?",
      "One output at 0": "How many different outputs at one input cause a conflict?",
    },
  ),
};
const maximum: Recovery = {
  title: "Bound the input of a square root",
  earlierLesson: "Integrated Math 3, Lesson 4.4",
  step: ask(
    "What must be true of u for √u to be real?",
    ["u ≥ 0", "u > 0", "u ≤ 0"],
    "u ≥ 0",
    "Zero and all positive inputs give real square roots.",
  ),
  retry: ask(
    "Which inputs make √(16 − x²) real?",
    ["x ≥ 4", "−4 < x < 4", "−4 ≤ x ≤ 4"],
    "−4 ≤ x ≤ 4",
    "The square can be at most 16. Include both endpoints.",
  ),
  returnTask: ask(
    "Find the greatest input for √(36 − 4x²).",
    ["3", "6", "9"],
    "3",
    "Require 4x² ≤ 36. Divide by 4 and use the positive endpoint.",
    { "6": "What factor multiplies the square?", "9": "Did you bound x or its square?" },
  ),
};
const trend: Recovery = {
  title: "Compare heights in increasing order of input",
  earlierLesson: "Integrated Math 1, Lesson 3.5",
  step: ask(
    "Which point comes first from left to right?",
    ["(1, −2)", "(−3, 4)", "(0, 0)"],
    "(−3, 4)",
    "Compare the first coordinates. The smallest input is −3.",
  ),
  retry: ask(
    "A segment joins (3, −1) and (1, −5). What happens from left to right?",
    ["Rises", "Falls", "Stays level"],
    "Rises",
    "The height rises from −5 to −1.",
  ),
  returnTask: ask(
    "A monotone arc contains (5, −7) and (2, −3). How does y change as x grows between them?",
    ["Increases", "Stays constant", "Decreases"],
    "Decreases",
    "Read from x = 2 to x = 5. The height falls from −3 to −7.",
    {
      Increases: "Which height lies farther below zero?",
      "Stays constant": "Do the two points have equal heights?",
    },
  ),
};
const family: Recovery = {
  title: "Compare the signs and sizes of squared terms",
  earlierLesson: conic,
  step: ask(
    "Which equation has opposite signs on its squared terms?",
    ["x² + y² = 2", "x² − y = 4", "y² − 4x² = 1"],
    "y² − 4x² = 1",
    "The y square is positive and the x square is negative.",
  ),
  retry: ask(
    "Which equation represents a circle?",
    ["3x² + 3y² = 12", "3x² + y² = 12", "3x² − 3y² = 12"],
    "3x² + 3y² = 12",
    "Both squares have the same coefficient. Divide by 3 to get radius 2.",
  ),
  returnTask: ask(
    "Which curve is 9(x + 1)² + 4(y − 3)² = 36?",
    ["Hyperbola", "Ellipse", "Circle"],
    "Ellipse",
    "The positive squared terms have different coefficients. The right side is positive.",
    {
      Hyperbola: "Are the signs outside the two squares different?",
      Circle: "Are the coefficients of both squares equal?",
    },
  ),
};
const center: Recovery = {
  title: "Recover a translated coordinate by completing a square",
  earlierLesson: "Integrated Math 2, Lesson 12.5",
  step: ask("What value of x makes (x + 4)² zero?", ["4", "−4", "16"], "−4", "Solve x + 4 = 0."),
  retry: ask(
    "Which square differs from x² − 10x only by a constant?",
    ["(x − 5)²", "(x + 5)²", "(x − 10)²"],
    "(x − 5)²",
    "Half the coefficient of x is −5.",
  ),
  returnTask: ask(
    "At what y does 3y² + 12y have its minimum?",
    ["−6", "2", "−2"],
    "−2",
    "Factor 3 to get 3(y² + 4y). Write 3(y + 2)² − 12.",
    {
      "−6": "What is the linear coefficient after you factor out 3?",
      "2": "Which value makes y plus half the inner linear coefficient zero?",
    },
  ),
};
export const vertexHeight: Recovery = {
  title: "Find the vertex height after completing the square",
  earlierLesson: "Integrated Math 2, Lesson 12.5",
  step: ask(
    "Write y = x² + 6x + 14 as y = (x + 3)² + k. What is k?",
    ["5", "14", "23"],
    "5",
    "The square includes 9. Subtract 9 from 14 to keep the same expression.",
  ),
  retry: ask(
    "What is the vertical coordinate of the vertex of y = x² − 8x + 13?",
    ["4", "3", "−3"],
    "−3",
    "Write y = (x − 4)² + 13 − 16. The vertex is (4, −3).",
  ),
  returnTask: ask(
    "The parabola x² + 4x − y = −8 has vertex (h, k). What is k?",
    ["−2", "4", "12"],
    "4",
    "Write y = x² + 4x + 8. Then y = (x + 2)² + 8 − 4. The vertex is (−2, 4).",
    {
      "−2": "Which coordinate makes the squared term zero?",
      "12": "When the square includes an extra 4, how do you keep the expression equal?",
    },
  ),
};
const constant: Recovery = {
  title: "Match the middle and constant terms of a perfect square",
  earlierLesson: "Integrated Math 2, Lesson 11.4",
  step: ask(
    "What is the constant in (x − 4)²?",
    ["−8", "−16", "16"],
    "16",
    "The constant is the square of −4.",
  ),
  retry: ask(
    "What constant makes y² + 6y a perfect square?",
    ["3", "9", "36"],
    "9",
    "Half of 6 is 3. The constant is 3².",
  ),
  returnTask: ask(
    "Complete the square for x² − 14x. Which constant do you add?",
    ["49", "−7", "196"],
    "49",
    "The binomial is x − 7. Add the square of −7.",
    {
      "−7": "What is the constant after squaring the binomial?",
      "196": "What number gives a middle term with coefficient −14 after doubling?",
    },
  ),
};
const zero: Recovery = {
  title: "Test whether a zero sum of squares permits a curve",
  earlierLesson: "AP Precalculus, Topic 4.5",
  step: ask(
    "Which real value of u satisfies u² = 0?",
    ["1", "0", "Any real value"],
    "0",
    "Every nonzero real number has a positive square.",
  ),
  retry: ask(
    "Which points satisfy x² + 4y² = 0?",
    ["Only the origin", "The whole x-axis", "None"],
    "Only the origin",
    "Both nonnegative terms must vanish. The origin satisfies the equation.",
  ),
  returnTask: ask(
    "Which graph satisfies x² − 4y² = 0?",
    ["Only the origin", "One line", "Two lines"],
    "Two lines",
    "Factor the difference. Either x − 2y or x + 2y can be zero.",
    {
      "Only the origin": "Can opposite signed terms cancel away from the origin?",
      "One line": "Which signs are possible after taking square roots?",
    },
  ),
};
const square: Recovery = {
  title: "Select the squared displacement from the axis",
  earlierLesson: conic,
  step: ask(
    "On a parabola with horizontal axis, which coordinate can take two values at the same x?",
    ["x", "y", "Neither"],
    "y",
    "Reflect a point across the horizontal axis. Its height changes while x stays fixed.",
  ),
  retry: ask(
    "Which rule opens downward?",
    ["x = −2y²", "y = −2x²", "y = 2x²"],
    "y = −2x²",
    "A downward opening has vertical axis. Square x and use a negative coefficient.",
  ),
  returnTask: ask(
    "Which rule has vertex (1, 3) and opens left?",
    ["x − 1 = 2(y − 3)²", "y − 3 = −2(x − 1)²", "x − 1 = −2(y − 3)²"],
    "x − 1 = −2(y − 3)²",
    "Horizontal opening requires a squared vertical displacement. The horizontal displacement must be nonpositive.",
    {
      "x − 1 = 2(y − 3)²": "Which sign puts x below the vertex coordinate?",
      "y − 3 = −2(x − 1)²":
        "Which displacement changes sign when a point reflects across a horizontal axis?",
    },
  ),
};
const offset: Recovery = {
  title: "Subtract the vertex coordinate before squaring",
  earlierLesson: evaluation,
  step: ask(
    "For f(y) = y − 3, find f(−2).",
    ["1", "−5", "5"],
    "−5",
    "Substitute −2, then subtract 3.",
  ),
  retry: ask(
    "For g(x) = x − (−4), find g(−6).",
    ["−10", "2", "−2"],
    "−2",
    "Subtracting −4 adds 4. Keep the sign of the difference.",
  ),
  returnTask: ask(
    "From the vertex (−3, 5) to (−6, 7), what is the signed horizontal change?",
    ["−3", "3", "2"],
    "−3",
    "Subtract the starting x from the final x to get −6 + 3.",
    {
      "3": "Which horizontal coordinate is the starting value?",
      "2": "Which coordinate measures horizontal change?",
    },
  ),
};
const distance: Recovery = {
  title: "Evaluate the complete squared difference",
  earlierLesson: evaluation,
  step: ask("Find (2 − 5)².", ["−21", "9", "−9"], "9", "Subtract first. The square of −3 is 9."),
  retry: ask(
    "For f(t) = (t + 2)², find f(−6).",
    ["16", "64", "40"],
    "16",
    "Add 2 before squaring the result −4.",
  ),
  returnTask: ask(
    "At x = −2, evaluate (x − 3)².",
    ["−5", "−25", "25"],
    "25",
    "The quantity in parentheses is −5. Multiply −5 by −5.",
    {
      "−5": "Have you applied the exponent to the difference?",
      "−25": "What sign does a product of two negative numbers have?",
    },
  ),
};
const factor: Recovery = {
  title: "Isolate the multiplier of a known square",
  earlierLesson: "Integrated Math 1, Lesson 2.2",
  step: ask("Solve 4a = −12.", ["3", "−3", "−48"], "−3", "Divide both sides by 4."),
  retry: ask(
    "Solve −18 = 9a.",
    ["−2", "−1/2", "2"],
    "−2",
    "Divide −18 by 9. Keep the negative sign.",
  ),
  returnTask: ask(
    "A displacement of 12 equals a times (−2)². Find a.",
    ["−6", "1/3", "3"],
    "3",
    "The squared displacement is 4. Divide 12 by 4.",
    {
      "−6": "What value multiplies a after you square −2?",
      "1/3": "Which side do you divide by the known square?",
    },
  ),
};
const check: Recovery = {
  title: "Compare a calculated output with the given coordinate",
  earlierLesson: evaluation,
  step: ask(
    "For y = 2x² − 1, what is y at x = −2?",
    ["7", "−9", "6"],
    "7",
    "Multiply 4 by 2, then subtract 1.",
  ),
  retry: ask(
    "Which point satisfies x = y² + 2?",
    ["(2, 6)", "(4, 2)", "(6, 2)"],
    "(6, 2)",
    "Use y = 2 as the input. The output is x = 6.",
  ),
  returnTask: ask(
    "Which point lies on x − 1 = −2(y − 3)²?",
    ["(−2, 4)", "(−1, 4)", "(3, 4)"],
    "(−1, 4)",
    "The right side is −2 at y = 4. Add 1 to get x.",
    {
      "(−2, 4)": "Does the equation give x or its displacement?",
      "(3, 4)": "Is the negative sign inside the square or outside it?",
    },
  ),
};
const scale: Recovery = {
  title: "Recover the scale from a conic denominator",
  earlierLesson: conic,
  step: ask(
    "What positive length has square 25?",
    ["5", "25", "625"],
    "5",
    "Take the positive square root of the squared length.",
  ),
  retry: ask(
    "For x²/9 + y²/16 = 1, what is the vertical radius?",
    ["3", "16", "4"],
    "4",
    "Set x = 0. The positive endpoint has height √16.",
  ),
  returnTask: ask(
    "For (x − 1)²/36 − y²/4 = 1, find x − 1 at the left vertex.",
    ["−36", "−6", "6"],
    "−6",
    "At y = 0 the squared offset is 36. Use the negative root on the left.",
    {
      "−36": "Is the denominator a length or a squared length?",
      "6": "On which side of the center is the required point?",
    },
  ),
};
const identity: Recovery = {
  title: "Choose a trigonometric identity for the conic signs",
  earlierLesson: "Integrated Math 2, Lesson 13.1",
  step: ask(
    "What does cos² t + sin² t equal?",
    ["0", "1", "2"],
    "1",
    "These squares sum to the squared unit radius.",
  ),
  retry: ask(
    "Divide cos² t + sin² t = 1 by cos² t where defined. What equals sec² t?",
    ["1 + tan² t", "1 − tan² t", "tan² t"],
    "1 + tan² t",
    "The first quotient is 1. The second is tan² t.",
  ),
  returnTask: ask(
    "Which expression is 1 wherever defined?",
    ["tan² t − sec² t", "cos² t − sin² t", "sec² t − tan² t"],
    "sec² t − tan² t",
    "Subtract tan² t from both sides of sec² t = 1 + tan² t.",
    {
      "tan² t − sec² t": "What happens to a difference if you reverse the order?",
      "cos² t − sin² t": "Does the unit circle identity add or subtract the squares?",
    },
  ),
};
const interval: Recovery = {
  title: "Use a parameter interval to control a trace",
  earlierLesson: "AP Precalculus, Topic 4.4",
  step: ask(
    "What fraction of a unit circle does (cos t, sin t) trace from t = 0 to π?",
    ["One quarter", "One half", "All"],
    "One half",
    "An angle of π gives half a turn.",
  ),
  retry: ask(
    "Which interval traces a full circle once without repeating its start for (cos t, sin t)?",
    ["[0, 2π)", "[0, π]", "[0, 2π]"],
    "[0, 2π)",
    "Complete a full turn and omit its repeated endpoint.",
  ),
  returnTask: ask(
    "For (cos t, sin t), which interval around 0 traces only the open right semicircle once?",
    ["[−π/2, π/2]", "(−π/2, π/2)", "(0, π)"],
    "(−π/2, π/2)",
    "Cosine must stay positive. Exclude the two angles where it vanishes.",
    {
      "[−π/2, π/2]": "Are points on the vertical axis included?",
      "(0, π)": "Is cosine positive throughout that interval?",
    },
  ),
};
const other: Recovery = {
  title: "Reflect a parametric path about its own center line",
  earlierLesson: "AP Precalculus, Topic 4.7",
  step: ask(
    "Relative to the center, which coordinate changes sign in a reflection across a vertical line through the center?",
    ["Horizontal", "Vertical", "Both"],
    "Horizontal",
    "The point moves left or right. The height stays fixed.",
  ),
  retry: ask(
    "Which x rule reflects x = 3 + 2 sec t across x = 3?",
    ["−3 − 2 sec t", "3 − 2 sec t", "−3 + 2 sec t"],
    "3 − 2 sec t",
    "Reverse only the displacement from x = 3.",
  ),
  returnTask: ask(
    "Which rule reverses y = 4 + 3 sin t about the line y = 4?",
    ["4 − 3 sin t", "−4 + 3 sin t", "−4 − 3 sin t"],
    "4 − 3 sin t",
    "Keep the center fixed and change only the sign of the sine term.",
    {
      "−4 + 3 sin t": "Which term determines the direction of the displacement?",
      "−4 − 3 sin t": "Is the reflection across y = 0 or y = 4?",
    },
  ),
};
const inverse: Recovery = {
  title: "Exchange the coordinates of an inverse relation",
  earlierLesson: "Integrated Math 3, Lesson 4.2",
  step: ask(
    "A relation contains (2, −5). Which point is on its inverse?",
    ["(−2, 5)", "(−5, 2)", "(5, −2)"],
    "(−5, 2)",
    "Swap the coordinates. Preserve both signs.",
  ),
  retry: ask(
    "If f(4) = 9 and f has an inverse, what is the inverse at 9?",
    ["4", "9", "1/9"],
    "4",
    "The inverse maps the output back to its input.",
  ),
  returnTask: ask(
    "For x ≥ 0, y = x² + 1. Which point on the inverse corresponds to x = 3 in the original?",
    ["(3, 10)", "(9, 3)", "(10, 3)"],
    "(10, 3)",
    "The original output is 10. Exchange the two coordinates.",
    {
      "(3, 10)": "Which coordinate should be the new input?",
      "(9, 3)": "Did you add the constant after squaring?",
    },
  ),
};
const branch = compositionRecovery(901, "branch");
const checks: Record<number, Record<string, Recovery | undefined>> = {
  931: {
    point,
    upper: branch,
    lower: branch,
    function: relation,
    maximum,
    trend,
    slope: circleRecovery(942, "slope"),
  },
  932: { family, h: center, k: center, constant, zero },
  964: { square, offset, distance, factor, check },
  933: { horizontal: scale, vertical: scale, identity, interval, other, inverse },
};
export function conicsRecovery(row: number, part: string): Recovery | undefined {
  const group = checks[row];
  return group && Object.hasOwn(group, part) ? group[part] : undefined;
}
