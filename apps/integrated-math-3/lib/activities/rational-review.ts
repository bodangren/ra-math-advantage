const simplifyAgain = {
  title: "Simplify another rational expression",
  prompt:
    "Simplify [4t(t − 7)(t² + 3t − 10)] / [20t²(t² − 9t + 14)]. Factor each quadratic. List the excluded values in order. Give the full common factor and the numerator and denominator that remain.",
  fields: [
    [
      "Factored numerator quadratic",
      "(t + 5)(t − 2)",
      ["(t − 5)(t + 2)", "(t + 5)(t − 2)", "(t + 5)(t + 2)"],
    ],
    [
      "Factored denominator quadratic",
      "(t − 2)(t − 7)",
      ["(t − 2)(t − 7)", "(t + 2)(t + 7)", "(t − 1)(t − 14)"],
    ],
    ["Least excluded value", 0],
    ["Middle excluded value", 2],
    ["Greatest excluded value", 7],
    [
      "Full common factor",
      "4t(t − 7)(t − 2)",
      ["4t(t − 7)", "4t²(t − 7)(t − 2)", "4t(t − 7)(t − 2)"],
    ],
    ["Reduced numerator", "t + 5", ["4(t + 5)", "t + 5", "t − 2"]],
    ["Reduced denominator", "5t", ["5", "5t", "5t²"]],
  ],
  hint: "Start with the two quadratics. Find the zeros of the original denominator before you divide out matching factors.",
  feedback:
    "The common factor is 4t(t − 7)(t − 2). The reduced expression is (t + 5)/(5t). The original expression excludes 0, 2 and 7.",
} as const;

const modelAgain = {
  title: "Analyze a new cost model",
  prompt:
    "A shop makes n clips. The model gives the average cost per clip, in cents, as C(n) = (24n − 9)/(3n). Find the reduced rule and both domains. Use the algebraic graph for intercepts, asymptotes and end behavior. Enter the values at 1, 2, 3 and 6 clips. Sketch the four observations on paper. Put n on the horizontal axis and C on the vertical axis. Then find the cost per clip at 4 clips.",
  fields: [
    ["Reduced rule for C(n)", "8 − 3/n", ["8 − 3n", "8 − 3/n", "8/n − 3"]],
    [
      "Algebraic domain",
      "All real numbers except 0",
      ["Positive integers", "All real numbers", "All real numbers except 0"],
    ],
    [
      "Physical domain",
      "Positive integers",
      ["Positive integers", "All positive real numbers", "All integers"],
    ],
    ["Algebraic zero", 3 / 8],
    ["Is the zero a possible clip count?", "No", ["Yes", "No"]],
    ["Vertical-axis intercept", "None", ["(0, 8)", "(0, 0)", "None"]],
    ["Vertical asymptote of the algebraic graph", "n = 0", ["C = 0", "n = 0", "n = 8"]],
    ["Horizontal asymptote of the algebraic graph", "C = 8", ["C = 8", "n = 8", "C = −3"]],
    ["Limit as n → −∞", 8],
    ["Limit as n → +∞", 8],
    ["Cost at 1 clip (cents per clip)", 5],
    ["Cost at 2 clips (cents per clip)", 6.5],
    ["Cost at 3 clips (cents per clip)", 7],
    ["Cost at 6 clips (cents per clip)", 7.5],
    [
      "Graph of the four observations",
      "Four separate points",
      ["Four points joined by lines", "Four separate points", "A continuous curve"],
    ],
    ["Cost at 4 clips (cents per clip)", 7.25],
  ],
  hint: "Divide each numerator term by 3n. For the algebraic zero, check that the denominator is nonzero. For the sketch, use only whole clip counts in the physical domain.",
  feedback:
    "The algebraic model is C = 8 − 3/n for n ≠ 0. Its zero, 3/8, is outside the physical domain. The four separate points are (1, 5), (2, 6.5), (3, 7) and (6, 7.5). At 4 clips the cost is 7.25 cents per clip.",
} as const;

const discontinuities = ["Hole", "Vertical asymptote", "Neither"] as const;
const classifyAgain = {
  title: "Classify the excluded inputs",
  prompt:
    "Sketch h(t) = (t + 8)(t + 4)(t − 4)(t + 12)/[(t + 8)(t + 4)²(t − 4)]. Give the reduced rule. List the original exclusions in increasing order. Classify each exclusion and mark the missing points on your sketch.",
  fields: [
    ["Reduced rule", "(t + 12)/(t + 4)", ["t + 12", "(t + 12)/(t + 4)", "(t + 12)/(t + 4)²"]],
    ["Least excluded input", -8],
    ["Middle excluded input", -4],
    ["Greatest excluded input", 4],
    ["At the least input", "Hole", discontinuities],
    ["At the middle input", "Vertical asymptote", discontinuities],
    ["At the greatest input", "Hole", discontinuities],
    ["Left hole height on h", -1],
    ["Right hole height on h", 2],
  ],
  hint: "Count the copies of each factor before and after cancellation. At each excluded input, check the reduced denominator.",
  feedback:
    "Exclude −8, −4 and 4. One factor t + 4 remains in the denominator of (t + 12)/(t + 4). The vertical asymptote is t = −4. The reduced rule gives holes at (−8, −1) and (4, 2).",
} as const;

export const rationalChecks = {
  rationalFactorNumerator: {
    earlierLesson: "IM2 Lesson 11.6",
    teacher: "Ask for two signed numbers whose sum and product match the numerator quadratic.",
    title: "Factor a quadratic with a negative constant",
    prompt: "Write x² + 5x − 14 as (x + a)(x + b), with a < b. Find a and b.",
    fields: [
      ["Smaller constant a", -2],
      ["Larger constant b", 7],
    ],
    hint: "The numbers must multiply to −14 and add to 5.",
    retry: simplifyAgain,
  },
  rationalFactorDenominator: {
    earlierLesson: "IM2 Lesson 11.6",
    teacher: "Check both signs in the denominator factors. Ask the student to expand the product.",
    title: "Factor a quadratic denominator",
    prompt: "Write x² − 11x + 24 as (x + a)(x + b), with a < b. Find a and b.",
    fields: [
      ["Smaller constant a", -8],
      ["Larger constant b", -3],
    ],
    hint: "The product is positive and the sum is negative. Find the pair with product 24 and sum −11.",
    retry: simplifyAgain,
  },
  rationalOriginalRestrictions: {
    earlierLesson: "IM3 Lesson 4.1",
    teacher:
      "Ask for the zeros of every original denominator factor, including factors that cancel.",
    title: "Keep the original restrictions",
    prompt:
      "Consider (u + 4)(u − 2) / [u(u + 4)(u − 2)]. List all excluded inputs in increasing order after simplification.",
    fields: [
      ["Least excluded input", -4],
      ["Middle excluded input", 0],
      ["Greatest excluded input", 2],
    ],
    hint: "An input that made the original denominator zero stays excluded.",
    retry: simplifyAgain,
  },
  rationalFullCommonFactor: {
    earlierLesson: "IM2 Lesson 11.5",
    teacher: "Check the common number factor and the smaller power of each shared factor.",
    title: "Find the full common factor",
    prompt:
      "Use numerator 6s²(s + 1)(s − 3) and denominator 15s(s + 1)². Select their greatest common factor with a positive leading coefficient.",
    fields: [
      ["Greatest common factor", "3s(s + 1)", ["3s(s + 1)", "s + 1", "3s²(s + 1)²", "3s(s − 3)"]],
    ],
    hint: "Use the greatest common divisor of 6 and 15. Take only factors present in both products.",
    retry: simplifyAgain,
  },
  rationalRemainingNumerator: {
    earlierLesson: "IM2 Lesson 11.5",
    teacher: "Ask which numerator factors remain after division by the full common factor.",
    title: "Divide the numerator by a common factor",
    prompt:
      "The numerator is 10p(p − 1)(p + 6). The common factor is 5p(p − 1). What numerator remains?",
    fields: [["Remaining numerator", "2(p + 6)", ["p + 6", "2(p − 1)", "2(p + 6)"]]],
    hint: "Divide the coefficients. Remove one copy of each matching factor.",
    retry: simplifyAgain,
  },
  rationalRemainingDenominator: {
    earlierLesson: "IM3 Lesson 2.4",
    teacher: "Check which number and variable power remain in the denominator after division.",
    title: "Divide the denominator by a common factor",
    prompt:
      "The denominator is 21w³(w + 9). Divide it by the common factor 7w(w + 9). Write the result as awᵇ.",
    fields: [
      ["Coefficient a", 3],
      ["Exponent b", 2],
    ],
    hint: "Divide 21 by 7. Subtract the exponent of w in the divisor from the exponent in the denominator.",
    retry: simplifyAgain,
  },
  rationalCostRule: {
    earlierLesson: "IM3 Lesson 2.4",
    teacher:
      "Check the grouping of the numerator. Ask the student to divide both terms by the denominator.",
    title: "Rewrite the complete quotient",
    prompt: "Write (20p − 8)/(4p) as a + b/p.",
    fields: [
      ["Constant a", 5],
      ["Signed numerator b", -2],
    ],
    hint: "Write a fraction for each numerator term. Keep its sign.",
    retry: modelAgain,
  },
  rationalAlgebraicDomain: {
    earlierLesson: "IM3 Lesson 7.3",
    teacher:
      "Ask for all real inputs that make the algebraic denominator zero before applying the context.",
    title: "Find an excluded input",
    prompt: "Find the one real input outside the domain of g(x) = (5x + 2)/(2x − 8).",
    fields: [["Excluded real input", 4]],
    hint: "Set the denominator equal to zero.",
    retry: modelAgain,
  },
  rationalCountDomain: {
    earlierLesson: "IM2 Lesson 8.1",
    teacher: "Ask which inputs count whole objects and keep the cost per object defined.",
    title: "Choose possible production counts",
    prompt:
      "A shop divides total cost by the number of wheels it makes. The count has no upper limit. Which inputs belong to the physical domain?",
    fields: [
      [
        "Wheel counts",
        "Positive integers",
        ["All real numbers except 0", "All nonnegative integers", "Positive integers"],
      ],
    ],
    hint: "A wheel count is a whole number. Dividing by zero cannot give a cost per wheel.",
    retry: modelAgain,
  },
  rationalAlgebraicZero: {
    teacher:
      "Check the numerator zero against the denominator. Then ask whether it is a possible whole count.",
    title: "Test an algebraic zero",
    prompt:
      "For P(k) = (10k − 6)/(2k), find the algebraic zero. Evaluate the denominator there. Can this zero count whole parts?",
    fields: [
      ["Algebraic zero", 3 / 5],
      ["Denominator at the zero", 6 / 5],
      ["Possible whole part count", "No", ["Yes", "No"]],
    ],
    hint: "Set only the numerator equal to zero. Substitute the result into the denominator.",
    retry: modelAgain,
  },
  rationalVerticalIntercept: {
    earlierLesson: "IM3 Lesson 7.3",
    teacher: "Check that the student tests input zero before naming a vertical-axis intercept.",
    title: "Test the vertical-axis intercept",
    prompt:
      "For h(x) = (7x + 1)/(2x), find the denominator at x = 0. Select the vertical-axis intercept.",
    fields: [
      ["Denominator at zero", 0],
      ["Vertical-axis intercept", "None", ["(0, 1)", "None", "(0, 7/2)"]],
    ],
    hint: "A point on the vertical axis must have a defined output at x = 0.",
    retry: modelAgain,
  },
  rationalVerticalAsymptote: {
    teacher: "Ask which denominator factor remains after cancellation and where it vanishes.",
    title: "Locate a vertical asymptote",
    prompt:
      "For h(x) = (x − 3)/[(x − 3)(x + 4)], find the vertical asymptote and the x-coordinate of the hole.",
    fields: [
      ["Vertical asymptote x =", -4],
      ["Hole x-coordinate", 3],
    ],
    hint: "Cancel the common factor in the rule. Use the remaining denominator for the asymptote.",
    retry: modelAgain,
  },
  rationalHorizontalAsymptote: {
    teacher:
      "Check the ratio of the leading coefficients when the numerator and denominator have equal degree.",
    title: "Find a horizontal asymptote",
    prompt: "For h(x) = (15x + 2)/(3x − 1), give the y-value of the horizontal asymptote.",
    fields: [["Horizontal asymptote y =", 5]],
    hint: "The numerator and denominator have the same degree. Divide their leading coefficients.",
    retry: modelAgain,
  },
  rationalLeftLimit: {
    earlierLesson: "IM3 Lesson 7.3",
    teacher:
      "Use the full algebraic rule for negative inputs. Ask how the reciprocal term changes as the input decreases.",
    title: "Follow the algebraic graph to the left",
    prompt:
      "Let g(x) = 6 − 4/x. As x decreases without bound, which value does g(x) approach? From which side?",
    fields: [
      ["Limit as x → −∞", 6],
      ["Approach", "From above", ["From below", "From above"]],
    ],
    hint: "For negative x, −4/x is positive. Its magnitude decreases as x moves farther left.",
    retry: modelAgain,
  },
  rationalRightLimit: {
    earlierLesson: "IM3 Lesson 7.3",
    teacher: "Ask what happens to the reciprocal term at large positive inputs.",
    title: "Follow the algebraic graph to the right",
    prompt:
      "Let g(x) = 9 − 2/x. As x increases without bound, which value does g(x) approach? From which side?",
    fields: [
      ["Limit as x → +∞", 9],
      ["Approach", "From below", ["From below", "From above"]],
    ],
    hint: "For positive x, −2/x is negative. Compare its magnitude at 10 and at 1000.",
    retry: modelAgain,
  },
  rationalEvaluateCost: {
    earlierLesson: "IM3 Lesson 7.3",
    teacher:
      "Ask the student to substitute the same part count in both numerator and denominator and retain the cost units.",
    title: "Evaluate cost at one count",
    prompt:
      "C(b) = (30b − 8)/(5b) gives cents per button. Find the numerator, denominator and cost per button at b = 4.",
    fields: [
      ["Numerator at 4", 112],
      ["Denominator at 4", 20],
      ["Cents per button", 28 / 5],
    ],
    hint: "Evaluate the numerator and the denominator separately. Divide their values.",
    retry: modelAgain,
  },
  rationalPlotCounts: {
    earlierLesson: "IM1 Lesson 3.3",
    teacher:
      "Check the axis order and that the student plots separate points for whole production counts.",
    title: "Plot a count and its cost",
    prompt:
      "The average cost at 3 boxes is 4.5 cents per box. Plot the observation with box count on the horizontal axis. Should you connect it to the observation for 4 boxes?",
    fields: [
      ["Horizontal coordinate", 3],
      ["Vertical coordinate", 4.5],
      ["Join these points", "No", ["Yes", "No"]],
    ],
    hint: "A point has coordinates (count, cost per box). No whole box count lies between 3 and 4.",
    retry: modelAgain,
  },
  rationalReduceHoles: {
    earlierLesson: "IM3 Lesson 7.1",
    teacher: "Ask how many copies of each common factor cancel.",
    title: "Reduce a rule with a repeated factor",
    prompt: "Simplify (x − 6)(x + 3)(x + 5)/[(x − 6)²(x + 3)] for allowed inputs.",
    fields: [
      ["Reduced numerator", "x + 5", ["x + 3", "x + 5", "x − 6"]],
      ["Reduced denominator", "x − 6", ["x − 6", "1", "(x − 6)²"]],
    ],
    hint: "Cancel one denominator factor for each matching numerator factor.",
    retry: classifyAgain,
  },
  rationalHoleRestrictions: {
    earlierLesson: "IM3 Lesson 7.1",
    teacher: "Check that the student keeps every original restriction after cancellation.",
    title: "Find both excluded inputs",
    prompt: "For f(x) = (x − 3)/(x² + 6x − 27), list the excluded inputs in increasing order.",
    fields: [
      ["Smaller excluded input", -9],
      ["Larger excluded input", 3],
    ],
    hint: "Factor the original denominator. Each zero stays excluded.",
    retry: classifyAgain,
  },
  rationalHoleInputs: {
    earlierLesson: "IM3 Lesson 7.4",
    teacher: "Ask which denominator factor remains after cancellation.",
    title: "Distinguish holes from a vertical asymptote",
    prompt: "For y = (x + 7)(x − 5)(x − 2)/[(x + 7)(x − 5)(x − 2)²], classify all excluded inputs.",
    fields: [
      ["Left hole x-coordinate", -7],
      ["Right hole x-coordinate", 5],
      ["Vertical asymptote x =", 2],
    ],
    hint: "A hole has a finite value in the reduced rule. A remaining denominator zero gives a vertical asymptote.",
    retry: classifyAgain,
  },
  rationalHoleHeights: {
    earlierLesson: "IM3 Lesson 4.1",
    teacher: "Ask the student to evaluate the reduced rule at each missing input in order.",
    title: "Find both hole heights",
    prompt:
      "A graph has holes at x = 4 and x = −3. Its reduced rule is y = 3x − 4. Give the heights from left to right.",
    fields: [
      ["Left hole y-coordinate", -13],
      ["Right hole y-coordinate", 8],
    ],
    hint: "Start with the smaller input. Substitute each input into the reduced rule.",
    retry: classifyAgain,
  },
} as const;

export const rationalSteps = {
  "7.1-1": {
    "independent-6-factor-numerator": "rationalFactorNumerator",
    "independent-6-factor-denominator": "rationalFactorDenominator",
    "independent-6-restrictions": "rationalOriginalRestrictions",
    "independent-6-cancel": "rationalFullCommonFactor",
    "independent-6-numerator": "rationalRemainingNumerator",
    "independent-6-denominator": "rationalRemainingDenominator",
  },
  "7.4-2": {
    "independent-7-function": "rationalCostRule",
    "independent-7-algebraic-domain": "rationalAlgebraicDomain",
    "independent-7-physical-domain": "rationalCountDomain",
    "independent-7-zero": "rationalAlgebraicZero",
    "independent-7-y-intercept": "rationalVerticalIntercept",
    "independent-7-vertical-asymptote": "rationalVerticalAsymptote",
    "independent-7-horizontal-asymptote": "rationalHorizontalAsymptote",
    "independent-7-end-behavior-left": "rationalLeftLimit",
    "independent-7-end-behavior-right": "rationalRightLimit",
    "independent-7-table-1": "rationalEvaluateCost",
    "independent-7-table-2": "rationalEvaluateCost",
    "independent-7-table-4": "rationalEvaluateCost",
    "independent-7-table-6": "rationalEvaluateCost",
    "independent-7-at-6": "rationalEvaluateCost",
    plot: "rationalPlotCounts",
  },
  "7.4-5": {
    "independent-22-reduced-function": "rationalReduceHoles",
    "independent-22-restrictions": "rationalHoleRestrictions",
    "independent-22-hole-1-x": "rationalHoleInputs",
    "independent-22-hole-2-x": "rationalHoleInputs",
    "independent-22-hole-1-y": "rationalHoleHeights",
    "independent-22-hole-2-y": "rationalHoleHeights",
  },
} as const;
