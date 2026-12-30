import type { Lesson11Example, Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";

type Point = { x: number; y: number };

// The table fields and the required plot use the same ordered pairs.
function valueTable(points: Point[], output: string) {
  const fieldId = (x: number) => `value-at-${x}`;
  return {
    fields: points.map(({ x, y }) => ({
      id: fieldId(x),
      label: `${output} at ${x}`,
      answer: y,
    })),
    table: {
      rows: points.map(({ x }) => ({ input: String(x), fieldId: fieldId(x) })),
    },
  };
}

const tankPoints = [
  { x: 0, y: 2 },
  { x: 1, y: 9 },
  { x: 2, y: 10 },
  { x: 3, y: 11 },
  { x: 4, y: 18 },
];
const channelPoints = [
  { x: 0, y: 5 },
  { x: 1, y: 7 },
  { x: 2, y: 9 },
  { x: 3, y: 17 },
];
const tankTable = valueTable(tankPoints, "Volume in liters");
const channelTable = valueTable(channelPoints, "Depth in centimeters");

const guidedCubic = [
  { x: -2, y: 0 },
  { x: -1, y: 3 },
  { x: 0, y: 0 },
  { x: 1, y: -3 },
  { x: 2, y: 0 },
];
const independentCubic = [
  { x: -1, y: 0 },
  { x: 0, y: -6 },
  { x: 1, y: 0 },
  { x: 2, y: 6 },
  { x: 3, y: 0 },
];
const guidedCubicTable = valueTable(guidedCubic, "f(x)");
const independentCubicTable = valueTable(independentCubic, "f(x)");

const allReals = ["all real numbers", "all reals", "(-infinity,infinity)", "R"];
const rising = ["up", "rises", "positive infinity", "infinity", "+infinity"];
const falling = ["down", "falls", "negative infinity", "-infinity"];
const comparePrompt = String.raw`Complete the table for $f$. Plot each table point to draw its cubic. The dashed curve shows $g$. Compare the relative maximum heights. Record the zeros in increasing order as a comma-separated list. Each zero is the x-coordinate of an x-intercept. Give each y-intercept as a y-coordinate. Describe each end as **up** or **down**. Give domains and ranges in interval notation. Explain how a bound on $g$ makes the two ranges different.`;

function comparisonFields(guided: boolean): Lesson11Practice["fields"] {
  return [
    {
      id: "greater-maximum",
      label: "Function with the greater relative maximum (f or g)",
      ...(guided
        ? {
            hint: "Compare the heights of the local peaks. Ignore the ends of each curve.",
          }
        : {}),
      answer: guided ? "g" : "f",
    },
    {
      id: "f-zeros",
      label: "Zeros of f (x-coordinates of its x-intercepts)",
      answer: guided ? "-2,0,2" : "-1,1,3",
    },
    {
      id: "g-zeros",
      label: "Zeros of g (x-coordinates of its x-intercepts)",
      answer: guided ? "-3,-1,1,3" : "-2,0,2,4",
    },
    { id: "f-y-intercept", label: "y-intercept of f", answer: guided ? 0 : -6 },
    { id: "g-y-intercept", label: "y-intercept of g", answer: guided ? 9 : 0 },
    { id: "f-left", label: "Left end of f", answer: guided ? falling : rising },
    {
      id: "f-right",
      label: "Right end of f",
      answer: guided ? rising : falling,
    },
    { id: "g-left", label: "Left end of g", answer: guided ? rising : falling },
    {
      id: "g-right",
      label: "Right end of g",
      answer: guided ? rising : falling,
    },
    { id: "domain", label: "Domain shared by f and g", answer: allReals },
    { id: "f-range", label: "Range of f", answer: allReals },
    {
      id: "g-range",
      label: "Range of g",
      answer: guided ? ["[-16,infinity)", "[-16,+infinity)"] : "(-infinity,4]",
    },
    {
      id: "range-reason",
      label: "Is the range of g bounded above or below?",
      answer: guided ? ["below", "bounded below", "g has a minimum"] :
        ["above", "bounded above", "g has a maximum"],
    },
  ];
}

/** Reveal IM3, Lesson 2-1, pp. 76–78. Word practice exercises 13–22. */
/**
 * Source: Reveal IM3 printed pages 74–75, Examples 1–3; Int3_0201_practice.docx,
 * exercises 1–12. Example 2 states the polynomial domain over all real inputs.
 * Its flow-rate context also restricts the physical input to nonnegative values.
 */
export const lesson21Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Describe the end behavior of a monomial function",
    worked: String.raw`Describe the end behavior, domain, and range of $f(x)=-2x^3$.

### Step 1. Identify the leading coefficient and degree.

The leading coefficient is $a=-2$, so it is negative. The degree is $3$, so it is odd.

### Step 2. Use the odd-degree, negative-coefficient pattern.

$$\text{As }x\to-\infty,\quad f(x)\to+\infty$$

$$\text{As }x\to+\infty,\quad f(x)\to-\infty$$

### Step 3. State the domain and range.

A polynomial accepts every real input, so the domain is $(-\infty,\infty)$. This odd-degree function has outputs without an upper or lower bound, so the range is $(-\infty,\infty)$.`,
    guided: {
      prompt: String.raw`For $g(x)=4x^5$, identify the leading coefficient and degree. Describe both end limits. State the domain and range.`,
      fields: [
        { id: "leading-coefficient", label: "Leading coefficient", answer: 4, hint: "The leading coefficient is the number multiplied by the highest power of x." },
        { id: "degree", label: "Degree", answer: 5, hint: "The degree is the exponent of the highest-power term." },
        { id: "left-end", label: "Output as x approaches negative infinity", answer: ["negative infinity", "-infinity", "-∞"] },
        { id: "right-end", label: "Output as x approaches positive infinity", answer: ["positive infinity", "+infinity", "infinity", "+∞", "∞"] },
        { id: "domain", label: "Domain", answer: ["all real numbers", "(-infinity,infinity)", "(-∞,∞)", "R"] },
        { id: "range", label: "Range", answer: ["all real numbers", "(-infinity,infinity)", "(-∞,∞)", "R"] },
      ],
    },
    independent: {
      prompt: String.raw`For $h(x)=-3x^4$, identify the leading coefficient and degree. Describe both end limits. State the domain and range.`,
      fields: [
        { id: "leading-coefficient", label: "Leading coefficient", answer: -3 },
        { id: "degree", label: "Degree", answer: 4 },
        { id: "left-end", label: "Output as x approaches negative infinity", answer: ["negative infinity", "-infinity", "-∞"] },
        { id: "right-end", label: "Output as x approaches positive infinity", answer: ["negative infinity", "-infinity", "-∞"] },
        { id: "domain", label: "Domain", answer: ["all real numbers", "(-infinity,infinity)", "(-∞,∞)", "R"] },
        { id: "range", label: "Range", answer: ["y<=0", "(-infinity,0]", "negative numbers and zero", "y≤0"] },
      ],
    },
  },
  {
    number: 2,
    title: "Graph a power function from a table",
    worked: String.raw`Pressure $P$ in pounds per square inch (psi) is modeled by $P(F)=\frac32F^2$, where $F$ is flow rate in gallons per minute (gpm). Make a table, graph the function, and state its domain and range.

### Step 1. Identify the coefficient and degree.

$$a=\frac32>0,\qquad n=2\text{ (even)}$$

The parabola opens upward and has its minimum at $(0,0)$.

### Step 2. State the formal and contextual domains.

The polynomial rule accepts every real input. Its formal domain is $(-\infty,\infty)$. The hose model uses the magnitude of the flow rate. Its contextual domain is $F\geq0$.

### Step 3. Calculate the table values.

| Flow rate $F$ (gpm) | Calculation | Pressure $P(F)$ (psi) |
| ---: | :--- | ---: |
| $-2$ | $\frac32(-2)^2=\frac32(4)$ | $6$ |
| $-1$ | $\frac32(-1)^2=\frac32(1)$ | $1.5$ |
| $0$ | $\frac32(0)^2$ | $0$ |
| $1$ | $\frac32(1)^2=\frac32(1)$ | $1.5$ |
| $2$ | $\frac32(2)^2=\frac32(4)$ | $6$ |

### Step 4. Plot the points and draw the curve.

Plot $(-2,6)$, $(-1,1.5)$, $(0,0)$, $(1,1.5)$, and $(2,6)$. Draw a smooth upward-opening parabola through the points. The graph is symmetric about $F=0$.

### Step 5. State the range.

The minimum pressure is $0$ psi. The formal range is $P\geq0$. The contextual range is also $P\geq0$.`,
    workedGraph: {
      domain: [-2.5, 2.5],
      range: [-1, 8],
      axisLabels: ["Flow rate F (gpm)", "Pressure P (psi)"],
      functions: [{ expression: "1.5x^2", color: "#12665a" }],
      points: [
        { x: -2, y: 6, label: true },
        { x: -1, y: 1.5, label: true },
        { x: 0, y: 0, label: true },
        { x: 1, y: 1.5, label: true },
        { x: 2, y: 6, label: true },
      ],
      instruction: "The graph shows the polynomial rule. The hose model uses only nonnegative flow rates.",
    },
    guided: {
      prompt: String.raw`A pressure model is $Q(F)=2F^2$, where $F$ is the magnitude of the flow rate in gpm and $Q$ is pressure in psi. Choose two different integer offsets from 1 through 3. Use the five symmetric inputs to complete the table. Plot the five points. State the formal domain, contextual domain, and range.`,
      quadraticTable: { a: 2, b: 0, c: 0 },
      fields: [
        { id: "axis", label: "Axis of symmetry", answer: 0, hint: "For a quadratic, use x=−b/(2a)." },
        { id: "formal-domain", label: "Formal domain of Q", answer: ["all real numbers", "(-infinity,infinity)", "(-∞,∞)", "R"], hint: "The polynomial rule accepts any real input." },
        { id: "context-domain", label: "Contextual domain for flow rate F", answer: ["F>=0", "0<=F", "nonnegative values", "nonnegative flow rates"], hint: "Consider a hose with no water flow. Use that value as the lower bound." },
        { id: "range", label: "Formal and contextual range of Q", answer: ["Q>=0", "y>=0", "[0,infinity)", "[0,∞)"], hint: "Use the vertex and the direction the parabola opens." },
      ],
      graph: {
        domain: [-4, 4],
        range: [-1, 20],
        axisLabels: ["Flow rate F (gpm)", "Pressure Q (psi)"],
        instruction: "Choose the two offsets, calculate the five outputs, and plot the resulting points.",
      },
    },
    independent: {
      prompt: String.raw`A different pressure model is $R(F)=3F^2$, where $F$ is the magnitude of the flow rate in gpm and $R$ is pressure in psi. Choose two different offsets from 1 to 3 from the axis. Enter each table input and output. Plot the five points. State the formal domain, contextual domain, and range.`,
      quadraticTable: { a: 3, b: 0, c: 0 },
      fields: [
        { id: "axis", label: "Axis of symmetry", answer: 0 },
        { id: "formal-domain", label: "Formal domain of R", answer: ["all real numbers", "(-infinity,infinity)", "(-∞,∞)", "R"] },
        { id: "context-domain", label: "Contextual domain for flow rate F", answer: ["F>=0", "0<=F", "nonnegative values", "nonnegative flow rates"] },
        { id: "range", label: "Formal and contextual range of R", answer: ["R>=0", "y>=0", "[0,infinity)", "[0,∞)"] },
      ],
      graph: {
        domain: [-4, 4],
        range: [-1, 30],
        axisLabels: ["Flow rate F (gpm)", "Pressure R (psi)"],
        instruction: "Enter a five-row table, then plot the points from that table.",
      },
    },
  },
  {
    number: 3,
    title: "Find degree and leading coefficient",
    worked: String.raw`State the degree and leading coefficient of each polynomial in one variable. If an expression is not a polynomial in one variable, explain why.

### Step 1. Find the highest exponent in each valid one-variable polynomial.

For $2x^4-3x^3-4x^2-5x+6$, the greatest exponent is $4$. Its leading coefficient is $2$.

For $7x^3-2$, the greatest exponent is $3$. Its leading coefficient is $7$.

For $x^5+12x^4-3x^3+2x^2+8x+4$, the greatest exponent is $5$. The leading term is $x^5$, so its leading coefficient is $1$.

### Step 2. Check whether each expression is a polynomial in one variable.

The expression $4x^2-2xy+8y^2$ contains both $x$ and $y$. It is a polynomial in two variables, but not a polynomial in one variable. Its degree and leading coefficient are not requested as one-variable features.

### Step 3. Summarize the results.

| Expression | Degree | Leading coefficient or classification |
| :--- | ---: | :--- |
| $2x^4-3x^3-4x^2-5x+6$ | $4$ | $2$ |
| $7x^3-2$ | $3$ | $7$ |
| $4x^2-2xy+8y^2$ | — | Not a polynomial in one variable; it has two variables. |
| $x^5+12x^4-3x^3+2x^2+8x+4$ | $5$ | $1$ |`,
    guided: {
      prompt: String.raw`For each expression, state its degree and leading coefficient if it is a polynomial in one variable. If it is not, give the number of different variables as the reason.

A. $-3x^5+2x^2-1$

B. $(3x+2)(x^2-4)$

C. $5m^2-2mn+7n^2$

D. $4t^3-t+9$`,
      fields: [
        { id: "a-degree", label: "A. Degree", answer: 5, hint: "The degree is the greatest exponent after you identify the highest-power term." },
        { id: "a-leading-coefficient", label: "A. Leading coefficient", answer: -3, hint: "Use the coefficient of the highest-power term." },
        { id: "b-degree", label: "B. Degree", answer: 3, hint: "Multiply the leading terms to identify the highest degree." },
        { id: "b-leading-coefficient", label: "B. Leading coefficient", answer: 3 },
        { id: "c-classification", label: "C. Polynomial in one variable? Enter yes or no.", answer: ["no", "not a polynomial in one variable", "not a one-variable polynomial"] },
        { id: "c-reason", label: "C. Number of different variables", answer: ["2", "two", "2 variables", "two variables", "it has two variables", "contains m and n"] },
        { id: "d-degree", label: "D. Degree", answer: 3 },
        { id: "d-leading-coefficient", label: "D. Leading coefficient", answer: 4 },
      ],
    },
    independent: {
      prompt: String.raw`For each expression, state its degree and leading coefficient if it is a polynomial in one variable. If it is not, give the number of different variables as the reason.

A. $6r^4-r^2+5$

B. $(5x-1)(x^2+2)$

C. $p^2+3pq-q^2$

D. $-7z^6+z^3-1$`,
      fields: [
        { id: "a-degree", label: "A. Degree", answer: 4 },
        { id: "a-leading-coefficient", label: "A. Leading coefficient", answer: 6 },
        { id: "b-degree", label: "B. Degree", answer: 3 },
        { id: "b-leading-coefficient", label: "B. Leading coefficient", answer: 5 },
        { id: "c-classification", label: "C. Polynomial in one variable? Enter yes or no.", answer: ["no", "not a polynomial in one variable", "not a one-variable polynomial"] },
        { id: "c-reason", label: "C. Number of different variables", answer: ["2", "two", "2 variables", "two variables", "it has two variables", "contains p and q"] },
        { id: "d-degree", label: "D. Degree", answer: 6 },
        { id: "d-leading-coefficient", label: "D. Leading coefficient", answer: -7 },
      ],
    },
  },
  {
    number: 4,
    title: "Evaluate and graph a polynomial model",
    worked: String.raw`The model $f(x)=519x^4-1630x^3+1844x^2-889x+155$ estimates density inside the Sun. The input $x$ is the fraction of the radius measured from the core. The output is density in grams per cubic centimeter.

### Step 1. Identify the input and the domain.

The core is at $x=0$. The surface is at $x=1$. The model uses $0\le x\le1$. A position 60% of the way from the core to the surface has $x=0.6$.

### Step 2. Evaluate the model at this position.

$$\begin{aligned}
f(0.6)&=519(0.6)^4-1630(0.6)^3+1844(0.6)^2-889(0.6)+155\\
&=67.2624-352.08+663.84-533.4+155\\
&=0.6224\text{ g/cm}^3.
\end{aligned}$$

### Step 3. Make a table and graph the model.

| Fraction of radius $x$ | Density $f(x)$ (g/cm³) |
|---:|---:|
| 0.1 | 82.9619 |
| 0.2 | 38.7504 |
| 0.3 | 14.4539 |
| 0.4 | 3.4064 |
| 0.5 | 0.1875 |
| 0.6 | 0.6224 |
| 0.7 | 1.7819 |
| 0.8 | 1.9824 |
| 0.9 | 0.7859 |

Plot the table points. Draw a smooth curve through them on $[0,1]$. The model gives $f(1)=-1$. A negative density has no physical meaning. This model loses accuracy near the surface.`,
    workedGraph: {
      domain: [0, 1],
      range: [-5, 160],
      axisLabels: ["Fraction of radius", "Density (g/cm³)"],
      functions: [{ expression: "519*x^4-1630*x^3+1844*x^2-889*x+155" }],
      points: [
        { x: 0.1, y: 82.9619 },
        { x: 0.2, y: 38.7504 },
        { x: 0.3, y: 14.4539 },
        { x: 0.4, y: 3.4064 },
        { x: 0.5, y: 0.1875 },
        { x: 0.6, y: 0.6224 },
        { x: 0.7, y: 1.7819 },
        { x: 0.8, y: 1.9824 },
        { x: 0.9, y: 0.7859 },
      ],
      instruction:
        "Read the fraction of the Sun’s radius on the horizontal axis. Read the modeled density on the vertical axis.",
    },
    guided: {
      prompt: String.raw`A pump runs for four minutes. During the run, $V(t)=t^3-6t^2+12t+2$ models the volume of water in a tank in liters. Time $t$ is measured in minutes from the start. Evaluate the model at $t=2.5$. Complete the table. Plot each table point to graph the model. Give the time domain in interval notation.`,
      fields: [
        ...tankTable.fields,
        {
          id: "volume",
          label: "Volume at 2.5 minutes (L)",
          answer: 10.125,
          hint: "Substitute 2.5 for each occurrence of t before you calculate the powers.",
        },
        { id: "domain", label: "Time domain (minutes)", answer: "[0,4]" },
      ],
      table: tankTable.table,
      graph: {
        domain: [0, 4],
        range: [0, 20],
        fitDegree: 3,
        expectedPoints: tankPoints,
        axisLabels: ["Time (min)", "Volume (L)"],
        instruction: "Plot the volume at each whole minute.",
      },
    },
    independent: {
      prompt: String.raw`An engineer surveys a three-meter channel from its inlet to its outlet. The water depth in centimeters is $D(x)=x^3-3x^2+4x+5$, where $x$ is the distance from the inlet in meters. Calculate the depth halfway along the channel. Complete the table. Plot each point to graph the model. Give the distance domain in interval notation.`,
      fields: [
        ...channelTable.fields,
        {
          id: "depth",
          label: "Depth halfway along the channel (cm)",
          answer: 7.625,
        },
        { id: "domain", label: "Distance domain (m)", answer: "[0,3]" },
      ],
      table: channelTable.table,
      graph: {
        domain: [0, 3],
        range: [0, 18],
        fitDegree: 3,
        expectedPoints: channelPoints,
        axisLabels: ["Distance (m)", "Depth (cm)"],
        instruction: "Plot the depth at each whole meter.",
      },
    },
  },
  {
    number: 5,
    title: "Count real zeros on a graph",
    worked: String.raw`How many real zeros does the function have? Use its graph.

### Step 1. Find where the curve meets the x-axis.

At an x-intercept, the output is zero. Read the x-intercepts from left to right. They are $(-2,0)$, $(1,0)$, and $(4,0)$.

### Step 2. Count the distinct x-coordinates.

The real zeros are $-2$, $1$, and $4$. The function has **three real zeros**.`,
    workedGraph: {
      domain: [-6, 7],
      range: [-8, 8],
      axisLabels: ["x", "y"],
      functions: [{ expression: "0.5*(x+2)*(x-1)*(x-4)" }],
      points: [
        { x: -2, y: 0, label: true },
        { x: 1, y: 0, label: true },
        { x: 4, y: 0, label: true },
      ],
      instruction:
        "Read each x-coordinate where the curve crosses the horizontal axis.",
    },
    guided: {
      prompt:
        "Use the graph to count the distinct real zeros. Select each x-intercept on the graph.",
      fields: [
        {
          id: "count",
          label: "Number of distinct real zeros",
          answer: 3,
          hint: "A point where the curve touches the x-axis and turns is also an x-intercept. Count that location once.",
        },
      ],
      graph: {
        domain: [-4, 4],
        range: [-6, 8],
        functions: [{ expression: "0.25*(x+2)*(x-1)^2*(x-3)" }],
        freePlot: true,
        expectedPoints: [
          { x: -2, y: 0 },
          { x: 1, y: 0 },
          { x: 3, y: 0 },
        ],
        instruction: "Select each location where the curve meets the x-axis.",
      },
    },
    independent: {
      prompt:
        "Count the distinct real zeros of the graphed polynomial. Select every x-intercept.",
      fields: [
        { id: "count", label: "Number of distinct real zeros", answer: 4 },
      ],
      graph: {
        domain: [-4, 4],
        range: [-6, 6],
        functions: [{ expression: "0.25*(x+3)*(x+1)*(x-1)*(x-3)" }],
        freePlot: true,
        expectedPoints: [
          { x: -3, y: 0 },
          { x: -1, y: 0 },
          { x: 1, y: 0 },
          { x: 3, y: 0 },
        ],
        instruction: "Select each location where the curve meets the x-axis.",
      },
    },
  },
  {
    number: 6,
    title: "Compare two polynomial functions",
    worked: String.raw`Compare $f(x)=x^3+2x^2-3x$ with the graph of $g$.

### Step 1. Make a table for the cubic.

| $x$ | $f(x)$ |
|---:|---:|
| $-3$ | $0$ |
| $-2$ | $6$ |
| $-1$ | $4$ |
| $0$ | $0$ |
| $1$ | $0$ |
| $2$ | $10$ |
| $3$ | $36$ |

Plot the points and draw a smooth cubic. The graph window shows the turning points of both curves. The last table point is above the window.`,
    workedGraph: {
      domain: [-3.5, 3.5],
      range: [-5, 11],
      axisLabels: ["x", "Function value"],
      functions: [
        { expression: "x^3+2*x^2-3*x", color: "#12665a" },
        {
          expression: "2*(x+1)*(x+0.5)*(x-1)*(x-2)",
          color: "#b45309",
          dashed: true,
        },
      ],
      points: [
        { x: -3, y: 0 },
        { x: -2, y: 6 },
        { x: -1, y: 4 },
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 2, y: 10 },
      ],
      instruction: "The solid curve shows f. The dashed curve shows g.",
    },
    workedAfterGraph: String.raw`### Step 2. Compare relative maximum values.

The solid curve has a local peak near $(-1.87,6.06)$. The dashed curve has a local peak near $(0.30,2.48)$. The greater relative maximum belongs to $f$.

### Step 3. Read the intercepts.

| Feature | $f$ (solid) | $g$ (dashed) |
|---|---|---|
| Real zeros | $-3,0,1$ | $-1,-0.5,1,2$ |
| x-intercepts | $(-3,0),(0,0),(1,0)$ | $(-1,0),(-0.5,0),(1,0),(2,0)$ |
| y-intercept | $(0,0)$ | $(0,2)$ |

### Step 4. Compare end behavior, domain, and range.

The left end of $f$ falls and the right end rises. Both ends of $g$ rise. Both functions are polynomials, so their domains are all real numbers. The range of $f$ is all real numbers. The lowest point on $g$ is near $(1.60,-2.62)$. Its range is approximately $[-2.62,\infty)$. The lower bound of $g$ makes its range different from the range of $f$.`,
    guided: {
      prompt: String.raw`The cubic is $f(x)=x^3-4x$. ` + comparePrompt,
      fields: [...guidedCubicTable.fields, ...comparisonFields(true)],
      table: guidedCubicTable.table,
      graph: {
        domain: [-4, 4],
        range: [-18, 12],
        functions: [
          { expression: "(x^2-1)*(x^2-9)", color: "#b45309", dashed: true },
        ],
        fitDegree: 3,
        expectedPoints: guidedCubic,
        instruction:
          "The dashed curve shows g. Plot your table points to draw f as a solid curve.",
      },
    },
    independent: {
      prompt:
        String.raw`The cubic is $f(x)=-2(x-1)^3+8(x-1)$. ` + comparePrompt,
      fields: [...independentCubicTable.fields, ...comparisonFields(false)],
      table: independentCubicTable.table,
      graph: {
        domain: [-3, 5],
        range: [-8, 8],
        functions: [
          {
            expression: "-0.25*(x+2)*x*(x-2)*(x-4)",
            color: "#b45309",
            dashed: true,
          },
        ],
        fitDegree: 3,
        expectedPoints: independentCubic,
        instruction:
          "The dashed curve shows g. Plot your table points to draw f as a solid curve.",
      },
    },
  },
];
