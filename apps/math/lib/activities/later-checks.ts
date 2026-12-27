import type { StepCheck } from "./step-check";

const logBase: StepCheck = [
  "Current step",
  "In log₇ 49 = 2, which number is the base?",
  "7",
  "49",
  "2",
  "Rewrite the statement as a power.",
  "7² = 49, so 7 is the base.",
];
const logArgument: StepCheck = [
  "Current step",
  "What is the argument in log₃ 81 = 4?",
  "81",
  "3",
  "4",
  "Find the value produced by the power.",
  "3⁴ = 81. The argument is 81.",
];
const commonBase: StepCheck = [
  "IM2 Lesson 10.7",
  "Rewrite 9ʸ = 1/27 with base 3.",
  "3²ʸ = 3⁻³",
  "3²ʸ = 3³",
  "3⁹ʸ = 3⁻³",
  "Write the reciprocal as a negative power.",
  "9 = 3² and 1/27 = 3⁻³. The exponent on the left becomes 2y.",
];
const exponentEquation: StepCheck = [
  "IM2 Lesson 10.7",
  "If 5³ʸ = 5⁻², what is y?",
  "−2/3",
  "−3/2",
  "2/3",
  "Equal powers of the same base greater than 1 have equal exponents.",
  "3y = −2. Divide both sides by 3.",
];
const logValue: StepCheck = [
  "Current step",
  "If 8⁻¹ = 1/8, what is log₈(1/8)?",
  "−1",
  "1/8",
  "1",
  "Read the exponent.",
  "The logarithm gives the exponent on 8, which is −1.",
];
const logRule: StepCheck = [
  "Current step",
  "Which function reverses y = 6ˣ?",
  "y = log₆ x",
  "y = 6x",
  "y = x⁶",
  "Interchange the input and output.",
  "Solving x = 6ʸ for y gives y = log₆ x.",
];
const logFraction: StepCheck = [
  "Current step",
  "Which function reverses y = (1/3)ˣ?",
  "y = log₍₁⁄₃₎ x",
  "y = log₃ x",
  "y = (1/3)x",
  "Keep the same base in the inverse.",
  "The exponent that gives x from the base 1/3 is log₍₁⁄₃₎ x.",
];
const logDomain: StepCheck = [
  "IM3 Lesson 5.1",
  "Which values can 2ʸ produce for real y?",
  "All positive numbers",
  "All real numbers",
  "All nonnegative numbers",
  "Check whether a power of 2 can be zero.",
  "2ʸ stays positive and reaches every positive value. These values are the inputs for log₂ x.",
];
const logRange: StepCheck = [
  "IM3 Lesson 4.2",
  "A function has domain all real numbers and has an inverse. What is the range of its inverse?",
  "All real numbers",
  "Only positive numbers",
  "Only nonnegative numbers",
  "Exchange the input and output sets.",
  "The original inputs become outputs of the inverse.",
];
const logBoundary: StepCheck = [
  "Current step",
  "Which line is the vertical asymptote of y = log₅ x?",
  "x = 0",
  "y = 0",
  "x = 1",
  "Find where the argument reaches zero.",
  "The argument is positive for x > 0. As x approaches 0 from the right, y decreases without bound.",
];
const logCrossing: StepCheck = [
  "IM3 Lesson 5.1",
  "Which x makes 6⁰ = x true?",
  "1",
  "0",
  "6",
  "Use the zero exponent rule.",
  "6⁰ = 1, so log₆ 1 = 0.",
];
const logVerticalIntercept: StepCheck = [
  "IM1 Lesson 3.4",
  "Which input must you test for a y-intercept?",
  "0",
  "1",
  "−1",
  "Think about every point on the vertical axis.",
  "The y-axis has x = 0. A function that excludes 0 from its domain has no y-intercept.",
];
const logDecrease: StepCheck = [
  "IM3 Lesson 5.1",
  "As the exponent increases, what happens to (1/4)ˣ?",
  "It decreases.",
  "It increases.",
  "It stays constant.",
  "Compare exponents 0 and 1.",
  "The values fall from 1 to 1/4. The positive base is less than 1, so the function and its logarithmic inverse decrease.",
];
const logIncrease: StepCheck = [
  "IM3 Lesson 5.1",
  "As the exponent increases, what happens to 7ˣ?",
  "It increases.",
  "It decreases.",
  "It stays constant.",
  "Compare exponents 0 and 1.",
  "The values rise from 1 to 7. The base exceeds 1, so the function and its logarithmic inverse increase.",
];
const logSmallLeft: StepCheck = [
  "Current step",
  "As x approaches 0 from the right, what happens to the logarithm of x with base 1/2?",
  "It increases without bound.",
  "It approaches 0.",
  "It decreases without bound.",
  "Consider the exponents that give 1/2, 1/4 and 1/8.",
  "The exponents 1, 2 and 3 increase. Larger positive exponents produce successively smaller inputs.",
];
const logSmallRight: StepCheck = [
  "Current step",
  "As x increases without bound, what happens to the logarithm of x with base 1/2?",
  "It decreases without bound.",
  "It increases without bound.",
  "It approaches 1.",
  "Consider the exponents that give 2, 4 and 8.",
  "The exponents −1, −2 and −3 decrease. Larger inputs require more negative exponents.",
];
const logBigLeft: StepCheck = [
  "Current step",
  "As x approaches 0 from the right, what happens to log₄ x?",
  "It decreases without bound.",
  "It increases without bound.",
  "It approaches 0.",
  "Consider powers of 4 with negative exponents.",
  "The inputs 1/4, 1/16 and 1/64 give −1, −2 and −3. Smaller positive inputs require more negative exponents.",
];
const logBigRight: StepCheck = [
  "Current step",
  "As x increases without bound, what happens to log₄ x?",
  "It increases without bound.",
  "It approaches 4.",
  "It decreases without bound.",
  "Consider the powers 4, 16 and 64.",
  "The outputs 1, 2 and 3 increase. Larger powers give larger outputs with no upper bound.",
];
const logPlot: StepCheck = [
  "Current step",
  "Which point lies on y = log₇ x when y = −1?",
  "(1/7, −1)",
  "(7, −1)",
  "(−7, −1)",
  "Solve x = 7ʸ.",
  "7⁻¹ = 1/7. Put the input first in the point.",
];
const shiftRule: StepCheck = [
  "IM2 Lesson 8.7",
  "Shift y = f(x) left by 4 units. Which rule gives the result?",
  "y = f(x + 4)",
  "y = f(x − 4)",
  "y = f(x) + 4",
  "Find the new input that sends 0 into f.",
  "The expression x + 4 equals 0 at x = −4. The graph shifts left 4 units.",
];
const readBase: StepCheck = [
  "Current step",
  "A logarithm with base b gives 1 at x = 12. Find b.",
  "12",
  "1/12",
  "1",
  "Write the equation in exponential form.",
  "b¹ = 12 gives b = 12.",
];
const shiftDomain: StepCheck = [
  "IM1 Lesson 6.1",
  "Which inputs make x + 5 positive?",
  "x > −5",
  "x ≥ −5",
  "x > 5",
  "Start with x + 5 > 0.",
  "Subtract 5. The endpoint gives 0 and must be excluded.",
];
const shiftBoundary: StepCheck = [
  "IM2 Lesson 8.7",
  "A vertical asymptote is x = 0. Where is it after a shift left by 6 units?",
  "x = −6",
  "x = 6",
  "y = −6",
  "Subtract 6 from each horizontal coordinate.",
  "The line moves from x = 0 to x = −6.",
];
const logExponential: StepCheck = [
  "IM3 Lesson 6.1",
  "Which equation means log₃ t = 5?",
  "3⁵ = t",
  "5³ = t",
  "t⁵ = 3",
  "Write the base raised to the logarithm.",
  "The base is 3 and the exponent is 5. The result must equal t.",
];
const powerRewrite: StepCheck = [
  "IM2 Lesson 10.4",
  "Express 49 raised to the power 3/2 using the square of 7.",
  "(7²)^(3/2)",
  "(7³)^(1/2)",
  "(7²)^(2/3)",
  "Replace only the base.",
  "Since 49 = 7², the outer exponent stays 3/2.",
];
const powerPower: StepCheck = [
  "IM2 Lesson 10.1",
  "Simplify (3⁴)².",
  "3⁸",
  "3⁶",
  "3¹⁶",
  "Write two factors of 3⁴.",
  "The exponents add to 8. Equivalently, multiply 4 by 2.",
];
const evaluatePower: StepCheck = [
  "IM1 Lesson 1.1",
  "What is 3⁵?",
  "243",
  "15",
  "125",
  "Multiply five factors of 3.",
  "3 × 3 × 3 × 3 × 3 = 243.",
];
const equalArguments: StepCheck = [
  "IM3 Lesson 6.1",
  "If log₂ u = log₂ v and both arguments are positive, what follows?",
  "u = v",
  "u + v = 2",
  "uv = 1",
  "Raise 2 to each side.",
  "The exponential function reverses both logarithms, giving u = v.",
];
const standardQuadratic: StepCheck = [
  "IM1 Lesson 2.4",
  "Write 2x² + 4 = 5x with zero on the right.",
  "2x² − 5x + 4 = 0",
  "2x² + 5x + 4 = 0",
  "2x² − 5x − 4 = 0",
  "Subtract 5x on both sides.",
  "The 4 stays positive and the linear term on the left is −5x.",
];
const factorQuadratic: StepCheck = [
  "IM2 Lesson 11.6",
  "Factor 2x² − 5x − 3.",
  "(2x + 1)(x − 3)",
  "(2x − 1)(x + 3)",
  "(2x − 3)(x + 1)",
  "Compare the cross terms with −5x.",
  "The cross terms −6x and x sum to −5x. The constants multiply to −3.",
];
const factorRoots: StepCheck = [
  "IM2 Lesson 12.4",
  "Solve (4x + 1)(x − 2) = 0.",
  "−1/4 and 2",
  "1/4 and −2",
  "−4 and 2",
  "Set each factor equal to zero.",
  "4x + 1 = 0 gives −1/4. The other factor gives 2.",
];
const quadraticValue: StepCheck = [
  "IM1 Lesson 1.2",
  "Find 8t² − 4 when t = −1/2.",
  "−2",
  "−6",
  "0",
  "Square the entire fraction before multiplying.",
  "The square is 1/4, so 8(1/4) − 4 = −2.",
];
const linearValue: StepCheck = [
  "IM1 Lesson 1.2",
  "Find 9t when t = −2/3.",
  "−6",
  "6",
  "−3",
  "Multiply the numerator by 9.",
  "9(−2/3) = −18/3 = −6.",
];
const validLog: StepCheck = [
  "IM3 Lesson 6.1",
  "Which pair can be the two arguments in a true equation log₃ u = log₃ v?",
  "(4, 4)",
  "(0, 0)",
  "(−4, −4)",
  "Check that both logarithms exist.",
  "Both arguments must be positive and equal. Only (4, 4) works.",
];
const invert: StepCheck = [
  "IM1 Lesson 2.6",
  "If 25 = 1/u, find u.",
  "1/25",
  "25",
  "−25",
  "Multiply both sides by u.",
  "25u = 1 gives u = 1/25.",
];
const commonLog: StepCheck = [
  "IM3 Lesson 6.1",
  "Which equation is equivalent to log₁₀ u = 0.2?",
  "u = 10^0.2",
  "u = 0.2¹⁰",
  "u = 10(0.2)",
  "Identify the base and exponent.",
  "The base is 10. Raise 10 to the power 0.2.",
];
const subtractOne: StepCheck = [
  "IM1 Lesson 2.2",
  "If 1 + r = 2ᵗ, find r.",
  "2ᵗ − 1",
  "2^(t − 1)",
  "2ᵗ + 1",
  "Subtract 1 on both sides.",
  "Subtract 1 from the whole power. Its exponent stays t.",
];
const percent: StepCheck = [
  "Entry skill",
  "Write 0.036 as a percent.",
  "3.6%",
  "0.36%",
  "36%",
  "Multiply the decimal by 100.",
  "0.036 × 100 = 3.6. The rate is 3.6%.",
];
const targetLine: StepCheck = [
  "IM1 Lesson 4.1",
  "Which equation draws a horizontal line through (5, 2)?",
  "y = 2",
  "x = 2",
  "y = 5",
  "Check which coordinate stays constant.",
  "The second coordinate is 2 at every point on the line.",
];
const logGraph: StepCheck = [
  "IM3 Lesson 6.1",
  "Which point lies on y = log₂(x + 3)?",
  "(1, 2)",
  "(2, 1)",
  "(1, 4)",
  "Test x = 1 first.",
  "At x = 1 the argument is 4. The exponent that gives 4 from 2 is 2.",
];
const takeLog: StepCheck = [
  "IM3 Lesson 6.1",
  "If 2ᵗ = 13, which equation applies a common logarithm to both sides?",
  "log₁₀(2ᵗ) = log₁₀ 13",
  "log₁₀(2ᵗ) = 13",
  "2ᵗ = log₁₀ 13",
  "Apply the same operation to each positive quantity.",
  "The logarithm must act on the whole power and on 13.",
];
const logPower: StepCheck = [
  "IM3 Lesson 6.2",
  "Expand log₁₀(3^(2x + 1)).",
  "(2x + 1)log₁₀ 3",
  "2x log₁₀ 3 + 1",
  "3 log₁₀(2x + 1)",
  "Move the entire exponent in front of the logarithm.",
  "The exponent is 2x + 1. Multiply the logarithm by that whole expression.",
];
const isolateLinear: StepCheck = [
  "IM1 Lesson 2.3",
  "If 3x − 5 = u, find x.",
  "(u + 5)/3",
  "u/3 + 5",
  "(u − 5)/3",
  "Undo subtraction before division.",
  "Add 5, then divide both sides by 3.",
];
const roundFour: StepCheck = [
  "IM1 Lesson 1.6",
  "Round 2.73846 to four decimal places.",
  "2.7385",
  "2.7384",
  "2.738",
  "Look at the fifth decimal digit.",
  "The fifth digit is 6, so increase the fourth digit from 4 to 5.",
];
const logInequality: StepCheck = [
  "IM3 Lesson 6.1",
  "For 0 < a < b, which comparison is true?",
  "log₁₀ a < log₁₀ b",
  "log₁₀ a > log₁₀ b",
  "log₁₀ a = log₁₀ b",
  "Check whether the base exceeds 1.",
  "A logarithm with base 10 increases, so it preserves the order.",
];
const collect: StepCheck = [
  "IM1 Lesson 1.4",
  "Factor t from 3ta − 5tb.",
  "t(3a − 5b)",
  "t(3a + 5b)",
  "t(3a − 5tb)",
  "Identify the factors that multiply t in each term.",
  "Both terms contain t. The remaining factors are 3a and 5b, with subtraction between them.",
];
const coefficientSign: StepCheck = [
  "IM3 Lesson 6.1",
  "What is the sign of log₁₀ 3 − log₁₀ 9?",
  "Negative",
  "Positive",
  "Zero",
  "Compare the arguments using the increasing logarithm.",
  "Since 3 < 9, the first logarithm is smaller and the difference is negative.",
];
const reverse: StepCheck = [
  "IM1 Lesson 6.1",
  "Solve −3t > 6.",
  "t < −2",
  "t > −2",
  "t < 2",
  "Check the sign of the divisor.",
  "Dividing by −3 reverses the inequality and gives t < −2.",
];
const negativePower: StepCheck = [
  "IM2 Lesson 10.3",
  "Which comparison is true?",
  "3⁻² > 4⁻²",
  "3⁻² < 4⁻²",
  "3⁻² = 4⁻²",
  "Write each power as a reciprocal.",
  "1/9 exceeds 1/16 because 9 is the smaller positive denominator.",
];
const changeBase: StepCheck = [
  "Current step",
  "Which quotient equals log₇ 3?",
  "log₁₀ 3 / log₁₀ 7",
  "log₁₀ 7 / log₁₀ 3",
  "log₁₀ 3 / 7",
  "Start with 7ʸ = 3 and take common logarithms.",
  "The result is y log₁₀ 7 = log₁₀ 3. Divide by log₁₀ 7.",
];
const smallLog: StepCheck = [
  "IM3 Lesson 6.1",
  "Which interval contains log₁₀ 0.2?",
  "Between −1 and 0",
  "Between 0 and 1",
  "Between −2 and −1",
  "Compare 0.2 with 10⁻¹ and 10⁰.",
  "0.1 < 0.2 < 1, so its logarithm is between −1 and 0.",
];
const largeLog: StepCheck = [
  "IM3 Lesson 6.1",
  "Which interval contains log₁₀ 6?",
  "Between 0 and 1",
  "Between 1 and 2",
  "Between −1 and 0",
  "Compare 6 with consecutive powers of 10.",
  "1 < 6 < 10, so the logarithm is between 0 and 1.",
];
const unitCount: StepCheck = [
  "Entry skill",
  "A population is 2,400. What value represents it in hundreds?",
  "24",
  "240",
  "2.4",
  "Count groups of 100.",
  "2,400 divided by 100 equals 24.",
];
const intersectX: StepCheck = [
  "IM2 Lesson 9.4",
  "The graphs of y = x + 4 and y = 7 intersect. What is the x-coordinate?",
  "3",
  "7",
  "11",
  "Set the two outputs equal.",
  "Solve x + 4 = 7 to get x = 3.",
];
const intersectY: StepCheck = [
  "IM2 Lesson 9.4",
  "A curve intersects y = 6 at x = 8. What is the y-coordinate?",
  "6",
  "8",
  "2",
  "Every point on the line has the same height.",
  "The intersection is (8, 6).",
];
const calendar: StepCheck = [
  "IM1 Lesson 1.2",
  "If t counts years after 2015, which year corresponds to t = 8?",
  "2023",
  "2022",
  "2007",
  "The starting year has t = 0.",
  "Add 8 to 2015 to get 2023.",
];
const lnPower: StepCheck = [
  "IM3 Lesson 6.2",
  "Write 3 ln 5 as one logarithm.",
  "ln 125",
  "ln 15",
  "ln 8",
  "Use 3 as an exponent.",
  "3 ln 5 = ln(5³) = ln 125.",
];
const lnQuotient: StepCheck = [
  "IM3 Lesson 6.2",
  "Combine ln 10 − ln 4.",
  "ln(5/2)",
  "ln 6",
  "ln 40",
  "Subtraction of logs corresponds to division.",
  "10/4 = 5/2, so the result is ln(5/2).",
];
const lnProduct: StepCheck = [
  "IM3 Lesson 6.2",
  "Combine ln 3 + ln 7.",
  "ln 21",
  "ln 10",
  "ln(3/7)",
  "Addition of logs corresponds to multiplication.",
  "3 times 7 equals 21. The result is ln 21.",
];
const fractionPower: StepCheck = [
  "IM2 Lesson 10.2",
  "Simplify (1/3)² ÷ (1/3)⁵.",
  "27",
  "1/27",
  "1/2187",
  "Subtract the exponent in the denominator.",
  "The exponent is 2 − 5 = −3. The reciprocal of (1/3)³ is 27.",
];
const lnInverse: StepCheck = [
  "IM3 Lesson 6.1",
  "Simplify ln(e⁷).",
  "7",
  "e",
  "1",
  "The natural logarithm has base e.",
  "The exponent on e is 7. The natural logarithm returns that exponent.",
];
const lnExponential: StepCheck = [
  "IM3 Lesson 6.1",
  "Rewrite ln u = 6.",
  "u = e⁶",
  "u = 6ᵉ",
  "u = 6e",
  "Use the base of the natural logarithm.",
  "The logarithm has base e, so e⁶ = u.",
];
const twoRoots: StepCheck = [
  "IM2 Lesson 12.4",
  "Which real numbers solve 3x² = 27?",
  "−3 and 3",
  "3 only",
  "−9 and 9",
  "Divide by 3. Factor the difference of squares.",
  "x² − 9 = (x − 3)(x + 3) = 0. The two roots are −3 and 3.",
];
const logLinearDomain: StepCheck = [
  "IM3 Lesson 6.1",
  "Which x values make ln(5x) real?",
  "x > 0",
  "x ≥ 0",
  "All real numbers",
  "Check the sign of 5x.",
  "The argument must be positive. Dividing 5x > 0 by 5 gives x > 0.",
];
const signTest: StepCheck = [
  "IM1 Lesson 1.2",
  "For t = −4, what is the sign of 3t?",
  "Negative",
  "Positive",
  "Zero",
  "Check the signs of both factors.",
  "A positive number times a negative number is negative.",
];
const lnValid: StepCheck = [
  "IM3 Lesson 6.1",
  "The candidates for an equation with ln(4x) are −2 and 2. Which can you keep for testing?",
  "2 only",
  "−2 only",
  "Both",
  "Test the candidates in the original argument.",
  "4(−2) is negative. Only 4(2) gives a positive argument.",
];
const interest: StepCheck = [
  "IM3 Lesson 5.3",
  "Use A = Peʳᵗ with P = 400, r = 5% and t = 2. Choose the balance.",
  "400e^0.10",
  "400e^10",
  "400e^0.05",
  "Write the rate as a decimal before multiplying.",
  "5% = 0.05 and 0.05 × 2 = 0.10.",
];
const evaluateExp: StepCheck = [
  "IM3 Lesson 5.3",
  "Evaluate 200e^(0.04 × 5) to the nearest cent.",
  "244.28",
  "240.00",
  "208.16",
  "Evaluate the full exponent before rounding.",
  "The exponent is 0.2. Multiply e^0.2 by 200 to get about 244.28.",
];
const solveTime: StepCheck = [
  "Current step",
  "Solve 3e^(0.1t) = 12 for t.",
  "ln(4)/0.1",
  "ln(9)/0.1",
  "0.1 ln(4)",
  "Divide by 3 before taking logarithms.",
  "e^(0.1t) = 4, so 0.1t = ln 4. Divide by 0.1.",
];
const atLeast: StepCheck = [
  "IM1 Lesson 6.1",
  "A balance B must be at least 900. Choose the inequality.",
  "B ≥ 900",
  "B > 900",
  "B ≤ 900",
  "Decide whether exactly 900 qualifies.",
  "Equality is allowed, and larger amounts qualify.",
];
const roundHundredth: StepCheck = [
  "IM1 Lesson 1.6",
  "Round 6.398 to the nearest hundredth.",
  "6.40",
  "6.39",
  "6.38",
  "Inspect the thousandths digit.",
  "8 rounds the hundredths digit up. Carry 10 hundredths to 1 tenth.",
];
const solvePrincipal: StepCheck = [
  "IM1 Lesson 2.7",
  "If A = Pe³, which expression gives P?",
  "A/e³",
  "A − e³",
  "Ae³",
  "The exponential factor multiplies P.",
  "Divide both sides by the positive factor e³.",
];
const growthEquation: StepCheck = [
  "IM3 Lesson 5.3",
  "A(t) = 12eᵏᵗ. After 5 hours there are 36 units. Which equation fits?",
  "36 = 12e^(5k)",
  "12 = 36e^(5k)",
  "36 = 12e^(k + 5)",
  "Use 5 as the input and 36 as the output.",
  "Replace A(5) with 36 and t with 5.",
];
const solveRate: StepCheck = [
  "IM3 Lesson 6.4",
  "If e^(8k) = 5, what is k?",
  "ln(5)/8",
  "8 ln(5)",
  "ln(5/8)",
  "Take natural logarithms first.",
  "8k = ln 5. Divide by 8.",
];
const rateValue: StepCheck = [
  "IM3 Lesson 6.4",
  "Estimate ln(3)/4 to three decimal places.",
  "0.275",
  "0.750",
  "0.119",
  "Use the natural logarithm and round last.",
  "ln 3 is about 1.09861. Its quotient by 4 rounds to 0.275.",
];
const growthRule: StepCheck = [
  "IM3 Lesson 5.3",
  "Select the continuous growth model with initial amount 40 and growth constant 0.03.",
  "40e^(0.03t)",
  "0.03e^(40t)",
  "40e^(−0.03t)",
  "Check the value at t = 0 and the sign of the exponent.",
  "At t = 0 the amount is 40. A positive exponent coefficient gives growth.",
];
const growthTarget: StepCheck = [
  "IM1 Lesson 2.1",
  "Given A(t) = 20e^(0.2t), which equation finds when A reaches 70?",
  "20e^(0.2t) = 70",
  "20e^(0.2 × 70) = t",
  "70e^(0.2t) = 20",
  "The target is an output.",
  "Put 70 in place of A(t) and leave t unknown.",
];
const growthCompare: StepCheck = [
  "IM1 Lesson 6.1",
  "A = 9e^(2t) and B = 4e^(3t). Which inequality says B exceeds A?",
  "4e^(3t) > 9e^(2t)",
  "4e^(3t) < 9e^(2t)",
  "4e^(3t) ≥ 9e^(2t)",
  "Write B on the left.",
  "Exceeds means strictly greater than, so B > A.",
];
const growthRatio: StepCheck = [
  "IM2 Lesson 10.2",
  "Simplify e^(7t) / e^(4t).",
  "e^(3t)",
  "e^(11t)",
  "e^(7/4)",
  "Keep the base and subtract exponents.",
  "7t − 4t = 3t.",
];
const growthValue: StepCheck = [
  "IM3 Lesson 5.3",
  "Find 5e^(0.1 × 3) to two decimal places.",
  "6.75",
  "6.50",
  "5.53",
  "Compute the exponent first.",
  "5e^0.3 is about 6.7493, which rounds to 6.75.",
];
const halfLife: StepCheck = [
  "IM3 Lesson 5.3",
  "A(t) = A₀e^(−kt) with A₀ positive. The half-life is 12 years. Find e^(−12k).",
  "0.5",
  "2",
  "0.12",
  "Divide the remaining amount by the initial amount.",
  "One half-life leaves A₀/2. The ratio is 1/2.",
];
const decayRate: StepCheck = [
  "IM3 Lesson 6.4",
  "Solve e^(−6k) = 1/2 for k.",
  "ln(2)/6",
  "−ln(2)/6",
  "6 ln(2)",
  "Take natural logarithms and retain the minus sign.",
  "−6k = ln(1/2) = −ln 2. Divide by −6.",
];
const decayRule: StepCheck = [
  "IM3 Lesson 5.3",
  "Choose the decay model with initial mass 30 and decay constant 0.08.",
  "30e^(−0.08t)",
  "30e^(0.08t)",
  "0.08e^(−30t)",
  "Check the initial mass and the direction of change.",
  "The initial factor is 30. A negative exponent coefficient makes the mass decrease.",
];
const billion: StepCheck = [
  "Entry skill",
  "Convert 250 million years to billions of years.",
  "0.25",
  "2.5",
  "0.025",
  "One billion is 1,000 million.",
  "Divide 250 by 1,000 to get 0.25.",
];
const decaySubstitute: StepCheck = [
  "IM1 Lesson 1.2",
  "For t = 0.5, evaluate the exponent −0.06t.",
  "−0.03",
  "−0.12",
  "0.03",
  "Take half the signed coefficient.",
  "Half of −0.06 is −0.03.",
];
const decayValue: StepCheck = [
  "IM3 Lesson 5.3",
  "Find 60e^(−0.2) to one decimal place.",
  "49.1",
  "73.3",
  "48.0",
  "Use a negative exponent for decay.",
  "e^(−0.2) is about 0.81873. Multiplying by 60 gives about 49.1.",
];
const decayFraction: StepCheck = [
  "Entry skill",
  "A sample retains 17% of its initial mass. What fraction remains?",
  "0.17",
  "0.83",
  "1.17",
  "Write the percent as hundredths.",
  "17% remaining means 17/100 remains.",
];
const decayTime: StepCheck = [
  "IM3 Lesson 6.4",
  "If e^(−0.04t) = 0.3, what is t?",
  "ln(0.3)/(−0.04)",
  "ln(0.3)/0.04",
  "−0.04 ln(0.3)",
  "Take natural logarithms before dividing.",
  "−0.04t = ln(0.3). Dividing by −0.04 gives a positive time.",
];
const age: StepCheck = [
  "IM3 Lesson 6.4",
  "Round ln(0.25)/(−0.01) to the nearest year.",
  "139",
  "−139",
  "138",
  "A logarithm of a positive number below 1 is negative.",
  "The quotient is about 138.63, which rounds to 139.",
];
const halfBound: StepCheck = [
  "IM1 Lesson 8.5",
  "A mass halves every 10 years. Between which times does it reach 16% of its initial mass?",
  "20 and 30 years",
  "10 and 20 years",
  "30 and 40 years",
  "List the percentages after successive half-lives.",
  "After 20 years 25% remains. After 30 years 12.5% remains. These values enclose 16%.",
];
const roundUp: StepCheck = [
  "IM1 Lesson 1.6",
  "A deposit must be at least $18.421. What is the smallest deposit in whole cents?",
  "$18.43",
  "$18.42",
  "$18.41",
  "Compare each amount with the exact cutoff.",
  "$18.42 falls below the cutoff. The next cent gives $18.43.",
];
const negativeSquare: StepCheck = [
  "IM2 Lesson 11.7",
  "Factor 25 − t² with a minus sign outside.",
  "−(t − 5)(t + 5)",
  "−(t − 5)²",
  "−(t² + 25)",
  "Factor out −1 before factoring the difference of squares.",
  "25 − t² = −(t² − 25) = −(t − 5)(t + 5).",
];
const difference: StepCheck = [
  "IM2 Lesson 11.7",
  "Factor p² − q².",
  "(p − q)(p + q)",
  "(p − q)²",
  "(p + q)²",
  "Use two factors with opposite signs on q.",
  "The cross terms cancel in (p − q)(p + q), leaving p² − q².",
];
const cancel: StepCheck = [
  "Current step",
  "In (t − 2)(t + 1) / [(t − 2)(t + 6)], which factor can you cancel for allowed t?",
  "t − 2",
  "t + 1",
  "t + 6",
  "Find a whole factor in both products.",
  "Both products include t − 2. The original denominator still excludes 2 and −6.",
];
const signedCancel: StepCheck = [
  "Current step",
  "For allowed t, simplify (t − 3) / [−(t − 3)(t + 4)].",
  "−1/(t + 4)",
  "1/(t + 4)",
  "−1/(t − 3)",
  "Keep the sign outside the matching factor.",
  "Cancel t − 3. The denominator retains the minus sign and t + 4.",
];
const nonzero: StepCheck = [
  "Current step",
  "The original denominator is (x + 2)(x − 5). Which inputs must you exclude?",
  "−2 and 5",
  "2 and −5",
  "−2 only",
  "Set each factor equal to zero.",
  "At −2 or 5 the denominator is zero, even if a factor later cancels.",
];
const multiplyPowers: StepCheck = [
  "IM2 Lesson 10.1",
  "Multiply 3x²y by 4xy³.",
  "12x³y⁴",
  "12x²y³",
  "7x³y⁴",
  "Multiply coefficients and add exponents for each base.",
  "3 × 4 = 12. The exponents for x add to 3 and those for y add to 4.",
];
const dividePowers: StepCheck = [
  "IM2 Lesson 10.2",
  "For nonzero x and y, simplify 6x⁴y / (9x²y³).",
  "2x²/(3y²)",
  "2x²y²/3",
  "3y²/(2x²)",
  "Reduce the coefficients and subtract exponents for each variable.",
  "6/9 = 2/3. Two x factors remain above and two y factors remain below.",
];
const variables: StepCheck = [
  "Current step",
  "Which variables must be nonzero in 3a/(b²c)?",
  "b and c",
  "a, b and c",
  "Only b",
  "Check every variable in the denominator.",
  "Either b = 0 or c = 0 makes the denominator zero. A zero numerator is allowed.",
];
const reciprocal: StepCheck = [
  "Entry skill",
  "Dividing by 5/8 is equivalent to multiplying by which number?",
  "8/5",
  "5/8",
  "−5/8",
  "Find a number whose product with 5/8 is 1.",
  "Multiplying 5/8 by 8/5 gives 1.",
];
const commonFactor: StepCheck = [
  "IM2 Lesson 11.5",
  "Find the greatest common monomial factor of 6r² and 18r.",
  "6r",
  "6r²",
  "3r",
  "Use the greatest common factor of the coefficients and the smaller power of r.",
  "6 divides both coefficients. Both terms contain at least one r.",
];
const factorOut: StepCheck = [
  "IM2 Lesson 11.5",
  "Factor 2πr from 2πr² + 10πr. What factor remains?",
  "r + 5",
  "r² + 5r",
  "r + 10",
  "Divide each term by the common factor.",
  "The first term leaves r and the second leaves 5.",
];
const cylinder: StepCheck = [
  "IM2 Lesson 6.7",
  "Find the volume of a cylinder with radius r and height 7.",
  "7πr²",
  "14πr",
  "7π²r",
  "Multiply the area of the circular base by the height.",
  "The base has area πr². Multiplying by 7 gives 7πr².",
];
const ratio: StepCheck = [
  "Current step",
  "For positive r, simplify 2πr(r + 8)/(8πr²).",
  "(r + 8)/(4r)",
  "(r + 8)/4",
  "(r + 8)/(6r)",
  "Divide both products by 2πr.",
  "The numerator leaves r + 8. The denominator leaves 4r.",
];
const radius: StepCheck = [
  "IM2 Lesson 6.7",
  "Which radii give a cylinder with positive volume when its height is 10?",
  "r > 0",
  "r ≥ 0",
  "Every nonzero real r",
  "A radius is a distance. Check the case r = 0.",
  "A radius cannot be negative. Zero gives zero volume.",
];
const excludePair: StepCheck = [
  "IM2 Lesson 11.7",
  "For which x does x² − a² equal zero?",
  "x = a or x = −a",
  "Only x = 0",
  "Only x = a²",
  "Factor the difference of squares.",
  "(x − a)(x + a) vanishes at a and −a.",
];
const cancelBinomial: StepCheck = [
  "Current step",
  "For allowed inputs, simplify [(p + q)(r − s)] / [(q + p)(r + s)].",
  "(r − s)/(r + s)",
  "(p + q)/(r + s)",
  "1",
  "Look for a sum written in two orders.",
  "p + q and q + p are equal. Cancel that nonzero factor only.",
];
const monomialLcd: StepCheck = [
  "Current step",
  "Choose the least common denominator for 1/(6x²y) and 1/(4xy³).",
  "12x²y³",
  "24x³y⁴",
  "2xy",
  "Use the least common multiple of the coefficients and each largest exponent.",
  "12 is divisible by 6 and 4. The largest powers needed are x² and y³.",
];
const scale: StepCheck = [
  "IM1 Lesson 2.6",
  "For nonzero x and y, write 3/(2x) with denominator 6xy. What is the numerator?",
  "9y",
  "3y",
  "9x",
  "Find the factor that changes 2x to 6xy.",
  "Multiply the numerator and denominator by 3y. The new numerator is 9y.",
];
const addFractions: StepCheck = [
  "Current step",
  "For nonzero m, simplify 5a/m − 2b/m.",
  "(5a − 2b)/m",
  "(5a − 2b)/(2m)",
  "3ab/m",
  "Keep the common denominator.",
  "The numerator is the difference 5a − 2b. These terms are unlike.",
];
const clearFactor: StepCheck = [
  "IM2 Lesson 10.2",
  "For nonzero x and y, simplify xy × (4/y).",
  "4x",
  "4xy",
  "4y",
  "Find the matching factor in the numerator and denominator.",
  "Cancel y, leaving 4x.",
];
const clearWhole: StepCheck = [
  "IM2 Lesson 11.2",
  "Multiply −3x by xy.",
  "−3x²y",
  "−3xy",
  "3x²y",
  "Multiply the whole term by both factors.",
  "There are two factors of x. The negative sign remains.",
];
const combineTerms: StepCheck = [
  "IM2 Lesson 11.1",
  "Simplify 4x − 2x² + 3x.",
  "7x − 2x²",
  "5x²",
  "7x + 2x²",
  "Group terms with exactly the same variable power.",
  "4x and 3x combine to 7x. The term −2x² stays separate.",
];
const divisor: StepCheck = [
  "IM3 Lesson 7.1",
  "For a nonzero b, when is dividing by a/b undefined?",
  "a = 0",
  "a = b",
  "a = 1",
  "The divisor itself cannot equal zero.",
  "When a = 0, a/b is zero. You cannot divide by zero.",
];
const clearReduce: StepCheck = [
  "IM3 Lesson 7.1",
  "For allowed x, simplify [x(3 − x)] / [x(x + 5)].",
  "(3 − x)/(x + 5)",
  "3/5",
  "(3 + x)/(x + 5)",
  "Cancel only common factors.",
  "Cancel the factor x. The terms inside each binomial stay intact.",
];
const linearLcd: StepCheck = [
  "Current step",
  "Find the least common denominator of 1/(x − 4) and 1/(x + 3).",
  "(x − 4)(x + 3)",
  "2x − 1",
  "(x − 4)²",
  "Each distinct denominator factor must divide the common denominator.",
  "The linear factors are distinct, so their product contains both exactly once.",
];
const clearLinear: StepCheck = [
  "IM3 Lesson 7.1",
  "For allowed x, simplify (x − 4)(x + 3) × [2/(x + 3)].",
  "2(x − 4)",
  "2(x + 3)",
  "2",
  "Cancel the matching binomial factor.",
  "The factor x + 3 cancels. Multiply the remaining x − 4 by 2.",
];
const clearSigned: StepCheck = [
  "IM3 Lesson 7.1",
  "For allowed x, simplify (x − 1)(x + 5) × [−3x/(x − 1)].",
  "−3x(x + 5)",
  "3x(x + 5)",
  "−3x(x − 1)",
  "Keep the signed numerator when you cancel.",
  "The factor x − 1 cancels, leaving −3x(x + 5).",
];
const quotient: StepCheck = [
  "Entry skill",
  "Divide 3/7 by 5/7.",
  "3/5",
  "5/3",
  "15/49",
  "Multiply by the reciprocal of the second fraction.",
  "(3/7)(7/5) = 3/5. The two factors of 7 cancel.",
];
const horizontalShift: StepCheck = [
  "IM2 Lesson 8.7",
  "A graph shifts 3 units right. Its vertical asymptote started at x = 0. Where is it now?",
  "x = 3",
  "x = −3",
  "y = 3",
  "Add 3 to every horizontal coordinate.",
  "The vertical line moves right to x = 3.",
];
const verticalShift: StepCheck = [
  "IM2 Lesson 8.7",
  "A graph shifts 4 units down. Its horizontal asymptote started at y = 0. Where is it now?",
  "y = −4",
  "y = 4",
  "x = −4",
  "Subtract 4 from each vertical coordinate.",
  "The horizontal line moves down to y = −4.",
];
const offsetX: StepCheck = [
  "IM1 Lesson 1.2",
  "At the point (3, 6), what is x − h for h = −2?",
  "5",
  "1",
  "8",
  "Use the first coordinate and subtract the signed value.",
  "3 − (−2) = 5.",
];
const offsetY: StepCheck = [
  "IM1 Lesson 1.2",
  "At the point (3, 6), what is y − k for k = 9?",
  "−3",
  "3",
  "−6",
  "Use the second coordinate.",
  "6 − 9 = −3.",
];
const reciprocalScale: StepCheck = [
  "IM1 Lesson 2.2",
  "If −2 = a/7, find a.",
  "−14",
  "−2/7",
  "14",
  "Undo division by 7.",
  "Multiply both sides by 7 to get a = −14.",
];
const reciprocalRule: StepCheck = [
  "IM2 Lesson 8.7",
  "Shift y = 3/x right by 4 and up by 1. Choose the new rule.",
  "y = 3/(x − 4) + 1",
  "y = 3/(x + 4) + 1",
  "y = 3/(x − 4) − 1",
  "Change the input for a horizontal shift and the output for a vertical shift.",
  "Replace x with x − 4. Then add 1 to the whole quotient.",
];
const rationalRule: StepCheck = [
  "IM3 Lesson 4.1",
  "Let p(x) = x + 2 and q(x) = 3x − 1. Choose p(x) divided by q(x).",
  "(x + 2)/(3x − 1)",
  "x + 2/(3x − 1)",
  "(3x − 1)/(x + 2)",
  "Group each entire function.",
  "The numerator is x + 2 and the denominator is 3x − 1.",
];
const cubeZero: StepCheck = [
  "IM3 Lesson 3.2",
  "Find the real root of x³ + 27 = 0.",
  "−3",
  "3",
  "−9",
  "Isolate the cube.",
  "x³ = −27. The cube of −3 is −27.",
];
const zeroNumerator: StepCheck = [
  "IM3 Lesson 7.3",
  "Find the x-intercept of y = 2/(x − 1) − 1.",
  "(3, 0)",
  "(1, 0)",
  "(0, −3)",
  "Set the output equal to zero.",
  "Solve 2/(x − 1) = 1. This gives x − 1 = 2 and x = 3.",
];
const verticalLine: StepCheck = [
  "IM3 Lesson 7.3",
  "Which line is a vertical asymptote of y = 4/(2x − 10)?",
  "x = 5",
  "x = −5",
  "y = 5",
  "Find where the denominator vanishes.",
  "2x − 10 = 0 at x = 5. The nonzero numerator stays fixed.",
];
const excludeLinear: StepCheck = [
  "IM3 Lesson 7.1",
  "Which input must you exclude for 3/(2x + 9)?",
  "−9/2",
  "9/2",
  "−2/9",
  "Set the denominator equal to zero.",
  "2x + 9 = 0 gives x = −9/2.",
];
const degree: StepCheck = [
  "IM3 Lesson 2.1",
  "Find the degree of 7x − 2x⁴ + 8.",
  "4",
  "7",
  "8",
  "Find the largest exponent with a nonzero coefficient.",
  "The term −2x⁴ has the highest exponent, 4.",
];
const degreeLimit: StepCheck = [
  "Current step",
  "The numerator degree is 4 and the denominator degree is 2. Which horizontal asymptote exists?",
  "None",
  "y = 0",
  "y = 2",
  "Compare the leading powers for large positive x.",
  "The quotient grows in magnitude like a nonzero multiple of x². It has no finite horizontal limit.",
];
const rationalValue: StepCheck = [
  "IM3 Lesson 4.1",
  "Evaluate (x + 5)/(x − 2) at x = −1.",
  "−4/3",
  "4/3",
  "−2",
  "Evaluate both groups before dividing.",
  "The numerator is 4. The denominator is −3. Their quotient is −4/3.",
];
const rationalPoint: StepCheck = [
  "IM1 Lesson 3.1",
  "A table gives f(−3) = 4. Which point belongs to its graph?",
  "(−3, 4)",
  "(4, −3)",
  "(3, −4)",
  "Write the input first.",
  "The point is (input, output) = (−3, 4).",
];
const rationalY: StepCheck = [
  "IM1 Lesson 3.4",
  "Find the y-intercept of y = (x + 6)/(x − 3).",
  "(0, −2)",
  "(−6, 0)",
  "(0, 2)",
  "Set x equal to zero.",
  "6/(−3) = −2, so the intercept is (0, −2).",
];
const leadingRatio: StepCheck = [
  "Current step",
  "Find the horizontal asymptote of y = (3x + 5)/(4x − 1).",
  "y = 3/4",
  "y = 4/3",
  "y = −5",
  "Divide the numerator and denominator by x.",
  "For large positive or negative x, 5/x and 1/x approach zero. The ratio approaches 3/4.",
];
const compareHeight: StepCheck = [
  "Entry skill",
  "Which number is greater, −2/5 or −0.6?",
  "−2/5",
  "−0.6",
  "They are equal.",
  "Write both numbers as decimals.",
  "−2/5 = −0.4, which lies to the right of −0.6.",
];
const compareLines: StepCheck = [
  "IM1 Lesson 4.1",
  "Which vertical line lies farthest left?",
  "x = −3",
  "x = −1",
  "x = 2",
  "Compare the x-coordinates.",
  "The smallest x-coordinate is −3.",
];
const compareLevels: StepCheck = [
  "IM1 Lesson 4.1",
  "Which horizontal line lies highest?",
  "y = 3/5",
  "y = 0.5",
  "y = −1",
  "Compare the y-coordinates.",
  "3/5 = 0.6. This is the largest y-coordinate.",
];
const multipleRoots: StepCheck = [
  "IM2 Lesson 12.4",
  "Solve 3x² − 6x = 0.",
  "0 and 2",
  "2 only",
  "0 and −2",
  "Factor out 3x before solving.",
  "3x(x − 2) = 0. Either x = 0 or x = 2.",
];
const slant: StepCheck = [
  "Current step",
  "If f(x) = 3x − 2 + 5/(x + 1), what is its slant asymptote?",
  "y = 3x − 2",
  "y = 5",
  "y = 3x + 3",
  "Find the term that approaches zero as x increases without bound.",
  "The fraction approaches zero in both end directions. The line y = 3x − 2 remains.",
];
const remainder: StepCheck = [
  "IM3 Lesson 3.4",
  "Find the remainder when x² + 3x − 1 is divided by x − 2.",
  "9",
  "−3",
  "7",
  "Substitute the zero of the divisor into the polynomial.",
  "At 2 the polynomial is 4 + 6 − 1 = 9.",
];
const linearDenominators: StepCheck = [
  "IM3 Lesson 7.2",
  "Find the least common denominator of 1/(x + 2) and 1/(x − 1).",
  "(x + 2)(x − 1)",
  "2x + 1",
  "(x + 2)²",
  "Include each distinct factor once.",
  "Neither binomial divides the other. Their product is the least common denominator.",
];
const scaledLcd: StepCheck = [
  "IM3 Lesson 7.2",
  "Choose the least common denominator for 1/(3x − 6) and 1/(x − 2).",
  "3(x − 2)",
  "3(x − 2)²",
  "x − 2",
  "Factor 3x − 6 first.",
  "The factor x − 2 is already present in 3(x − 2), so include it only once.",
];
const clearEquation: StepCheck = [
  "IM3 Lesson 7.2",
  "For x ≠ 0, multiply 5/x + 3 = 7 by x. Which equation results?",
  "5 + 3x = 7x",
  "5 + 3 = 7x",
  "5x + 3x = 7x",
  "Multiply every term by x.",
  "The x cancels in the fraction. Both whole numbers gain a factor of x.",
];
const linearBoth: StepCheck = [
  "IM1 Lesson 2.4",
  "Solve 5t − 3 = 2t + 9.",
  "4",
  "2",
  "−4",
  "Subtract 2t and add 3 to both sides.",
  "3t = 12 gives t = 4.",
];
const rationalCheck: StepCheck = [
  "IM3 Lesson 7.2",
  "At x = 3, evaluate 2/(x + 1) + 1/(x − 1).",
  "1",
  "1/2",
  "3/2",
  "Substitute before you add.",
  "2/4 + 1/2 = 1.",
];
const testEquality: StepCheck = [
  "IM1 Lesson 2.3",
  "Does x = 4 solve 3x − 1 = 2x + 3?",
  "Yes, both sides equal 11.",
  "No, the left side equals 12.",
  "No, the right side equals 14.",
  "Evaluate the original sides separately.",
  "3(4) − 1 = 11 and 2(4) + 3 = 11.",
];
const rejectCandidate: StepCheck = [
  "IM3 Lesson 7.1",
  "The only candidate is 5. The original denominator is x − 5. What is the solution set?",
  "Empty",
  "Only 5",
  "All real numbers except 5",
  "Test the candidate in the original denominator.",
  "5 − 5 = 0. The expression is undefined at the only candidate.",
];
const activeStart: StepCheck = [
  "Entry skill",
  "A 150 mL mixture contains 10% juice by volume. How much juice is present?",
  "15 mL",
  "1.5 mL",
  "135 mL",
  "Multiply the volume by the decimal fraction.",
  "0.10 × 150 = 15 mL.",
];
const activeAdded: StepCheck = [
  "IM1 Lesson 1.2",
  "How many milliliters of juice are in x mL of a 35% juice mixture?",
  "0.35x",
  "35x",
  "x + 0.35",
  "Convert the percent to a decimal factor.",
  "35% means 0.35 of each milliliter. Multiply by x.",
];
const activeTotal: StepCheck = [
  "IM1 Lesson 1.2",
  "A mixture starts with 12 mL of dye. Adding another mixture adds 0.25x mL of dye. Find the total dye volume in mL.",
  "12 + 0.25x",
  "12 + x",
  "12(0.25x)",
  "Add the two dye volumes.",
  "The starting amount stays 12. Add only the dye in the new mixture.",
];
const volumeTotal: StepCheck = [
  "IM1 Lesson 1.2",
  "Add x mL of liquid to 75 mL of water. Assume volumes add. Find the total volume in mL.",
  "75 + x",
  "75x",
  "x − 75",
  "Include the full volume of each liquid.",
  "The total is the sum of 75 and x.",
];
const concentration: StepCheck = [
  "IM1 Lesson 2.6",
  "A mixture has d mL of dye in V mL total. Which equation means the mixture is 30% dye by volume?",
  "d/V = 0.30",
  "V/d = 0.30",
  "d/V = 30",
  "Use the ratio of part to whole.",
  "Divide dye volume by total volume. Write 30% as 0.30.",
];
const mixtureClear: StepCheck = [
  "IM1 Lesson 2.6",
  "For positive V, rewrite d/V = 0.2 without a fraction.",
  "d = 0.2V",
  "V = 0.2d",
  "d = V/0.2",
  "Multiply both sides by V.",
  "The factor V cancels on the left, leaving d = 0.2V.",
];
const mixtureCheck: StepCheck = [
  "Entry skill",
  "A 300 mL mixture contains 90 mL of juice. Find the juice fraction as a decimal.",
  "0.3",
  "0.03",
  "0.7",
  "Divide the part by the whole.",
  "90 divided by 300 is 0.3.",
];
const physicalVolume: StepCheck = [
  "Current step",
  "A model allows adding any volume x of water, including none. Which values are feasible?",
  "x ≥ 0",
  "x > 0",
  "All real numbers",
  "Consider both adding nothing and adding a negative volume.",
  "Zero is allowed. A negative volume would describe removal.",
];
const travel: StepCheck = [
  "IM1 Lesson 2.7",
  "A plane flies 600 miles against a 40 mph wind at airspeed S > 40 mph. Find the time in hours.",
  "600/(S − 40)",
  "600/(S + 40)",
  "(S − 40)/600",
  "Divide distance by ground speed.",
  "A headwind reduces ground speed to S − 40. Divide 600 by that speed.",
];
const physicalSpeed: StepCheck = [
  "IM1 Lesson 6.1",
  "A plane travels against a 60 mph wind. Which condition on airspeed S gives forward motion?",
  "S > 60",
  "S ≥ 60",
  "S > 0",
  "The ground speed must be positive.",
  "S − 60 > 0 requires S > 60. Equality would give zero ground speed.",
];
const travelDifference: StepCheck = [
  "IM1 Lesson 2.7",
  "A trip covers 480 miles each way at 160 mph outbound and 240 mph back. Find the extra outbound time in hours.",
  "480/160 − 480/240",
  "480/240 − 480/160",
  "480/(240 − 160)",
  "Calculate each travel time separately.",
  "The outbound time is 3 hours. Subtract the return time of 2 hours.",
];
const subtractTime: StepCheck = [
  "Entry skill",
  "A trip takes 7/2 hours one way and 9/4 hours on return. Find the time difference.",
  "5/4 hours",
  "1/2 hour",
  "2 hours",
  "Use fourths for both times.",
  "7/2 = 14/4. Subtract 9/4 to get 5/4 hours.",
];
const workTogether: StepCheck = [
  "IM3 Lesson 7.2",
  "Two workers take a and b hours alone to finish one job. What is their combined rate in jobs per hour?",
  "1/a + 1/b",
  "1/(a + b)",
  "a + b",
  "Find the fraction each worker finishes in one hour.",
  "Their rates are 1/a and 1/b. Add the rates when they work together.",
];
const workRate: StepCheck = [
  "Entry skill",
  "A machine takes 5/2 hours per job. Find its rate in jobs per hour.",
  "2/5",
  "5/2",
  "3/2",
  "Divide one job by the time for that job.",
  "1 ÷ (5/2) = 2/5 job per hour.",
];
const subtractRate: StepCheck = [
  "Entry skill",
  "Two machines together finish 3/4 job per hour. One finishes 1/3 job per hour. Find the other rate in jobs per hour.",
  "5/12",
  "2/7",
  "1/12",
  "Subtract the known rate from the total rate.",
  "3/4 − 1/3 = 9/12 − 4/12 = 5/12.",
];
const timeFromRate: StepCheck = [
  "Entry skill",
  "At a rate of 3/7 job per hour, how long does one job take?",
  "7/3 hours",
  "3/7 hour",
  "4/7 hour",
  "Divide one job by the rate.",
  "1 ÷ (3/7) = 7/3 hours.",
];
const numeratorDifference: StepCheck = [
  "IM3 Lesson 7.2",
  "For x ≠ 0, write 4/x − 3 with denominator x. What is the numerator?",
  "4 − 3x",
  "4 − 3",
  "4x − 3",
  "Give both terms denominator x.",
  "Rewrite 3 as 3x/x. Subtract the numerators.",
];
const signQuotient: StepCheck = [
  "Entry skill",
  "A numerator is positive and a denominator is negative. What is the sign of their quotient?",
  "Negative",
  "Positive",
  "Zero",
  "Compare the signs of the numerator and denominator.",
  "Opposite signs give a negative quotient.",
];
const signMatch: StepCheck = [
  "Entry skill",
  "Both numerator and denominator are negative. What is the sign of the quotient?",
  "Positive",
  "Negative",
  "Zero",
  "Check whether the signs agree.",
  "A negative divided by a negative gives a positive quotient.",
];
const signInterval: StepCheck = [
  "IM3 Lesson 1.7",
  "Which interval solves (x − 1)(x − 4) < 0?",
  "(1, 4)",
  "[1, 4]",
  "(−∞, 1) ∪ (4, ∞)",
  "Test a point between the zeros and check the strict inequality.",
  "At 2 the factors have opposite signs. Outside the zeros their signs agree. The zeros give equality and are excluded.",
];
const fixedCost: StepCheck = [
  "IM1 Lesson 1.2",
  "A trip costs $120 to book, $80 for permits and $6 per person. Find the fixed cost.",
  "$200",
  "$206",
  "$6",
  "Identify the costs that stay the same for any group size.",
  "The booking and permit costs total $120 + $80 = $200.",
];
const averageCost: StepCheck = [
  "IM1 Lesson 2.1",
  "The total cost for n people is 80 + 6n dollars. Which inequality makes the average less than $10?",
  "(80 + 6n)/n < 10",
  "80 + 6n < 10",
  "80/n + 6n < 10",
  "Divide the entire total by the number of people.",
  "The average is (80 + 6n)/n. Compare it with 10 using a strict inequality.",
];
const excludeZero: StepCheck = [
  "IM3 Lesson 7.1",
  "Which value of n makes (80 + 6n)/n undefined?",
  "0",
  "6",
  "80",
  "Test the denominator.",
  "The denominator equals n, so the expression is undefined at zero.",
];
const negativeInput: StepCheck = [
  "Current step",
  "Solve 6/x < 3 over all real inputs in its domain.",
  "x < 0 or x > 2",
  "x > 2 only",
  "0 < x < 2",
  "Consider negative and positive inputs separately.",
  "Negative inputs give a negative quotient. For positive x, multiply by x to obtain 6 < 3x.",
];
const minimum: StepCheck = [
  "IM1 Lesson 6.1",
  "What is the smallest whole number n that satisfies n > 53.2?",
  "54",
  "53",
  "55",
  "Check the integers on each side of 53.2.",
  "53 is too small. The next whole number, 54, satisfies the inequality.",
];
const roundNegative: StepCheck = [
  "IM1 Lesson 1.6",
  "Round −4.82768 to four decimal places.",
  "−4.8277",
  "−4.8276",
  "4.8277",
  "Round the magnitude first. Keep the original sign.",
  "The fifth decimal digit is 8, so the magnitude rounds to 4.8277. The result is −4.8277.",
];
const positiveTest: StepCheck = [
  "IM1 Lesson 1.2",
  "For t = 5/3, what is the sign of 6t?",
  "Positive",
  "Negative",
  "Zero",
  "Check the signs of both factors.",
  "The factors 6 and 5/3 are positive. Their product is 10.",
];
const logQuotient: StepCheck = [
  "IM3 Lesson 6.1",
  "Estimate log₁₀(0.5) / log₁₀(4) using −0.301 and 0.602 respectively.",
  "−0.5",
  "−2",
  "0.5",
  "Keep the negative number in the numerator.",
  "The numerator equals negative one half of the denominator, so the quotient is −0.5.",
];
const curveIntersection: StepCheck = [
  "IM2 Lesson 9.4",
  "A curve and the line y = 4 meet at x = 1.5. Which point must lie on both graphs?",
  "(1.5, 4)",
  "(4, 1.5)",
  "(1.5, 0)",
  "Use the shared input first.",
  "Both rules give 4 at x = 1.5. Plot (1.5, 4).",
];
const testLeft: StepCheck = [
  "IM1 Lesson 1.2",
  "For x = −4, what is the sign of (x + 3)/(1 − x)?",
  "Negative",
  "Positive",
  "Zero",
  "Evaluate the signs of the numerator and denominator separately.",
  "At −4 the quotient is (−1)/5. The numerator and denominator have opposite signs.",
];
const testMiddle: StepCheck = [
  "IM1 Lesson 1.2",
  "For x = 0, what is the sign of (x − 3)/(x + 2)?",
  "Negative",
  "Positive",
  "Zero",
  "Test 0 in each factor.",
  "The numerator is −3 and the denominator is 2. Their quotient is negative.",
];
const testRight: StepCheck = [
  "IM1 Lesson 1.2",
  "For x = 5, what is the sign of (4 − x)/(x − 2)?",
  "Negative",
  "Positive",
  "Zero",
  "Keep the order in the numerator.",
  "The numerator is −1 and the denominator is 3. A negative divided by a positive is negative.",
];

const readExponent: StepCheck = [
  "Current step",
  "In log₆ 216 = 3, which number becomes the exponent?",
  "3",
  "6",
  "216",
  "The logarithm gives the exponent needed on the base.",
  "The power 6³ equals 216. The exponent is 3.",
];
const negativeLogExponent: StepCheck = [
  "IM2 Lesson 10.3",
  "Which power of 4 equals 1/64?",
  "4⁻³",
  "4³",
  "4⁻²",
  "Write the denominator as a power first.",
  "Since 64 = 4³, its reciprocal equals 4⁻³.",
];
const rootLogExponent: StepCheck = [
  "IM2 Lesson 10.4",
  "What exponent on 16 gives its positive square root?",
  "1/2",
  "2",
  "−2",
  "A square root undoes the second power.",
  "The exponent 1/2 gives 16^(1/2) = 4. Squaring 4 returns 16.",
];
const toPower: StepCheck = [
  "Current step",
  "Which exponential equation is equivalent to log₄ u = v?",
  "4^v = u",
  "4^u = v",
  "v⁴ = u",
  "Keep 4 as the base. Use the value of the logarithm as the exponent.",
  "Raise 4 to the exponent v to obtain the positive argument u.",
];
const powerBase: StepCheck = [
  "Current step",
  "Rewrite 9³ = 729 as a logarithm. Which number remains the base?",
  "9",
  "3",
  "729",
  "Find the number raised to the power.",
  "The logarithm asks what exponent on 9 produces 729. Its base is 9.",
];
const powerArgument: StepCheck = [
  "Current step",
  "When you convert 6⁻² = 1/36 to logarithmic form, what goes inside the logarithm?",
  "1/36",
  "−2",
  "6",
  "Use the output of the power.",
  "The output is 1/36. Thus log₆(1/36) = −2.",
];
const powerLogValue: StepCheck = [
  "Current step",
  "Convert 11² = 121 to a logarithm. What is the value of this logarithm?",
  "2",
  "121",
  "11",
  "Look for the exponent on 11.",
  "The exponent on 11 is 2, so log₁₁ 121 = 2.",
];
const toLog: StepCheck = [
  "Current step",
  "If 8^r = s, which equation gives the same relationship?",
  "log₈ s = r",
  "log₈ r = s",
  "log_s 8 = r",
  "Keep the base. Put the result of the power inside the logarithm.",
  "The number r is the exponent that gives s from base 8. Thus log₈ s = r.",
];
const composeLogShift: StepCheck = [
  "IM2 Lesson 8.7",
  "Start with f. Shift right by 3, multiply all outputs by −2 and shift up by 4. Which rule results?",
  "−2f(x − 3) + 4",
  "−2f(x + 3) + 4",
  "−2[f(x − 3) + 4]",
  "Apply the input change inside f. Add the final vertical shift last.",
  "Right by 3 gives f(x − 3). Multiplying by −2 and then adding 4 gives −2f(x − 3) + 4.",
];
const signedScale: StepCheck = [
  "IM2 Lesson 8.7",
  "In g(x) = −4f(x + 1) + 2, what factor multiplies the original output before the final shift?",
  "−4",
  "4",
  "2",
  "Keep the sign of the multiplier.",
  "The multiplier −4 reflects the graph in the x-axis and stretches heights by a factor of 4.",
];
const readHorizontal: StepCheck = [
  "IM2 Lesson 8.7",
  "How does replacing f(x) with f(x − 7) move the graph?",
  "Right 7 units",
  "Left 7 units",
  "Down 7 units",
  "Find the input that makes x − 7 equal to 0.",
  "The old input 0 now occurs at x = 7. Every point moves right 7 units.",
];
const readVertical: StepCheck = [
  "IM2 Lesson 8.7",
  "In g(x) = 3f(x − 5) − 2, which movement follows the vertical stretch?",
  "Down 2 units",
  "Up 2 units",
  "Left 5 units",
  "Look at the term added outside the product.",
  "Subtracting 2 from the output after the stretch moves the graph down 2 units.",
];
const transformPoint: StepCheck = [
  "IM2 Lesson 8.7",
  "The graph of f contains (4,−1). Which point lies on g(x) = −2f(x − 1) + 3?",
  "(5,5)",
  "(3,5)",
  "(5,1)",
  "Solve x − 1 = 4. Apply the outside operations to −1.",
  "The new input is 5. The output is −2(−1) + 3 = 5.",
];
const readOrdinate: StepCheck = [
  "IM1 Lesson 3.1",
  "A curve passes through (2,−5). What is the output at input 2?",
  "−5",
  "2",
  "5",
  "Read the second coordinate with its sign.",
  "The ordered pair has input 2 and output −5.",
];
const logAnchor: StepCheck = [
  "Current step",
  "If j(x) = log₃ x + k passes through (1,4), find k.",
  "4",
  "3",
  "−4",
  "Use 3⁰ = 1 to find log₃ 1.",
  "At x = 1 the logarithm is 0. Thus 0 + k = 4.",
];
const verticalRule: StepCheck = [
  "IM2 Lesson 8.7",
  "Which rule moves the graph of f down by 6 units?",
  "f(x) − 6",
  "f(x − 6)",
  "f(x) + 6",
  "Keep each input fixed. Decrease each output.",
  "Subtract 6 from the value of f to get f(x) − 6.",
];
const logFactors: StepCheck = [
  "Entry skill",
  "Which product gives the prime factors of 66?",
  "2 × 3 × 11",
  "2 × 3 × 7",
  "3 × 7 × 7",
  "Divide by 2 first. Factor the remaining number.",
  "Half of 66 is 33. Since 33 = 3 × 11, the factors are 2, 3 and 11.",
];
const expandProduct: StepCheck = [
  "Current step",
  "For positive a and b, expand log₅(ab).",
  "log₅ a + log₅ b",
  "(log₅ a)(log₅ b)",
  "log₅ a − log₅ b",
  "A product of powers with the same base adds their exponents.",
  "Write a = 5^u and b = 5^v. Then ab = 5^(u + v), so the logarithm is u + v.",
];
const logSumValues: StepCheck = [
  "IM1 Lesson 1.2",
  "Use log₁₀ 2 ≈ 0.3010 and log₁₀ 7 ≈ 0.8451. Which expression estimates log₁₀ 2 + log₁₀ 7?",
  "0.3010 + 0.8451",
  "0.3010 × 0.8451",
  "2 + 7",
  "Replace each entire logarithm with its stated value.",
  "Substitute 0.3010 for the first logarithm and 0.8451 for the second. Keep the addition sign.",
];
const sumEstimates: StepCheck = [
  "Entry skill",
  "What is 0.6021 + 0.4771 + 0.6990 to four decimal places?",
  "1.7782",
  "1.0792",
  "1.7083",
  "Line up the decimal points. Include all three terms.",
  "The first sum is 1.0792. Add 0.6990 to obtain 1.7782.",
];
const rewriteBasePower: StepCheck = [
  "IM1 Lesson 1.1",
  "Write 216 as a power of 6.",
  "6³",
  "6⁶",
  "6²",
  "How many factors of 6 give 216?",
  "The product 6 × 6 × 6 is 216, so the exponent is 3.",
];
const expandQuotient: StepCheck = [
  "Current step",
  "For positive a and b, expand log₂(a/b).",
  "log₂ a − log₂ b",
  "log₂ b − log₂ a",
  "log₂ a / log₂ b",
  "The numerator supplies the first logarithm.",
  "Dividing 2^u by 2^v gives 2^(u − v). Subtract the logarithm of the denominator from that of the numerator.",
];
const logDifferenceValues: StepCheck = [
  "IM3 Lesson 6.1",
  "For log₅ 5 − log₅ 2, use log₅ 2 ≈ 0.4307. Which estimate has the correct order?",
  "1 − 0.4307",
  "5 − 0.4307",
  "0.4307 − 1",
  "Find the exponent that gives 5 from base 5.",
  "Since 5¹ = 5, log₅ 5 = 1. Subtract 0.4307 from 1.",
];
const subtractEstimates: StepCheck = [
  "Entry skill",
  "Evaluate 2 − 1.6837 to four decimal places.",
  "0.3163",
  "0.6837",
  "−0.3163",
  "Write 2 as 2.0000 and subtract.",
  "The difference is positive. Check by adding 0.3163 to 1.6837 to get 2.0000.",
];
const expandLogPower: StepCheck = [
  "Current step",
  "For u > 0, expand log₇(u³).",
  "3 log₇ u",
  "(log₇ u)³",
  "log₇(3u)",
  "View u³ as three equal factors.",
  "Three factors of u give three equal logarithms in a sum. The result is 3 log₇ u.",
];
const logMultipleValues: StepCheck = [
  "IM1 Lesson 1.2",
  "Use log₂ 7 ≈ 2.8074. What expression estimates 3 log₂ 7?",
  "3 × 2.8074",
  "3 + 2.8074",
  "2.8074³",
  "Replace the logarithm and keep the multiplier.",
  "The coefficient 3 multiplies the value of log₂ 7. This gives 3 × 2.8074.",
];
const multiplyEstimate: StepCheck = [
  "Entry skill",
  "What is 3 × 1.2041 to four decimal places?",
  "3.6123",
  "3.6023",
  "3.6120",
  "Multiply all four decimal digits before rounding.",
  "The product 3 × 12041 is 36123. Divide by 10000 to obtain 3.6123.",
];
const decadeChange: StepCheck = [
  "IM2 Lesson 10.2",
  "Write 10^6.2 divided by 100 as one power of 10.",
  "10^4.2",
  "10^8.2",
  "10^3.1",
  "Write the divisor as 10².",
  "Subtract the exponents. The result is 10^(6.2 − 2) = 10^4.2.",
];
const commonInverse: StepCheck = [
  "IM3 Lesson 6.1",
  "Evaluate log₁₀(10^2.7).",
  "2.7",
  "27",
  "10^2.7",
  "Which exponent on 10 gives the argument?",
  "The logarithm returns the exponent 2.7 because the base of the power is 10.",
];
const scaleMagnitude: StepCheck = [
  "Current step",
  "A sensor uses m = log₁₀ A for A > 0. If A increases by a factor of 10, how does m change?",
  "It increases by 1.",
  "It increases by 10.",
  "It stays fixed.",
  "Expand log₁₀(10A) as a sum.",
  "The new reading is log₁₀ 10 + log₁₀ A = 1 + m.",
];
const commonKey: StepCheck = [
  "Current step",
  "Which calculator expression finds the common logarithm of 0.07?",
  "log₁₀(0.07)",
  "10^0.07",
  "log₁₀(7)",
  "Use the common base and the entire argument.",
  "The base is 10. Keep the leading zeros because the argument is 0.07.",
];
const smallLogDisplay: StepCheck = [
  "Current step",
  "Which calculator result gives log₁₀(0.02) to eight decimal places?",
  "−1.69897000",
  "−3.91202301",
  "1.69897000",
  "Check the base and the sign. The argument is between 0.01 and 0.1.",
  "The common logarithm lies between −2 and −1. Use log₁₀ 2 − 2 ≈ 0.30103000 − 2.",
];
const naturalEquation: StepCheck = [
  "Current step",
  "What natural logarithm equation is equivalent to e^p = 12?",
  "ln 12 = p",
  "ln p = 12",
  "log₁₀ 12 = p",
  "Use the base e and put the output inside the logarithm.",
  "The natural logarithm returns the exponent on e. The exponent giving 12 is p.",
];
const naturalShift: StepCheck = [
  "Current step",
  "If e³ = u + 2, which equation uses the natural logarithm correctly?",
  "ln(u + 2) = 3",
  "ln u + 2 = 3",
  "ln 3 = u + 2",
  "Keep the entire right side as one argument.",
  "Apply ln to both sides. Since ln(e³) = 3, the result is ln(u + 2) = 3.",
];
const naturalEstimate: StepCheck = [
  "Current step",
  "If ln r ≈ 0.61 and the displayed value is rounded, which conversion keeps the stated precision?",
  "r ≈ e^0.61",
  "r = e^0.61",
  "r ≈ 10^0.61",
  "Use the inverse of ln. Keep the approximation sign.",
  "The exponential function with base e reverses ln. A rounded exponent gives an estimate of r.",
];
const expEstimate: StepCheck = [
  "IM3 Lesson 5.3",
  "Evaluate e^0.75 to four decimal places.",
  "2.1170",
  "2.1171",
  "2.7183",
  "Use the exponential key with base e. Inspect the fifth decimal digit.",
  "The display gives about 2.1170000166. The fifth decimal digit is 0. Keep the final zero in 2.1170.",
];
const oppositeFactors: StepCheck = [
  "IM2 Lesson 11.6",
  "Factor t² + 2t − 15 over the integers.",
  "(t + 5)(t − 3)",
  "(t − 5)(t + 3)",
  "(t + 5)(t + 3)",
  "The constants have opposite signs. Choose the larger absolute value to be positive.",
  "The constants 5 and −3 multiply to −15 and add to 2.",
];
const positiveFactors: StepCheck = [
  "IM2 Lesson 11.6",
  "Factor u² + 7u + 10 over the integers.",
  "(u + 2)(u + 5)",
  "(u − 2)(u − 5)",
  "(u + 1)(u + 10)",
  "Find two positive factors of 10 with sum 7.",
  "The factors 2 and 5 give the required sum and product.",
];
const sharedLcd: StepCheck = [
  "Current step",
  "Choose the least common denominator for 1/[(x + 1)(x − 5)] and 1/[(x + 1)(x + 3)].",
  "(x + 1)(x − 5)(x + 3)",
  "(x + 1)²(x − 5)(x + 3)",
  "(x − 5)(x + 3)",
  "Keep each distinct factor to its highest power in either denominator.",
  "The factor x + 1 occurs once in each denominator. Use it only once in the least common denominator.",
];
const missingBinomial: StepCheck = [
  "IM1 Lesson 2.6",
  "For allowed t, write 4/(t − 1) over (t − 1)(t + 6). What is the new numerator?",
  "4(t + 6)",
  "4(t − 1)",
  "4 + (t + 6)",
  "Find the extra factor in the new denominator.",
  "Multiply top and bottom by t + 6. The numerator becomes 4(t + 6).",
];
const negativeBinomial: StepCheck = [
  "IM1 Lesson 1.4",
  "Expand the signed numerator −3(u − 5).",
  "−3u + 15",
  "−3u − 15",
  "3u − 15",
  "Multiply both terms inside the parentheses by −3.",
  "The constant term is (−3)(−5) = 15. The other term is −3u.",
];
const lcdVariables: StepCheck = [
  "Current step",
  "For independent variables r and s, choose the least common denominator of 1/r and 1/s.",
  "rs",
  "r + s",
  "r²s²",
  "Include both distinct factors with no extra powers.",
  "The product rs contains one factor of each variable. The sum is not a multiple of either variable.",
];
const scaleUnitFraction: StepCheck = [
  "IM1 Lesson 2.6",
  "For nonzero a and b, rewrite 1/b with denominator ab. What is the new numerator?",
  "a",
  "b",
  "ab",
  "Which factor changes b into ab?",
  "Multiply 1/b by a/a. The result is a/(ab).",
];
const physicalLength: StepCheck = [
  "Current step",
  "A model uses 1/L, where L is the distance between two distinct points. What is the physical restriction?",
  "L > 0",
  "L ≠ 0 only",
  "L ≥ 0",
  "Check both the meaning of length and the denominator.",
  "Lengths cannot be negative. The denominator cannot be zero. Require L > 0.",
];
const excludedMultiple: StepCheck = [
  "IM3 Lesson 7.1",
  "Which input makes 8/(−3u) undefined?",
  "0",
  "−3",
  "8",
  "Find when the denominator is zero.",
  "Divide −3u = 0 by −3 to get u = 0. The numerator does not set the restriction.",
];
const excludedShift: StepCheck = [
  "IM3 Lesson 7.1",
  "What input must you exclude from 5/(v + 6)?",
  "−6",
  "6",
  "0",
  "Set the entire denominator equal to zero.",
  "Subtract 6 from v + 6 = 0. At v = −6 the fraction is undefined.",
];
const directModel: StepCheck = [
  "Current step",
  "If u varies directly as v, which rule gives the relationship with constant k?",
  "u = kv",
  "u = k/v",
  "u = v + k",
  "Direct variation has a fixed ratio when v is nonzero.",
  "The ratio u/v equals k for v ≠ 0. Thus u = kv.",
];
const directConstant: StepCheck = [
  "IM1 Lesson 2.2",
  "A model gives −18 = 6k. Find k.",
  "−3",
  "3",
  "−1/3",
  "Divide both sides by the coefficient of k.",
  "Use k = −18/6 = −3. Multiplying by 6 checks the sign.",
];
const directSubstitution: StepCheck = [
  "IM1 Lesson 1.2",
  "In u = kv, k = −5/4. Which expression gives u when v = 12?",
  "(−5/4)(12)",
  "(−5/4)/12",
  "12 − 5/4",
  "Replace each letter with its value. Keep the multiplication.",
  "The value of k stays fixed. Substitute 12 for v to obtain u = (−5/4)(12).",
];
const jointModel: StepCheck = [
  "Current step",
  "If w varies jointly as r and s, which equation models the relationship?",
  "w = krs",
  "w = k(r + s)",
  "w = kr/s",
  "Joint variation uses a product of the inputs.",
  "Multiply both inputs by each other and then by k. This gives w = krs.",
];
const jointConstant: StepCheck = [
  "IM1 Lesson 2.7",
  "For y = kab with a and b nonzero, how do you isolate k?",
  "k = y/(ab)",
  "k = ya/b",
  "k = yab",
  "The coefficient of k is the entire product ab.",
  "Divide both sides by ab. This gives k = y/(ab).",
];
const jointSubstitution: StepCheck = [
  "IM1 Lesson 1.2",
  "For u = kvw and k = −3, which expression gives u at v = 2 and w = −5?",
  "(−3)(2)(−5)",
  "(−3)(2 − 5)",
  "(−3)(2)/(−5)",
  "Use one factor for each input with its sign.",
  "Keep k as −3. Substitute 2 and −5 for the other factors to get (−3)(2)(−5).",
];
const twoNegatives: StepCheck = [
  "Entry skill",
  "Evaluate (−4)(−3)(5).",
  "60",
  "−60",
  "12",
  "Determine the sign of the first product. Then include the last factor.",
  "The first two factors give 12. Multiply by 5 to obtain 60.",
];
const inverseModel: StepCheck = [
  "Current step",
  "If a varies inversely as b, what stays constant as the nonzero inputs change?",
  "The product ab",
  "The ratio a/b",
  "The sum a + b",
  "In an inverse relationship, doubling the input halves the output.",
  "From a = k/b, multiply by b to get ab = k.",
];
const inverseConstant: StepCheck = [
  "IM1 Lesson 1.2",
  "Given k = rs, find k at r = −8 and s = 9.",
  "−72",
  "72",
  "−8/9",
  "Multiply the signed values.",
  "The factors have opposite signs, so (−8)(9) = −72.",
];
const inverseSubstitution: StepCheck = [
  "IM1 Lesson 1.2",
  "For b = k/c with k = −40, which expression gives b when c = −8?",
  "(−40)/(−8)",
  "(−8)/(−40)",
  "(−40)(−8)",
  "Keep the new input in the denominator.",
  "Replace k with −40 and c with −8. The ratio is (−40)/(−8).",
];
const divideSigns: StepCheck = [
  "Entry skill",
  "Evaluate (−84)/(−7).",
  "12",
  "−12",
  "1/12",
  "Compare the signs before dividing the magnitudes.",
  "Two negative numbers have a positive quotient. Divide 84 by 7 to get 12.",
];
const combinedModel: StepCheck = [
  "Current step",
  "If m varies directly as n and inversely as p, which model works?",
  "m = kn/p",
  "m = kp/n",
  "m = knp",
  "Put the direct factor above and the inverse factor below the fraction bar.",
  "Multiply n by k and divide by p. For fixed k and n, doubling p halves m.",
];
const combinedConstant: StepCheck = [
  "IM1 Lesson 2.7",
  "Solve h = ka/b for k when a and b are nonzero.",
  "k = hb/a",
  "k = ha/b",
  "k = h/(ab)",
  "Clear the denominator before isolating k.",
  "Multiply by b to obtain hb = ka. Divide by a to get k = hb/a.",
];
const combinedTarget: StepCheck = [
  "IM1 Lesson 1.2",
  "In a = kb/c, use k = 3/5, a = 9 and b = −10. Which equation determines c?",
  "9 = −6/c",
  "9 = −6c",
  "−10 = (3/5)(9)/c",
  "Leave the unknown c in the denominator.",
  "Substitute a and b in their original positions. The numerator is (3/5)(−10) = −6.",
];
const combinedSolve: StepCheck = [
  "IM1 Lesson 2.6",
  "Solve 4 = −28/t with t ≠ 0.",
  "−7",
  "7",
  "−1/7",
  "Multiply both sides by t.",
  "From 4t = −28, divide by 4 to get t = −7.",
];
const inverseSquareModel: StepCheck = [
  "Current step",
  "A signal varies jointly as A and B and inversely as the square of distance r. Which rule models its strength S?",
  "S = kAB/r²",
  "S = kAB/r",
  "S = k(A + B)/r²",
  "Multiply the direct factors and square only the inverse factor.",
  "Use the product AB in the numerator and the square r² in the denominator.",
];
const inverseSquareConstant: StepCheck = [
  "IM1 Lesson 2.7",
  "For S = kAB/r² with positive inputs, how do you find k?",
  "k = Sr²/(AB)",
  "k = SAB/r²",
  "k = Sr/(AB)",
  "Multiply by the squared distance before dividing by the product.",
  "The equation becomes Sr² = kAB. Divide by AB to isolate k.",
];
const inverseSquareEstimate: StepCheck = [
  "IM1 Lesson 1.2",
  "Use the rounded value k = 0.03 in S = kAB/r². Find S to two decimal places for A = 80, B = 50 and r = 7.",
  "2.45",
  "17.14",
  "2.44",
  "Square 7 before dividing. Round only the final quotient.",
  "Compute 0.03 × 80 × 50 = 120. Then 120/49 ≈ 2.44898, which rounds to 2.45.",
];
const samePointDistance: StepCheck = [
  "IM1 Lesson 10.4",
  "What is the distance from (6,−2) to itself?",
  "0",
  "4",
  "8",
  "Subtract corresponding coordinates.",
  "Both coordinate differences are zero. The distance is √(0² + 0²) = 0.",
];
const zeroSquareDenominator: StepCheck = [
  "IM3 Lesson 7.1",
  "Why does 15/r² fail at r = 0?",
  "It divides by zero.",
  "The numerator becomes zero.",
  "It gives a negative value.",
  "Evaluate the denominator at the proposed input.",
  "At r = 0 the denominator is 0² = 0. No real number multiplied by 0 gives 15.",
];

export const laterChecks: Record<string, Record<string, StepCheck>> = {
  "6.1-1": {
    "independent-4-base": logBase,
    "independent-4-argument": logArgument,
    "independent-4-exponent": readExponent,
    "independent-4-equation": toPower,
    "independent-3-base": logBase,
    "independent-3-argument": logArgument,
    "independent-3-exponent": negativeLogExponent,
    "independent-3-equation": toPower,
    "independent-check-base": logBase,
    "independent-check-argument": logArgument,
    "independent-check-exponent": rootLogExponent,
    "independent-check-equation": toPower,
  },
  "6.1-2": {
    "independent-11-base": powerBase,
    "independent-11-argument": powerArgument,
    "independent-11-exponent": powerLogValue,
    "independent-11-equation": toLog,
    "independent-9-base": powerBase,
    "independent-9-argument": powerArgument,
    "independent-9-exponent": negativeLogExponent,
    "independent-9-equation": toLog,
    "independent-42-base": powerBase,
    "independent-42-argument": powerArgument,
    "independent-42-exponent": rootLogExponent,
    "independent-42-equation": toLog,
  },
  "6.1-3": {
    "independent-17-base": logBase,
    "independent-17-argument": logArgument,
    "independent-17-common-base": commonBase,
    "independent-17-solution": exponentEquation,
    "independent-17-value": logValue,
  },
  "6.1-5": {
    "independent-25-rule": logFraction,
    "independent-27-rule": logRule,
    domain: logDomain,
    range: logRange,
    asymptote: logBoundary,
    "x-intercept": logCrossing,
    "y-intercept": logVerticalIntercept,
    "first-direction": logDecrease,
    "second-direction": logIncrease,
    "first-left": logSmallLeft,
    "first-right": logSmallRight,
    "second-left": logBigLeft,
    "second-right": logBigRight,
    plot: logPlot,
  },
  "6.1-6": {
    rule: composeLogShift,
    scale: signedScale,
    horizontal: readHorizontal,
    vertical: readVertical,
    asymptote: shiftBoundary,
    domain: shiftDomain,
    plot: transformPoint,
  },
  "6.1-7": {
    "f-rule": shiftRule,
    "g-base": readBase,
    "g-rule": logRule,
    "f-domain": shiftDomain,
    "g-domain": logDomain,
    "f-boundary": shiftBoundary,
    "g-boundary": logBoundary,
    "f-left": logBigLeft,
    "g-left": logBigLeft,
    "f-right": logBigRight,
    "g-right": logBigRight,
    plot: logPlot,
  },
  "6.1-8": {
    "independent-36-ordinate": readOrdinate,
    "independent-36-k": logAnchor,
    "independent-36-rule": verticalRule,
  },
  "6.2-1": {
    "independent-3-exponential": logExponential,
    "independent-3-power": powerRewrite,
    "independent-3-simplify": powerPower,
    "independent-3-solution": evaluatePower,
  },
  "6.2-2": {
    "independent-12-equal-arguments": equalArguments,
    "independent-12-quadratic": standardQuadratic,
    "independent-12-factor": factorQuadratic,
    "independent-12-candidates": factorRoots,
    "independent-12-left-small": quadraticValue,
    "independent-12-right-small": linearValue,
    "independent-12-left-large": quadraticValue,
    "independent-12-right-large": linearValue,
    "independent-12-valid": validLog,
  },
  "6.2-3": {
    "independent-13-factorization": logFactors,
    "independent-13-expand": expandProduct,
    "independent-13-substitute": logSumValues,
    "independent-13-approximation": sumEstimates,
  },
  "6.2-4": {
    "independent-16-rewrite": rewriteBasePower,
    "independent-16-quotient-property": expandQuotient,
    "independent-16-substitute": logDifferenceValues,
    "independent-16-approximation": subtractEstimates,
  },
  "6.2-5": {
    "independent-23-power": rewriteBasePower,
    "independent-23-expand": expandLogPower,
    "independent-23-substitute": logMultipleValues,
    "independent-23-approximation": multiplyEstimate,
  },
  "6.2-6": {
    "independent-26-original-amplitude": commonLog,
    "independent-26-new-amplitude": decadeChange,
    "independent-26-log": commonInverse,
    "independent-26-magnitude": scaleMagnitude,
  },
  "6.3-1": {
    "independent-6-rule": commonKey,
    "independent-6-calculator": smallLogDisplay,
    "independent-6-rounded": roundNegative,
  },
  "6.3-2": {
    isolate: invert,
    exponential: commonLog,
    exact: subtractOne,
    rate: percent,
    "target-rule": targetLine,
    "log-rule": shiftRule,
    plot: logGraph,
  },
  "6.3-3": {
    "independent-12-log-equation": takeLog,
    "independent-12-power-property": logPower,
    "independent-12-isolate": isolateLinear,
    "independent-12-solution": roundFour,
  },
  "6.3-4": {
    "independent-32-log-inequality": logInequality,
    "independent-32-collect": collect,
    "independent-32-divisor-sign": coefficientSign,
    "independent-32-solution": reverse,
    "independent-32-test": negativePower,
  },
  "6.3-5": {
    "independent-26-change-base": changeBase,
    "independent-26-common-logs": changeBase,
    "independent-26-numerator": smallLog,
    "independent-26-denominator": largeLog,
    "independent-26-value": logQuotient,
  },
  "6.3-6": {
    "independent-28-population-target": unitCount,
    "independent-28-isolate": isolateLinear,
    "independent-28-common-logs": changeBase,
    "independent-28-target-rule": targetLine,
    "independent-28-log-rule": shiftRule,
    "independent-28-x-coordinate": intersectX,
    "independent-28-y-coordinate": intersectY,
    "independent-28-calendar-year": calendar,
    plot: curveIntersection,
  },
  "6.4-1": {
    "independent-8-natural-log": naturalEquation,
    "independent-7-natural-log": naturalShift,
    "independent-7-domain": shiftDomain,
  },
  "6.4-2": {
    "independent-15-exponential": logExponential,
    "independent-16-exponential": naturalEstimate,
    "independent-16-approximation": expEstimate,
  },
  "6.4-3": {
    "independent-25-power": lnPower,
    "independent-25-quotient": lnQuotient,
    "independent-25-single-log": fractionPower,
    "independent-26-power": lnPower,
    "independent-26-product": lnProduct,
    "independent-26-single-log": fractionPower,
  },
  "6.4-4": {
    "independent-30-natural-log": lnInverse,
    "independent-30-isolate": isolateLinear,
    "independent-30-value": roundFour,
  },
  "6.4-5": {
    "independent-37-combine": lnProduct,
    "independent-37-exponential": lnExponential,
    "independent-37-candidates": twoRoots,
    "independent-37-negative-candidate": roundNegative,
    "independent-37-positive-candidate": roundFour,
    "independent-37-domain": logLinearDomain,
    "small-left": signTest,
    "small-right": signTest,
    "large-left": positiveTest,
    "large-right": positiveTest,
    "independent-37-valid-solution": lnValid,
  },
  "6.4-6": {
    "independent-41-model": interest,
    "independent-41-balance": evaluateExp,
    "independent-41-time-cutoff": solveTime,
    "independent-41-time-direction": atLeast,
    "independent-41-time": roundHundredth,
    "independent-41-principal-cutoff": solvePrincipal,
    "independent-41-principal-direction": atLeast,
    "independent-41-principal": roundUp,
  },
  "6.5-1": {
    "independent-7a-rate-equation": growthEquation,
    "independent-7a-rate": solveRate,
    "independent-7a-k": rateValue,
    "independent-7a-model": growthRule,
    "independent-7b-equation": growthTarget,
    "independent-7b-time": solveTime,
    "independent-7c-inequality": growthCompare,
    "independent-7c-threshold-equation": growthRatio,
    "independent-7c-threshold": rateValue,
    "independent-a309": growthValue,
    "independent-b309": growthValue,
    "independent-a31": growthValue,
    "independent-b31": growthValue,
  },
  "6.5-2": {
    "independent-6a-half-life-equation": halfLife,
    "independent-6a-rate": decayRate,
    "independent-6a-k": rateValue,
    "independent-6a-model": decayRule,
    "independent-6c-time": billion,
    "independent-6c-substitution": decaySubstitute,
    "independent-6c-amount": decayValue,
  },
  "6.5-3": {
    "independent-5-equation": decayFraction,
    "independent-5-time-equation": decayTime,
    "independent-5-time": age,
    "independent-5-lower": halfBound,
    "independent-5-upper": halfBound,
    "independent-5-check": percent,
  },
  "7.1-2": {
    "independent-9-factor-quadratic-numerator": factorQuadratic,
    "independent-9-factor-difference": negativeSquare,
    "independent-9-factor-denominator": factorQuadratic,
    "independent-9-cancel": cancel,
    "independent-9-numerator": signedCancel,
    "independent-9-denominator": signedCancel,
    "independent-9-restrictions": nonzero,
  },
  "7.1-3": {
    "independent-12-product-numerators": multiplyPowers,
    "independent-12-product-denominators": multiplyPowers,
    "independent-12-numerator": dividePowers,
    "independent-12-denominator": dividePowers,
    "independent-12-restrictions": variables,
    "independent-14-reciprocal-numerator": reciprocal,
    "independent-14-reciprocal-denominator": reciprocal,
    "independent-14-product-numerators": multiplyPowers,
    "independent-14-product-denominators": multiplyPowers,
    "independent-14-numerator": dividePowers,
    "independent-14-denominator": dividePowers,
    "independent-14-restrictions": [
      "Current step",
      "Which variables must be nonzero in (a/b) ÷ (c/d)?",
      "b, c and d",
      "b and d",
      "a, b, c and d",
      "Check both denominators. Then check the divisor.",
      "Both b and d must be nonzero. The divisor c/d cannot be zero, so c must also be nonzero. The value of a can be zero.",
    ],
  },
  "7.1-4": {
    "independent-18-common-factor": commonFactor,
    "independent-18-surface-factor": factorOut,
    "independent-18-volume": cylinder,
    "independent-18-ratio-numerator": ratio,
    "independent-18-ratio-denominator": ratio,
    "independent-18-restriction": radius,
  },
  "7.1-5": {
    "independent-23-factor-a-plus-b": difference,
    "independent-23-factor-x": difference,
    "independent-23-reciprocal-numerator": reciprocal,
    "independent-23-reciprocal-denominator": reciprocal,
    "independent-23-cancel": cancel,
    "independent-23-divisor-denominator-restriction": excludePair,
    "independent-23-divisor-nonzero-restriction": excludePair,
    "independent-23-reduced-numerator": cancelBinomial,
    "independent-23-reduced-denominator": cancelBinomial,
  },
  "7.2-1": {
    "independent-6-lcd": monomialLcd,
    "independent-6-first": scale,
    "independent-6-second": scale,
    "independent-6-result": addFractions,
    "independent-6-domain": variables,
    "independent-25-lcd": monomialLcd,
    "independent-25-first": scale,
    "independent-25-second": scale,
    "independent-25-combined": addFractions,
    "independent-25-factored-numerator": commonFactor,
    "independent-25-domain": variables,
  },
  "7.2-2": {
    "independent-12-factor-first": oppositeFactors,
    "independent-12-factor-second": positiveFactors,
    "independent-12-lcd": sharedLcd,
    "independent-12-first": missingBinomial,
    "independent-12-second": negativeBinomial,
    "independent-12-result": combineTerms,
    "independent-12-domain": nonzero,
  },
  "7.2-3": {
    "independent-36-lcd": lcdVariables,
    "independent-36-first": scaleUnitFraction,
    "independent-36-second": scaleUnitFraction,
    "independent-36-result": addFractions,
    "independent-36-domain-p": physicalLength,
    "independent-36-domain-q": physicalLength,
  },
  "7.2-4": {
    "independent-check-top-lcd": monomialLcd,
    "independent-check-top-first-cleared": clearFactor,
    "independent-check-top-second-cleared": clearWhole,
    "independent-check-top-combined": combineTerms,
    "independent-check-bottom-lcd": monomialLcd,
    "independent-check-bottom-first-cleared": clearWhole,
    "independent-check-bottom-second-cleared": clearFactor,
    "independent-check-bottom-combined": combineTerms,
    "independent-check-variable-restrictions": variables,
    "independent-check-divisor-restriction": divisor,
    "independent-check-reduced-numerator": clearReduce,
    "independent-check-reduced-denominator": clearReduce,
  },
  "7.2-5": {
    "independent-18-lcd": linearLcd,
    "independent-18-top-first-cleared": clearLinear,
    "independent-18-top-second-cleared": clearSigned,
    "independent-18-top-combined": combineTerms,
    "independent-18-bottom-first-cleared": clearLinear,
    "independent-18-bottom-second-cleared": clearLinear,
    "independent-18-bottom-combined": combineTerms,
    "independent-18-denominator-restrictions": nonzero,
    "independent-18-divisor-restriction": divisor,
    "independent-18-final-quotient": quotient,
  },
  "7.3-1": {
    "independent-4-excluded": excludedMultiple,
    "independent-3-excluded": excludedShift,
    "independent-6-excluded": excludeLinear,
  },
  "7.3-5": {
    "independent-22-h": horizontalShift,
    "independent-22-k": verticalShift,
    "independent-22-substitution": offsetX,
    "independent-22-subtract": offsetY,
    "independent-22-a": reciprocalScale,
    "independent-22-rule": reciprocalRule,
  },
  "6.4-7": {
    intercept: [
      "IM3 Lesson 6.1",
      "The curve y = a + b ln x passes through (1, 46) and (e³, 34). What is a?",
      "46",
      "34",
      "−4",
      "Find the input that makes ln x equal to zero.",
      "Since ln 1 = 0, the first point gives 46 = a + b · 0. Thus a = 46.",
    ],
    coefficient: [
      "IM3 Lesson 6.1",
      "The curve y = 62 + b ln x passes through (e⁴, 38). What is b?",
      "−6",
      "6",
      "−24",
      "Substitute the point and simplify ln(e⁴).",
      "Since ln(e⁴) = 4, the equation is 38 = 62 + 4b. Divide −24 by 4 to get −6.",
    ],
    fit: [
      "IM3 Lesson 5.5",
      "A regression has a sum of squared residuals of 7 and a total sum of squares of 48. What is R² to the nearest thousandth?",
      "0.854",
      "0.146",
      "0.730",
      "Subtract the fraction of unexplained variation from 1.",
      "R² = 1 − 7/48 = 41/48 ≈ 0.854. This value already gives the coefficient of determination.",
    ],
    "independent-43-mass": [
      "IM3 Lesson 6.4",
      "A model gives mass in grams as m(t) = 76 − 9 ln t after t days. Find the mass after 7 days to the nearest hundredth.",
      "58.49 g",
      "58.45 g",
      "68.39 g",
      "Use the natural logarithm. Round only the final result.",
      "Evaluate 76 − 9 ln 7 ≈ 58.4868. The predicted mass is 58.49 g. Rounding ln 7 to 1.95 too soon gives 58.45 g.",
    ],
    prediction: [
      "IM3 Lesson 5.5",
      "A lab records mass at weeks 2, 5, 8 and 11. Which estimate uses extrapolation?",
      "Mass at week 14",
      "Mass at week 9",
      "Mass at week 3",
      "Compare each input with the first and last observation times.",
      "Week 14 comes after week 11. Weeks 9 and 3 fall inside the observed interval, so both estimates use interpolation.",
    ],
    plot: [
      "IM1 Lesson 5.3",
      "A sample weighs 53 g after 6 days. The horizontal axis shows days. The vertical axis shows mass in grams. Which point represents this observation?",
      "(6, 53)",
      "(53, 6)",
      "(ln 6, 53)",
      "Plot the measured values on the labeled axes before you fit the curve.",
      "Use 6 days for x and 53 grams for y. The logarithmic model uses ln x, but the graph shows time in days.",
    ],
  },
  "7.4-1": {
    "independent-4-function": rationalRule,
    "independent-4-zero": cubeZero,
    "independent-4-vertical-asymptote": verticalLine,
    "independent-4-domain": excludeLinear,
    "independent-4-numerator-degree": degree,
    "independent-4-denominator-degree": degree,
    "independent-4-horizontal-asymptote": degreeLimit,
    "independent-4-table-m4": rationalValue,
    "independent-4-table-0": rationalValue,
    "independent-4-table-4": rationalValue,
    "independent-4-table-5": rationalValue,
    plot: rationalPoint,
  },
  "7.4-3": {
    "independent-10-function": rationalRule,
    "independent-10-zero": zeroNumerator,
    "independent-10-y-intercept": rationalY,
    "independent-10-vertical-asymptote": verticalLine,
    "independent-10-horizontal-asymptote": leadingRatio,
    "independent-10-greater-y-intercept": compareHeight,
    "independent-10-leftmost-vertical": compareLines,
    "independent-10-higher-horizontal": compareLevels,
    "independent-10-table-m5": rationalValue,
    "independent-10-table-m4": rationalValue,
    "independent-10-table-0": rationalValue,
    "independent-10-table-3": rationalValue,
    "independent-10-table-4": rationalValue,
    plot: rationalPoint,
  },
  "7.4-4": {
    "independent-14-function": rationalRule,
    "independent-14-zeros": multipleRoots,
    "independent-14-vertical-asymptote": verticalLine,
    "independent-14-slant-asymptote": slant,
    "independent-14-remainder": remainder,
    "independent-14-restrictions": excludeLinear,
    "independent-14-table-m1": rationalValue,
    "independent-14-table-0": rationalValue,
    "independent-14-table-1": rationalValue,
    "independent-14-table-3": rationalValue,
    "independent-14-table-4": rationalValue,
    plot: rationalPoint,
  },
  "7.4-5": {
    "independent-22-reduced-function": [
      "IM3 Lesson 7.1",
      "For allowed inputs, simplify (x − 8)(x² + 9x + 14)/[(x − 8)(x + 7)].",
      "x + 2",
      "x + 7",
      "x − 2",
      "Factor the trinomial before you cancel common factors.",
      "The trinomial is (x + 7)(x + 2). Cancel x − 8 and x + 7. The rule is x + 2 for x ≠ 8 and x ≠ −7.",
    ],
    "independent-22-restrictions": [
      "IM3 Lesson 7.1",
      "The original denominator is x² − 5x − 24. Both factors cancel. Which inputs must you still exclude?",
      "−3 and 8",
      "3 and −8",
      "No inputs",
      "Factor the original denominator and find both zeros.",
      "The denominator is (x + 3)(x − 8). The original expression is undefined at −3 and 8 even after you cancel the factors.",
    ],
    "independent-22-hole-1-x": [
      "IM3 Lesson 7.4",
      "For y = (x + 7)(x − 9)/[(x + 7)(x − 9)(x + 10)], what is the x-coordinate of the leftmost hole?",
      "−7",
      "−10",
      "9",
      "Check which excluded inputs give a finite value in the reduced rule.",
      "The reduced rule is 1/(x + 10). The graph has a vertical asymptote at −10 and holes at −7 and 9. The leftmost hole has x = −7.",
    ],
    "independent-22-hole-1-y": [
      "IM3 Lesson 4.1",
      "A graph has holes at x = −8 and x = 3. Its reduced rule is y = 2x + 5. What is the y-coordinate of the leftmost hole?",
      "−11",
      "11",
      "−21",
      "Use the smaller excluded input in the reduced rule.",
      "The smaller input is −8. Compute 2(−8) + 5 = −11. Mark an open point at (−8, −11).",
    ],
    "independent-22-hole-2-x": [
      "IM3 Lesson 7.4",
      "For y = (x + 9)(x − 6)/[(x + 9)(x − 6)(x − 8)], what is the x-coordinate of the rightmost hole?",
      "6",
      "8",
      "−9",
      "Find the two factors that cancel. Compare their zeros.",
      "The factors x + 9 and x − 6 cancel. The holes have x-coordinates −9 and 6. The remaining denominator x − 8 gives a vertical asymptote at 8.",
    ],
    "independent-22-hole-2-y": [
      "IM3 Lesson 4.1",
      "A graph has holes at x = −2 and x = 7. Its reduced rule is y = 9 − 3x. What is the y-coordinate of the rightmost hole?",
      "−12",
      "15",
      "12",
      "Use the greater excluded input in the reduced rule.",
      "The greater input is 7. Compute 9 − 3(7) = −12. Mark an open point at (7, −12).",
    ],
  },
  "7.5-1": {
    "independent-2-model": directModel,
    "independent-2-coefficient": directConstant,
    "independent-2-substitution": directSubstitution,
    "independent-2-result": linearValue,
  },
  "7.5-2": {
    "independent-12-model": jointModel,
    "independent-12-coefficient": jointConstant,
    "independent-12-substitution": jointSubstitution,
    "independent-12-result": twoNegatives,
  },
  "7.5-3": {
    "independent-15-model": inverseModel,
    "independent-15-coefficient": inverseConstant,
    "independent-15-substitution": inverseSubstitution,
    "independent-15-result": divideSigns,
  },
  "7.5-4": {
    "independent-20-model": combinedModel,
    "independent-20-constant": combinedConstant,
    "independent-20-target-equation": combinedTarget,
    "independent-20-result": combinedSolve,
  },
  "7.5-5": {
    "independent-69-model": inverseSquareModel,
    "independent-69-constant": inverseSquareConstant,
    "independent-69-birmingham": inverseSquareEstimate,
    "independent-69-indianapolis": inverseSquareEstimate,
    "independent-69-san-francisco": inverseSquareEstimate,
    "independent-69-same-city-distance": samePointDistance,
    "independent-69-same-city": zeroSquareDenominator,
  },
  "7.6-1": {
    "independent-4-restrictions": nonzero,
    "independent-4-lcd": linearDenominators,
    "independent-4-cleared-equation": clearEquation,
    "independent-4-candidates": [
      "IM1 Lesson 2.2",
      "Solve t + 12 = 5.",
      "−7",
      "17",
      "7",
      "Undo the addition.",
      "Subtract 12 from both sides. This gives t = 5 − 12 = −7.",
    ],
    "independent-4-check-left": rationalCheck,
    "independent-4-check-right": rationalValue,
    "independent-4-result": testEquality,
  },
  "7.6-2": {
    "independent-9-restrictions": excludeLinear,
    "independent-9-lcd": scaledLcd,
    "independent-9-cleared-equation": clearEquation,
    "independent-9-candidate": linearBoth,
    "independent-9-check": rejectCandidate,
    "independent-9-result": rejectCandidate,
  },
  "7.6-3": {
    "independent-mixture-start-active": activeStart,
    "independent-mixture-added-active": activeAdded,
    "independent-mixture-final-active": activeTotal,
    "independent-mixture-final-volume": volumeTotal,
    "independent-mixture-equation": concentration,
    "independent-mixture-cleared-equation": mixtureClear,
    "independent-mixture-candidate": linearBoth,
    "independent-mixture-check": mixtureCheck,
    "independent-mixture-algebraic-exclusion": excludeLinear,
    "independent-mixture-feasible": physicalVolume,
  },
  "7.6-4": {
    "independent-14-equation": travel,
    "independent-14-roots": twoRoots,
    "independent-14-airspeed": physicalSpeed,
    "independent-14-part-c-equation": travelDifference,
    "independent-14-part-c-time": subtractTime,
  },
  "7.6-5": {
    "independent-18-rate-equation": workTogether,
    "independent-18-42-rate": workRate,
    "independent-18-36-rate": subtractRate,
    "independent-18-alone-time": timeFromRate,
  },
  "7.6-6": {
    "independent-24-excluded": nonzero,
    "independent-24-zeros": factorRoots,
    "independent-24-numerator": numeratorDifference,
    "independent-24-interval-1-sign": testLeft,
    "independent-24-interval-2-sign": signMatch,
    "independent-24-interval-3-sign": testMiddle,
    "independent-24-interval-4-sign": signQuotient,
    "independent-24-interval-5-sign": testRight,
    "independent-24-solution": signInterval,
  },
  "7.6-7": {
    "independent-26-fixed-cost": fixedCost,
    "independent-26-inequality": averageCost,
    "independent-26-excluded": excludeZero,
    "independent-26-algebraic-solution": negativeInput,
    "independent-26-minimum": minimum,
  },
};
