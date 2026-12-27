import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { lessonChecks } from "../lesson-checks";
import { representationsRecovery } from "./representations-recovery";

type Recovery = Omit<LessonCheck, "entry">;

function earlier({ title, earlierLesson, step, retry, returnTask }: LessonCheck): Recovery {
  return { title, earlierLesson, step, retry, returnTask };
}

const reflection: Recovery = {
  title: "Substitute a negative input into a power",
  earlierLesson: "Integrated Math 1, Lesson 3.2",
  step: {
    prompt: "If f(x) = 4x³, what is f(−x)?",
    choices: ["4x³", "−64x³", "−4x³"],
    answer: "−4x³",
    explanation: "Replace x with (−x). The cube of −x is −x³. Multiply by 4 to get −4x³.",
  },
  retry: {
    prompt: "If g(x) = 6x⁴, what is g(−x)?",
    choices: ["−6x⁴", "6x⁴", "24x⁴"],
    answer: "6x⁴",
    explanation: "Replace x with (−x). The fourth power of −x is x⁴. Multiply by 6 to get 6x⁴.",
  },
  returnTask: {
    prompt: "If p(x) = 9x⁵ − 8x, what is the leading coefficient of p(−x) + 100x?",
    choices: ["−9", "9", "108", "−5"],
    answer: "−9",
    choiceChecks: {
      "9": "What sign does the fifth power acquire when you substitute −x for x?",
      "108": "Which power of x has coefficient 108 after you combine like terms?",
      "−5": "Does the exponent or the factor multiplying the highest power give the leading coefficient?",
    },
    explanation:
      "The highest power comes from 9(−x)⁵ = −9x⁵. Neither linear term changes that coefficient.",
  },
};

const leftEnd: Recovery = {
  title: "Use the sign of a power on the left",
  earlierLesson: "Integrated Math 3, Lesson 2.1",
  step: {
    prompt: "For x < 0, what is the sign of −3x⁵?",
    choices: ["Negative", "Positive", "Zero"],
    answer: "Positive",
    explanation:
      "The fifth power of a negative number is negative. Multiplication by −3 gives a positive result.",
  },
  retry: {
    prompt: "For x < 0, what is the sign of −2x⁶?",
    choices: ["Negative", "Positive", "Zero"],
    answer: "Negative",
    explanation:
      "A negative number raised to an even power is positive. The coefficient −2 makes the product negative.",
  },
  returnTask: {
    prompt: "For f(x) = 4x² − 7x⁹ + 1, what does f(x) approach as x → −∞?",
    choices: ["−∞", "0", "+∞"],
    answer: "+∞",
    choiceChecks: {
      "−∞": "For negative x, what sign does x⁹ have before you multiply by −7?",
      "0": "As the magnitude of x grows, does the magnitude of the highest power shrink or grow?",
    },
    explanation:
      "The term −7x⁹ dominates. As x decreases without bound, x⁹ is negative with growing magnitude. The product grows without bound.",
  },
};

const rightEnd: Recovery = {
  title: "Use the leading sign on the right",
  earlierLesson: "Integrated Math 3, Lesson 2.1",
  step: {
    prompt: "For x > 0, what is the sign of −8x⁴?",
    choices: ["Positive", "Zero", "Negative"],
    answer: "Negative",
    explanation:
      "The power of a positive input is positive. Multiplication by −8 makes the term negative.",
  },
  retry: {
    prompt: "For x > 0, what is the sign of 2x⁷?",
    choices: ["Negative", "Positive", "Zero"],
    answer: "Positive",
    explanation: "All seven factors of x are positive. The coefficient 2 is also positive.",
  },
  returnTask: {
    prompt: "For g(x) = 30x⁵ − x⁸, what does g(x) approach as x → +∞?",
    choices: ["−∞", "+∞", "0"],
    answer: "−∞",
    choiceChecks: {
      "+∞": "For large positive x, which has greater magnitude, 30x⁵ or −x⁸?",
      "0": "Do the two terms have the same degree so their leading powers could cancel?",
    },
    explanation:
      "The term −x⁸ dominates 30x⁵ for large positive inputs. Its coefficient is −1, so the output decreases without bound.",
  },
};

const crossTerms: Recovery = {
  title: "Combine the cross terms in a product",
  earlierLesson: "Integrated Math 2, Lesson 11.3",
  step: {
    prompt: "In (x − 3)(x − 7), what is the coefficient of x?",
    choices: ["21", "−10", "10"],
    answer: "−10",
    explanation: "Add the two cross terms. Their sum is −7x − 3x = −10x.",
  },
  retry: {
    prompt: "What is the coefficient of x³ in x²(x − 4)(x − 6) + 7x³?",
    choices: ["−10", "24", "−3"],
    answer: "−3",
    explanation:
      "The two cross terms give −10x. Multiplication by x² gives −10x³. Add 7x³ to get −3x³.",
  },
  returnTask: {
    prompt: "What is the leading coefficient of x³(x − 5)(x − 4) − x⁵ + 11x⁴?",
    choices: ["20", "−9", "2", "11"],
    answer: "2",
    choiceChecks: {
      "20": "Which power of x has coefficient 20? Is there a higher power left?",
      "−9": "What happens when you add 11x⁴ to the cross terms?",
      "11": "Which terms in the product also contribute to x⁴?",
    },
    explanation: "The x⁵ terms cancel. Combine −5x⁴ and −4x⁴ with 11x⁴. The leading term is 2x⁴.",
  },
};

const constantProduct: Recovery = {
  ...representationsRecovery(883, "constant")!,
  returnTask: {
    prompt: "What is the leading coefficient of x³(x − 5)(x − 4) − x⁵ + 9x⁴?",
    choices: ["20", "−9", "9", "1"],
    answer: "20",
    choiceChecks: {
      "−9": "After expanding the product, what happens when you combine its term in x⁴ with +9x⁴?",
      "9": "What coefficient of x⁴ does the product contribute before you add 9x⁴?",
      "1": "What happens to the highest power from the product when you subtract x⁵?",
    },
    explanation:
      "The product is x⁵ − 9x⁴ + 20x³. The two highest powers cancel with the other terms. The remaining coefficient is 20.",
  },
};

const squares: Recovery = {
  title: "Find both zeros of a difference of squares",
  earlierLesson: "Integrated Math 2, Lesson 11.7",
  step: {
    prompt: "What are all the real zeros of x² − 64?",
    choices: ["8 only", "−8 and 8", "−32 and 32"],
    answer: "−8 and 8",
    explanation: "Factor x² − 64 as (x − 8)(x + 8). Each factor gives a zero.",
  },
  retry: {
    prompt: "What are all the real zeros of (x² − 25)²?",
    choices: ["−5 and 5", "5 only", "−25 and 25"],
    answer: "−5 and 5",
    explanation:
      "Both 5 and −5 make x² − 25 equal to zero. Squaring the factor does not change its distinct zeros.",
  },
  returnTask: {
    prompt: "Find all distinct real zeros of (x² − 9)³(2x + 6)²(x² + 4).",
    choices: ["−3 only", "−3, −2, 2 and 3", "−3 and 3"],
    answer: "−3 and 3",
    choicePractice: { "−3, −2, 2 and 3": lessonChecks["1.5"][0] },
    choiceChecks: {
      "−3 only": "Which positive input also makes the factor x² − 9 zero?",
      "−3, −2, 2 and 3": "Can the square of a real number make x² + 4 equal zero?",
    },
    explanation:
      "The first factor gives −3 and 3. The second repeats −3. The last factor is positive for every real input.",
  },
};

const copies: Recovery = {
  title: "Count every copy of the same factor",
  earlierLesson: "Integrated Math 3, Lesson 3.5",
  step: {
    prompt: "What is the multiplicity of 4 in (x − 4)²(x − 4)³?",
    choices: ["6", "3", "5"],
    answer: "5",
    explanation: "The two powers share a base. Add their exponents to get 2 + 3 = 5.",
  },
  retry: {
    prompt: "What is the multiplicity of −2 in (x + 2)³(3x + 6)?",
    choices: ["4", "3", "6"],
    answer: "4",
    explanation:
      "Write 3x + 6 as 3(x + 2). This adds one more copy of x + 2 to the original three.",
  },
  returnTask: {
    prompt: "What is the multiplicity of 5 in (x² − 25)³(2x − 10)⁴?",
    choices: ["3", "7", "12", "4"],
    answer: "7",
    choiceChecks: {
      "3": "How many additional copies of x − 5 come from the factor (2x − 10)⁴?",
      "12": "When multiplying powers of the same factor, do you add the exponents or multiply them?",
      "4": "How many copies of x − 5 occur when you factor (x² − 25)³?",
    },
    explanation:
      "Each copy of x² − 25 contains one factor x − 5. Each copy of 2x − 10 contains one more. Count 3 + 4 = 7.",
  },
};

const crossings: Recovery = {
  title: "Connect multiplicity to a sign change",
  earlierLesson: "Integrated Math 3, Lesson 3.5",
  step: {
    prompt: "What are the signs of (x − 2)⁴ just to the left and right of 2, in that order?",
    choices: ["−, +", "+, +", "+, −", "−, −"],
    answer: "+, +",
    explanation: "An even power is positive on both sides of its zero. There is no change of sign.",
  },
  retry: {
    prompt: "What are the signs of −(x + 3)³ just to the left and right of −3, in that order?",
    choices: ["−, +", "−, −", "+, −", "+, +"],
    answer: "+, −",
    explanation:
      "The cube is negative on the left and positive on the right. The minus sign makes the left value positive and the right value negative.",
  },
  returnTask: {
    prompt: "Where does the graph of (x + 6)³(x − 4)² cross the x-axis?",
    choices: ["−6 only", "4 only", "Both zeros", "Neither zero"],
    answer: "−6 only",
    choiceChecks: {
      "4 only": "Which factor has an odd exponent, and where does it vanish?",
      "Both zeros": "Does (x − 4)² change sign as x passes through 4?",
      "Neither zero": "Check the signs of the product at −7 and −5. Do they agree?",
    },
    explanation:
      "At −6 the multiplicity is odd, so the sign changes. At 4 the multiplicity is even, so the graph touches the axis and turns.",
  },
};

const pairCount: Recovery = {
  title: "Count copies of the conjugate zero",
  earlierLesson: "Integrated Math 3, Lesson 3.5",
  step: {
    prompt: "What is the multiplicity of −2i in (x − 2i)³(x + 2i)³?",
    choices: ["6", "3", "1"],
    answer: "3",
    explanation: "Only x + 2i vanishes at −2i. Its exponent is 3.",
  },
  retry: {
    prompt: "What is the multiplicity of 3i in (x² + 9)²?",
    choices: ["2", "4", "1"],
    answer: "2",
    explanation:
      "Each copy of x² + 9 contains one factor x − 3i and one factor x + 3i. The square gives two of each.",
  },
  returnTask: {
    prompt:
      "A nonzero real-coefficient polynomial has a zero at −2 + 5i of multiplicity 4. What is the multiplicity of −2 − 5i?",
    choices: ["8", "1", "4", "2"],
    answer: "4",
    choiceChecks: {
      "8": "Does 8 count both members of the conjugate pair or just the requested zero?",
      "1": "What happens to the exponent when you conjugate a repeated linear factor?",
      "2": "Does the given multiplicity describe a single zero or a total to split across the pair?",
    },
    explanation:
      "For a polynomial with real coefficients, the two nonreal conjugate zeros have equal multiplicities. Each occurs four times.",
  },
};

const pairSum: Recovery = {
  title: "Find the middle coefficient from a conjugate sum",
  earlierLesson: "Integrated Math 3, Lesson 1.3",
  step: {
    prompt: "What is the sum of 4 + 3i and 4 − 3i?",
    choices: ["8", "−8", "6i", "25"],
    answer: "8",
    explanation: "The imaginary terms cancel. Add the two real parts to get 4 + 4 = 8.",
  },
  retry: {
    prompt: "Two roots have sum 6. What is B in their monic quadratic x² + Bx + C?",
    choices: ["6", "3", "−6"],
    answer: "−6",
    explanation: "Expand (x − r)(x − s). The middle term is −(r + s)x. Negate the sum to get −6.",
  },
  returnTask: {
    prompt: "The roots of x² + Bx + C are −5 + 2i and −5 − 2i. What is B?",
    choices: ["−10", "10", "29", "−5"],
    answer: "10",
    choiceChecks: {
      "−10":
        "In (x − r)(x − s), how does the sign of the x coefficient compare with the sign of r + s?",
      "29": "Does the product of the roots give the coefficient of x or the constant term?",
      "−5": "When you expand the two factors, how many terms contribute to the coefficient of x?",
    },
    explanation:
      "The roots add to −10. The coefficient of x is the opposite of that sum, so B = 10.",
  },
};

const pairProduct: Recovery = {
  title: "Find the constant from a conjugate product",
  earlierLesson: "Integrated Math 3, Lesson 1.3",
  step: {
    prompt: "Find (3 + 2i)(3 − 2i).",
    choices: ["5", "13", "9"],
    answer: "13",
    explanation: "Use the difference of squares. The product is 9 − 4i² = 9 + 4 = 13.",
  },
  retry: {
    prompt: "Find (−4 + 5i)(−4 − 5i).",
    choices: ["−9", "9", "41"],
    answer: "41",
    explanation:
      "Square the real part to get 16. Subtract (5i)² = −25. The result is 16 + 25 = 41.",
  },
  returnTask: {
    prompt: "The roots of x² + Bx + C are 1 + 7i and 1 − 7i. What is C?",
    choices: ["50", "−48", "−2", "48"],
    answer: "50",
    choiceChecks: {
      "−48": "In the product (1 + 7i)(1 − 7i), what sign does −49i² have?",
      "−2": "Which coefficient comes from the product of the two roots rather than their sum?",
      "48": "After the imaginary terms cancel, what sign connects the two squares in the product?",
    },
    explanation:
      "The constant is the product of the two roots. Calculate 1² − (7i)² = 1 + 49 = 50.",
  },
};

const degreeCount: Recovery = {
  title: "Count the degree contributed by each factor",
  earlierLesson: "Integrated Math 3, Lesson 3.5",
  step: {
    prompt: "What degree does the factor (x² + 4)² contribute to a nonzero product?",
    choices: ["2", "4", "8"],
    answer: "4",
    explanation:
      "The squared quadratic has leading term x² × x² = x⁴. It contributes four to the degree.",
  },
  retry: {
    prompt: "What is the degree of (x − 1)³(x² + 16)?",
    choices: ["5", "4", "3"],
    answer: "5",
    explanation:
      "The first factor contributes three and the quadratic contributes two. Add the degrees to get five.",
  },
  returnTask: {
    prompt:
      "A nonzero real-coefficient polynomial has a triple zero at 1 + 2i and a triple zero at 4. What is its least possible degree?",
    choices: ["6", "7", "9", "12"],
    answer: "9",
    choiceChecks: {
      "6": "Which additional zero must accompany 1 + 2i for the coefficients to be real?",
      "7": "Does the conjugate of a triple zero occur once or with the same multiplicity?",
      "12": "Does conjugating the real zero 4 give a different zero that needs more factors?",
    },
    explanation:
      "Include a triple zero at 1 − 2i. The three zeros each contribute three. The product [(x − 1)² + 4]³(x − 4)³ has degree nine.",
  },
};

const signs: Recovery = {
  title: "Test signs between consecutive roots",
  earlierLesson: "Integrated Math 3, Lesson 1.7",
  step: {
    prompt: "At x = −1, what is the sign of (3 − x)(x + 4)?",
    choices: ["Negative", "Zero", "Positive"],
    answer: "Positive",
    explanation: "The factors are 3 − (−1) = 4 and −1 + 4 = 3. Their product is positive.",
  },
  retry: {
    prompt: "What is the sign of (1 − x)(x + 2)² at x = 4?",
    choices: ["Negative", "Positive", "Zero"],
    answer: "Negative",
    explanation: "The first factor is −3. The square is 36. Their product is negative.",
  },
  returnTask: {
    prompt:
      "For −(6 − x)²(x + 1), what are the signs on the three open intervals separated by −1 and 6, from left to right?",
    choices: ["−, +, +", "+, −, −", "+, −, +", "−, −, +"],
    answer: "+, −, −",
    choiceChecks: {
      "−, +, +":
        "What happens to the sign of the product when you apply the minus sign outside the parentheses?",
      "+, −, +": "Is (6 − x)² positive or negative on either side of 6?",
      "−, −, +":
        "Check the sign of the product at −2 and at 7. How does the square affect each sign?",
    },
    explanation:
      "The square is positive off the roots. The minus sign reverses the sign of x + 1. Only the root −1 changes the sign.",
  },
};

const boundaries: Recovery = {
  title: "Include boundary and isolated solutions",
  earlierLesson: "Integrated Math 3, Lesson 1.7",
  step: {
    prompt:
      "A quadratic is negative between its only zeros −3 and 5 and positive outside. Where is it at most zero?",
    choices: ["(−3, 5)", "[−3, 5]", "(−∞, −3] ∪ [5, ∞)"],
    answer: "[−3, 5]",
    explanation:
      "At most zero includes negative outputs and both zeros. Use brackets at both endpoints.",
  },
  retry: {
    prompt:
      "A quadratic is positive between its only zeros −4 and 2 and negative outside. Where is it strictly positive?",
    choices: ["[−4, 2]", "(−∞, −4) ∪ (2, ∞)", "(−4, 2)"],
    answer: "(−4, 2)",
    explanation:
      "Neither zero is positive. Keep the interval between the zeros and exclude the two endpoints.",
  },
  returnTask: {
    prompt:
      "Solve (x + 5)²(x − 3) ≥ 0. The signs on the open intervals from left to right are −, −, +.",
    choices: ["{−5} ∪ [3, ∞)", "[3, ∞)", "(3, ∞)", "[−5, 3]"],
    answer: "{−5} ∪ [3, ∞)",
    choiceChecks: {
      "[3, ∞)": "What is the value at x = −5? Does the inequality allow equality?",
      "(3, ∞)": "Which inputs make the product exactly zero? Does the comparison include them?",
      "[−5, 3]": "Test x = 0 between the two zeros. Does the product meet the inequality?",
    },
    explanation:
      "Include the positive interval and both zeros. The sign is negative on each side of −5, so −5 is an isolated solution.",
  },
};

const binomial: Recovery = {
  title: "Find the next coefficient after leading powers cancel",
  earlierLesson: "Integrated Math 3, Lesson 2.5",
  step: {
    prompt: "What is the coefficient of x³ in (x + 3)⁴?",
    choices: ["3", "81", "12"],
    answer: "12",
    explanation:
      "Choose the constant 3 from one of the four factors and x from each remaining factor. The coefficient is 4 × 3 = 12.",
  },
  retry: {
    prompt: "What is the coefficient of x⁴ in (x − 4)⁵?",
    choices: ["−20", "20", "−4"],
    answer: "−20",
    explanation: "Each of the five factors can supply −4. The coefficient of x⁴ is 5 × (−4) = −20.",
  },
  returnTask: {
    prompt: "What is the leading coefficient of (x − 3)⁶ − x⁶ + 2?",
    choices: ["1", "−18", "18", "−3"],
    answer: "−18",
    choiceChecks: {
      "1": "What happens to the x⁶ term when you subtract x⁶?",
      "18": "When you choose one constant from the six factors, which sign does that constant carry?",
      "−3": "How many different factors can supply the single constant term in a product that gives x⁵?",
    },
    explanation:
      "The sixth powers cancel. The next term is 6(−3)x⁵ = −18x⁵. No other term changes its coefficient.",
  },
};

export function polynomialsRecovery(row: number, part: string, attempt = 1): Recovery | undefined {
  if (row === 867 || row === 874) {
    if (part === "left") return leftEnd;
    if (part === "right") return rightEnd;
    if (part === "coefficient") return row === 867 ? reflection : binomial;
  }
  if (row === 868 && part === "coefficient")
    return attempt % 3 === 2 ? constantProduct : crossTerms;
  if ((row === 868 || row === 874) && part === "degree") return earlier(lessonChecks["1.4"][0]);
  if (row === 872) {
    if (part === "lower" || part === "upper") return squares;
    if (part === "lowerCount" || part === "upperCount") return copies;
    if (part === "crossings") return crossings;
  }
  if (row === 870) {
    if (part === "imaginary") return earlier(lessonChecks["1.5"][1]);
    if (part === "multiplicity") return pairCount;
    if (part === "linear") return pairSum;
    if (part === "constant") return pairProduct;
    if (part === "degree") return degreeCount;
  }
  if (row === 760) {
    if (part === "lower" || part === "upper") return earlier(lessonChecks["1.5"][2]);
    if (part === "signs") return signs;
    if (part === "solution") return boundaries;
  }
  return undefined;
}
