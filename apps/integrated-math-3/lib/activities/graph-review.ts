import { ratioField } from "./step-check";
const inverseRetry = {
  title: "Find time in another exponential model",
  prompt:
    "A sample starts with 800 cells. After t hours there are N = 800(1.25)ᵗ cells. State the base, the unknown exponent and the logarithm argument. Select the equation after division and solve for t.",
  fields: [
    [
      "Equation after division",
      "N/800 = 1.25ᵗ",
      ["N/800 = 1.25ᵗ", "N − 800 = 1.25ᵗ", "800/N = 1.25ᵗ"],
    ],
    ["Exponential base", 1.25],
    ["Unknown exponent", "t", ["N", "t", "1.25"]],
    ["Logarithm argument", "N/800", ["N", "800/N", "N/800"]],
    [
      "Inverse equation",
      "t = log₁.₂₅(N/800)",
      ["t = log₁.₂₅(N/800)", "t = log₈₀₀(N/1.25)", "t = log₁.₂₅(800/N)"],
    ],
  ],
  hint: "Divide both sides by the initial count. Use the base of the isolated power as the logarithm base.",
  feedback: "N/800 = 1.25ᵗ. The inverse is t = log₁.₂₅(N/800), in hours.",
} as const;

const reciprocalRetry = {
  title: "Graph another reciprocal function",
  prompt:
    "Use f(x) = −3/(x + 2) + 1. Find a, h and k in f(x) = a/(x − h) + k. Find the asymptotes, domain, range and intercepts. Sketch both branches on paper. Write the y-coordinate of the point you plotted for each given x.",
  fields: [
    ["Value of a", -3],
    ["Value of h", -2],
    ["Value of k", 1],
    ["Vertical asymptote", "x = −2", ["x = 2", "y = −2", "x = −2"]],
    ["Horizontal asymptote", "y = 1", ["y = 1", "x = 1", "y = −1"]],
    [
      "Domain",
      "All real x except −2",
      ["All real x except 1", "All real x except −2", "All real x"],
    ],
    ["Range", "All real y except 1", ["All real y except −2", "All real y", "All real y except 1"]],
    ["x-intercept x-coordinate", 1],
    ratioField("y-intercept y-coordinate", -1, 2),
    ["Plotted y-coordinate at x = −5", 2],
    ["Plotted y-coordinate at x = −3", 4],
    ["Plotted y-coordinate at x = −1", -2],
    ratioField("Plotted y-coordinate at x = 0", -1, 2),
  ],
  hint: "Draw the lines x = h and y = k. Use the denominator to check which side each x-coordinate is on.",
  feedback:
    "The graph approaches x = −2 and y = 1. The left branch is above y = 1. The right branch is below it.",
} as const;

const costRetry = {
  title: "Analyze another average-cost model",
  prompt:
    "A shop pays $360 to set up a print run and $18 for each poster. Let n be the number of posters and C be the average cost per poster. Write the model and sketch only the four data points on paper. Find the asymptotes of the algebraic model. Also give the domain, range type, intercepts, maximum and long-run cost for this situation.",
  fields: [
    ["Average cost rule", "C = 18 + 360/n", ["C = 360 + 18n", "C = 18 + 360/n", "C = 360 + 18/n"]],
    ["Vertical asymptote of the algebraic model", "n = 0", ["C = 0", "n = 18", "n = 0"]],
    ["Horizontal asymptote of the algebraic model", "C = 18", ["C = 18", "C = 0", "n = 18"]],
    [
      "Domain in this situation",
      "Positive integers",
      ["All real numbers", "Positive integers", "Nonnegative integers"],
    ],
    ["Range type in this situation", "Discrete set", ["Discrete set", "Interval"]],
    ["Intercepts in this situation", "None", ["None", "One on the n-axis", "One on the C-axis"]],
    ["Maximum average cost ($ per poster)", 378],
    ["Cost approached as n increases ($ per poster)", 18],
    ["Plotted average cost at n = 1 ($ per poster)", 378],
    ["Plotted average cost at n = 3 ($ per poster)", 138],
    ["Plotted average cost at n = 6 ($ per poster)", 78],
    ["Plotted average cost at n = 12 ($ per poster)", 48],
  ],
  hint: "Divide the total cost by n. Only whole numbers greater than zero count as a print run.",
  feedback:
    "The highest average cost is $378 for one poster. The costs decrease toward $18 per poster. Plot separate points for the four print runs.",
} as const;

const triangleLengthsRetry = {
  title: "Find six ratios in another right triangle",
  prompt:
    "The hypotenuse of a right triangle is 10 units long. The leg opposite the acute angle θ is 4 units long. Find the adjacent leg. Then give all six trigonometric ratios for θ. Use exact values.",
  fields: [
    ["Adjacent leg (units)", "2√21", ["2√29", "2√21", "4√21"]],
    ratioField("Sine", 2, 5),
    ["Cosine", "√21/5", ["5/√21", "2/5", "√21/5"]],
    ["Tangent", "2/√21", ["2/√21", "√21/2", "√21/5"]],
    ratioField("Cosecant", 5, 2),
    ["Secant", "5/√21", ["√21/5", "5/2", "5/√21"]],
    ["Cotangent", "√21/2", ["√21/2", "2/√21", "5/√21"]],
  ],
  hint: "Subtract 4² from 10². Use the positive square root. Use the same reference angle for all six ratios.",
  feedback:
    "The adjacent leg is 2√21. Sine, cosine and tangent are 2/5, √21/5 and 2/√21. The other ratios are their reciprocals.",
} as const;

const triangleRatioRetry = {
  title: "Find five more ratios from sine",
  prompt:
    "In a right triangle, angle A is acute and sin A = 3/7. The hypotenuse is 7 units long. Find the adjacent leg and the other five trigonometric ratios for A. Use exact values.",
  fields: [
    ["Adjacent leg (units)", "2√10", ["√58", "2√10", "4√10"]],
    ["Cosine", "2√10/7", ["7/(2√10)", "3/7", "2√10/7"]],
    ["Tangent", "3/(2√10)", ["2√10/3", "3/(2√10)", "3/7"]],
    ratioField("Cosecant", 7, 3),
    ["Secant", "7/(2√10)", ["2√10/7", "7/3", "7/(2√10)"]],
    ["Cotangent", "2√10/3", ["2√10/3", "3/(2√10)", "7/(2√10)"]],
  ],
  hint: "Find the opposite leg using sine. Subtract its square from 7². Use the positive square root.",
  feedback:
    "The opposite leg is 3. The adjacent leg is 2√10. Keep the same reference angle for each ratio.",
} as const;

const cosineCheck = {
  earlierLesson: "IM2 Lesson 4.5",
  teacher: "Check the adjacent leg first. Then check the denominator of the ratio.",
  title: "Find cosine",
  prompt:
    "Triangle PQR has a right angle at R. PR = 12, QR = 5 and PQ = 13. Name the leg adjacent to P. Find cos P as a fraction.",
  fields: [["Adjacent leg", "PR", ["PQ", "QR", "PR"]], ratioField("Cosine", 12, 13)],
  firstHint: "The adjacent leg meets angle P and the right angle.",
  hint: "Divide the adjacent leg by the hypotenuse.",
} as const;

const tangentCheck = {
  earlierLesson: "IM2 Lesson 4.5",
  teacher: "Check which leg goes in the numerator. Tangent uses the two legs.",
  title: "Find tangent",
  prompt:
    "Triangle XYZ has a right angle at Y. XY = 40, YZ = 9 and XZ = 41. Name the opposite and adjacent legs for X. Find tan X as a fraction.",
  fields: [
    ["Opposite and adjacent legs", "YZ and XY", ["XY and YZ", "YZ and XY", "YZ and XZ"]],
    ratioField("Tangent", 9, 40),
  ],
  firstHint: "The opposite leg is across from X. The adjacent leg meets X and the right angle.",
  hint: "Divide the opposite leg by the adjacent leg.",
} as const;

const cosecantCheck = {
  earlierLesson: "IM2 Lesson 13.1",
  teacher: "Check whether the student reverses the sine ratio.",
  title: "Find cosecant from sine",
  prompt: "For an acute angle θ, sin θ = 7/25. Find csc θ as a fraction.",
  fields: [ratioField("Cosecant", 25, 7)],
  hint: "Use the reciprocal of sine.",
} as const;

const secantCheck = {
  earlierLesson: "IM2 Lesson 13.1",
  teacher: "Check whether the student uses the reciprocal of cosine.",
  title: "Find secant from cosine",
  prompt: "For an acute angle θ, cos θ = 15/17. Find sec θ as a fraction.",
  fields: [ratioField("Secant", 17, 15)],
  hint: "Divide 1 by 15/17.",
} as const;

const cotangentCheck = {
  earlierLesson: "IM2 Lesson 13.1",
  teacher: "Check whether the student reverses the tangent ratio.",
  title: "Find cotangent from tangent",
  prompt: "For an acute angle θ, tan θ = 20/21. Find cot θ as a fraction.",
  fields: [ratioField("Cotangent", 21, 20)],
  hint: "Use the reciprocal of tangent.",
} as const;

export const graphChecks = {
  graphDivideInitial: {
    earlierLesson: "IM1 Lesson 2.7",
    teacher: "Check how the student isolates the power before using a logarithm.",
    title: "Isolate the power",
    prompt: "The model P = 320(1.15)ˣ gives P after x years. Which equation isolates the power?",
    fields: [["Equation", "P/320 = 1.15ˣ", ["P − 320 = 1.15ˣ", "P/320 = 1.15ˣ", "320/P = 1.15ˣ"]]],
    hint: "Divide both sides by the number multiplying the power.",
    retry: inverseRetry,
  },
  graphIdentifyExponentialBase: {
    earlierLesson: "IM3 Lesson 5.1",
    teacher: "Check the growth factor from the exponential models in Lesson 5.1.",
    title: "Find the exponential base",
    prompt: "In B = 900(1.08)ᵘ, which number is raised to the power u?",
    fields: [["Exponential base", 1.08]],
    hint: "Find the number the exponent applies to.",
    retry: inverseRetry,
  },
  graphIdentifyUnknownExponent: {
    earlierLesson: "IM3 Lesson 5.1",
    teacher: "Ask the student to point to the time variable in the exponent before changing forms.",
    title: "Find the unknown exponent",
    prompt: "A model uses C = 70(0.8)ˢ. Which variable is the unknown exponent?",
    fields: [["Unknown exponent", "s", ["s", "C"]]],
    hint: "Look for the variable written as a superscript.",
    retry: inverseRetry,
  },
  graphIdentifyLogArgument: {
    teacher: "Check which value is the output of the isolated exponential equation.",
    title: "Find the logarithm argument",
    prompt: "Rewrite V/600 = 1.3ʷ in logarithmic form. What goes inside the logarithm?",
    fields: [["Logarithm argument", "V/600", ["600/V", "1.3", "w", "V/600"]]],
    hint: "The output of the power becomes the argument of the logarithm.",
    retry: inverseRetry,
  },
  graphConvertToLog: {
    teacher:
      "Review the relation between exponential and logarithmic forms in Lesson 6.1 before the model.",
    title: "Change to logarithmic form",
    prompt: "Write 7ᵘ = 38 as a logarithmic equation for u.",
    fields: [["Equation for u", "u = log₇(38)", ["u = log₃₈(7)", "u = 38/7", "u = log₇(38)"]]],
    hint: "Keep the base 7. The logarithm returns the exponent.",
    retry: inverseRetry,
  },
  graphReciprocalCoefficient: {
    earlierLesson: "IM2 Lesson 8.7",
    teacher: "Check the numerator coefficient separately from the two shifts in Lesson 7.3.",
    title: "Find the reciprocal coefficient",
    prompt: "Compare g(x) = −6/(x + 4) + 2 with g(x) = a/(x − h) + k. What is a?",
    fields: [["Value of a", -6]],
    hint: "Keep the sign of the numerator.",
    retry: reciprocalRetry,
  },
  graphReciprocalLeftRight: {
    earlierLesson: "IM2 Lesson 8.7",
    teacher: "Check the horizontal shift. Test the input that makes the denominator zero.",
    title: "Find the horizontal shift",
    prompt: "Find h if −4/(x + 3) + 5 has the form a/(x − h) + k.",
    fields: [["Value of h", -3]],
    hint: "Write x + 3 as x minus a signed number.",
    retry: reciprocalRetry,
  },
  graphReciprocalUpDown: {
    earlierLesson: "IM2 Lesson 8.7",
    teacher: "Check the vertical shift. Ask what is added after the division.",
    title: "Find the vertical shift",
    prompt: "Find k if 5/(x − 4) − 6 has the form a/(x − h) + k.",
    fields: [["Value of k", -6]],
    hint: "k is the signed constant outside the fraction.",
    retry: reciprocalRetry,
  },
  graphReciprocalRule: {
    earlierLesson: "IM1 Lesson 1.2",
    teacher: "Ask the student to write the denominator first and check where it is zero.",
    title: "Write the reciprocal rule",
    prompt: "Write g(x) = a/(x − h) + k for a = −2, h = 3 and k = 4.",
    fields: [
      [
        "Function rule",
        "g(x) = −2/(x − 3) + 4",
        ["g(x) = −2/(x − 3) + 4", "g(x) = −2/(x + 3) + 4", "g(x) = −2/(x − 3) − 4"],
      ],
    ],
    hint: "Replace a, h and k with their signed values.",
    retry: reciprocalRetry,
  },
  graphReciprocalVertical: {
    teacher:
      "Use the denominator restriction from Lesson 7.1. Check that the asymptote is an x-value.",
    title: "Find the vertical asymptote",
    prompt: "Find the vertical asymptote of f(x) = 4/(x + 5) − 2.",
    fields: [["Vertical line", "x = −5", ["x = 5", "y = −2", "x = −5"]]],
    hint: "Find where x + 5 is zero. The numerator does not cancel.",
    retry: reciprocalRetry,
  },
  graphReciprocalHorizontal: {
    teacher: "Check that the reciprocal term approaches zero. Keep the signed constant.",
    title: "Find the horizontal asymptote",
    prompt: "Find the horizontal asymptote of g(x) = 4/(x − 3) − 2.",
    fields: [["Horizontal line", "y = −2", ["y = −2", "y = 0", "x = 3"]]],
    hint: "As x moves far from 3, the fraction approaches zero.",
    retry: reciprocalRetry,
  },
  graphReciprocalDomain: {
    earlierLesson: "IM3 Lesson 7.1",
    teacher: "Check the denominator restriction from Lesson 7.1 before writing the domain.",
    title: "Exclude an input",
    prompt: "Which x-value must be excluded from the domain of f(x) = 2/(x − 4) + 8?",
    fields: [["Excluded x-value", 4]],
    hint: "Division by zero is undefined.",
    retry: reciprocalRetry,
  },
  graphReciprocalRange: {
    teacher: "Check why the fraction cannot be zero before the shift. Ask for the missing output.",
    title: "Exclude an output",
    prompt: "Which y-value is missing from the range of f(x) = 7/(x + 3) − 5?",
    fields: [["Excluded y-value", -5]],
    hint: "The fraction never equals zero, so it cannot leave only the added constant.",
    retry: reciprocalRetry,
  },
  graphReciprocalXIntercept: {
    earlierLesson: "IM1 Lesson 2.6",
    teacher: "Check the zero of the output. Keep denominator restrictions separate.",
    title: "Find the x-intercept",
    prompt: "Find the x-intercept of f(x) = −3/x + 6. Give its x-coordinate as a fraction.",
    fields: [ratioField("x-coordinate", 1, 2)],
    hint: "Set f(x) to zero and solve. Check that x is in the domain.",
    retry: reciprocalRetry,
  },
  graphReciprocalYIntercept: {
    earlierLesson: "IM3 Lesson 7.1",
    teacher: "Check whether the function accepts x = 0 before evaluating an intercept.",
    title: "Check for a y-intercept",
    prompt: "Does the graph of f(x) = 3/x − 2 have a y-intercept?",
    fields: [["y-intercept", "No", ["Yes", "No"]]],
    hint: "A y-intercept requires an output at x = 0.",
    retry: reciprocalRetry,
  },
  graphReciprocalSubstitute: {
    earlierLesson: "IM1 Lesson 3.2",
    teacher: "Ask the student to show the denominator at each input before adding the shift.",
    title: "Calculate values on both branches",
    prompt: "Evaluate f(x) = −4/(x + 1) + 3 at x = −3 and x = 0.",
    fields: [
      ["f(−3)", 5],
      ["f(0)", -1],
    ],
    hint: "Find x + 1 first. Keep its sign when you divide.",
    retry: reciprocalRetry,
  },
  graphReciprocalPlot: {
    earlierLesson: "IM1 Lesson 3.1",
    teacher:
      "Compare the plotted coordinates with the student's table. Check branch position separately from substitution.",
    title: "Place a point on each branch",
    prompt:
      "A graph has vertical asymptote x = −1. Its table gives f(−4) = 5 and f(2) = 1. Give the ordered point that belongs on each side of the line.",
    fields: [
      ["Point on the left", "(−4, 5)", ["(5, −4)", "(−4, 5)", "(2, 1)"]],
      ["Point on the right", "(2, 1)", ["(1, 2)", "(−4, 5)", "(2, 1)"]],
    ],
    hint: "Write the input first. Compare that coordinate with −1.",
    retry: reciprocalRetry,
  },
  graphAverageCostRule: {
    teacher: "Ask for total cost first. Check that the student divides by the item count.",
    title: "Write average cost per item",
    prompt:
      "A shop pays $240 for setup and $12 per shirt. Which rule gives the average cost C of n shirts?",
    fields: [
      [
        "Average cost rule",
        "C = 12 + 240/n",
        ["C = 240 + 12n", "C = 12 + 240/n", "C = 240 + 12/n"],
      ],
    ],
    hint: "Write the fixed cost plus the cost of n shirts. Then divide by n.",
    retry: costRetry,
  },
  graphCostVertical: {
    teacher:
      "Check the zero denominator of the algebraic model. Zero is not a production count for an average.",
    title: "Find the vertical line of the model",
    prompt: "Let C = 20 + 720/n. What is the vertical asymptote of this algebraic model?",
    fields: [["Vertical line", "n = 0", ["C = 20", "n = 20", "n = 0"]]],
    hint: "Use the variable in the denominator.",
    retry: costRetry,
  },
  graphCostHorizontal: {
    teacher: "Check what remains as the fixed cost per item approaches zero.",
    title: "Find the horizontal line of the model",
    prompt: "Let C = 8 + 120/n. What is the horizontal asymptote of this algebraic model?",
    fields: [["Horizontal line", "C = 8", ["C = 8", "C = 0", "n = 8"]]],
    hint: "Find the constant left as n grows.",
    retry: costRetry,
  },
  graphCostDomain: {
    earlierLesson: "IM2 Lesson 8.1",
    teacher: "Check that the count is a whole number and that at least one item is needed.",
    title: "Choose the possible counts",
    prompt:
      "A print shop charges $60 to set up and $4 per book. It reports average cost per book. Which counts can it use?",
    fields: [
      ["Allowed counts", "1, 2, 3, …", ["0, 1, 2, …", "1, 2, 3, …", "All positive real numbers"]],
    ],
    hint: "You cannot print part of a book or divide the total by zero.",
    retry: costRetry,
  },
  graphCostRange: {
    earlierLesson: "IM2 Lesson 8.1",
    teacher: "Check whether the student treats costs from separate counts as an interval.",
    title: "Describe the possible costs",
    prompt:
      "Average cost is C = 5 + 60/n, where n can be 1, 2, 3 and so on. Is the set of possible costs a discrete set or an interval?",
    fields: [["Range type", "Discrete set", ["Discrete set", "Interval"]]],
    hint: "Each permitted whole-number count gives one cost.",
    retry: costRetry,
  },
  graphCostMaximum: {
    earlierLesson: "IM1 Lesson 6.1",
    teacher: "Ask which permitted count spreads the fixed cost over the fewest items.",
    title: "Find the largest average cost",
    prompt:
      "The average cost per box is C = 6 + 90/n dollars for n = 1, 2, 3, … . What is the greatest possible average cost per box?",
    fields: [["Greatest average cost ($ per box)", 96]],
    hint: "The positive term 90/n decreases as n increases.",
    retry: costRetry,
  },
  graphCostLimit: {
    teacher: "Ask which part of the average cost remains when the count becomes large.",
    title: "Find the long-run cost",
    prompt:
      "Average cost is C = 14 + 500/n dollars per copy. What value does C approach as n increases without bound?",
    fields: [["Long-run cost ($ per copy)", 14]],
    hint: "The fixed cost is spread over more copies.",
    retry: costRetry,
  },
  graphCostIntercepts: {
    earlierLesson: "IM2 Lesson 8.2",
    teacher: "Check C = 0 and n = 0 separately using the permitted counts and costs.",
    title: "Check both axes",
    prompt:
      "For C = 4 + 200/n with positive integer n, decide whether a point can lie on either axis.",
    fields: [
      ["Any point on the n-axis", "No", ["Yes", "No"]],
      ["Any point on the C-axis", "No", ["Yes", "No"]],
    ],
    hint: "A point on the n-axis would have C = 0. A point on the C-axis would have n = 0.",
    retry: costRetry,
  },
  graphCostTable: {
    earlierLesson: "IM1 Lesson 3.2",
    teacher:
      "Check that the student divides the fixed cost by the number of items before adding the cost per item.",
    title: "Fill two average-cost entries",
    prompt: "Use C = 16 + 210/n dollars per book. Find C at n = 3 books and n = 10 books.",
    fields: [
      ["C at n = 3 ($ per book)", 86],
      ["C at n = 10 ($ per book)", 37],
    ],
    hint: "Substitute the count for n. Add 16 after division.",
    retry: costRetry,
  },
  graphCostPlot: {
    earlierLesson: "IM1 Lesson 3.3",
    teacher: "Check input and output order. Ask why the context uses separate dots.",
    title: "Plot a cost observation",
    prompt:
      "For 4 items, the average cost is $30 per item. The horizontal axis shows n and the vertical axis shows C. Select the point. Then choose how to draw observations when the count must be a positive integer.",
    fields: [
      ["Ordered pair (n, C)", "(4, 30)", ["(4, 30)", "(30, 4)", "(4, 120)"]],
      ["How to plot the data", "Separate points", ["Separate points", "One connected curve"]],
    ],
    hint: "The horizontal coordinate is the number of items. Counts between integers are not possible.",
    retry: costRetry,
  },
  graphAdjacentFromLengths: {
    earlierLesson: "IM2 Lesson 4.2",
    teacher: "Check the Pythagorean theorem. First identify which length is the hypotenuse.",
    title: "Find a missing leg",
    prompt:
      "A right triangle has a hypotenuse of length 10 and one leg of length 6. How long is the other leg?",
    fields: [["Other leg", 8]],
    hint: "Subtract 6² from 10². Take the positive square root.",
    retry: triangleLengthsRetry,
  },
  graphSine: {
    earlierLesson: "IM2 Lesson 4.5",
    teacher: "Check the opposite leg from the reference angle before choosing the ratio.",
    title: "Find sine",
    prompt:
      "Triangle ABC has a right angle at C. BC = 12, AC = 16 and AB = 20. Name the leg opposite A. Find sin A as a fraction.",
    fields: [["Opposite leg", "BC", ["BC", "AB", "AC"]], ratioField("Sine", 3, 5)],
    firstHint: "The opposite leg does not touch angle A.",
    hint: "Divide the opposite leg by the hypotenuse.",
    retry: triangleLengthsRetry,
  },
  graphCosineFromLengths: { ...cosineCheck, retry: triangleLengthsRetry },
  graphTangentFromLengths: { ...tangentCheck, retry: triangleLengthsRetry },
  graphCosecantFromLengths: { ...cosecantCheck, retry: triangleLengthsRetry },
  graphSecantFromLengths: { ...secantCheck, retry: triangleLengthsRetry },
  graphCotangentFromLengths: { ...cotangentCheck, retry: triangleLengthsRetry },
  graphAdjacentFromRatio: {
    teacher:
      "The earlier question gave only a ratio. Accept any consistent scale for that version. For the given hypotenuse, check the opposite leg with IM2 Lesson 4.5. Check the squared length of the adjacent leg with IM2 Lesson 4.2.",
    title: "Use sine and a known hypotenuse",
    prompt:
      "In a right triangle with acute angle θ, sin θ = 2/5 and the hypotenuse is 15 units long. Find the opposite leg. Then give the square of the adjacent leg.",
    fields: [
      ["Opposite leg (units)", 6],
      ["Square of adjacent leg (square units)", 189],
    ],
    hint: "Multiply the sine by the hypotenuse. Subtract the square of that result from 15².",
    retry: triangleRatioRetry,
  },
  graphCosineFromRatio: { ...cosineCheck, retry: triangleRatioRetry },
  graphTangentFromRatio: { ...tangentCheck, retry: triangleRatioRetry },
  graphCosecantFromRatio: { ...cosecantCheck, retry: triangleRatioRetry },
  graphSecantFromRatio: { ...secantCheck, retry: triangleRatioRetry },
  graphCotangentFromRatio: { ...cotangentCheck, retry: triangleRatioRetry },
} as const;

export const graphSteps = {
  "6.1-4": {
    "independent-44-divide": "graphDivideInitial",
    "independent-44-base": "graphIdentifyExponentialBase",
    "independent-44-exponent": "graphIdentifyUnknownExponent",
    "independent-44-argument": "graphIdentifyLogArgument",
    "independent-44-solution": "graphConvertToLog",
  },
  "7.3-2": {
    "independent-8-function": "graphReciprocalRule",
    "independent-8-vertical-asymptote": "graphReciprocalVertical",
    "independent-8-horizontal-asymptote": "graphReciprocalHorizontal",
    "independent-8-domain": "graphReciprocalDomain",
    "independent-8-range": "graphReciprocalRange",
    "independent-8-x-intercept": "graphReciprocalXIntercept",
    "independent-8-y-intercept": "graphReciprocalYIntercept",
    "independent-8-table--2": "graphReciprocalSubstitute",
    "independent-8-table--1": "graphReciprocalSubstitute",
    "independent-8-table--0-5": "graphReciprocalSubstitute",
    "independent-8-table--0-25": "graphReciprocalSubstitute",
    "independent-8-table-0-25": "graphReciprocalSubstitute",
    "independent-8-table-0-5": "graphReciprocalSubstitute",
    "independent-8-table-1": "graphReciprocalSubstitute",
    "independent-8-table-2": "graphReciprocalSubstitute",
    plot: "graphReciprocalPlot",
  },
  "7.3-3": {
    "independent-12-function": "graphAverageCostRule",
    "independent-12-domain": "graphCostDomain",
    "independent-12-vertical-asymptote": "graphCostVertical",
    "independent-12-horizontal-asymptote": "graphCostHorizontal",
    "independent-12-range": "graphCostRange",
    "independent-12-maximum": "graphCostMaximum",
    "independent-12-limit": "graphCostLimit",
    "independent-12-intercepts": "graphCostIntercepts",
    "independent-12-table-1": "graphCostTable",
    "independent-12-table-2": "graphCostTable",
    "independent-12-table-4": "graphCostTable",
    "independent-12-table-5": "graphCostTable",
    "independent-12-table-10": "graphCostTable",
    "independent-12-table-20": "graphCostTable",
    plot: "graphCostPlot",
  },
  "7.3-4": {
    "independent-48-a": "graphReciprocalCoefficient",
    "independent-48-h": "graphReciprocalLeftRight",
    "independent-48-k": "graphReciprocalUpDown",
    "independent-48-rule": "graphReciprocalRule",
    "independent-48-vertical-asymptote": "graphReciprocalVertical",
    "independent-48-horizontal-asymptote": "graphReciprocalHorizontal",
    "independent-48-domain": "graphReciprocalDomain",
    "independent-48-range": "graphReciprocalRange",
    "independent-48-left-far": "graphReciprocalSubstitute",
    "independent-48-left-point": "graphReciprocalSubstitute",
    "independent-48-right-point": "graphReciprocalSubstitute",
    "independent-48-right-far": "graphReciprocalSubstitute",
    plot: "graphReciprocalPlot",
  },
  "9.2-1": {
    adjacent: "graphAdjacentFromLengths",
    sine: "graphSine",
    cosine: "graphCosineFromLengths",
    tangent: "graphTangentFromLengths",
    cosecant: "graphCosecantFromLengths",
    secant: "graphSecantFromLengths",
    cotangent: "graphCotangentFromLengths",
  },
  "9.2-2": {
    adjacent: "graphAdjacentFromRatio",
    cosine: "graphCosineFromRatio",
    tangent: "graphTangentFromRatio",
    cosecant: "graphCosecantFromRatio",
    secant: "graphSecantFromRatio",
    cotangent: "graphCotangentFromRatio",
  },
} as const;
