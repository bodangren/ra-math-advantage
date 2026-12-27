import type { Lesson11Example, Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";

type Point = { x: number; y: number };

const point = (x: number, y: number): Point => ({ x, y });
const field = (id: string, label: string, answer: string | number | string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});
const numberField = (id: string, label: string, answer: number) => ({ id, label, answer });

const reciprocalPoints = [
  point(-1, 13 / 7),
  point(0, 9 / 5),
  point(1, 5 / 3),
  point(2, 1),
  point(3, 3),
  point(4, 7 / 3),
  point(5, 11 / 5),
  point(6, 15 / 7),
];
const reciprocalFunctionPoints = [
  point(-1, -0.5),
  point(0, -1),
  point(0.5, -2),
  point(0.75, -4),
  point(1.25, 4),
  point(1.5, 2),
  point(2, 1),
  point(3, 0.5),
];
const shiftedReciprocalPoints = [
  point(-2, 4.5),
  point(-1, 5),
  point(-0.5, 6),
  point(-0.25, 8),
  point(0.25, 0),
  point(0.5, 2),
  point(1, 3),
  point(2, 3.5),
];
const currentPoints = [
  point(-30, -11 / 3),
  point(-20, -11 / 2),
  point(-10, -11),
  point(10, 11),
  point(20, 11 / 2),
  point(30, 11 / 3),
];
const flightPoints = [point(3, 800), point(4, 400), point(6, 200), point(10, 100)];
const computerCostPoints = [
  point(1, 5435),
  point(2, 2935),
  point(4, 1685),
  point(5, 1435),
  point(10, 935),
  point(20, 685),
];

const reciprocalGraph = (
  domain: [number, number],
  range: [number, number],
  fieldId: string,
  vertical: string,
  horizontal: string,
  expectedPoints?: { x: number; y: number }[],
): NonNullable<Lesson11Practice["graph"]> => ({
  domain,
  range,
  axisLabels: ["x", "y"],
  rationalFunctions: [{ fieldId }],
  rationalAsymptotes: [
    { fieldId: vertical, orientation: "vertical" },
    { fieldId: horizontal, orientation: "horizontal" },
  ],
  ...(expectedPoints ? { coordinateEntry: true } : {}),
  ...(expectedPoints ? { expectedPoints } : {}),
});

export const lesson73ReciprocalLearn = String.raw`## Graphing Reciprocal Functions

The parent reciprocal function is $f(x)=1/x$. Its graph has two branches.

For a transformed reciprocal function, use

$$g(x)=\frac{a}{x-h}+k,\qquad a\ne0.$$

The denominator is zero when $x=h$. The constant numerator is nonzero, so this value creates a vertical asymptote. The horizontal asymptote is $y=k$. The domain excludes $h$, and the range excludes $k$.

Calculate at least two points on each side of $x=h$. Draw a separate branch on each side. In this family each branch approaches its asymptotes. Other rational functions can cross a horizontal asymptote or have a removable hole.`;

export const lesson73Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Limitations on the Domains of Reciprocal Functions",
    worked: String.raw`Find the excluded value for each reciprocal function. Set each denominator equal to zero.

### Part a. $g(x)=\frac{6}{x}$

#### Step 1. Set the denominator equal to zero.

$$x=0$$

#### Step 2. State the excluded value.

The function is undefined at $x=0$.

### Part b. $g(x)=\frac{2}{x-7}$

#### Step 3. Set the denominator equal to zero.

$$x-7=0$$

#### Step 4. Solve for $x$.

$$x=7$$

The function is undefined at $x=7$.

### Part c. $g(x)=\frac{-5}{3x+4}$

#### Step 5. Set the denominator equal to zero.

$$3x+4=0$$

#### Step 6. Solve for $x$.

$$3x=-4\qquad x=-\frac43$$

The function is undefined at $x=-\frac43$.`,
    guided: {
      prompt: String.raw`Use Worksheet #1, #2, and #5. For each reciprocal function, set the denominator equal to zero and enter the excluded value.

#1 $f(x)=\frac{5}{x}$

#2 $g(x)=\frac{-2}{x+2}$

#5 $f(x)=\frac{5}{2x+3}$`,
      fields: [
        field(
          "guided-1-excluded",
          "#1 excluded value of x",
          0,
          "Set the original denominator equal to zero.",
        ),
        numberField("guided-2-excluded", "#2 excluded value of x", -2),
        numberField("guided-5-excluded", "#5 excluded value of x", -1.5),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #4, #3, and #6. For each reciprocal function, set the denominator equal to zero and enter the excluded value.

#4 $g(x)=\frac{5}{-6x}$

#3 $f(x)=\frac{10}{x-3}$

#6 $g(x)=\frac{5}{7x-9}$`,
      fields: [
        numberField("independent-4-excluded", "#4 excluded value of x", 0),
        numberField("independent-3-excluded", "#3 excluded value of x", 3),
        numberField("independent-6-excluded", "#6 excluded value of x", 9 / 7),
      ],
    },
  },
  {
    number: 2,
    title: "Graph a Reciprocal Function by Using a Table",
    worked: String.raw`Analyze $g(x)=\frac{1}{2x-5}+2$.

### Part A. Find the asymptotes, domain, and range.

#### Step 1. Find the vertical asymptote.

Set the denominator equal to zero:

$$2x-5=0\qquad x=\frac52$$

The vertical asymptote is $x=\frac52$. The domain is $x\ne\frac52$.

#### Step 2. Find the horizontal asymptote.

The function has the form $\frac{1}{2x-5}+2$. The horizontal asymptote is $y=2$. The range is $y\ne2$.

#### Step 3. Make a table and graph both branches.

Use values on each side of $x=\frac52$.

| $x$ | $g(x)$ |
| ---: | ---: |
| $-1$ | $13/7$ |
| $0$ | $9/5$ |
| $1$ | $5/3$ |
| $2$ | $1$ |
| $3$ | $3$ |
| $4$ | $7/3$ |
| $5$ | $11/5$ |
| $6$ | $15/7$ |

Plot the points. Draw a separate smooth curve on each side of the vertical asymptote. The branches approach the asymptotes.

#### Step 4. Find the intercepts.

Set $g(x)=0$ to find the $x$-intercept:

$$-2=\frac{1}{2x-5}$$

$$-4x+10=1\qquad x=\frac94$$

The $x$-intercept is $\left(\frac94,0\right)=(2.25,0)$. Substitute $x=0$ to find the $y$-intercept:

$$g(0)=\frac{1}{-5}+2=1.8$$

The $y$-intercept is $(0,1.8)$.`,
    workedGraph: {
      domain: [-1, 6],
      range: [-2, 5],
      axisLabels: ["x", "g(x)"],
      points: [...reciprocalPoints, { x: 9 / 4, y: 0, label: true }],
      functions: [
        { expression: "1/(2*x-5)+2", label: "g(x)", color: "#12665a", samplingBounds: [-1, 2.5] },
        { expression: "1/(2*x-5)+2", label: "g(x)", color: "#12665a", samplingBounds: [2.5, 6] },
        {
          expression: "2.5",
          label: "Vertical asymptote x=2.5",
          orientation: "horizontal",
          color: "#64748b",
          dashed: true,
        },
        { expression: "2", label: "Horizontal asymptote y=2", color: "#64748b", dashed: true },
      ],
      instruction:
        "The graph has two branches. They approach x=2.5 and y=2. The branches do not cross either asymptote.",
    },
    guided: {
      prompt: String.raw`Use Worksheet #7. Analyze $f(x)=\frac{1}{x-1}$. Find both asymptotes, the domain and range, and the intercepts. The table has the x values. Enter each y value. Then graph all points on both branches and enter the function and asymptotes. The graph uses $x$ for the input and $y$ for the output.`,
      fields: [
        field(
          "guided-7-function",
          "#7 reciprocal function for the graph",
          "1/(x-1)",
          "Use the given rule. The graph input is x.",
        ),
        field("guided-7-vertical-asymptote", "#7 vertical asymptote", "x=1"),
        field("guided-7-horizontal-asymptote", "#7 horizontal asymptote", "y=0"),
        field("guided-7-domain", "#7 domain", [
          "x≠1",
          "x!=1",
          "(-infinity,1)U(1,infinity)",
          "(-∞,1)∪(1,∞)",
        ]),
        field("guided-7-range", "#7 range", [
          "y≠0",
          "y!=0",
          "(-infinity,0)U(0,infinity)",
          "(-∞,0)∪(0,∞)",
        ]),
        field(
          "guided-7-x-intercept",
          "#7 x-intercept",
          "none",
          "A reciprocal function with a nonzero numerator does not cross y=0.",
        ),
        numberField("guided-7-y-intercept", "#7 y-intercept value", -1),
        ...reciprocalFunctionPoints.map(({ x, y }) =>
          numberField(`guided-7-table-${String(x).replace(".", "-")}`, `#7 table value f(${x})`, y),
        ),
      ],
      graph: {
        domain: [-3, 4],
        range: [-5, 5],
        axisLabels: ["x", "f(x)"],
        discretePoints: true,
        coordinateEntry: true,
        expectedPoints: reciprocalFunctionPoints,
        rationalFunctions: [{ fieldId: "guided-7-function" }],
        rationalAsymptotes: [
          { fieldId: "guided-7-vertical-asymptote", orientation: "vertical" },
          { fieldId: "guided-7-horizontal-asymptote", orientation: "horizontal" },
        ],
        instruction:
          "Plot the table points on both branches. Enter the function and draw both asymptotes.",
      },
      table: {
        rows: reciprocalFunctionPoints.map(({ x }) => ({
          input: String(x),
          fieldId: `guided-7-table-${String(x).replace(".", "-")}`,
        })),
      },
    },
    independent: {
      prompt: String.raw`Use Worksheet #8. Analyze $f(x)=-\frac1x+4$. Find both asymptotes, the domain and range, and the intercepts. The table has the x values. Enter each y value. Then graph all points on both branches and enter the function and asymptotes. The graph uses $x$ for the input and $y$ for the output.`,
      fields: [
        field("independent-8-function", "#8 reciprocal function for the graph", "-1/x+4"),
        field("independent-8-vertical-asymptote", "#8 vertical asymptote", "x=0"),
        field("independent-8-horizontal-asymptote", "#8 horizontal asymptote", "y=4"),
        field("independent-8-domain", "#8 domain", [
          "x≠0",
          "x!=0",
          "(-infinity,0)U(0,infinity)",
          "(-∞,0)∪(0,∞)",
        ]),
        field("independent-8-range", "#8 range", [
          "y≠4",
          "y!=4",
          "(-infinity,4)U(4,infinity)",
          "(-∞,4)∪(4,∞)",
        ]),
        numberField("independent-8-x-intercept", "#8 x-intercept value", 0.25),
        field("independent-8-y-intercept", "#8 y-intercept", "none"),
        ...shiftedReciprocalPoints.map(({ x, y }) =>
          numberField(
            `independent-8-table-${String(x).replace(".", "-")}`,
            `#8 table value f(${x})`,
            y,
          ),
        ),
      ],
      graph: {
        domain: [-3, 3],
        range: [-2, 10],
        axisLabels: ["x", "f(x)"],
        discretePoints: true,
        coordinateEntry: true,
        expectedPoints: shiftedReciprocalPoints,
        rationalFunctions: [{ fieldId: "independent-8-function" }],
        rationalAsymptotes: [
          { fieldId: "independent-8-vertical-asymptote", orientation: "vertical" },
          { fieldId: "independent-8-horizontal-asymptote", orientation: "horizontal" },
        ],
        instruction:
          "Plot the table points on both branches. Enter the function and draw both asymptotes.",
      },
      table: {
        rows: shiftedReciprocalPoints.map(({ x }) => ({
          input: String(x),
          fieldId: `independent-8-table-${String(x).replace(".", "-")}`,
        })),
      },
    },
  },
  {
    number: 3,
    title: "Analyze a Reciprocal Function",
    worked: String.raw`Ohm's law gives electrical current $I=\frac{V}{R}$, where $I$ is current in amperes, $V$ is voltage in volts, and $R$ is resistance in ohms. Analyze a curling iron that uses 110 volts.

### Part A. Write the function and graph the reciprocal branches.

#### Step 1. Substitute the voltage.

$$I(R)=\frac{110}{R}$$

#### Step 2. Make a table.

| Resistance $R$ in ohms | Current $I$ in amperes |
| ---: | ---: |
| $-30$ | $-11/3$ |
| $-20$ | $-11/2$ |
| $-10$ | $-11$ |
| $10$ | $11$ |
| $20$ | $11/2$ |
| $30$ | $11/3$ |

Plot the points and connect each branch with a smooth curve. The graph has a vertical asymptote at $R=0$ and a horizontal asymptote at $I=0$.

#### Step 3. Analyze the key features.

The domain is $R\ne0$. The range is $I\ne0$. There are no intercepts. Current is positive when $R>0$ and negative when $R<0$. The graph is symmetric about the origin. As $R\to-\infty$ or $R\to\infty$, $I\to0$.

#### Step 4. Use the physical domain.

Resistance is positive for this passive circuit. The physical model uses $R>0$ and $I>0$. Use the positive branch to describe the curling iron.`,
    workedGraph: {
      domain: [-40, 40],
      range: [-80, 80],
      axisLabels: ["Resistance R (ohms)", "Current I (amperes)"],
      points: currentPoints,
      functions: [
        { expression: "110/x", label: "I=110/R", color: "#12665a", samplingBounds: [-40, 0] },
        { expression: "110/x", label: "I=110/R", color: "#12665a", samplingBounds: [0, 40] },
        {
          expression: "0",
          label: "Vertical asymptote R=0",
          orientation: "horizontal",
          color: "#64748b",
          dashed: true,
        },
        { expression: "0", label: "Horizontal asymptote I=0", color: "#64748b", dashed: true },
      ],
      instruction:
        "The graph has separate branches for R<0 and R>0. The vertical asymptote is R=0; the horizontal asymptote is I=0.",
    },
    guided: {
      prompt: String.raw`Use Worksheet #11. An 800-mile flight is delayed for two hours. Let $t=0$ be the scheduled departure time. The plane's travel time at time $t$ is $t-2$ hours. Write the average-speed function, graph only its physical branch, and analyze its key features. The table has the t values. Enter each matching average speed.`,
      fields: [
        field(
          "guided-11-function",
          "#11 average-speed function",
          "800/(t-2)",
          "Use distance divided by the flight time t−2.",
        ),
        field("guided-11-vertical-asymptote", "#11 vertical asymptote", "t=2"),
        field("guided-11-horizontal-asymptote", "#11 horizontal asymptote", "r=0"),
        field("guided-11-domain", "#11 physical domain", ["t>2", "2<t", "(2,∞)"]),
        field("guided-11-range", "#11 physical range", ["r>0", "0<r", "(0,∞)"]),
        field("guided-11-intercepts", "#11 intercepts", ["none", "no intercepts"]),
        numberField("guided-11-limit", "#11 speed approached for large t, in mi/h", 0),
        ...flightPoints.map(({ x, y }) =>
          numberField(`guided-11-table-${x}`, `#11 average speed at t=${x} h (mi/h)`, y),
        ),
      ],
      graph: {
        domain: [2, 12],
        range: [0, 1000],
        axisLabels: ["Time t (hours)", "Average speed r (mi/h)"],
        discretePoints: true,
        coordinateEntry: true,
        expectedPoints: flightPoints,
        rationalFunctions: [{ fieldId: "guided-11-function", variable: "t" }],
        rationalAsymptotes: [
          { fieldId: "guided-11-vertical-asymptote", orientation: "vertical", axis: "t" },
          { fieldId: "guided-11-horizontal-asymptote", orientation: "horizontal", axis: "r" },
        ],
        instruction: "Plot the physical branch only, for t>2. Do not plot a branch for t<2.",
      },
      table: {
        rows: flightPoints.map(({ x }) => ({ input: String(x), fieldId: `guided-11-table-${x}` })),
      },
    },
    independent: {
      prompt: String.raw`Use Worksheet #12. A company pays 5,000 dollars in rent and overhead and 435 dollars for parts for each computer. Let $n$ be the number of computers and $C$ be the average cost per computer. Write the average-cost function. The table has positive integer values of n. Enter each matching average cost. Plot only the discrete observations. Then analyze the function's features in context.`,
      fields: [
        field("independent-12-function", "#12 average-cost function", "435+5000/n"),
        field(
          "independent-12-vertical-asymptote",
          "#12 vertical asymptote of the algebraic model",
          "n=0",
        ),
        field(
          "independent-12-horizontal-asymptote",
          "#12 horizontal asymptote of the algebraic model",
          "C=435",
        ),
        field("independent-12-domain", "#12 domain in context", ["positive integers", "positive integer values", "n is a positive integer", "n∈Z, n>0", "n∈ℤ, n>0", "n∈Z, n≥1", "n∈ℤ, n≥1"]),
        field("independent-12-range", "#12 cost values form a discrete set or an interval", [
          "discrete",
          "discrete set",
        ]),
        numberField("independent-12-maximum", "#12 maximum cost in context, in dollars", 5435),
        numberField("independent-12-limit", "#12 cost approached as n increases, in dollars", 435),
        field("independent-12-intercepts", "#12 intercepts in context", "none"),
        ...computerCostPoints.map(({ x, y }) =>
          numberField(`independent-12-table-${x}`, `#12 average cost at n=${x} computers ($)`, y),
        ),
      ],
      graph: {
        domain: [0, 20],
        range: [400, 6000],
        axisLabels: ["Computers n", "Average cost C ($ per computer)"],
        discretePoints: true,
        coordinateEntry: true,
        expectedPoints: computerCostPoints,
        rationalFunctions: [{ fieldId: "independent-12-function", variable: "n", plot: false }],
        rationalAsymptotes: [
          { fieldId: "independent-12-vertical-asymptote", orientation: "vertical", axis: "n" },
          { fieldId: "independent-12-horizontal-asymptote", orientation: "horizontal", axis: "C" },
        ],
        instruction:
          "Plot only the table observations. The context allows positive integer values of n.",
      },
      table: {
        rows: computerCostPoints.map(({ x }) => ({
          input: String(x),
          fieldId: `independent-12-table-${x}`,
        })),
      },
    },
  },
  {
    number: 4,
    title: "Graph a transformed reciprocal function",
    worked: String.raw`Graph $g(x)=\frac{-4}{x+1}-2$. State the domain and range.

![Reveal Example 4 graph of the parent function f(x) = 1/x and its transformed reciprocal g(x) = −4/(x+1)−2. Dashed asymptotes are x = −1 and y = −2.](/im3-73-e4-reveal-graph.png)

### Step 1. Identify the transformations.

Use $g(x)=\frac{a}{x-h}+k$ with $a\ne0$. Here, $a=-4$, $h=-1$, and $k=-2$. The negative value of $a$ reflects the parent graph across the $x$-axis. The factor $|a|=4$ stretches the graph vertically by a factor of 4. The value $h=-1$ shifts the graph left 1 unit. The value $k=-2$ shifts it down 2 units.

### Step 2. State the asymptotes.

The vertical asymptote is $x=h=-1$. The horizontal asymptote is $y=k=-2$.

### Step 3. Calculate points on the transformed graph.

$$g(-3)=\frac{-4}{-3+1}-2=0$$

$$g(-2)=\frac{-4}{-2+1}-2=2$$

$$g(0)=\frac{-4}{0+1}-2=-6$$

$$g(1)=\frac{-4}{1+1}-2=-4$$

Plot $(-3,0)$, $(-2,2)$, $(0,-6)$, and $(1,-4)$ with the asymptotes. The domain is $x\ne-1$. The range is $y\ne-2$.

### Step 4. Draw and compare the two branches.

Draw the left branch above $y=-2$ and the right branch below $y=-2$. Each branch approaches its vertical and horizontal asymptotes. Use the plotted points to position each branch. The source graph also shows the parent function for comparison.`,
    guided: {
      prompt: String.raw`Use Worksheet #14. Graph $f(x)=\frac{-1}{x+5}-6$. State the vertical and horizontal asymptotes, domain, and range. Evaluate the function at the four given inputs. Plot two points on each side of the vertical asymptote. Enter both asymptotes and graph the function.`,
      graph: reciprocalGraph(
        [-10, 2],
        [-10, 2],
        "guided-14-rule",
        "guided-14-vertical-asymptote",
        "guided-14-horizontal-asymptote",
        [
          { x: -7, y: -5.5 },
          { x: -6, y: -5 },
          { x: -4, y: -7 },
          { x: -3, y: -6.5 },
        ],
      ),
      fields: [
        field(
          "guided-14-a",
          "#14 value of a",
          -1,
          "Compare the numerator with the form a/(x−h)+k.",
        ),
        field(
          "guided-14-h",
          "#14 value of h",
          -5,
          "Use the vertical asymptote and the sign in x−h.",
        ),
        field("guided-14-k", "#14 value of k", -6, "Use the horizontal asymptote."),
        field(
          "guided-14-rule",
          "#14 function rule",
          "-1/(x+5)-6",
          "Enter the transformed parent function.",
        ),
        field("guided-14-left-far", "#14 value of f(-7)", -5.5, "Substitute −7 for x."),
        field("guided-14-left-point", "#14 value of f(-6)", -5),
        field("guided-14-right-point", "#14 value of f(-4)", -7),
        field("guided-14-right-far", "#14 value of f(-3)", -6.5),
        field("guided-14-vertical-asymptote", "#14 vertical asymptote", "x=-5"),
        field("guided-14-horizontal-asymptote", "#14 horizontal asymptote", "y=-6"),
        field("guided-14-domain", "#14 domain", [
          "x!=-5",
          "x≠-5",
          "(-infinity,-5)U(-5,infinity)",
          "(-∞,-5)∪(-5,∞)",
        ]),
        field("guided-14-range", "#14 range", [
          "y!=-6",
          "y≠-6",
          "(-infinity,-6)U(-6,infinity)",
          "(-∞,-6)∪(-6,∞)",
        ]),
      ],
    },
    independent: {
      prompt: String.raw`Use Mixed Exercise #48. Graph $h(x)=\frac{2}{x-4}-5$. State the vertical and horizontal asymptotes, domain, and range. Evaluate the function at the four given inputs. Plot two points on each side of the vertical asymptote. Enter both asymptotes and graph the function.`,
      graph: reciprocalGraph(
        [-2, 10],
        [-10, 2],
        "independent-48-rule",
        "independent-48-vertical-asymptote",
        "independent-48-horizontal-asymptote",
        [
          { x: 2, y: -6 },
          { x: 3, y: -7 },
          { x: 5, y: -3 },
          { x: 6, y: -4 },
        ],
      ),
      fields: [
        field("independent-48-a", "#48 value of a", 2),
        field("independent-48-h", "#48 value of h", 4),
        field("independent-48-k", "#48 value of k", -5),
        field("independent-48-rule", "#48 function rule", "2/(x-4)-5"),
        field("independent-48-left-far", "#48 value of h(2)", -6),
        field("independent-48-left-point", "#48 value of h(3)", -7),
        field("independent-48-right-point", "#48 value of h(5)", -3),
        field("independent-48-right-far", "#48 value of h(6)", -4),
        field("independent-48-vertical-asymptote", "#48 vertical asymptote", "x=4"),
        field("independent-48-horizontal-asymptote", "#48 horizontal asymptote", "y=-5"),
        field("independent-48-domain", "#48 domain", [
          "x!=4",
          "x≠4",
          "(-infinity,4)U(4,infinity)",
          "(-∞,4)∪(4,∞)",
        ]),
        field("independent-48-range", "#48 range", [
          "y!=-5",
          "y≠-5",
          "(-infinity,-5)U(-5,infinity)",
          "(-∞,-5)∪(-5,∞)",
        ]),
      ],
    },
  },
  {
    number: 5,
    title: "Write a reciprocal function from a graph",
    worked: String.raw`Find $a$, $h$, and $k$. Then write the reciprocal function shown in the Reveal Example 5 graph.

![Reveal Example 5 reciprocal graph with vertical asymptote x = −4, horizontal asymptote y = −2, and marked point (−3, 3).](/im3-73-e5-reveal-graph.png)

### Step 1. Read the asymptotes.

For $g(x)=\frac{a}{x-h}+k$, the vertical asymptote is $x=h$ and the horizontal asymptote is $y=k$. Therefore, $h=-4$ and $k=-2$.

### Step 2. Substitute the marked point to find $a$.

The graph contains $(-3,3)$.

$$3=\frac{a}{-3-(-4)}+(-2)$$

$$3=a-2$$

$$a=5$$

### Step 3. Write the function.

$$g(x)=\frac{5}{x+4}-2$$`,
    guided: {
      prompt: String.raw`Use Worksheet #19.

![Worksheet #19 reciprocal graph with dashed asymptotes x = −3 and y = 6 and marked point (−6, 3).](/im3-73-e5-word19-graph.png)

Identify $a$, $h$, and $k$ from the graph. Substitute the marked point into $g(x)=\frac{a}{x-h}+k$ to find $a$. Then enter the function rule and graph it to check your result.`,
      graph: reciprocalGraph([-12, 8], [-10, 14], "guided-19-rule", "guided-19-h", "guided-19-k"),
      fields: [
        field("guided-19-h", "#19 value of h", "-3", "Read the vertical asymptote."),
        field("guided-19-k", "#19 value of k", "6", "Read the horizontal asymptote."),
        field(
          "guided-19-substitution",
          "#19 value of x − h at the marked point",
          -3,
          "Subtract the horizontal shift from the point’s x-coordinate.",
        ),
        field("guided-19-subtract", "#19 value of y − k at the marked point", -3),
        field("guided-19-a", "#19 value of a", 9, "Solve the substitution equation."),
        field("guided-19-rule", "#19 function rule", "9/(x+3)+6", "Use the values of a, h, and k."),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #22.

![Worksheet #22 reciprocal graph with dashed asymptotes x = 2 and y = 2 and marked point (7, 1).](/im3-73-e5-word22-graph.png)

Identify $a$, $h$, and $k$ from the graph. Substitute the marked point into $g(x)=\frac{a}{x-h}+k$ to find $a$. Then enter the function rule and graph it to check your result.`,
      graph: reciprocalGraph(
        [-8, 12],
        [-10, 12],
        "independent-22-rule",
        "independent-22-h",
        "independent-22-k",
      ),
      fields: [
        field("independent-22-h", "#22 value of h", "2"),
        field("independent-22-k", "#22 value of k", "2"),
        field("independent-22-substitution", "#22 value of x − h at the marked point", 5),
        field("independent-22-subtract", "#22 value of y − k at the marked point", -1),
        field("independent-22-a", "#22 value of a", -5),
        field("independent-22-rule", "#22 function rule", "-5/(x-2)+2"),
      ],
    },
  },
];
