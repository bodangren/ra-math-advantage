import { ratioField } from "./step-check";
import { functionChecks } from "./function-review";
import { graphChecks } from "./graph-review";
import { polynomialChecks } from "./polynomial-review";
import { rationalChecks } from "./rational-review";

export const rootTypes = [
  "Two distinct rational roots",
  "Two irrational real roots",
  "One repeated rational root",
  "Two nonreal conjugates",
] as const;

export const extrema = ["Minimum", "Maximum"] as const;

const constantPrompt = "Find c so that x² − 10x + c is a perfect square.";

export const reviewChecks = {
  ...polynomialChecks,
  ...functionChecks,
  ...graphChecks,
  ...rationalChecks,
  half: {
    earlierLesson: "IM2 Lesson 12.5",
    teacher: "Ask for half the signed coefficient of x. Keep the sign before squaring.",
    title: "Check the signed half",
    prompt: "Find half the coefficient of x in x² − 10x + c.",
    fields: [["Signed half", -5]],
    hint: "Divide the coefficient by 2. Keep its sign.",
  },
  binomial: {
    earlierLesson: "IM2 Lesson 11.4",
    teacher:
      "Ask for the signed term in the binomial. Expand the square and compare all three terms.",
    title: "Expand a squared binomial",
    prompt: "Expand (x − 4)² as x² + bx + c.",
    fields: [
      ["Coefficient b", -8],
      ["Constant c", 16],
    ],
    hint: "Multiply (x − 4) by itself. Combine the two terms in x.",
  },
  move: {
    earlierLesson: "IM1 Lesson 2.2",
    teacher: "Ask the student to move the constant by adding the same value to both sides.",
    title: "Move the constant",
    prompt: "Write x² − 6x + 8 = 0 with only x² − 6x on the left.",
    fields: [["New right side", -8]],
    hint: "Subtract the constant from both sides.",
  },
  realBranches: {
    earlierLesson: "IM2 Lesson 12.5",
    teacher:
      "IM3 Lesson 1.5 Example 1. Check both signs after taking square roots. Isolate x and check which root each field requests.",
    title: "Check both square roots",
    prompt: "Solve (x − 5)² = 16. Let u = x − 5. Find both values of u. Then find both roots x.",
    fields: [
      ["Positive value of u", 4],
      ["Negative value of u", -4],
      ["Smaller root", 1],
      ["Larger root", 9],
    ],
    hint: "Use both signs for √16. Add 5 to each value of u. The two values of x can have the same sign.",
  },
  substitute: {
    earlierLesson: "IM1 Lesson 1.2",
    teacher:
      "Ask the student to substitute each proposed root into the original polynomial. Compare with a value that is not a root.",
    title: "Check by substitution",
    prompt: "Evaluate f(x) = x² − x − 6 at each input. A root gives zero.",
    fields: [
      ["f(−2)", 0],
      ["f(3)", 0],
      ["f(0)", -6],
    ],
    hint: "Put each input in parentheses. Square the input. Then subtract the input and subtract 6.",
  },
  vertexForm: {
    earlierLesson: "IM2 Lesson 12.5",
    teacher:
      "Check the leading coefficient. Ask how a change inside the parentheses changes the constant outside.",
    title: "Check the outside adjustment",
    prompt:
      "Start with y = 2(x² − 6x) + 5. Add 9 inside the parentheses. What must you add outside? Write the result as y = 2(x − h)² + k.",
    fields: [
      ["Adjustment outside", -18],
      ["Value of h", 3],
      ["Value of k", -13],
    ],
    hint: "The increase is 2 times 9. Subtract this increase from 5 to get k.",
  },
  axis: {
    earlierLesson: "IM2 Lesson 12.1",
    teacher:
      "Ask which value of x makes the squared term zero. Use it to write the vertical axis of symmetry.",
    title: "Find the axis of symmetry",
    prompt: "Find the axis of symmetry for y = −2(x + 5)² − 3.",
    fields: [["Axis x =", -5]],
    hint: "Find the x that makes x + 5 equal to zero.",
  },
  vertex: {
    earlierLesson: "IM2 Lesson 12.1",
    teacher: "Check both coordinates. Ask which x makes the squared term zero and find y there.",
    title: "Find the vertex",
    prompt: "Find the vertex (h, k) of y = 4(x − 2)² − 9.",
    fields: [
      ["Vertex x-coordinate h", 2],
      ["Vertex y-coordinate k", -9],
    ],
    hint: "Find the x that makes the square zero. Find y at that x.",
  },
  extremum: {
    earlierLesson: "IM2 Lesson 12.1",
    teacher: "Ask how the sign of the leading coefficient determines a maximum or minimum.",
    title: "Check for a maximum or minimum",
    prompt: "Does y = 2(x + 3)² − 5 have a maximum or a minimum?",
    fields: [["Extremum", "Minimum", extrema]],
    hint: "A positive leading coefficient makes the parabola open up. A negative one makes it open down.",
  },
  extremumValue: {
    earlierLesson: "IM2 Lesson 12.1",
    teacher: "Check the value of y at the vertex. Distinguish it from the x-coordinate.",
    title: "Find the extremum value",
    prompt: "What is the minimum value of y = 2(x + 3)² − 5?",
    fields: [["Extremum value", -5]],
    hint: "Set the squared term to zero. Read the value of y at the vertex.",
  },
  discriminant: {
    earlierLesson: "IM2 Lesson 12.6",
    teacher: "Check the signed coefficients. Ask for b² and 4ac separately before the subtraction.",
    title: "Check the discriminant",
    prompt: "Find D = b² − 4ac for 3x² − 2x − 4 = 0.",
    fields: [
      ["b²", 4],
      ["4ac", -48],
      ["Discriminant D", 52],
    ],
    hint: "Square the entire value of b. Keep the sign of c in 4ac. Subtract that product.",
  },
  negate: {
    earlierLesson: "IM2 Lesson 12.6",
    teacher: "Ask for the opposite of b. Check the sign when b is negative.",
    title: "Check the sign of −b",
    prompt: "Find −b when b = −7.",
    fields: [["Value of −b", 7]],
    hint: "The opposite of a negative number is positive.",
  },
  denominator: {
    earlierLesson: "IM2 Lesson 12.6",
    teacher: "Ask for a with its sign. Check the value of 2a.",
    title: "Check the denominator",
    prompt: "Find the denominator of the quadratic formula for −3x² + 5x + 1 = 0.",
    fields: [
      ["Coefficient a", -3],
      ["Value of 2a", -6],
    ],
    hint: "Read the signed coefficient of x². Multiply it by 2.",
  },
  radical: {
    earlierLesson: "IM2 Lesson 10.5",
    teacher:
      "For a negative discriminant, ask the student to take out i first. Ask for the largest square factor of the absolute value of the discriminant. Check the remaining factor separately.",
    title: "Simplify the radical",
    prompt: "Write √180 as m√r. Use a positive square-free r.",
    fields: [
      ["Largest square factor", 36],
      ["Factor m", 6],
      ["Radicand r", 5],
    ],
    hint: "Find the largest perfect square that divides 180. Its square root is m. The remaining factor is r.",
  },
  quotient: {
    earlierLesson: "IM2 Lesson 12.6",
    teacher: "Ask the student to divide −b by 2a. Check the sign and the reduced fraction.",
    title: "Divide the first term",
    prompt: "The formula gives −b = −14 and 2a = 8. Find p = (−b)/(2a).",
    fields: [ratioField("Value of p", -7, 4)],
    hint: "Divide the signed numerator by the denominator. Reduce the fraction.",
  },
  rootCoefficients: {
    teacher: "Ask the student to divide the radical coefficient by 2a and use both signs.",
    title: "Check both coefficients",
    prompt: "Write (10 ± 6√5)/8 as p + k√5. Find both values of k.",
    fields: [ratioField("Positive k", 3, 4), ratioField("Negative k", -3, 4)],
    hint: "Divide 6 by 8. Use opposite signs for the two coefficients.",
  },
  realCount: {
    earlierLesson: "IM2 Lesson 12.6",
    teacher:
      "Check how positive, zero and negative discriminants affect the number of distinct real roots.",
    title: "Count the distinct real roots",
    prompt: "Enter the number of distinct real roots for each discriminant D.",
    fields: [
      ["D = 0", 1],
      ["D = −12", 0],
      ["D = 25", 2],
      ["D = 13", 2],
    ],
    hint: "A positive D gives two real roots. Zero gives one repeated root. A negative D gives no real roots.",
  },
  rootType: {
    teacher:
      "For integer coefficients, check the sign of the discriminant first. For a positive value, test whether it is a perfect square.",
    title: "Classify the roots",
    prompt: "Each quadratic has integer coefficients. Classify its roots from the discriminant D.",
    fields: [
      ["D = 0", "One repeated rational root", rootTypes],
      ["D = −12", "Two nonreal conjugates", rootTypes],
      ["D = 25", "Two distinct rational roots", rootTypes],
      ["D = 13", "Two irrational real roots", rootTypes],
    ],
    hint: "Zero gives a repeated root. A negative D gives nonreal conjugates. For positive D, a perfect square gives rational roots. Otherwise the roots are irrational.",
  },
  divide: {
    earlierLesson: "IM1 Lesson 2.2",
    teacher: "Ask the student to divide every term by the leading coefficient. Check the signs.",
    title: "Check division",
    prompt: "Divide 4x² − 12x + 20 = 0 by 4.",
    fields: [
      ["New coefficient of x", -3],
      ["New constant", 5],
    ],
    hint: "Divide each term by 4. Keep the sign of each term.",
  },
  constant: {
    earlierLesson: "IM2 Lesson 12.5",
    teacher:
      "Ask the student to square half the coefficient of x. Check that (x − 5)² gives c = 25.",
    title: "Check the constant",
    prompt: constantPrompt,
    fields: [["Value of c", 25]],
    hint: "Square half the coefficient of x. Then check by expanding the binomial.",
  },
  balance: {
    earlierLesson: "IM2 Lesson 12.5",
    teacher: "Ask the student to add the same number to both sides and expand the square.",
    title: "Check both sides",
    prompt: "Add 16 to each side of x² + 8x = −21. Write the result as (x + a)² = b.",
    fields: [
      ["Value of a", 4],
      ["Value of b", -5],
    ],
    hint: "Expand the square. Check that you added 16 to the right side too.",
  },
  shift: {
    earlierLesson: "IM3 Lesson 1.3",
    teacher:
      "Ask the student to isolate x after taking square roots. Check the sign of the real part.",
    title: "Check the real part",
    prompt: "Find the real part of the roots of (x + 6)² = −3.",
    fields: [["Real part of the roots", -6]],
    hint: "Isolate x after you take both square roots. Subtract 6 from each side.",
  },
  imaginary: {
    earlierLesson: "IM3 Lesson 1.3",
    teacher:
      "Ask for i². If i² is correct, ask for the largest square factor of 12. Check that √(−12) = 2i√3.",
    title: "Check the imaginary unit and the radical",
    prompt:
      "Give i². Write the principal square root of −12 as ki√r. Use a positive square-free r.",
    fields: [
      ["Value of i²", -1],
      ["Value of k", 2],
      ["Value of r", 3],
    ],
    firstHint: "IM3 Lesson 1.3. The imaginary unit i is a square root of −1. What is its square?",
    hint: "Find the largest square factor of 12. Its positive square root gives k. The remaining factor gives r.",
  },
  branches: {
    earlierLesson: "IM3 Lesson 1.3",
    teacher: "Ask for both square roots of a negative number. Check each root by squaring it.",
    title: "Check both roots",
    prompt: "Solve u² = −16. Write each root as ki.",
    fields: [
      ["Positive value of k", 4],
      ["Negative value of k", -4],
    ],
    hint: "The two roots have opposite signs. Square each root to check it.",
  },
} as const;

export function teacherReview(step: keyof typeof reviewChecks) {
  const check = reviewChecks[step];
  if (!("earlierLesson" in check)) return check.teacher;
  const key = check.fields
    .map(([label, answer, , exact]) => `${label} → ${exact ?? String(answer).replace(/^-/, "−")}`)
    .join(". ");
  return `${check.earlierLesson}. ${check.prompt} ${key}. ${check.teacher}`;
}

// Only the independent quadratic tables grade a separate "inputs" part.
export function quadraticGradeAdvice(partId: string, missed: readonly string[]): string {
  if (!missed.includes("inputs") || !missed.includes(partId)) return "";
  if (partId !== "inputs" && partId !== "table" && partId !== "plot") return "";
  const axis = missed.includes("axis");
  const offsets = missed.includes("offsets");
  if (axis && offsets) return "No credit. Check the axis and offsets first.";
  if (axis) return "No credit. Check the axis first.";
  if (offsets) return "No credit. Check the offsets first.";
  return partId === "inputs" ? "" : "No credit. Check the table inputs first.";
}
