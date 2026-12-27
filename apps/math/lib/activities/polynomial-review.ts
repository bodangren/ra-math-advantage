import { ratioField } from "./step-check";
const complexRetry = {
  title: "Factor another quadratic over the complex numbers",
  prompt:
    "Solve x² = −121 by factoring. Write x² + c = 0. Choose its two factors. Write each root as ki. Find k for each root and square both roots to check them.",
  fields: [
    ["Constant c", 121],
    ["Factors", "(x + 11i)(x − 11i)", ["(x + 11)(x − 11)", "(x + 11i)(x − 11i)", "(x + 11i)²"]],
    ["Negative coefficient k", -11],
    ["Positive coefficient k", 11],
    ["Square of the negative-imaginary root", -121],
    ["Square of the positive-imaginary root", -121],
  ],
  hint: "Use i² = −1 to write the quadratic as a difference of squares. Set each factor equal to zero.",
  feedback: "Both roots, −11i and 11i, square to −121.",
} as const;

const ends = ["−∞", "+∞"] as const;
const sets = ["All real numbers", "y ≥ 0", "y ≤ 0"] as const;
const behaviorRetry = {
  title: "Describe both ends of a new graph",
  prompt:
    "For f(x) = 2x⁶, identify the leading coefficient and degree. Describe what happens to f(x) in each direction. Give its domain and range.",
  fields: [
    ["Leading coefficient", 2],
    ["Degree", 6],
    ["Left end", "+∞", ends],
    ["Right end", "+∞", ends],
    ["Domain", "All real numbers", ["All real numbers", "x ≥ 0", "x ≤ 0"]],
    ["Range", "y ≥ 0", sets],
  ],
  hint: "Try one large negative input, zero and one large positive input. Use the sign of an even power to check all possible outputs.",
  feedback:
    "Both ends rise. Every real x is allowed. The smallest output is 0 and the outputs have no upper bound.",
} as const;

const rateRetry = {
  title: "Read the average rate from a new graph",
  prompt:
    "A park recorded 96, 82, 90 and 72 thousand visits in 2020, 2021, 2022 and 2024. On paper, plot years since 2020 horizontally and visits in thousands vertically. Choose the points you plotted. Draw a line from the first point to the last. Estimate its slope, then calculate and interpret the exact average rate over the full interval.",
  fields: [
    [
      "Plotted points",
      "(0, 96), (1, 82), (2, 90), (4, 72)",
      [
        "(0, 96), (1, 82), (2, 90), (3, 72)",
        "(0, 96), (1, 82), (2, 90), (4, 72)",
        "(0, 72), (1, 90), (2, 82), (4, 96)",
      ],
    ],
    [
      "Estimated rate (thousand visits per year)",
      "Between −8 and −4",
      ["Between 4 and 8", "Between −8 and −4", "Between −25 and −20"],
    ],
    ["Change in visits (thousands)", -24],
    ["Elapsed years", 4],
    ["Exact rate (thousand visits per year)", -6],
    ["Overall direction", "Decrease", ["Increase", "Decrease", "No change"]],
  ],
  hint: "Use the first and last years. Subtract in the same order on both axes. Divide the change in visits by the elapsed time.",
  feedback:
    "Visits fell by 24 thousand over four years. The average rate was −6 thousand visits per year.",
} as const;

const productRetry = {
  title: "Multiply two new trinomials",
  prompt:
    "Expand (3x² + 2x − 1)(x² − 3x + 2). For each term of the first trinomial, enter the three coefficients of its partial product in descending powers. Then enter the coefficients of the full product.",
  fields: [
    ["3x² row, x⁴", 3],
    ["3x² row, x³", -9],
    ["3x² row, x²", 6],
    ["2x row, x³", 2],
    ["2x row, x²", -6],
    ["2x row, x", 4],
    ["−1 row, x²", -1],
    ["−1 row, x", 3],
    ["−1 row, constant", -2],
    ["Product, x⁴", 3],
    ["Product, x³", -7],
    ["Product, x²", -1],
    ["Product, x", 7],
    ["Product, constant", -2],
  ],
  hint: "Multiply each term in a row by the same factor. Line up equal powers before adding rows.",
  feedback: "The expanded product is 3x⁴ − 7x³ − x² + 7x − 2.",
} as const;

const zeroRetry = {
  title: "Factor a new polynomial and solve",
  prompt:
    "Solve x⁴ − 4x³ − 21x² = 0. Write the left side as xⁿ(x + a)(x + b), with a positive and b negative. Give each distinct root in order. State how many times zero occurs as a root.",
  fields: [
    ["Common exponent n", 2],
    ["Positive constant a", 3],
    ["Negative constant b", -7],
    ["Smallest root", -3],
    ["Middle root", 0],
    ["Largest root", 7],
    ["Multiplicity of zero", 2],
  ],
  hint: "Take out the common power first. Factor the remaining quadratic. Set each factor equal to zero.",
  feedback: "The factorization is x²(x + 3)(x − 7). Zero has multiplicity 2.",
} as const;

const volumeRetry = {
  title: "Find two new cube sizes",
  prompt:
    "A small cube has half the side length of a large cube. Their volumes differ by 1,512 cm³. Let L be the larger side. Write the smaller side as sL and the volume equation as cL³ = d. Find L³. Factor L³ − d/c using a linear factor and L² + pL + q. Find the nonreal pair a ± bi√3 with b positive, then give both physical side lengths.",
  fields: [
    ["Side multiplier s", 0.5],
    ["Volume coefficient c", 0.875],
    ["Right side d (cm³)", 1512],
    ["L³ (cm³)", 1728],
    ["Linear coefficient p", 12],
    ["Constant q", 144],
    ["Real part a", -6],
    ["Imaginary multiplier b", 6],
    ["Larger side (cm)", 12],
    ["Smaller side (cm)", 6],
  ],
  hint: "Cube both side lengths before subtracting volumes. For L³ − r³, use (L − r)(L² + rL + r²). Only a positive real root can be a length.",
  feedback:
    "The algebraic roots are 12 and −6 ± 6i√3. The sides are 12 cm and 6 cm. Their volumes differ by 1,512 cm³.",
} as const;

export const polynomialChecks = {
  polyZeroForm: {
    earlierLesson: "IM2 Lesson 12.4",
    teacher: "Ask which operation puts zero on the right while keeping the same solutions.",
    title: "Move the constant",
    prompt: "Rewrite z² = −36 as z² + c = 0. Find c.",
    fields: [["Constant c", 36]],
    hint: "Add the same number to both sides.",
    retry: complexRetry,
  },
  polyImagFactors: {
    earlierLesson: "IM3 Lesson 1.3",
    teacher:
      "Use IM3 Lesson 1.3 to check the sign of i². Then ask the student to expand the proposed factors.",
    title: "Factor a sum of squares",
    prompt: "Which product equals x² + 25 for every x?",
    fields: [["Product", "(x − 5i)(x + 5i)", ["(x − 5)(x + 5)", "(x − 5i)(x + 5i)", "(x + 5i)²"]]],
    hint: "Multiply the factors and use i² = −1.",
    retry: complexRetry,
  },
  polyImagRoots: {
    earlierLesson: "IM2 Lesson 12.4",
    teacher:
      "Ask the student to set each complex factor equal to zero and order the roots by the coefficient of i.",
    title: "Read roots from complex factors",
    prompt: "For (z − 8i)(z + 8i) = 0, write each root as ki. Find the two values of k.",
    fields: [
      ["Negative value of k", -8],
      ["Positive value of k", 8],
    ],
    hint: "Set one factor equal to zero at a time.",
    retry: complexRetry,
  },
  polyImagCheck: {
    earlierLesson: "IM3 Lesson 1.3",
    teacher:
      "Ask the student to square the coefficient and the imaginary unit separately. Revisit IM3 Lesson 1.3 if the sign of i² is unclear.",
    title: "Square an imaginary number",
    prompt: "Find the square of each proposed root, −4i and 4i.",
    fields: [
      ["(−4i)²", -16],
      ["(4i)²", -16],
    ],
    hint: "Both coefficients have a positive square. Multiply that square by i².",
    retry: complexRetry,
  },
  polyLeading: {
    earlierLesson: "IM2 Lesson 11.1",
    teacher: "Point to the term with the greatest exponent and ask for its signed coefficient.",
    title: "Identify the leading coefficient",
    prompt: "Find the leading coefficient of 4x − 7x⁵.",
    fields: [["Signed coefficient", -7]],
    hint: "Read the coefficient of the highest power, even when the term comes last.",
    retry: behaviorRetry,
  },
  polyDegree: {
    earlierLesson: "IM2 Lesson 11.1",
    teacher:
      "Ask which exponent determines the degree. Check that the student reads the exponent separately from its coefficient.",
    title: "Find the degree",
    prompt: "Find the degree of −9x⁸ + 12x².",
    fields: [["Highest exponent", 8]],
    hint: "Compare the exponents on terms with nonzero coefficients.",
    retry: behaviorRetry,
  },
  polyEnd: {
    earlierLesson: "IM2 Lesson 8.3",
    teacher:
      "Ask how a negative input and a positive input change under the power. Then apply the leading coefficient.",
    title: "Trace both ends",
    prompt:
      "For f(x) = −2x⁵, where does f(x) go as x tends to −∞? Where does it go as x tends to +∞?",
    fields: [
      ["Left end of f", "+∞", ends],
      ["Right end of f", "−∞", ends],
    ],
    hint: "An odd power keeps the input sign. The negative coefficient reverses it.",
    retry: behaviorRetry,
  },
  polyDomain: {
    teacher: "Ask whether a polynomial accepts negative inputs, zero and positive inputs.",
    title: "Check allowed inputs",
    prompt: "Which set is the domain of f(x) = −5x⁸?",
    fields: [["Allowed x values", "All real numbers", ["x ≤ 0", "All real numbers", "x ≥ 0"]]],
    hint: "Decide whether raising a real number to the eighth power restricts the input.",
    retry: behaviorRetry,
  },
  polyRange: {
    earlierLesson: "IM3 Lesson 1.1",
    teacher:
      "Ask for the value at zero and the sign of every other output. Check how large the output magnitude can become.",
    title: "Check possible outputs",
    prompt: "Which set is the range of y = −7x²?",
    fields: [["Possible y values", "y ≤ 0", sets]],
    hint: "The square is nonnegative. Multiply it by −7.",
    retry: behaviorRetry,
  },
  polyPlot: {
    earlierLesson: "IM3 Lesson 1.1",
    teacher:
      "Check one ordered pair against the axis labels. Ask how the year was converted to elapsed time.",
    title: "Plot a value from a table",
    prompt:
      "Use years since 2019 on the horizontal axis and trips in thousands on the vertical axis. A station recorded 28 thousand trips in 2022. Give the point.",
    fields: [
      ["Horizontal coordinate", 3],
      ["Vertical coordinate", 28],
    ],
    hint: "Count from 2019. Read the vertical axis in thousands.",
    retry: rateRetry,
  },
  polyEstimate: {
    earlierLesson: "IM1 Lesson 4.2",
    teacher: "Check both endpoints. Ask for the vertical change over the horizontal change.",
    title: "Estimate the slope",
    prompt:
      "A graph of cost in dollars against hours has endpoints (1, 20) and (6, 49). Estimate the average rate to the nearest whole dollar per hour.",
    fields: [["Estimated dollars per hour", "6", ["1", "6", "29", "49"]]],
    hint: "Estimate the change in cost and divide by the change in hours.",
    retry: rateRetry,
  },
  polyChange: {
    earlierLesson: "IM1 Lesson 4.2",
    teacher: "Ask for the final output minus the starting output. Keep its sign and its units.",
    title: "Find a signed change",
    prompt:
      "A graph shows reservoir volume in millions of liters against time in days. Find the signed volume change from (2, 83) to (7, 68).",
    fields: [["Change (million liters)", -15]],
    hint: "Subtract the starting volume from the final volume.",
    retry: rateRetry,
  },
  polyElapsed: {
    earlierLesson: "IM1 Lesson 4.2",
    teacher:
      "Ask for the difference between the endpoint times. Counting all year labels includes an extra endpoint.",
    title: "Measure elapsed time",
    prompt:
      "A graph shows enrollment by year. The endpoints are (2014, 530) and (2021, 670). How many years passed between the measurements?",
    fields: [["Elapsed time (years)", 7]],
    hint: "Subtract the starting year from the ending year.",
    retry: rateRetry,
  },
  polyRate: {
    earlierLesson: "IM1 Lesson 4.2",
    teacher:
      "Check the change in output divided by the change in input. Ask for the units of the quotient.",
    title: "Compute the average rate",
    prompt: "A water level graph falls 15 cm over 6 hours. Find its signed average rate of change.",
    fields: [["Rate (cm per hour)", -2.5]],
    hint: "Divide the signed height change by the time interval.",
    retry: rateRetry,
  },
  polyDirection: {
    earlierLesson: "IM3 Lesson 1.1",
    teacher:
      "Ask what a negative or positive average rate says about the last output compared with the first.",
    title: "Interpret the sign",
    prompt:
      "The average change was +12 riders per day. How did the last rider count compare with the first?",
    fields: [["Last rider count", "Higher", ["Lower", "Equal", "Higher"]]],
    hint: "A positive change means the final count exceeds the initial count.",
    retry: rateRetry,
  },
  polyMonomialRow: {
    earlierLesson: "IM2 Lesson 11.2",
    teacher:
      "Check that the monomial multiplies every term. Then check the product of coefficients and the sum of exponents.",
    title: "Distribute a monomial",
    prompt: "Expand 2x²(x² − 4x + 3). Give the coefficients in descending powers.",
    fields: [
      ["Coefficient of x⁴", 2],
      ["Coefficient of x³", -8],
      ["Coefficient of x²", 6],
    ],
    hint: "Multiply 2x² by each term, including the constant.",
    retry: productRetry,
  },
  polyNegativeRow: {
    earlierLesson: "IM2 Lesson 11.2",
    teacher: "Check the signs when the student distributes a negative term across all three terms.",
    title: "Distribute a negative term",
    prompt: "Expand −3x(x² + x − 4). Give the three coefficients.",
    fields: [
      ["Coefficient of x³", -3],
      ["Coefficient of x²", -3],
      ["Coefficient of x", 12],
    ],
    hint: "Multiply each coefficient by −3. Then include the extra factor of x.",
    retry: productRetry,
  },
  polyConstantRow: {
    earlierLesson: "IM2 Lesson 11.2",
    teacher:
      "Ask which terms the constant multiplies and whether a constant changes the degree of any term.",
    title: "Multiply each term by a constant",
    prompt: "Expand 4(x² − 2x − 3).",
    fields: [
      ["Coefficient of x²", 4],
      ["Coefficient of x", -8],
      ["Constant", -12],
    ],
    hint: "Multiply each coefficient by 4 and keep the powers of x.",
    retry: productRetry,
  },
  polyCombine: {
    earlierLesson: "IM2 Lesson 11.3",
    teacher:
      "Align terms with the same power in the partial products. Ask which coefficients can be added.",
    title: "Combine the partial products",
    prompt:
      "Add the two partial products x³ − 4x² + 3x and 2x² − 8x + 6. Give the combined coefficients.",
    fields: [
      ["Coefficient of x³", 1],
      ["Coefficient of x²", -2],
      ["Coefficient of x", -5],
      ["Constant", 6],
    ],
    hint: "Add coefficients only when the powers match.",
    retry: productRetry,
  },
  polyCommonPower: {
    earlierLesson: "IM2 Lesson 11.5",
    teacher:
      "Ask which power divides every term. Compare the smallest exponent with the largest common power.",
    title: "Find the common power",
    prompt: "What is the largest n for which xⁿ divides each term of x⁶ + 7x⁴ − x³?",
    fields: [["Exponent n", 3]],
    hint: "Read the smallest exponent among the three terms.",
    retry: zeroRetry,
  },
  polyLinearFactors: {
    earlierLesson: "IM3 Lesson 1.4",
    teacher:
      "Ask for two integers with the required sum and product. Then check which factor gives the requested sign of root.",
    title: "Assign each linear factor",
    prompt: "Factor x² − x − 12 as (x + a)(x + b). Put the factor with the negative root first.",
    fields: [
      ["First constant a", 3],
      ["Second constant b", -4],
    ],
    hint: "The constants add to −1 and multiply to −12. The root of x + a is −a.",
    retry: zeroRetry,
  },
  polyFactorRoots: {
    earlierLesson: "IM3 Lesson 1.4",
    teacher:
      "Ask which factor equals zero at each proposed root. Check the root of the common power as well.",
    title: "Find all distinct zeros",
    prompt: "Solve x³(x + 2)(x − 5) = 0. List each distinct root once.",
    fields: [
      ["Smallest root", -2],
      ["Middle root", 0],
      ["Largest root", 5],
    ],
    hint: "Set each different factor equal to zero.",
    retry: zeroRetry,
  },
  polyMultiplicity: {
    earlierLesson: "IM3 Lesson 1.4",
    teacher:
      "Ask how many times the factor x occurs. Keep the number of distinct roots separate from multiplicity.",
    title: "Count repeated factors",
    prompt: "Find the multiplicity of zero in x⁴(x − 2)(x + 6).",
    fields: [["Multiplicity of zero", 4]],
    hint: "Write x⁴ as a product of identical linear factors.",
    retry: zeroRetry,
  },
  polySideRatio: {
    earlierLesson: "IM1 Lesson 2.6",
    teacher: "Ask the student to express a percentage of the larger length as a multiplier.",
    title: "Scale a side length",
    prompt:
      "A smaller cube has 40% of the side length L of a larger cube. Write its side length as mL.",
    fields: [["Multiplier m", 0.4]],
    hint: "Divide the percent by 100.",
    retry: volumeRetry,
  },
  polyVolumeDifference: {
    earlierLesson: "IM2 Lesson 6.8",
    teacher: "Ask the student to cube the side multiplier before subtracting the smaller volume.",
    title: "Compare cube volumes",
    prompt:
      "Two cubes have sides x and x/4. Write the larger volume minus the smaller volume as cx³. Find c.",
    fields: [ratioField("Coefficient c", 63, 64)],
    hint: "Cube each side. Subtract the coefficients of x³.",
    retry: volumeRetry,
  },
  polyVolumeEquation: {
    earlierLesson: "IM2 Lesson 6.8",
    teacher:
      "Check which quantity the stated difference measures. Ask the student to set the difference of the volumes equal to that quantity.",
    title: "Write the volume equation",
    prompt:
      "Two cubes have sides x and x/2. The larger has 189 cm³ more volume. Which equation models this difference?",
    fields: [["Equation", "(7/8)x³ = 189", ["(7/8)x³ = 189", "(1/2)x³ = 189", "(9/8)x³ = 189"]]],
    hint: "Subtract the cube of x/2 from the cube of x.",
    retry: volumeRetry,
  },
  polyIsolateCube: {
    earlierLesson: "IM1 Lesson 2.2",
    teacher:
      "Ask which number multiplies the cubic term. Divide both sides by that number before taking a cube root.",
    title: "Isolate a cube",
    prompt: "If (7/8)s³ = 448, find s³.",
    fields: [["Value of s³", 512]],
    hint: "Multiply both sides by 8/7.",
    retry: volumeRetry,
  },
  polyCubeFactors: {
    teacher:
      "Check the signs and coefficients of the quadratic factor in a difference of cubes. Multiply the factors to verify.",
    title: "Factor a difference of cubes",
    prompt: "Write y³ − 343 as (y − 7)(y² + py + q). Find p and q.",
    fields: [
      ["Linear coefficient p", 7],
      ["Constant q", 49],
    ],
    hint: "Expand the product. The coefficients of y² and y must both be zero.",
    retry: volumeRetry,
  },
  polyConjugates: {
    earlierLesson: "IM3 Lesson 1.6",
    teacher:
      "Use IM3 Lesson 1.6 to check −b, the negative discriminant and division by 2a. Ask for the real part and the positive imaginary multiplier.",
    title: "Solve the remaining quadratic",
    prompt: "Solve z² + 10z + 100 = 0. Write the roots as a ± bi√3, where b is positive.",
    fields: [
      ["Real part a", -5],
      ["Imaginary multiplier b", 5],
    ],
    hint: "The discriminant is 100 − 400. Simplify its square root before dividing the numerator by 2.",
    retry: volumeRetry,
  },
  polyPhysicalRoot: {
    earlierLesson: "IM3 Lesson 3.1",
    teacher:
      "Ask which algebraic root can measure a side. Check the positive real root by cubing it.",
    title: "Choose the physical length",
    prompt:
      "A cube has volume 729 cm³. The equation s³ = 729 has roots 9, (−9 + 9i√3)/2 and (−9 − 9i√3)/2. Which root can measure the side? Cube that length to check the volume.",
    fields: [
      ["Side length (cm)", 9],
      ["Volume check (cm³)", 729],
    ],
    hint: "A length must be real and positive. Multiply that root by itself three times.",
    retry: volumeRetry,
  },
  polySmallerSide: {
    earlierLesson: "IM2 Lesson 3.1",
    teacher:
      "Ask the student to apply the original length ratio to the real larger side. Check that both units are lengths.",
    title: "Find the smaller length",
    prompt:
      "A model has a side length equal to three fifths of a 15 cm side. Find the model side length.",
    fields: [["Model side (cm)", 9]],
    hint: "Multiply the known side length by 3/5.",
    retry: volumeRetry,
  },
} as const;

export const polynomialSteps = {
  "1.4-7": {
    "zero-form": "polyZeroForm",
    factorization: "polyImagFactors",
    "negative-root": "polyImagRoots",
    "positive-root": "polyImagRoots",
    "check-negative": "polyImagCheck",
    "check-positive": "polyImagCheck",
  },
  "2.1-1": {
    "leading-coefficient": "polyLeading",
    degree: "polyDegree",
    "left-end": "polyEnd",
    "right-end": "polyEnd",
    domain: "polyDomain",
    range: "polyRange",
  },
  "2.2-5": {
    plot: "polyPlot",
    estimate: "polyEstimate",
    change: "polyChange",
    elapsed: "polyElapsed",
    rate: "polyRate",
    direction: "polyDirection",
  },
  "2.3-6": {
    "first-partial": "polyMonomialRow",
    "second-partial": "polyNegativeRow",
    "third-partial": "polyConstantRow",
    product: "polyCombine",
  },
  "3.2-4": {
    "common-power": "polyCommonPower",
    "negative-root-factor": "polyLinearFactors",
    "positive-root-factor": "polyLinearFactors",
    "negative-root": "polyFactorRoots",
    "zero-root": "polyFactorRoots",
    "positive-root": "polyFactorRoots",
    "zero-multiplicity": "polyMultiplicity",
  },
  "3.2-5": {
    "small-side-expression": "polySideRatio",
    "volume-difference": "polyVolumeDifference",
    "volume-equation": "polyVolumeEquation",
    "cube-value": "polyIsolateCube",
    "quadratic-factor": "polyCubeFactors",
    "nonreal-real": "polyConjugates",
    "nonreal-imaginary": "polyConjugates",
    "large-side": "polyPhysicalRoot",
    "small-side": "polySmallerSide",
  },
} as const;
