import type {
  Lesson11Example,
} from "../../lib/activities/lesson-1-1-practice";

type Point = { x: number; y: number };

function dataTable(points: Point[], xLabel: string, yLabel: string) {
  return [
    `| ${xLabel} | ${yLabel} |`,
    "| ---: | ---: |",
    ...points.map(({ x, y }) => `| ${x} | ${y} |`),
  ].join("\n");
}

const point = (x: number, y: number): Point => ({ x, y });
const field = (id: string, label: string, answer: string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});
const numberField = (id: string, label: string, value: number, tolerance = 0.01) => ({
  id,
  label,
  answer: { value, tolerance },
});

const workedScatterPoints = [
  point(-5, -3), point(-4, -2.7), point(-3, -2.4), point(-2, -2), point(-1, -1),
  point(0, 0), point(1, 2.8), point(2, 8), point(3, 17.2), point(4, 31),
];
const guideLinearPoints = [
  point(0, 2), point(-1.4, 0.9), point(3, 5.5), point(-2.8, -0.4), point(5, 7.5),
  point(6.2, 8.3), point(8.3, 10.9), point(12.1, 14.5), point(-4.5, -2),
];
const independentQuadraticPoints = [
  point(0, 8), point(2, 1), point(-3, -1), point(1, 4), point(-0.5, 7),
  point(2.5, 1.5), point(-2, 1.5), point(-1, 4.5), point(0.5, 6),
];
const coffeePoints = [
  point(0, 1), point(16, 17), point(18, 55), point(20, 116), point(22, 272),
  point(24, 677), point(26, 1412), point(28, 2498), point(30, 4709),
  point(32, 7225), point(34, 10241), point(36, 15011), point(38, 16635), point(40, 17003),
];
const savingsPoints = [
  point(0, 1000), point(2, 1068.5), point(4, 1155.55),
  point(6, 1265.25), point(8, 1400.35), point(10, 1560.85),
];
const studyPoints = [
  point(8, 96), point(6, 84), point(5.5, 89), point(1.5, 55), point(1.25, 52),
  point(2, 60), point(7.5, 93), point(6.5, 86), point(5, 77), point(2.25, 60),
  point(5, 77), point(6, 83),
];

export const lesson55Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Examine scatter plots",
    worked: String.raw`Use a scatter plot to choose whether the data are best modeled by a linear, quadratic, or exponential function.

${dataTable(workedScatterPoints, "$x$", "$y$")}

### Step 1. Plot each ordered pair.

Plot all ten observations as separate points.`,

    workedAfterGraph: String.raw`### Step 2. Compare the shape with the three model families.

The points do not follow a straight line. Their rate of increase becomes much larger as $x$ increases. The plot also approaches a horizontal level near $y=-3$ on the left. This shape supports an exponential model. A quadratic model does not have a horizontal asymptote.

### Step 3. Select a model family.

Choose an exponential function with a vertical shift. The finite observations support that family. They give an estimate of the left-side level.`,
    workedGraph: {
      domain: [-6, 5], range: [-10, 40], axisLabels: ["x", "y"],
      points: workedScatterPoints,
      instruction: "The points are discrete data. Notice the left-side leveling and the rapid increase to the right.",
    },
    guided: {
      prompt: String.raw`Plot all nine observations. Choose a linear, quadratic, or exponential model. Choose the feature that supports the model: a nearly straight line, one turning point, or leveling on one side.

${dataTable(guideLinearPoints, "$x$", "$y$")}`,
      fields: [
        field("family", "Best model family", ["linear"]),
        field("reason", "Feature that supports the choice", ["nearly straight line", "approximately straight line", "approximately linear", "nearly constant rate of change", "constant rate of change", "straight line"], "Look at the direction and slope from the left side of the plot to the right side."),
      ],
      graph: {
        domain: [-6, 14], range: [-5, 17], axisLabels: ["x", "y"],
        discretePoints: true, coordinateEntry: true, expectedPoints: guideLinearPoints,
        instruction: "Plot each of the nine data pairs as a point. Do not connect the points.",
      },
    },
    independent: {
      prompt: String.raw`Plot all nine observations. Choose a linear, quadratic, or exponential model. Choose the feature that supports the model: a nearly straight line, one turning point, or leveling on one side.

${dataTable(independentQuadraticPoints, "$x$", "$y$")}`,
      fields: [
        field("family", "Best model family", ["quadratic"]),
        field("reason", "Feature that supports the choice", ["rises and then falls", "rises then falls", "one turning point", "turning point", "quadratic curve with a turning point", "the data change direction once"]),
      ],
      graph: {
        domain: [-4, 3], range: [-3, 10], axisLabels: ["x", "y"],
        discretePoints: true, coordinateEntry: true, expectedPoints: independentQuadraticPoints,
        instruction: "Plot each data pair as a point. Use the plotted shape to choose a model family.",
      },
    },
  },
  {
    number: 2,
    title: "Model data by using technology",
    worked: String.raw`A coffee company reported the number of shops by years since opening. Use a scatter plot and regression models to choose a function and make predictions.

${dataTable(coffeePoints, "Years since opening", "Number of shops")}

### Step 1. Plot all 14 observations.

The scatter plot rises slowly at first. It rises quickly later.`,

    workedAfterGraph: String.raw`### Step 2. Compare regression models.

Run quadratic and exponential regression with the same observations. The two equations are:

$$y\approx25.0072x^2-571.8016x+780.6500$$

$$y\approx0.6552524(1.3174914)^x$$

The table gives $R^2$ on both scales.

| Model | Shop counts | Log counts |
| --- | ---: | ---: |
| Quadratic | $0.956035$ |  |
| Exponential | $-0.080637$ | $0.964201$ |

### Step 3. Compare the results on the same scale.

A calculator shows a higher $R^2$ for the exponential model, but the two statistics use different scales. The quadratic statistic uses original shop counts. The exponential statistic uses the natural logarithms of the shop counts. Compare both models on original shop counts. On this scale, the quadratic model has the higher $R^2$.

### Step 4. Make predictions with the exponential model.

Use the unrounded exponential model.

$$\begin{aligned}
y(10)&\approx10.3249\\
y(42)&\approx70{,}115.8766
\end{aligned}$$

Round to 10 and 70,116 shops. Year 10 is in the observed time span. Year 42 is outside that span, so the estimate is an extrapolation. If you round the model to $y=0.655(1.317)^x$, it gives about 68,999 shops at year 42.`,
    workedGraph: {
      domain: [-1, 43], range: [-1500, 20000], axisLabels: ["Years since opening", "Number of shops"],
      points: coffeePoints,
      functions: [
        { expression: "25.007206*x^2-571.801622*x+780.649963", label: "Quadratic regression", color: "#64748b", dashed: true },
        { expression: "0.6552524086*1.3174914436^x", label: "Exponential regression", color: "#12665a" },
      ],
      instruction: "The graph shows the observations from year 0 to year 40. The curves show the model fits. The curve can extend past the graph window.",
    },
    guided: {
      prompt: String.raw`Brittany deposits 1,000 dollars. She makes no more deposits or withdrawals.

Plot the six observations. Run each available regression. Compare $R^2$ on the original balance scale. Select the best-fitting model. Enter the expression for that model. Round each coefficient to the nearest hundredth. Evaluate that rounded equation at year 15 and round your balance to the nearest cent. Identify the type of prediction.

${dataTable(savingsPoints, "Years", "Balance (dollars)")}`,
      fields: [
        { id: "model-expression", label: "Selected model expression in x, without y=", answer: { polynomial: "2.91x^2+26.73x+1001.32" } },
        { ...numberField("r-squared", "Selected model R² on the original scale, to at least three decimal places", 0.999952, 0.0005), hint: "Compare the original-scale R² values. Use the same units for every model." },
        numberField("forecast", "Predicted balance after 15 years, in dollars", 2057.02, 0.01),
        field("limit", "Prediction range", ["extrapolation", "extrapolation beyond the data range", "year 15 is an extrapolation beyond the observed data through year 10"]),
      ],
      graph: {
        domain: [-1, 16], range: [900, 2200], axisLabels: ["Years", "Balance ($)"],
        discretePoints: true, coordinateEntry: true, expectedPoints: savingsPoints,
        instruction: "Plot the six observed data pairs, then compare model families with the regression control.",
      },
      familyRegression: {
        families: ["linear", "quadratic", "exponential"],
        expectedFamily: "quadratic",
        evaluation: { axis: "x", value: 15 },
        coefficientPlaces: 2,
      },
    },
    independent: {
      prompt: String.raw`Plot the study times and exam scores. Enter one point for each distinct location. Two students have $(5,77)$, so those two observations share one point. The calculator uses both observations.

Run linear and exponential regression. Compare $R^2$ on the original score scale. Select the better fit. Enter its expression with coefficients to the nearest thousandth. Use the model to estimate the minimum number of study hours for a predicted score of at least 60%. Round to the nearest hundredth of an hour.

${dataTable(studyPoints, "Study hours", "Exam score (%)")}`,
      fields: [
        { id: "model-expression", label: "Selected model expression in x, without y=", answer: { polynomial: "6.404x+45.849" } },
        numberField("linear-r2", "Linear R-squared on original scores, to at least three decimal places", 0.970905, 0.0005),
        numberField("exp-r2", "Exponential R-squared on original scores, to at least three decimal places", 0.954759, 0.0005),
        numberField("hours", "Study hours at a predicted score of 60%", 2.21, 0.00499),
      ],
      graph: {
        domain: [0, 9], range: [45, 100], axisLabels: ["Study hours", "Exam score (%)"],
        discretePoints: true, coordinateEntry: true, expectedPoints: studyPoints.filter(({x,y}, index) => studyPoints.findIndex((point) => point.x === x && point.y === y) === index),
        functions: [{ expression: "60", label: "Passing score: 60%", color: "#64748b", dashed: true }],
        instruction: "Plot the 11 distinct locations. Both records at (5,77) are in the regression.",
      },
      familyRegression: {
        families: ["linear", "exponential"],
        expectedFamily: "linear",
        evaluation: { axis: "y", value: 60 },
        repeatPoint: { x: 5, y: 77 },
      },
    },
  },
];
