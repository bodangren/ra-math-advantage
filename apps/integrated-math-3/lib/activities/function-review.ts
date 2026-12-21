import { ratioField } from "./step-check";
const yesNo = ["Yes", "No"] as const;
const predictions = ["Interpolation", "Extrapolation"] as const;
const domains = [
  "All real numbers",
  "Nonnegative numbers",
  "Positive numbers",
  "Nonzero real numbers",
] as const;

const polynomialRetry = {
  title: "Evaluate a new cubic",
  prompt:
    "Use synthetic substitution for p(x) = 2x³ − 3x + 1 at −2 and 3. Check the variable terms by direct substitution.",
  fields: [
    ["Coefficient of x²", 0],
    ["First bottom entry for both inputs", 2],
    ["Second bottom entry at −2", -4],
    ["Second product at −2", 8],
    ["Third bottom entry at −2", 5],
    ["p(−2)", -9],
    ["Cubic term at −2", -16],
    ["Linear term at −2", 6],
    ["Second bottom entry at 3", 6],
    ["Second product at 3", 18],
    ["Third bottom entry at 3", 15],
    ["p(3)", 46],
    ["Cubic term at 3", 54],
    ["Linear term at 3", -9],
    ["Last bottom entry at input a", "p(a)", ["p(0)", "p(a)", "p(−a)"]],
  ],
  hint: "Use a zero for the missing power. Multiply each bottom entry by the input. Add the next coefficient.",
  feedback:
    "The bottom rows are 2, −4, 5, −9 and 2, 6, 15, 46. Direct substitution gives −16 + 6 + 1 and 54 − 9 + 1.",
} as const;

const modelRetry = {
  title: "Predict sales",
  prompt:
    "A store used data from 2018 to 2022 to model sales in thousands of dollars. Use S(t) = 0.1t³ + 0.2t² + t + 4. The input t counts years since 2018. Use synthetic substitution for 2020 and 2023.",
  fields: [
    ["Input for 2020", 2],
    ["First bottom entry for both years", 0.1],
    ["Second bottom entry for 2020", 0.4],
    ["Second product for 2020", 0.8],
    ["Third bottom entry for 2020", 1.8],
    ["2020 sales in thousands of dollars", 7.6],
    ["Input for 2023", 5],
    ["Second bottom entry for 2023", 0.7],
    ["Second product for 2023", 3.5],
    ["Third bottom entry for 2023", 4.5],
    ["2023 sales in thousands of dollars", 26.5],
    ["Year outside the data period", 2023],
    ["Prediction type for that year", "Extrapolation", predictions],
  ],
  hint: "Subtract 2018 from each year. Multiply and add across the coefficients. Compare each year with the data period.",
  feedback:
    "S(2) = 7.6 and S(5) = 26.5. The estimate for 2023 is an extrapolation because the data end in 2022.",
} as const;

const codeDirections = ["Letter number to code", "Code to letter number"] as const;
const codeRetry = {
  title: "Read a new message",
  prompt:
    "Number the letters A = 1 through Z = 26. The rule c(n) = 3n + 2 gives code k for letter number n. Write the equation for k. Solve for n to find c⁻¹(k) = mk + b. Decode 11, 5, 62 in order. Check each letter number with c.",
  fields: [
    ["Direction of the inverse", "Code to letter number", codeDirections],
    ["Equation to solve for n", "k = 3n + 2", ["k = 3n + 2", "n = 3k + 2", "k = 3n − 2"]],
    ratioField("Coefficient m", 1, 3),
    ratioField("Constant b", -2, 3),
    ["First letter number", 3],
    ["Second letter number", 1],
    ["Third letter number", 20],
    ["Message", "CAT", ["ACT", "CAR", "CAT"]],
    ["First code after checking", 11],
    ["Second code after checking", 5],
    ["Third code after checking", 62],
  ],
  hint: "Subtract 2 from each code. Divide by 3. Use the original rule to check each result.",
  feedback:
    "The inverse is c⁻¹(k) = (k − 2)/3. The letter numbers 3, 1, 20 spell CAT. The original rule gives 11, 5, 62.",
} as const;

const linearRetry = {
  title: "Test another pair of functions",
  prompt:
    "Let f(x) = 6 − 3x and g(x) = 2 − x/3. Find both domains. Write each composition as mx + b. Decide whether f and g are inverses.",
  fields: [
    ["Domain of f", "All real numbers", domains],
    ["Domain of g", "All real numbers", domains],
    ["Coefficient m in f(g(x))", 1],
    ["Constant b in f(g(x))", 0],
    ["Coefficient m in g(f(x))", 1],
    ["Constant b in g(f(x))", 0],
    ["Are the functions inverses?", "Yes", yesNo],
  ],
  hint: "Substitute the whole inner expression. Each composition must return x on its domain.",
  feedback:
    "Both compositions return x for every real input. Each function is the inverse of the other.",
} as const;

const volumeRetry = {
  title: "Check a height formula",
  prompt:
    "A pyramid has fixed base area B > 0. Its volume is V(h) = Bh/3 for h ≥ 0. Test H(v) = 3v − B for v ≥ 0. Check when V accepts the result of H. Expand both compositions where defined. Find the correct inverse and its domain.",
  fields: [
    ["Domain of V(H(v))", "v ≥ B/3", ["v ≥ 0", "v > B/3", "v ≥ B/3"]],
    ["V(H(v))", "Bv − B²/3", ["Bv − B²/3", "Bv − B/3", "v"]],
    ["H(V(h))", "Bh − B", ["h", "Bh − B", "Bh/3 − B"]],
    ["H(0)", "−B", ["0", "B", "−B"]],
    ["Is V(H(0)) defined?", "No", yesNo],
    ["Is H the inverse?", "No", yesNo],
    ["Correct height formula", "3v/B", ["Bv/3", "v/(3B)", "3v/B"]],
    ["Domain of the correct inverse", "v ≥ 0", ["v ≥ 0", "v > 0", "v ≥ B/3"]],
  ],
  hint: "Solve 3v − B ≥ 0 before applying V. Test the proposed rule at zero. Solve v = Bh/3 for h.",
  feedback:
    "V(H(v)) = Bv − B²/3 requires v ≥ B/3. H(V(h)) = Bh − B. Since H(0) = −B, V cannot accept this height. The inverse is 3v/B for v ≥ 0.",
} as const;

const powerRetry = {
  title: "Evaluate a new rational power",
  prompt: "Find 27^(−4/3) as an exact fraction. First use a positive exponent. Then use a radical.",
  fields: [
    ["Reciprocal form", "1/(27^(4/3))", ["1/(27^(3/4))", "−27^(4/3)", "1/(27^(4/3))"]],
    ["Radical form", "1/(∛27)⁴", ["1/(∛27)⁴", "1/(⁴√27)³", "1/(√27)⁴"]],
    ["Value of the root", 3],
    ["Denominator after raising the root to a power", 81],
    ratioField("Exact fraction", 1, 81),
  ],
  hint: "Use the denominator of the exponent as the root index. Raise that root to the numerator power.",
  feedback: "The cube root of 27 is 3. Its fourth power is 81. The negative exponent gives 1/81.",
} as const;

const variableRetry = {
  title: "Simplify two powers",
  prompt:
    "Simplify x^(2/5) · x^(1/6) and y^(−2/3). Use a common denominator for the sum. Write the second answer with y in the denominator. Give each original real domain.",
  fields: [
    ["Numerator for 2/5 with denominator 30", 12],
    ["Numerator for 1/6 with denominator 30", 5],
    ratioField("Exponent of x in the product", 17, 30),
    ["Domain for x", "Nonnegative numbers", domains],
    ["Expression with denominator y", "y^(1/3)/y", ["y^(2/3)/y", "y^(1/3)/y", "y^(1/3)"]],
    ["Domain for y", "Nonzero real numbers", domains],
  ],
  hint: "Check the even root before you add the exponents. For the second expression, write −2/3 as a fraction minus 1.",
  feedback:
    "The product is x^(17/30) for x ≥ 0. Since −2/3 = 1/3 − 1, the second result is y^(1/3)/y for y ≠ 0.",
} as const;

export const functionChecks = {
  fnInput: {
    earlierLesson: "IM1 Lesson 3.2",
    teacher: "Ask which signed number replaces x before starting the table.",
    title: "Read the input",
    prompt: "Use p(x) = 2x + 3. Find the input and output for p(−4).",
    fields: [
      ["Input", -4],
      ["Output", -5],
    ],
    hint: "Use the number in parentheses, including its sign. Replace x with that number.",
    retry: polynomialRetry,
  },
  fnCoefficients: {
    teacher: "Check the missing power and the sign of each coefficient.",
    title: "Include each power",
    prompt: "List the coefficients of 4x³ − x + 7 in descending order.",
    fields: [
      ["Coefficient of x³", 4],
      ["Coefficient of x²", 0],
      ["Coefficient of x", -1],
      ["Constant", 7],
    ],
    hint: "Put a zero in the column of each missing power. Keep the sign on −x.",
    retry: polynomialRetry,
  },
  fnBringDown: {
    teacher: "Ask which coefficient starts the bottom row before multiplication.",
    title: "Start the bottom row",
    prompt:
      "Evaluate −3x² + 5x + 2 at 4 by synthetic substitution. Give only the first bottom entry.",
    fields: [["First bottom entry", -3]],
    hint: "Copy the leading coefficient with its sign.",
    retry: polynomialRetry,
  },
  fnMultiply: {
    teacher: "Check the multiplier and the sign of the previous bottom entry.",
    title: "Find the next product",
    prompt:
      "The synthetic input is −3. The last two bottom entries are 2 and −5. What product goes in the next column?",
    fields: [["Next product", 15]],
    hint: "Multiply the most recent bottom entry by the input.",
    retry: polynomialRetry,
  },
  fnAdd: {
    teacher: "Ask the student to add down one column after multiplication.",
    title: "Finish one column",
    prompt: "The coefficient is −6. The product below it is 10. Find the bottom entry.",
    fields: [["Bottom entry", 4]],
    hint: "Add the coefficient and the product. Keep both signs.",
    retry: polynomialRetry,
  },
  fnDirect: {
    earlierLesson: "IM1 Lesson 3.2",
    teacher: "Check each signed term directly before comparing totals.",
    title: "Substitute into each term",
    prompt: "Check p(−3) directly for p(x) = x³ − 4x + 1.",
    fields: [
      ["Cubic term", -27],
      ["Linear term", 12],
      ["Value of p(−3)", -14],
    ],
    hint: "Use parentheses around −3. Cube the input. Multiply the same input by −4.",
    retry: polynomialRetry,
  },
  fnRemainder: {
    teacher: "Ask which input and function value the last bottom entry represents.",
    title: "Read the last entry",
    prompt:
      "A synthetic table for p uses input −2. Its bottom row is 1, 3, −7. Identify the function value and give its number.",
    fields: [
      ["Function notation", "p(−2)", ["p(2)", "p(−2)", "p(−7)"]],
      ["Function value", -7],
    ],
    hint: "Use the input inside the parentheses. Read the final number in the bottom row.",
    retry: polynomialRetry,
  },
  fnYear: {
    earlierLesson: "IM1 Lesson 3.2",
    teacher: "Check the starting year before the arithmetic.",
    title: "Find a model input",
    prompt:
      "The input t counts years since 2014. A store models orders by N(t) = 4t + 7. Find the input and estimate the orders for 2021.",
    fields: [
      ["Years since 2014", 7],
      ["Estimated orders", 35],
    ],
    hint: "Subtract the starting year from 2021. Use the difference for t.",
    retry: modelRetry,
  },
  fnModelCoefficients: {
    teacher: "Check the decimal places and the coefficient of the term t.",
    title: "Read the model coefficients",
    prompt: "List the coefficients of 0.03t³ + 0.5t² + t + 9.",
    fields: [
      ["Coefficient of t³", 0.03],
      ["Coefficient of t²", 0.5],
      ["Coefficient of t", 1],
      ["Constant", 9],
    ],
    hint: "Keep each decimal point in place. The term t means 1 times t.",
    retry: modelRetry,
  },
  fnModelStart: {
    teacher: "Check that the first decimal coefficient enters the bottom row unchanged.",
    title: "Start with a decimal",
    prompt:
      "Use synthetic substitution for 0.04t² + 0.6t + 9 at t = 7. Give only the first bottom entry.",
    fields: [["First bottom entry", 0.04]],
    hint: "Copy the coefficient of the highest power before you multiply.",
    retry: modelRetry,
  },
  fnModelMultiply: {
    teacher: "Check decimal multiplication with the elapsed years as the multiplier.",
    title: "Multiply a decimal entry",
    prompt: "The input is 12 years. The last bottom entry is 0.23. Find the next product.",
    fields: [["Next product", 2.76]],
    hint: "Multiply 23 by 12. The factor 0.23 is 23 hundredths.",
    retry: modelRetry,
  },
  fnModelAdd: {
    teacher: "Check decimal alignment in the sum of a coefficient and a product.",
    title: "Add the model terms",
    prompt: "One column has coefficient 0.07 and product 1.4. Find its bottom entry.",
    fields: [["Bottom entry", 1.47]],
    hint: "Write 1.4 as 1.40. Add the numbers with the decimal points aligned.",
    retry: modelRetry,
  },
  fnModelValue: {
    teacher: "Check the last bottom entry and the units requested for the prediction.",
    title: "Read a sales estimate",
    prompt:
      "A model gives sales in millions of dollars. Its bottom row for 2021 is 0.3, 1.8, 12.6. Report the estimate in the same units.",
    fields: [["Sales in millions of dollars", 12.6]],
    hint: "Read the last bottom entry. The model already uses millions of dollars.",
    retry: modelRetry,
  },
  fnPrediction: {
    teacher:
      "Compare the requested date with the data period separately from evaluating the model.",
    title: "Check the prediction date",
    prompt: "A model uses data from 2015 to 2020. Compare predictions for 2018 and 2024.",
    fields: [
      ["Year outside the data period", 2024],
      ["Prediction type for that year", "Extrapolation", predictions],
    ],
    hint: "A prediction beyond either end of the data period is an extrapolation.",
    retry: modelRetry,
  },
  fnSwap: {
    teacher: "Use IM1 Lesson 5.6. Identify the original input and output before exchanging them.",
    title: "Reverse the input and output",
    prompt: "Start with y = 5x + 4. Exchange x and y before solving.",
    fields: [["New equation", "x = 5y + 4", ["x = 5y − 4", "y = 5x + 4", "x = 5y + 4"]]],
    hint: "Replace each x with y and each y with x. Keep the operations unchanged.",
    retry: codeRetry,
  },
  fnSolve: {
    teacher: "Check that division applies to both terms after the student moves the constant.",
    title: "Solve for the letter number",
    prompt: "Solve x = 5y − 2 for y. Write y = mx + b. Use fractions.",
    fields: [ratioField("Coefficient m", 1, 5), ratioField("Constant b", 2, 5)],
    hint: "Add 2 to both sides. Divide each term by 5.",
    retry: codeRetry,
  },
  fnDecode: {
    teacher: "Use IM1 Lesson 5.6. Ask which rule takes a code as input.",
    title: "Decode one value",
    prompt: "The inverse rule d(c) = (c + 3)/5 returns the letter number for code c. Decode 42.",
    fields: [["Letter number", 9]],
    hint: "Use the code for c. Add 3 before you divide.",
    retry: codeRetry,
  },
  fnEncode: {
    teacher:
      "Use IM1 Lesson 5.6. Check that the student verifies a decoded number with the original rule.",
    title: "Check a decoded letter",
    prompt:
      "A student decodes a letter as number 8. Use the original rule c(n) = 5n − 3 to recover the code.",
    fields: [["Code for letter number 8", 37]],
    hint: "Use 8 as the input to the original rule. Multiply before subtracting.",
    retry: codeRetry,
  },
  fnMessage: {
    teacher: "Check letter order separately from the inverse calculation.",
    title: "Read the letter numbers",
    prompt: "Use A = 1 through Z = 26. Which word do 4, 15, 7 spell in order?",
    fields: [["Word", "DOG", ["DOG", "GOD", "DIG"]]],
    hint: "Match one number at a time. Keep the original order.",
    retry: codeRetry,
  },
  fnDirection: {
    teacher: "Use IM1 Lesson 5.6. Ask what the inverse receives and returns.",
    title: "Interpret the inverse",
    prompt:
      "A machine assigns a different code to each letter number. Which direction does the inverse rule use?",
    fields: [["Direction", "Code to letter number", codeDirections]],
    hint: "Start with the output of the original rule.",
    retry: codeRetry,
  },
  fnComposition: {
    earlierLesson: "IM2 Lesson 12.9",
    teacher:
      "Check the order first. If both numerical results are correct, review substitution in IM3 Lesson 4.1.",
    title: "Use the inner rule first",
    prompt:
      "Let f(x) = 2x − 3 and g(x) = x/2 + 4. Evaluate both orders at 4. Then write each composition as x + b.",
    fields: [
      ["g(4)", 6],
      ["f(g(4))", 9],
      ["f(4)", 5],
      ["g(f(4))", 6.5],
      ["Value of b in f(g(x))", 5],
      ["Value of b in g(f(x))", 2.5],
    ],
    firstHint: "For g(4), divide 4 by 2 before you add 4.",
    hint: "Use the inner output as the next input. Substitute the entire inner expression into the outer rule. Then expand.",
    retry: linearRetry,
  },
  fnLinearDomain: {
    teacher: "Check whether the denominator depends on the input before restricting the domain.",
    title: "Find the allowed inputs",
    prompt: "Give the real domain of each function. No physical limits apply.",
    fields: [
      ["Domain of f(x) = 7x − 2", "All real numbers", domains],
      ["Domain of g(x) = x/7 + 1", "All real numbers", domains],
    ],
    hint: "Test zero and a negative input. Division by a fixed nonzero number is defined for every real input.",
    retry: linearRetry,
  },
  fnConclusion: {
    teacher: "Ask whether both compositions return the original input on their domains.",
    title: "Check for an identity",
    prompt:
      "Two functions have domain and range equal to all real numbers. Their compositions are x + 4 and x + 2.",
    fields: [
      ["Required result for both compositions of inverses", "x", ["0", "1", "x"]],
      ["Are these functions inverses?", "No", yesNo],
    ],
    hint: "Try x = 0. Each composition of inverse functions must return the original input.",
    retry: linearRetry,
  },
  fnAreaComposition: {
    teacher:
      "Use IM3 Lesson 4.1. Keep the base fixed. Substitute the full height or area expression.",
    title: "Compose two measurement rules",
    prompt:
      "Let A(h) = 3h and H(a) = 2a − 4. Write A(H(a)) and H(A(h)) as a multiple of the input plus a constant.",
    fields: [
      ["Coefficient of a in A(H(a))", 6],
      ["Constant in A(H(a))", -12],
      ["Coefficient of h in H(A(h))", 6],
      ["Constant in H(A(h))", -4],
    ],
    hint: "Use 3(2a − 4) for the first composition. Use 2(3h) − 4 for the second.",
    retry: volumeRetry,
  },
  fnZero: {
    teacher: "Test the proposed rule at zero before deciding if its output is a physical length.",
    title: "Check zero area",
    prompt: "A proposed height rule is H(a) = 3a − 5. Evaluate it at zero area.",
    fields: [
      ["H(0)", -5],
      ["Can this be a physical height?", "No", yesNo],
    ],
    hint: "Replace a with zero. Check the sign of the result.",
    retry: volumeRetry,
  },
  fnHeightDomain: {
    teacher: "Ask about zero height and negative height separately.",
    title: "Check the height limit",
    prompt: "A model allows a height of zero and every greater height. What is its domain?",
    fields: [["Allowed heights", "Nonnegative numbers", domains]],
    hint: "Include zero. Exclude negative lengths.",
    retry: volumeRetry,
  },
  fnAreaDomain: {
    teacher:
      "Use IM1 Lesson 5.6. Ask which areas the original rule produces and the inverse can accept.",
    title: "Find the domain of an inverse",
    prompt: "The area is A(h) = 4h for h ≥ 0. Which areas can the inverse accept?",
    fields: [
      ["Smallest area", 0],
      ["Domain of the inverse", "Nonnegative numbers", domains],
    ],
    hint: "Use h = 0 first. Then increase h. The range of the original rule is the domain of its inverse.",
    retry: volumeRetry,
  },
  fnAreaConclusion: {
    teacher: "Ask for one allowed input where the proposed inverse fails to recover a height.",
    title: "Test a proposed inverse",
    prompt: "Let A(h) = 5h for h ≥ 0. A student proposes H(a) = a/5 + 2. Start with height 3.",
    fields: [
      ["Area A(3)", 15],
      ["Returned height H(A(3))", 5],
      ["Is H the inverse?", "No", yesNo],
    ],
    hint: "Calculate the area. Apply the proposed inverse. Compare its result with 3.",
    retry: volumeRetry,
  },
  fnHeightFormula: {
    teacher: "Check multiplication by the denominator and division by the fixed base.",
    title: "Recover a height",
    prompt:
      "Area a satisfies a = bh/2 with b > 0. Solve for height h. Check with a = 18 and b = 6.",
    fields: [
      ["Height formula", "2a/b", ["ab/2", "2a − b", "2a/b"]],
      ["Height at a = 18 and b = 6", 6],
    ],
    hint: "Multiply by 2. Divide by b. Check the height in the area formula.",
    retry: volumeRetry,
  },
  fnReciprocal: {
    teacher: "Check the effect of the negative exponent before converting to a radical.",
    title: "Use a positive exponent",
    prompt: "Rewrite 7^(−2/3) using a positive exponent.",
    fields: [["Equivalent expression", "1/(7^(2/3))", ["1/(7^(2/3))", "−7^(2/3)", "7^(3/2)"]]],
    hint: "Take the reciprocal of the power. Keep the numerator and denominator of the exponent in place.",
    retry: powerRetry,
  },
  fnConvert: {
    earlierLesson: "IM2 Lesson 10.4",
    teacher: "Separate the root index from the power.",
    title: "Convert a rational exponent",
    prompt: "Write 32^(3/5) as an indexed root of 32 raised to a power.",
    fields: [
      ["Root index", 5],
      ["Power on the root", 3],
    ],
    hint: "The denominator gives the root index. The numerator gives the power.",
    retry: powerRetry,
  },
  fnRoot: {
    earlierLesson: "IM2 Lesson 10.4",
    teacher: "Check the positive fourth root before raising it to a power.",
    title: "Evaluate a fourth root",
    prompt: "Find the principal fourth root of 81. Then square that root.",
    fields: [
      ["Fourth root", 3],
      ["Square of the root", 9],
    ],
    hint: "Find the positive number whose fourth power is 81.",
    retry: powerRetry,
  },
  fnFraction: {
    teacher: "Check the final power and keep the reciprocal in the answer.",
    title: "Finish the fraction",
    prompt: "Evaluate 1/(3⁵). Give the exact fraction.",
    fields: [["Denominator", 243], ratioField("Exact fraction", 1, 243)],
    hint: "Multiply five factors of 3. Use the product as the denominator.",
    retry: powerRetry,
  },
  fnCommon: {
    teacher: "Check equivalent fractions before testing the exponent law.",
    title: "Use a common denominator",
    prompt: "Rewrite 2/7 and 1/3 with denominator 21.",
    fields: [
      ["Numerator for 2/7", 6],
      ["Numerator for 1/3", 7],
    ],
    hint: "Multiply the numerator and denominator of each fraction by the same number.",
    retry: variableRetry,
  },
  fnSum: {
    teacher: "Check fraction addition separately from the choice of exponent law.",
    title: "Add the exponents",
    prompt: "Find 8/15 + 3/15.",
    fields: [ratioField("Sum as a fraction", 11, 15)],
    hint: "Add the numerators. Keep the common denominator.",
    retry: variableRetry,
  },
  fnProduct: {
    teacher:
      "Check how the student combines powers of one base. No radical conversion is necessary.",
    title: "Combine powers of one base",
    prompt: "Let x > 0. Write x^(1/3) · x^(1/4) as x raised to one power.",
    fields: [
      ["Operation on the exponents", "Add", ["Multiply", "Add", "Subtract"]],
      ratioField("New exponent", 7, 12),
    ],
    hint: "For a product of powers with the same base, add the exponents.",
    retry: variableRetry,
  },
  fnEvenDomain: {
    earlierLesson: "IM2 Lesson 10.4",
    teacher: "Check the even root in the original product before combining powers.",
    title: "Check both factors",
    prompt: "Give the root index for x^(1/2). Find the real domain of x^(1/3) · x^(1/2).",
    fields: [
      ["Root index of x^(1/2)", 2],
      ["Is −8 allowed?", "No", yesNo],
      ["Is zero allowed?", "Yes", yesNo],
      ["Domain of the product", "Nonnegative numbers", domains],
    ],
    firstHint: "Use the denominator of the exponent as the root index.",
    hint: "Both factors must have real values. The square root limits the inputs.",
    retry: variableRetry,
  },
  fnRewrite: {
    teacher: "Check the quotient law. The denominator y contributes an exponent of 1.",
    title: "Rewrite a negative power",
    prompt: "For y ≠ 0, write y^(−3/7) as y^p divided by y. Find p.",
    fields: [ratioField("Exponent p", 4, 7)],
    hint: "Subtracting 1 from p must give −3/7. Add 1 to find p.",
    retry: variableRetry,
  },
  fnNegativeDomain: {
    teacher: "Check the odd root and the zero denominator separately.",
    title: "Test a negative input and zero",
    prompt: "Find the real domain of y^(−1/3).",
    fields: [
      ["Is −8 allowed?", "Yes", yesNo],
      ["Is zero allowed?", "No", yesNo],
      ["Real domain", "Nonzero real numbers", domains],
    ],
    hint: "A cube root accepts negative inputs. Its reciprocal requires a nonzero denominator.",
    retry: variableRetry,
  },
} as const;

// Follow the calculation order. Each sum supplies the next product.
export const functionSteps = {
  "3.4-1": {
    "at-negative-five-synthetic-value": "fnInput",
    "at-negative-five-coefficient-0": "fnCoefficients",
    "at-negative-five-coefficient-1": "fnCoefficients",
    "at-negative-five-coefficient-2": "fnCoefficients",
    "at-negative-five-coefficient-3": "fnCoefficients",
    "at-negative-five-bottom-0": "fnBringDown",
    "at-negative-five-product-0": "fnMultiply",
    "at-negative-five-bottom-1": "fnAdd",
    "at-negative-five-product-1": "fnMultiply",
    "at-negative-five-bottom-2": "fnAdd",
    "at-negative-five-product-2": "fnMultiply",
    "at-negative-five-bottom-3": "fnAdd",
    "f-negative-five": "fnRemainder",
    "direct-negative-cubic": "fnDirect",
    "direct-negative-linear": "fnDirect",
    "at-two-synthetic-value": "fnInput",
    "at-two-coefficient-0": "fnCoefficients",
    "at-two-coefficient-1": "fnCoefficients",
    "at-two-coefficient-2": "fnCoefficients",
    "at-two-coefficient-3": "fnCoefficients",
    "at-two-bottom-0": "fnBringDown",
    "at-two-product-0": "fnMultiply",
    "at-two-bottom-1": "fnAdd",
    "at-two-product-1": "fnMultiply",
    "at-two-bottom-2": "fnAdd",
    "at-two-product-2": "fnMultiply",
    "at-two-bottom-3": "fnAdd",
    "f-two": "fnRemainder",
    "direct-two-cubic": "fnDirect",
    "direct-two-linear": "fnDirect",
    "remainder-rule": "fnRemainder",
  },
  "3.4-2": {
    "ad-2008-synthetic-value": "fnYear",
    "ad-2008-coefficient-0": "fnModelCoefficients",
    "ad-2008-coefficient-1": "fnModelCoefficients",
    "ad-2008-coefficient-2": "fnModelCoefficients",
    "ad-2008-coefficient-3": "fnModelCoefficients",
    "ad-2008-bottom-0": "fnModelStart",
    "ad-2008-product-0": "fnModelMultiply",
    "ad-2008-bottom-1": "fnModelAdd",
    "ad-2008-product-1": "fnModelMultiply",
    "ad-2008-bottom-2": "fnModelAdd",
    "ad-2008-product-2": "fnModelMultiply",
    "ad-2008-bottom-3": "fnModelAdd",
    "ad-revenue-2008": "fnModelValue",
    "ad-2022-synthetic-value": "fnYear",
    "ad-2022-coefficient-0": "fnModelCoefficients",
    "ad-2022-coefficient-1": "fnModelCoefficients",
    "ad-2022-coefficient-2": "fnModelCoefficients",
    "ad-2022-coefficient-3": "fnModelCoefficients",
    "ad-2022-bottom-0": "fnModelStart",
    "ad-2022-product-0": "fnModelMultiply",
    "ad-2022-bottom-1": "fnModelAdd",
    "ad-2022-product-1": "fnModelMultiply",
    "ad-2022-bottom-2": "fnModelAdd",
    "ad-2022-product-2": "fnModelMultiply",
    "ad-2022-bottom-3": "fnModelAdd",
    "ad-revenue-2022": "fnModelValue",
    "ad-outside": "fnPrediction",
    "ad-extrapolation": "fnPrediction",
  },
  "4.2-4": {
    "swapped-equation": "fnSwap",
    "inverse-function": "fnSolve",
    "decode-15": "fnDecode",
    "decode-75": "fnDecode",
    "decode-47": "fnDecode",
    "decode-3": "fnDecode",
    "decode-71": "fnDecode",
    "decode-27": "fnDecode",
    "decode-51": "fnDecode",
    "decode-47-second": "fnDecode",
    "decode-67": "fnDecode",
    "encode-6": "fnEncode",
    "encode-21": "fnEncode",
    "encode-14": "fnEncode",
    "encode-3": "fnEncode",
    "encode-20": "fnEncode",
    "encode-9": "fnEncode",
    "encode-15": "fnEncode",
    "encode-14-second": "fnEncode",
    "encode-19": "fnEncode",
    message: "fnMessage",
    "inverse-meaning": "fnDirection",
  },
  "4.2-5": {
    "h-after-g": "fnComposition",
    "g-after-h": "fnComposition",
    "domain-h": "fnLinearDomain",
    "domain-g": "fnLinearDomain",
    "inverse-conclusion": "fnConclusion",
  },
  "4.2-6": {
    "area-after-height": "fnAreaComposition",
    "height-after-area": "fnAreaComposition",
    "zero-area-height": "fnZero",
    "height-domain": "fnHeightDomain",
    "area-domain": "fnAreaDomain",
    "inverse-conclusion": "fnAreaConclusion",
    "correct-inverse": "fnHeightFormula",
    "correct-inverse-domain": "fnAreaDomain",
  },
  "4.3-5": {
    reciprocal: "fnReciprocal",
    "radical-form": "fnConvert",
    "positive-power": "fnRoot",
    "exact-value": "fnFraction",
  },
  "4.3-6": {
    "a-common-denominator-sum": "fnCommon",
    "a-exponent-sum": "fnSum",
    "a-simplified-expression": "fnProduct",
    "a-real-domain": "fnEvenDomain",
    "b-rewrite": "fnRewrite",
    "b-real-domain": "fnNegativeDomain",
  },
} as const;
