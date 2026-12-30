import type { Lesson11Example, Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";

type Point = { x: number; y: number };

function tablePractice(points: Point[], name: string) {
  return {
    fields: points.map(({ x, y }) => ({
      id: `${name}-at-${x}`,
      label: `${name}(${x})`,
      answer: y,
    })),
    table: {
      rows: points.map(({ x }) => ({
        input: String(x),
        fieldId: `${name}-at-${x}`,
      })),
    },
  };
}

const guidedQuarticPoints = [
  { x: -1, y: 42 },
  { x: 0, y: 5 },
  { x: 1, y: -6 },
  { x: 2, y: -15 },
  { x: 3, y: 50 },
];
const independentQuarticPoints = [
  { x: -2, y: 35 },
  { x: -1, y: -10 },
  { x: 0, y: -9 },
  { x: 1, y: -10 },
  { x: 2, y: 35 },
];
const guidedCubicPoints = [
  { x: -3, y: -23 },
  { x: -2, y: 2 },
  { x: -1, y: 9 },
  { x: 0, y: 4 },
  { x: 1, y: -7 },
  { x: 2, y: -18 },
  { x: 3, y: -23 },
  { x: 4, y: -16 },
  { x: 5, y: 9 },
];
const independentCubicPoints = [
  { x: -3, y: -45 },
  { x: -2, y: -4 },
  { x: -1, y: 7 },
  { x: 0, y: 0 },
  { x: 1, y: -13 },
  { x: 2, y: -20 },
  { x: 3, y: -9 },
];
const guidedPopulationPoints = [
  { x: 0, y: 2 },
  { x: 1, y: 2.095 },
  { x: 2, y: 2.176 },
  { x: 3, y: 2.207 },
  { x: 4, y: 2.176 },
  { x: 5, y: 2.095 },
  { x: 6, y: 2 },
  { x: 7, y: 1.951 },
  { x: 8, y: 2.032 },
  { x: 9, y: 2.351 },
  { x: 10, y: 3.04 },
];
const independentPopulationPoints = [
  { x: 0, y: 1.5 },
  { x: 2, y: 1.736 },
  { x: 4, y: 1.852 },
  { x: 6, y: 1.752 },
  { x: 8, y: 1.628 },
  { x: 10, y: 1.96 },
];

const guidedQuarticTable = tablePractice(guidedQuarticPoints, "f");
const independentQuarticTable = tablePractice(independentQuarticPoints, "g");
const guidedCubicTable = tablePractice(guidedCubicPoints, "f");
const independentCubicTable = tablePractice(independentCubicPoints, "f");
const guidedPopulationTable = tablePractice(guidedPopulationPoints, "P");
const independentPopulationTable = tablePractice(independentPopulationPoints, "N");

const allReals = ["all real numbers", "all reals", "(-infinity,infinity)", "R"];
const noSymmetry = ["no", "none", "no symmetry"];
const noIndefiniteTrend = [
  "no",
  "not reasonable",
  "no, the model is an approximation and cannot predict forever",
];

function modelAnalysisFields({
  relevantRange,
  maximumX,
  maximumY,
  minimumX,
  minimumY,
  intercept,
}: {
  relevantRange: string[];
  maximumX: number;
  maximumY: number;
  minimumX: number;
  minimumY: number;
  intercept: number;
}): Lesson11Practice["fields"] {
  return [
    {
      id: "formal-domain",
      label: "Formal domain of the polynomial",
      answer: allReals,
      hint: "A polynomial rule accepts every real input.",
    },
    { id: "relevant-domain", label: "Relevant domain in context", answer: ["t>=0", "t≥0", "[0,infinity)", "[0,∞)"] },
    { id: "relevant-range", label: "Relevant range in context", answer: relevantRange },
    { id: "relative-maximum-time", label: "Time at the relative maximum", answer: maximumX },
    { id: "relative-maximum-value", label: "Relative maximum value", answer: maximumY },
    { id: "relative-minimum-time", label: "Time at the relative minimum", answer: minimumX },
    { id: "relative-minimum-value", label: "Relative minimum value", answer: minimumY },
    { id: "y-intercept", label: "Model output at time zero", answer: intercept },
    { id: "context-zero", label: "Does the model have a zero in its relevant domain?", answer: "no" },
    {
      id: "context-zero-reason",
      label: "Why is there no zero in the relevant domain?",
      options: ["The time cannot be zero", "All outputs in the relevant domain are positive", "The leading coefficient is positive"],
      answer: ["All outputs in the relevant domain are positive", "the range is positive", "all relevant outputs are positive", "the relevant range is positive"],
    },
    { id: "end-behavior", label: "Output as time increases without bound", answer: ["infinity", "positive infinity", "increases without bound"] },
    { id: "symmetry", label: "Does the graph have symmetry?", answer: noSymmetry },
    { id: "trend-reasonable", label: "Is it reasonable to extend this trend indefinitely?", answer: noIndefiniteTrend },
  ];
}

/**
 * Source: Reveal IM3 printed pp.83–86, Examples 1–3; Int3_0202_practice.docx,
 * Exercises 1–10. The worked pilot-model analysis corrects the printed formal
 * range and separates negative mathematical inputs from the relevant domain.
 */
function series(start: number, step: number, values: number[]): Point[] {
  return values.map((y, index) => ({ x: start + index * step, y }));
}

function dataTable(points: Point[], xLabel: string, yLabel: string) {
  return [
    `| ${xLabel} | ${yLabel} |`,
    "| ---: | ---: |",
    ...points.map(({ x, y }) => `| ${x} | ${y} |`),
  ].join("\n");
}

// Reveal IM3, printed p. 87, Example 4. Int3_0202_practice.docx, Items 11 and 13.
const backpackSales = series(
  0,
  1,
  [1140, 1144, 1113, 1134, 1164, 1180, 1364, 1436, 1246, 1235, 1419, 1773, 1930, 2255, 2779],
);
const carSales = series(0, 1, [7.659, 7.761, 7.562, 6.769, 5.4, 5.635, 6.089, 7.243, 7.78]);
const volunteerHours = series(1, 1, [48, 60, 72, 75, 100, 110, 105, 93]);
// Reveal IM3, printed p. 88, Example 5. Int3_0202_practice.docx, Items 14 and 15.
const acceleration = series(0, 20, [1.34, 1.26, 1.12, 1.01, 1, 1.15, 1.46, 1.93, 2.47, 2.84, 2.2]);
const farmsByYear = series(0, 5, [2480000, 2340000, 2180000, 2220000, 2130000, 2200000, 2110000]);
const annualSalary = series(0, 1, [45000, 49000, 47500, 55500, 73000, 67500]);

const highestFit = [
  "highest",
  "highest r^2",
  "highest r squared",
  "largest",
  "largest r^2",
  "closest to 1",
  "r^2 closest to 1",
];

const carCoefficients = [-0.012, 0.217, -1.166, 1.486, 7.552];
const carCoefficientFields = carCoefficients.map((answer, index) => ({
  id: `coefficient-${4 - index}`,
  label: index === 4 ? "Constant term to three decimal places" : `Coefficient of x^${4 - index} to three decimal places`,
  answer,
}));

const carSalesPractice: Lesson11Practice = {
  prompt: String.raw`The table shows U.S. car sales from 2008 to 2016. Let $x$ be the number of years since 2008. Plot the data. Use the fit tool to compare degrees 1 through 4. Select the fit with $R^2$ closest to 1. Record its coefficients to three decimal places. Use the full-precision fit to estimate sales in 2017.

${dataTable(carSales, "Years since 2008", "Car sales (millions)")}`,
  graph: {
    domain: [-0.5, 9.5],
    range: [4.5, 8.5],
    axisLabels: ["Years since 2008", "Car sales (millions)"],
    coordinateEntry: true,
    expectedPoints: carSales,
  },
  regression: { points: carSales, forecastX: 9 },
  fields: [
    { id: "degree", label: "Degree of the selected fit", hint: "Compare R² for all four degrees.", answer: 4 },
    { id: "fit-reason", label: "What makes its R² the best of the four?", answer: highestFit },
    ...carCoefficientFields,
    {
      id: "forecast",
      label: "Estimated car sales in 2017 (millions)",
      hint: "Use x = 9 and keep the model coefficients at full precision for the prediction.",
      answer: { value: 7.66639, tolerance: 0.02 },
    },
  ],
};

const volunteerHoursPractice: Lesson11Practice = {
  prompt: String.raw`The table shows the average volunteer hours at a nonprofit. Use month 1 for January. Make a scatter plot and compare the fits for degrees 1 through 4. Select the fit with $R^2$ closest to 1. Use that model to estimate volunteer hours for September.

${dataTable(volunteerHours, "Month number", "Average volunteer hours")}`,
  graph: {
    domain: [0.5, 9.5],
    range: [30, 120],
    axisLabels: ["Month number", "Average volunteer hours"],
    coordinateEntry: true,
    expectedPoints: volunteerHours,
  },
  regression: { points: volunteerHours, forecastX: 9 },
  fields: [
    { id: "degree", label: "Degree of the selected fit", answer: 4 },
    { id: "fit-reason", label: "What makes its R² the best of the four?", answer: highestFit },
    { id: "forecast", label: "Estimated volunteer hours for September", answer: { value: 43.125, tolerance: 0.15 } },
  ],
};

export const lesson22Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Locate real zeros with the Location Principle",
    worked: String.raw`Determine the consecutive integer values between which each real zero of $f(x)=x^4-2x^3-x^2+1$ is located. Then draw the graph.

### Step 1. Make a table of values.

| $x$ | $f(x)=x^4-2x^3-x^2+1$ |
|---:|---:|
| $-2$ | $29$ |
| $-1$ | $3$ |
| $0$ | $1$ |
| $1$ | $-1$ |
| $2$ | $-3$ |
| $3$ | $19$ |
| $4$ | $113$ |

### Step 2. Find sign changes between consecutive inputs.

$$f(0)=1>0\qquad f(1)=-1<0$$

The values change sign between $x=0$ and $x=1$. There is a real zero in $(0,1)$.

$$f(2)=-3<0\qquad f(3)=19>0$$

The values change sign between $x=2$ and $x=3$. There is a real zero in $(2,3)$.

### Step 3. Sketch the quartic graph.

Plot the table points and connect them with a smooth curve. The degree is even and the leading coefficient is positive, so both ends rise. The graph crosses the $x$-axis once in each sign-change interval.

$$\boxed{(0,1)\text{ and }(2,3)}$$`,
    workedGraph: {
      domain: [-2.5, 4.5],
      range: [-8, 125],
      functions: [{ expression: "x^4 - 2*x^3 - x^2 + 1", color: "#12665a" }],
      points: [
        { x: -2, y: 29, label: true },
        { x: -1, y: 3, label: true },
        { x: 0, y: 1, label: true },
        { x: 1, y: -1, label: true },
        { x: 2, y: -3, label: true },
        { x: 3, y: 19, label: true },
        { x: 4, y: 113, label: true },
      ],
      instruction: "Both ends rise. The graph crosses the x-axis in (0, 1) and (2, 3).",
    },
    guided: {
      prompt: String.raw`Use a table to locate the real zeros of $f(x)=4x^4-12x^3+9x^2-12x+5$ between consecutive integers. Complete the table and plot each point to sketch the quartic. State each sign-change interval in the form (a, b).`,
      fields: [
        ...guidedQuarticTable.fields,
        {
          id: "first-interval",
          label: "First interval containing a zero",
          answer: "(0,1)",
          hint: "Look for consecutive inputs whose function values have opposite signs.",
        },
        { id: "second-interval", label: "Second interval containing a zero", answer: "(2,3)" },
      ],
      table: guidedQuarticTable.table,
      graph: {
        domain: [-2, 4],
        range: [-20, 55],
        fitDegree: 4,
        expectedPoints: guidedQuarticPoints,
        instruction: "Plot all five table points. Connect them with a smooth quartic curve.",
      },
    },
    independent: {
      prompt: String.raw`Use a table to locate the real zeros of $g(x)=4x^4-5x^2-9$ between consecutive integers. Complete the table and plot all five points to sketch the quartic. State each sign-change interval in the form (a, b).`,
      fields: [
        ...independentQuarticTable.fields,
        { id: "left-interval", label: "Interval containing the left zero", answer: "(-2,-1)" },
        { id: "right-interval", label: "Interval containing the right zero", answer: "(1,2)" },
      ],
      table: independentQuarticTable.table,
      graph: {
        domain: [-3, 3],
        range: [-18, 40],
        fitDegree: 4,
        expectedPoints: independentQuarticPoints,
        instruction: "Plot all five table points. Connect them with a smooth quartic curve.",
      },
    },
  },
  {
    number: 2,
    title: "Estimate relative extrema from a table and graph",
    worked: String.raw`Use a table to graph $f(x)=x^3+x^2-5x-2$. Estimate the $x$-coordinates of its relative maximum and relative minimum.

### Step 1. Make a table of values.

| $x$ | $f(x)$ |
|---:|---:|
| $-4$ | $-30$ |
| $-3$ | $-5$ |
| $-2$ | $4$ |
| $-1$ | $3$ |
| $0$ | $-2$ |
| $1$ | $-5$ |
| $2$ | $0$ |
| $3$ | $19$ |

### Step 2. Plot the table points and draw a smooth cubic.

The values rise and then fall near $x=-2$, so the graph has a relative maximum between $-2$ and $-1$. The values fall and then rise near $x=1$, so the graph has a relative minimum near $x=1$.

### Step 3. Estimate the extrema from the graph.

The graph places the relative maximum near $x=-1.67$ and the relative minimum at $x=1$. In fact, the exact maximum occurs at $x=-\frac53$, and the exact minimum occurs at $x=1$.

$$\boxed{x\approx-1.67\text{ for the maximum},\quad x\approx1\text{ for the minimum}}$$`,
    workedGraph: {
      domain: [-4.5, 3.5],
      range: [-34, 22],
      functions: [{ expression: "x^3 + x^2 - 5*x - 2", color: "#12665a" }],
      points: [
        { x: -4, y: -30 },
        { x: -3, y: -5 },
        { x: -2, y: 4 },
        { x: -1, y: 3 },
        { x: 0, y: -2 },
        { x: 1, y: -5, label: true },
        { x: 2, y: 0 },
        { x: 3, y: 19 },
        { x: -5 / 3, y: 121 / 27, label: true },
      ],
      instruction: "The relative maximum is near x = −1.67. The relative minimum is at x = 1.",
    },
    guided: {
      prompt: String.raw`Use a table to graph $f(x)=x^3-3x^2-9x+4$. Plot every table point and connect them with a smooth cubic curve. Estimate the $x$-coordinates of the relative maximum and minimum to the nearest integer.`,
      fields: [
        ...guidedCubicTable.fields,
        {
          id: "maximum-x",
          label: "Estimated x-coordinate of the relative maximum",
          answer: -1,
          hint: "Compare the output at each input with the outputs at nearby inputs.",
        },
        { id: "minimum-x", label: "Estimated x-coordinate of the relative minimum", answer: 3 },
      ],
      table: guidedCubicTable.table,
      graph: {
        domain: [-4, 6],
        range: [-30, 15],
        fitDegree: 3,
        expectedPoints: guidedCubicPoints,
        instruction: "Plot each table point. Use the curve to estimate both turning-point x-values.",
      },
    },
    independent: {
      prompt: String.raw`Use a table to graph $f(x)=2x^3-3x^2-12x$. Plot every table point and connect them with a smooth cubic curve. Estimate the $x$-coordinates of the relative maximum and minimum to the nearest integer.`,
      fields: [
        ...independentCubicTable.fields,
        { id: "maximum-x", label: "Estimated x-coordinate of the relative maximum", answer: -1 },
        { id: "minimum-x", label: "Estimated x-coordinate of the relative minimum", answer: 2 },
      ],
      table: independentCubicTable.table,
      graph: {
        domain: [-4, 4],
        range: [-52, 14],
        fitDegree: 3,
        expectedPoints: independentCubicPoints,
        instruction: "Plot each table point. Use the curve to estimate both turning-point x-values.",
      },
    },
  },
  {
    number: 3,
    title: "Analyze a polynomial model over its relevant domain",
    worked: String.raw`The number of certified pilots in the United States, in thousands, is modeled by

$$f(x)=0.0000903x^4-0.0166x^3+0.762x^2+6.317x+7.708,$$

where $x$ is the number of years after 1930. Graph the model and describe its key features over the relevant domain.

### Step 1. Make a table and graph the model.

| Years after 1930, $x$ | Pilots, $f(x)$ (thousands) |
|---:|---:|
| $0$ | $7.708$ |
| $10$ | $131.381$ |
| $20$ | $320.496$ |
| $30$ | $507.961$ |
| $40$ | $648.356$ |
| $50$ | $717.933$ |
| $60$ | $714.616$ |
| $70$ | $658.001$ |
| $80$ | $589.356$ |
| $90$ | $571.621$ |

Plot the points and connect them with a smooth curve. The graph rises to a relative maximum near $x=54.39$, falls to a relative minimum near $x=87.17$, then rises.

### Step 2. State the formal and relevant domains and ranges.

The polynomial's formal domain is $(-\infty,\infty)$. Its formal minimum is about $-4.375$ thousand pilots near $x=-3.689$, so its formal range is approximately $[-4.375,\infty)$. Negative values of $x$ are not relevant because $x$ counts years after 1930.

The relevant domain is $x\ge0$. On this domain, the minimum output is $f(0)=7.708$ thousand pilots. The relevant range is $[7.708,\infty)$ thousand pilots.

### Step 3. Interpret the extrema and intercepts in context.

The model has a relative maximum of about $724.795$ thousand pilots at $x\approx54.394$, or about the year 1984. It has a relative minimum of about $566.965$ thousand pilots at $x\approx87.168$, or about the year 2017. The contextual $y$-intercept is $(0,7.708)$, or 7,708 pilots in 1930. The model has no zero in its relevant domain because its relevant range is positive. Its mathematical zeros are negative inputs, outside the model's context.

### Step 4. Describe the remaining features and the model's limits.

As $x\to\infty$, $f(x)\to\infty$. The graph has no symmetry. It is not reasonable to extend this historical model indefinitely because real populations and future conditions can change.

$$\boxed{\text{Relevant domain: }[0,\infty);\quad\text{relevant range: }[7.708,\infty)\text{ thousand pilots}}$$`,
    workedGraph: {
      domain: [0, 100],
      range: [0, 1000],
      axisLabels: ["Years after 1930", "Certified pilots (thousands)"],
      functions: [
        { expression: "0.0000903*x^4 - 0.0166*x^3 + 0.762*x^2 + 6.317*x + 7.708", color: "#12665a" },
      ],
      points: [
        { x: 0, y: 7.708 },
        { x: 10, y: 131.381 },
        { x: 20, y: 320.496 },
        { x: 30, y: 507.961 },
        { x: 40, y: 648.356 },
        { x: 50, y: 717.933 },
        { x: 60, y: 714.616 },
        { x: 70, y: 658.001 },
        { x: 80, y: 589.356 },
        { x: 90, y: 571.621 },
        { x: 54.39384068, y: 724.79506699, label: true },
        { x: 87.16844998, y: 566.96542934, label: true },
      ],
      instruction: "Use the table points and curve to read the model's relative maximum and minimum on x ≥ 0.",
    },
    guided: {
      prompt: String.raw`A town models its population $P(t)$ in thousands by $P(t)=0.001t^4-0.012t^3+0.022t^2+0.084t+2$, where $t$ is years after 2020. Use the table to graph the model. Then state the formal domain, contextual domain and range, relative maximum and minimum, intercepts, end behavior, symmetry, and whether the trend is reasonable indefinitely. Use all $t\ge0$ as the contextual domain. Give times in years after 2020 and population in thousands.`,
      fields: [
        ...guidedPopulationTable.fields,
        ...modelAnalysisFields({ relevantRange: ["[1.951,infinity)", "[1.951,∞)", "P>=1.951", "y>=1.951", "P(t)>=1.951"], maximumX: 3, maximumY: 2.207, minimumX: 7, minimumY: 1.951, intercept: 2 }),
      ],
      table: guidedPopulationTable.table,
      graph: {
        domain: [0, 10],
        range: [1, 3.5],
        coordinateEntry: true,
        fitDegree: 4,
        expectedPoints: guidedPopulationPoints,
        axisLabels: ["Years after 2020", "Town population (thousands)"],
        instruction: "Plot each table point and connect them with a smooth quartic curve.",
      },
    },
    independent: {
      prompt: String.raw`A district models enrollment $N(t)$ in thousands by $N(t)=0.00075t^4-0.011t^3+0.03t^2+0.096t+1.5$, where $t$ is years after 2025. Complete the table, plot each point, and connect them with a smooth curve. Describe the formal domain, contextual domain and range, relative maximum and minimum, intercepts, end behavior, symmetry, and whether the trend is reasonable indefinitely. Use all $t\ge0$ as the contextual domain. Give times in years after 2025 and enrollment in thousands.`,
      fields: [
        ...independentPopulationTable.fields,
        ...modelAnalysisFields({ relevantRange: ["[1.5,infinity)", "[1.5,∞)", "N>=1.5", "y>=1.5", "N(t)>=1.5"], maximumX: 4, maximumY: 1.852, minimumX: 8, minimumY: 1.628, intercept: 1.5 }),
      ],
      table: independentPopulationTable.table,
      graph: {
        domain: [0, 10],
        range: [1.4, 2.1],
        coordinateEntry: true,
        fitDegree: 4,
        expectedPoints: independentPopulationPoints,
        axisLabels: ["Years after 2025", "District enrollment (thousands)"],
        instruction: "Plot each table point and connect them with a smooth quartic curve.",
      },
    },
  },
  {
    number: 4,
    title: "Use a polynomial function and technology to model",
    worked: String.raw`Use the table of U.S. backpack sales to make a scatter plot. Select a curve of best fit and use it to estimate sales in 2015.

### Step 1. Enter the data and make a scatter plot.

Let $x$ be the number of years since 2000. Let $y$ be sales in millions of dollars. Plot each pair from the table.

${dataTable(backpackSales, "Years since 2000", "Backpack sales (million dollars)")}

### Step 2. Compare the fits.

Run linear, quadratic, cubic, and quartic regressions. Compare the coefficients of determination, $R^2$.

| Degree | 1 | 2 | 3 | 4 |
| --- | ---: | ---: | ---: | ---: |
| $R^2$ | 0.68863 | 0.91345 | 0.96450 | 0.97348 |

Of these four fits, the quartic has the $R^2$ closest to 1. The fitted curve is

$$y\approx0.1999380264x^4-3.862237421x^3+26.44767438x^2-43.6132535x+1139.912195.$$`,
    workedGraph: {
      domain: [0, 20],
      range: [0, 4000],
      axisLabels: ["Years since 2000", "Sales (million dollars)"],
      points: backpackSales,
      functions: [{ expression: "0.1999380264x^4-3.862237421x^3+26.44767438x^2-43.6132535x+1139.912195" }],
      instruction: "The points show observed sales. The curve shows the quartic fit.",
    },
    workedAfterGraph: String.raw`### Step 3. Evaluate the fit and interpret the result.

The year 2015 gives $x=15$. Evaluate the fit with the full coefficients. The result is about $3523.25$ million dollars, or **3.523 billion dollars**. The estimate extends beyond the last year in the table and assumes that the pattern continues.

Suppose you round each coefficient to one decimal place first. If you then substitute $x=15$, you get $3388.4$ million dollars. Keep the full coefficients for the calculation because the powers of $15$ multiply the rounding errors.`,
    guided: carSalesPractice,
    independent: volunteerHoursPractice,
  },
  {
    number: 5,
    title: "Find average rate of change",
    worked: String.raw`The table shows the expected acceleration of the Ares-V rocket during its first 200 seconds after launch. Sketch the data. Estimate the average rate of change and then check it by calculation.

### Step 1. Plot the data.

Put time in seconds on the horizontal axis. Put acceleration in Gs on the vertical axis. Draw a secant through the first and last points.

${dataTable(acceleration, "Time (seconds)", "Acceleration (Gs)")}`,
    workedGraph: {
      domain: [0, 200],
      range: [0, 4.5],
      axisLabels: ["Time (seconds)", "Acceleration (Gs)"],
      points: acceleration,
      functions: [{ expression: "0.0043x+1.34", color: "#9f1239", dashed: true }],
      instruction: "The dashed secant passes through (0, 1.34) and (200, 2.2). The points show the changes during the launch.",
    },
    workedAfterGraph: String.raw`### Step 2. Estimate the rate from the graph.

The acceleration rises about $0.9$ G over $200$ seconds between the endpoints. The estimated rate is $0.9/200=0.0045$ G/s.

### Step 3. Check the estimate with the endpoint values.

$$\frac{2.2-1.34}{200-0}=\frac{0.86}{200}=0.0043\text{ G/s}.$$

### Step 4. Interpret the sign, interval, and units.

From 0 to 200 seconds, the acceleration increased by an average of **0.0043 G per second**. The changes within that interval vary.`,
    guided: {
      prompt: String.raw`The table shows the number of U.S. farms. Use 1982 as year 0. Plot the data. Estimate the average rate of change from 1982 to 2012 on the graph. Then use the exact endpoint values and interpret the signed result.

${dataTable(farmsByYear, "Years since 1982", "Number of farms")}`,
      graph: {
        domain: [-1, 31],
        range: [2000000, 2600000],
        axisLabels: ["Years since 1982", "Number of farms"],
        coordinateEntry: true,
        fitDegree: 1,
        instruction: "The secant connects your first and last plotted points.",
        expectedPoints: farmsByYear,
      },
      fields: [
        { id: "estimate", label: "Graph estimate (farms per year)", hint: "Use the signed change between the first and last plotted points.", answer: { value: -12333.3333, tolerance: 1500 } },
        { id: "change", label: "Exact change in number of farms", answer: -370000 },
        { id: "elapsed", label: "Elapsed years from 1982 to 2012", answer: 30 },
        { id: "rate", label: "Average rate of change (farms per year)", answer: { value: -12333.3333, tolerance: 1 } },
        { id: "direction", label: "Did the number of farms increase or decrease from 1982 to 2012?", answer: ["decrease", "decreased"] },
      ],
    },
    independent: {
      prompt: String.raw`The table shows the annual salary of a salesperson. Use 2012 as year 0. Plot the data. Estimate the average rate of change from 2012 to 2017 on the graph. Then use the exact endpoint values and interpret the signed result.

${dataTable(annualSalary, "Years since 2012", "Annual salary (dollars)")}`,
      graph: {
        domain: [-0.5, 5.5],
        range: [40000, 80000],
        axisLabels: ["Years since 2012", "Annual salary (dollars)"],
        coordinateEntry: true,
        fitDegree: 1,
        instruction: "The secant connects your first and last plotted points.",
        expectedPoints: annualSalary,
      },
      fields: [
        { id: "estimate", label: "Graph estimate (dollars per year)", answer: { value: 4500, tolerance: 550 } },
        { id: "change", label: "Exact change in annual salary (dollars)", answer: 22500 },
        { id: "elapsed", label: "Elapsed years from 2012 to 2017", answer: 5 },
        { id: "rate", label: "Average rate of change (dollars per year)", answer: 4500 },
        { id: "direction", label: "Did the annual salary increase or decrease from 2012 to 2017?", answer: ["increase", "increased"] },
      ],
    },
  },
];
