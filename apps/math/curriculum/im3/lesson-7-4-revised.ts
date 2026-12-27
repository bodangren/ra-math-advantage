import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

type Point = { x: number; y: number };

const point = (x: number, y: number): Point => ({ x, y });
const field = (
  id: string,
  label: string,
  answer: string | number | string[],
  hint?: string,
  answerFormat?: "numberSet" | "excludedX",
) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
  ...(answerFormat ? { answerFormat } : {}),
});
const numberField = (id: string, label: string, answer: number) => ({ id, label, answer });

const guided1Points = [point(-1, 1 / 12), point(0, 0), point(0.75, 27 / 128), point(1.5, 27 / 64)];
const independent1Points = [point(-4, 0), point(0, -8 / 3), point(4, 16 / 5), point(5, 27 / 8)];
const internetPoints = [point(1, 90), point(2, 60), point(4, 45), point(8, 37.5)];
const factoryPoints = [point(1, 1), point(2, 2), point(4, 2.5), point(6, 8 / 3)];
const guided3Points = [point(-1, 0), point(0, -0.25), point(2, 0.75), point(3, 0.5)];
const independent3Points = [
  point(-5, 8 / 3),
  point(-4, 7),
  point(0, -3 / 7),
  point(3, 0),
  point(4, 1 / 15),
];

const workedObliquePoints = [
  point(-7, -12),
  point(-6, -12.5),
  point(-5, -16),
  point(-3, 4),
  point(-2, 0.5),
  point(-1, 0),
  point(0, 0.25),
  point(1, 0.8),
  point(2, 1.5),
];
const guidedObliquePoints = [
  point(-6, -25),
  point(-4, -32),
  point(0, 8),
  point(4, 0),
  point(6, 0.5),
];
const independentObliquePoints = [
  point(-1, 5 / 3),
  point(0, 0),
  point(1, -9),
  point(3, 39),
  point(4, 30),
];

export const lesson74AsymptoteLearn = String.raw`## Graphing Rational Functions with Oblique Asymptotes

To find an oblique asymptote, divide the numerator by the denominator. If the numerator degree is one more than the denominator degree, the quotient is a line. The remainder term approaches zero as the input moves away from zero. The quotient line is the oblique asymptote.

### Distinguish a hole from a vertical asymptote

Factor the numerator and denominator. Record each zero of the original denominator as an excluded input.

Cancel common factors. If a denominator factor remains at an excluded input, the function has a vertical asymptote there. If cancellation removes all copies of that denominator factor, the function has a hole. Substitute the excluded input into the reduced function to find the height of the hole. Mark the point with an open circle.

A numerator zero is an intercept only if it is in the original domain.`;

export const lesson74Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Graph Rational Functions with No Horizontal Asymptote",
    worked: String.raw`Graph $f(x)=\frac{x^3}{x+\frac23}$.

### Step 1. Find the zero.

Set the numerator equal to zero.

$$x^3=0\qquad x=0$$

The zero is $x=0$. The graph crosses the $x$-axis at $(0,0)$.

### Step 2. Find the vertical asymptote.

Set the denominator equal to zero.

$$x+\frac23=0\qquad x=-\frac23$$

The vertical asymptote is $x=-\frac23$. The domain excludes $x=-\frac23$.

### Step 3. Check for a horizontal asymptote.

The numerator has degree 3. The denominator has degree 1. The numerator degree is greater, so the function has no horizontal asymptote.

### Step 4. Make a table and graph both branches.

| $x$ | $f(x)$ |
| ---: | ---: |
| $-2$ | $6$ |
| $-1$ | $3$ |
| $0$ | $0$ |
| $1$ | $\frac35$ |
| $2$ | $3$ |

Plot the points. Draw the vertical asymptote. The points at $x=-2$ and $x=-1$ lie on the left branch. The points at $x=0$, $x=1$, and $x=2$ lie on the right branch.

![Reveal Example 1 table and graph for f(x)=x³/(x+2/3). The graph shows the vertical asymptote x=−2/3 and points from the table.](/im3-74-reveal-e1-graph.png)`,
    guided: {
      prompt: String.raw`Use Worksheet #2. Graph $f(x)=\frac{x^3}{8x-4}$. Find the zero, the vertical asymptote, and the domain. Compare the degrees to decide if the function has a horizontal asymptote. The table gives four inputs. Enter each function value. Plot all 4 table points on the two branches. Enter the vertical asymptote and graph the function.`,
      fields: [
        field("guided-2-function", "#2 function rule for the graph", "x^3/(8x-4)"),
        field(
          "guided-2-zero",
          "#2 zero",
          0,
          "Set the numerator to zero. Check that the original denominator stays nonzero.",
        ),
        field("guided-2-vertical-asymptote", "#2 vertical asymptote", "x=1/2"),
        field("guided-2-domain", "#2 algebraic domain", ["x!=1/2", "x≠1/2", "x≠0.5", "x!=0.5","(-∞,1/2)∪(1/2,∞)","(-∞,1/2)U(1/2,∞)","(-∞,0.5)∪(0.5,∞)","(-∞,0.5)U(0.5,∞)"]),
        numberField("guided-2-numerator-degree", "#2 degree of the numerator", 3),
        numberField("guided-2-denominator-degree", "#2 degree of the denominator", 1),
        field("guided-2-horizontal-asymptote", "#2 horizontal asymptote", [
          "none",
          "no horizontal asymptote",
        ]),
        numberField("guided-2-table-m1", "#2 value of f(-1)", 1 / 12),
        numberField("guided-2-table-0", "#2 value of f(0)", 0),
        numberField("guided-2-table-075", "#2 value of f(0.75)", 27 / 128),
        numberField("guided-2-table-15", "#2 value of f(1.5)", 27 / 64),
      ],
      graph: {
        domain: [-2, 3],
        range: [-10, 10],
        axisLabels: ["x", "f(x)"],
        coordinateEntry: true,
        expectedPoints: guided1Points,
        rationalFunctions: [{ fieldId: "guided-2-function" }],
        rationalAsymptotes: [{ fieldId: "guided-2-vertical-asymptote", orientation: "vertical" }],
        instruction:
          "Plot all 4 table points on the two branches. Draw the vertical asymptote.",
      },
      table: {
        rows: [
          { input: "-1", fieldId: "guided-2-table-m1" },
          { input: "0", fieldId: "guided-2-table-0" },
          { input: "0.75", fieldId: "guided-2-table-075" },
          { input: "1.5", fieldId: "guided-2-table-15" },
        ],
      },
    },
    independent: {
      prompt: String.raw`Use Worksheet #4. Graph $f(x)=\frac{x^3+64}{16x-24}$. Find every real zero, the vertical asymptote, and the algebraic domain. Compare the degrees to decide if the function has a horizontal asymptote. Enter the table values. Plot all 4 table points on the two branches.`,
      fields: [
        field("independent-4-function", "#4 function rule for the graph", "(x^3+64)/(16x-24)"),
        field("independent-4-zero", "#4 real zero", -4),
        field("independent-4-vertical-asymptote", "#4 vertical asymptote", "x=3/2"),
        field("independent-4-domain", "#4 algebraic domain", ["x!=3/2", "x≠3/2", "x≠1.5", "x!=1.5","(-∞,3/2)∪(3/2,∞)","(-∞,3/2)U(3/2,∞)","(-∞,1.5)∪(1.5,∞)","(-∞,1.5)U(1.5,∞)"]),
        numberField("independent-4-numerator-degree", "#4 degree of the numerator", 3),
        numberField("independent-4-denominator-degree", "#4 degree of the denominator", 1),
        field("independent-4-horizontal-asymptote", "#4 horizontal asymptote", [
          "none",
          "no horizontal asymptote",
        ]),
        numberField("independent-4-table-m4", "#4 value of f(-4)", 0),
        numberField("independent-4-table-0", "#4 value of f(0)", -8 / 3),
        numberField("independent-4-table-4", "#4 value of f(4)", 16 / 5),
        numberField("independent-4-table-5", "#4 value of f(5)", 27 / 8),
      ],
      graph: {
        domain: [-8, 10],
        range: [-20, 15],
        axisLabels: ["x", "f(x)"],
        coordinateEntry: true,
        expectedPoints: independent1Points,
        rationalFunctions: [{ fieldId: "independent-4-function" }],
        rationalAsymptotes: [
          { fieldId: "independent-4-vertical-asymptote", orientation: "vertical" },
        ],
        instruction:
          "Plot all 4 table points on the two branches. Draw the vertical asymptote.",
      },
      table: {
        rows: [
          { input: "-4", fieldId: "independent-4-table-m4" },
          { input: "0", fieldId: "independent-4-table-0" },
          { input: "4", fieldId: "independent-4-table-4" },
          { input: "5", fieldId: "independent-4-table-5" },
        ],
      },
    },
  },
  {
    number: 2,
    title: "Graph Rational Functions in Context",
    worked: String.raw`This historical textbook example uses Young's Rule as an algebraic model. The formula is $y=\frac{Ax}{x+12}$, where $A$ is the adult dosage in milligrams and $x$ is the child's age in years. Use an adult dosage of $200$ mg.

### Step 1. Write the function.

Substitute $A=200$.

$$f(x)=\frac{200x}{x+12}$$

### Step 2. Find the algebraic domain and range.

Set the denominator equal to zero.

$$x+12=0\qquad x=-12$$

The algebraic domain excludes $x=-12$. The horizontal asymptote is $y=200$, so the algebraic range excludes $y=200$.

### Step 3. State the physical domain.

Age cannot be negative. The physical domain is $x\ge0$. The physical range is $0\le f(x)<200$ mg. The negative branch and the vertical asymptote are part of the algebraic graph. They do not describe a child's age.

### Step 4. Find the intercepts and evaluate the function at age 12.

The numerator is zero at $x=0$. The graph has both intercepts at $(0,0)$. At $x=12$, the graph gives a value near $100$. Verify that value by substitution.

$$f(12)=\frac{200(12)}{12+12}=\frac{2400}{24}=100$$

The model gives $100$ mg at $x=12$. In the full algebraic graph, $f(x)$ approaches $200$ mg as $x$ tends to positive or negative infinity.

![Reveal Example 2 graph of the algebraic model y=200x/(x+12). The physical domain is x≥0.](/im3-74-reveal-e2-graph.png)`,
    guided: {
      prompt: String.raw`Use Worksheet #5. An internet provider charges 60 dollars to install service and 30 dollars per month. The average monthly cost after $x$ months is $f(x)=\frac{60+30x}{x}$. Find the x-intercept, the y-intercept, and the end behavior of the algebraic model as $x$ approaches positive and negative infinity. State its algebraic domain and its physical domain. Graph only positive integer month values. Enter the table values and plot those discrete points. Find the average monthly cost after 8 months.`,
      fields: [
        field(
          "guided-5-function",
          "#5 average-cost function",
          "(60+30x)/x",
          "Divide the total cost by the number of months.",
        ),
        field("guided-5-algebraic-domain", "#5 algebraic domain", ["x!=0", "x≠0","(-∞,0)∪(0,∞)","(-∞,0)U(0,∞)"]),
        field("guided-5-physical-domain", "#5 physical domain", [
          "positive integers",
          "positive integer values",
          "x is a positive integer",
          "x∈Z, x>0",
          "x∈ℤ, x>0",
          "x∈ℤ, x≥1",
          "x∈Z, x≥1",
        ]),
        field("guided-5-vertical-asymptote", "#5 vertical asymptote of the algebraic model", "x=0"),
        field(
          "guided-5-horizontal-asymptote",
          "#5 horizontal asymptote of the algebraic model",
          "y=30",
        ),
        field("guided-5-x-intercept", "#5 algebraic x-intercept", -2),
        field("guided-5-y-intercept", "#5 y-intercept", ["none", "no y-intercept"]),
        numberField("guided-5-end-behavior-left", "#5 limit as x decreases without bound", 30),
        numberField("guided-5-end-behavior-right", "#5 limit as x increases without bound", 30),
        numberField("guided-5-table-1", "#5 average cost at 1 month ($/month)", 90),
        numberField("guided-5-table-2", "#5 average cost at 2 months ($/month)", 60),
        numberField("guided-5-table-4", "#5 average cost at 4 months ($/month)", 45),
        numberField("guided-5-table-8", "#5 average cost at 8 months ($/month)", 37.5),
        numberField("guided-5-at-8", "#5 average monthly cost after 8 months ($/month)", 37.5),
      ],
      graph: {
        domain: [0, 8],
        range: [25, 100],
        axisLabels: ["Months x", "Average monthly cost f(x) ($/month)"],
        discretePoints: true,
        coordinateEntry: true,
        expectedPoints: internetPoints,
        rationalFunctions: [{ fieldId: "guided-5-function", plot: false }],
        rationalAsymptotes: [
          { fieldId: "guided-5-vertical-asymptote", orientation: "vertical" },
          { fieldId: "guided-5-horizontal-asymptote", orientation: "horizontal" },
        ],
        instruction: "Plot only the four positive-integer observations. Do not connect the points.",
      },
      table: {
        rows: [
          { input: "1", fieldId: "guided-5-table-1" },
          { input: "2", fieldId: "guided-5-table-2" },
          { input: "4", fieldId: "guided-5-table-4" },
          { input: "8", fieldId: "guided-5-table-8" },
        ],
      },
    },
    independent: {
      prompt: String.raw`Use Worksheet #7. The cost function is $f(x)=\frac{18x-12}{6x}$, where $x$ is the number of parts made. Find the algebraic zero, y-intercept, end behavior, and algebraic domain. State the physical domain. Graph only positive integer part counts. Enter the table values. Then find the model cost at six parts, in cents.`,
      fields: [
        field("independent-7-function", "#7 cost function", "(18x-12)/(6x)"),
        field("independent-7-algebraic-domain", "#7 algebraic domain", ["x!=0", "x≠0","(-∞,0)∪(0,∞)","(-∞,0)U(0,∞)"]),
        field("independent-7-physical-domain", "#7 physical domain", [
          "positive integers",
          "positive integer values",
          "x is a positive integer",
          "x∈Z, x>0",
          "x∈ℤ, x>0",
          "x∈ℤ, x≥1",
          "x∈Z, x≥1",
        ]),
        numberField("independent-7-zero", "#7 algebraic zero", 2 / 3),
        field("independent-7-y-intercept", "#7 y-intercept", ["none", "no y-intercept"]),
        field(
          "independent-7-vertical-asymptote",
          "#7 vertical asymptote of the algebraic model",
          "x=0",
        ),
        field("independent-7-horizontal-asymptote", "#7 horizontal asymptote", "y=3"),
        numberField("independent-7-end-behavior-left", "#7 limit as x decreases without bound", 3),
        numberField("independent-7-end-behavior-right", "#7 limit as x increases without bound", 3),
        numberField("independent-7-table-1", "#7 cost at 1 part (cents per part)", 1),
        numberField("independent-7-table-2", "#7 cost at 2 parts (cents per part)", 2),
        numberField("independent-7-table-4", "#7 cost at 4 parts (cents per part)", 2.5),
        numberField("independent-7-table-6", "#7 cost at 6 parts (cents per part)", 8 / 3),
        numberField("independent-7-at-6", "#7 model cost at 6 parts (cents per part)", 8 / 3),
      ],
      graph: {
        domain: [0, 6],
        range: [0, 3.5],
        axisLabels: ["Parts x", "Cost f(x) (cents per part)"],
        discretePoints: true,
        coordinateEntry: true,
        expectedPoints: factoryPoints,
        rationalFunctions: [{ fieldId: "independent-7-function", plot: false }],
        rationalAsymptotes: [
          { fieldId: "independent-7-vertical-asymptote", orientation: "vertical" },
          { fieldId: "independent-7-horizontal-asymptote", orientation: "horizontal" },
        ],
        instruction: "Plot only the four positive-integer observations. Do not connect the points.",
      },
      table: {
        rows: [
          { input: "1", fieldId: "independent-7-table-1" },
          { input: "2", fieldId: "independent-7-table-2" },
          { input: "4", fieldId: "independent-7-table-4" },
          { input: "6", fieldId: "independent-7-table-6" },
        ],
      },
    },
  },
  {
    number: 3,
    title: "Compare Rational Functions",
    worked: String.raw`Graph $g(x)=\frac{x-2}{2x+2}$ and compare it with $h(x)$ in the Reveal graph.

### Step 1. Find the zero and the y-intercept of $g$.

Set the numerator equal to zero.

$$x-2=0\qquad x=2$$

The zero is $x=2$. Substitute $x=0$ to find the y-intercept.

$$g(0)=\frac{0-2}{2(0)+2}=-1$$

The y-intercept of $g$ is $(0,-1)$.

### Step 2. Find the asymptotes of $g$.

Set the denominator equal to zero to find the vertical asymptote.

$$2x+2=0\qquad x=-1$$

The vertical asymptote is $x=-1$. The numerator and denominator have the same degree. The horizontal asymptote is $y=\frac12$.

### Step 3. Compare the y-intercepts and asymptotes.

The graph shows that $h$ has a y-intercept near $(0,-2)$. Since $-1>-2$, $g$ has the greater y-intercept. The graph shows a vertical asymptote at $x=1$ and a horizontal asymptote at $y=1$ for $h$. The vertical asymptote of $g$ is left of the vertical asymptote of $h$. The horizontal asymptote of $g$ is below the horizontal asymptote of $h$.

![Reveal Example 3 graph of h(x). Its y-intercept is approximately (0,−2).](/im3-74-reveal-e3-h.png)`,
    workedGraph: {
      domain: [-6, 6],
      range: [-8, 8],
      axisLabels: ["x", "y"],
      points: [point(-3, 1.25), point(-2, 2), point(0, -1), point(1, -0.25), point(2, 0)],
      functions: [
        {
          expression: "(x-2)/(2*x+2)",
          label: "g(x)",
          color: "#12665a",
          samplingBounds: [-6, -1.05],
        },
        {
          expression: "(x-2)/(2*x+2)",
          label: "g(x)",
          color: "#12665a",
          samplingBounds: [-0.95, 6],
        },
        {
          expression: "-1",
          label: "Vertical asymptote x=-1",
          color: "#64748b",
          dashed: true,
          orientation: "horizontal",
        },
        { expression: "0.5", label: "Horizontal asymptote y=1/2", color: "#64748b", dashed: true },
      ],
      instruction: "The graph of g has vertical asymptote x=-1 and horizontal asymptote y=1/2.",
    },
    workedAfterGraph: "Compare the plotted graph of g with the Reveal graph of h above.",
    guided: {
      prompt: String.raw`Use Worksheet #9. Graph $h(x)=\frac{x+1}{4x-4}$. The diagram shows $j(x)$. Find the zero, y-intercept, vertical asymptote, and horizontal asymptote of $h$. Enter each function value. Plot all 4 table points on the two branches. Compare the y-intercepts. Then state which function has the leftmost vertical asymptote and which function has the higher horizontal asymptote. Use the graph to compare positions. Give the relative positions of the asymptotes.

![Worksheet #9 comparison graph of j(x). Use its curve and asymptotes to compare it with h(x).](/im3-74-worksheet9-comparison.png)`,
      fields: [
        field("guided-9-function", "#9 function rule for the graph", "(x+1)/(4x-4)"),
        field("guided-9-zero", "#9 zero of h", -1),
        field(
          "guided-9-y-intercept",
          "#9 y-intercept of h",
          ["-1/4", "-0.25"],
          "Set x to zero to find the y-intercept.",
        ),
        field("guided-9-vertical-asymptote", "#9 vertical asymptote of h", "x=1"),
        field("guided-9-horizontal-asymptote", "#9 horizontal asymptote of h", "y=1/4"),
        field("guided-9-greater-y-intercept", "Which function has the greater y-intercept?", [
          "h",
          "h(x)",
        ]),
        field("guided-9-leftmost-vertical", "Which function has the leftmost vertical asymptote?", [
          "j",
          "j(x)",
        ]),
        field("guided-9-higher-horizontal", "Which function has the higher horizontal asymptote?", [
          "j",
          "j(x)",
        ]),
        numberField("guided-9-table-m1", "#9 value of h(-1)", 0),
        numberField("guided-9-table-0", "#9 value of h(0)", -0.25),
        numberField("guided-9-table-2", "#9 value of h(2)", 0.75),
        numberField("guided-9-table-3", "#9 value of h(3)", 0.5),
      ],
      graph: {
        domain: [-5, 5],
        range: [-6, 6],
        axisLabels: ["x", "h(x)"],
        coordinateEntry: true,
        expectedPoints: guided3Points,
        rationalFunctions: [{ fieldId: "guided-9-function" }],
        rationalAsymptotes: [
          { fieldId: "guided-9-vertical-asymptote", orientation: "vertical" },
          { fieldId: "guided-9-horizontal-asymptote", orientation: "horizontal" },
        ],
        instruction:
          "Plot all 4 table points on the two branches. Enter both asymptotes and graph h(x).",
      },
      table: {
        rows: [
          { input: "-1", fieldId: "guided-9-table-m1" },
          { input: "0", fieldId: "guided-9-table-0" },
          { input: "2", fieldId: "guided-9-table-2" },
          { input: "3", fieldId: "guided-9-table-3" },
        ],
      },
    },
    independent: {
      prompt: String.raw`Use Worksheet #10. Graph $f(x)=\frac{x-3}{2x+7}$. The diagram shows $g(x)$. Use $y\approx0.4$ for its horizontal asymptote. Find the zero, y-intercept, vertical asymptote, and horizontal asymptote of $f$. Enter each function value. Plot all 5 table points on the two branches. Compare the y-intercepts. Then state which function has the leftmost vertical asymptote and which function has the higher horizontal asymptote. Use the graph to compare positions. Give the relative positions of the asymptotes.

![Worksheet #10 comparison graph of g(x). Use its curve and asymptotes to compare it with f(x).](/im3-74-worksheet10-comparison.png)`,
      fields: [
        field("independent-10-function", "#10 function rule for the graph", "(x-3)/(2x+7)"),
        field("independent-10-zero", "#10 zero of f", 3),
        field("independent-10-y-intercept", "#10 y-intercept of f", [
          "-3/7",
          "-0.42857142857142855",
        ]),
        field("independent-10-vertical-asymptote", "#10 vertical asymptote of f", "x=-7/2"),
        field("independent-10-horizontal-asymptote", "#10 horizontal asymptote of f", "y=1/2"),
        field("independent-10-greater-y-intercept", "Which function has the greater y-intercept?", [
          "f",
          "f(x)",
        ]),
        field(
          "independent-10-leftmost-vertical",
          "Which function has the leftmost vertical asymptote?",
          ["f", "f(x)"],
        ),
        field(
          "independent-10-higher-horizontal",
          "Which function has the higher horizontal asymptote?",
          ["f", "f(x)"],
        ),
        numberField("independent-10-table-m5", "#10 value of f(-5)", 8 / 3),
        numberField("independent-10-table-m4", "#10 value of f(-4)", 7),
        numberField("independent-10-table-0", "#10 value of f(0)", -3 / 7),
        numberField("independent-10-table-3", "#10 value of f(3)", 0),
        numberField("independent-10-table-4", "#10 value of f(4)", 1 / 15),
      ],
      graph: {
        domain: [-8, 8],
        range: [-10, 10],
        axisLabels: ["x", "f(x)"],
        coordinateEntry: true,
        expectedPoints: independent3Points,
        rationalFunctions: [{ fieldId: "independent-10-function" }],
        rationalAsymptotes: [
          { fieldId: "independent-10-vertical-asymptote", orientation: "vertical" },
          { fieldId: "independent-10-horizontal-asymptote", orientation: "horizontal" },
        ],
        instruction:
          "Plot all 5 table points on the two branches. Enter both asymptotes and graph f(x).",
      },
      table: {
        rows: [
          { input: "-5", fieldId: "independent-10-table-m5" },
          { input: "-4", fieldId: "independent-10-table-m4" },
          { input: "0", fieldId: "independent-10-table-0" },
          { input: "3", fieldId: "independent-10-table-3" },
          { input: "4", fieldId: "independent-10-table-4" },
        ],
      },
    },
  },
  {
    number: 4,
    title: "Graph with Oblique Asymptotes",
    worked: String.raw`Analyze and graph $f(x)=\frac{x^2+2x+1}{x+4}$.

### Step 1. Find the zeros.

Set the numerator equal to zero and factor it.

$$x^2+2x+1=0$$

$$ (x+1)^2=0\qquad x=-1$$

The function has a zero at $x=-1$.

### Step 2. Find the vertical asymptote.

Set the denominator equal to zero.

$$x+4=0\qquad x=-4$$

The vertical asymptote is $x=-4$. The original function is undefined at $x=-4$.

### Step 3. Determine whether the function has a horizontal or oblique asymptote.

The numerator degree is 2. The denominator degree is 1. The degree difference is 1, so the function has an oblique asymptote.

### Step 4. Divide the numerator by the denominator.

$$\frac{x^2+2x+1}{x+4}=x-2+\frac{9}{x+4}$$

The quotient is $x-2$ and the remainder is 9. The oblique asymptote is $y=x-2$.

### Step 5. Make a table and graph the function.

The table omits $x=-4$ because the original denominator is zero there.

| $x$ | $f(x)$ |
| ---: | ---: |
| -7 | -12 |
| -6 | $-\frac{25}{2}$ |
| -5 | -16 |
| -3 | 4 |
| -2 | $\frac12$ |
| -1 | 0 |
| 0 | $\frac14$ |
| 1 | $\frac45$ |
| 2 | $\frac32$ |

Plot the points on each side of $x=-4$. Draw the vertical asymptote $x=-4$ and the oblique asymptote $y=x-2$.`,
    workedGraph: {
      domain: [-9, 6],
      range: [-20, 15],
      axisLabels: ["x", "f(x)"],
      points: workedObliquePoints,
      functions: [
        {
          expression: "(x^2+2*x+1)/(x+4)",
          label: "f(x)",
          color: "#12665a",
          samplingBounds: [-9, -4.1],
        },
        {
          expression: "(x^2+2*x+1)/(x+4)",
          label: "f(x)",
          color: "#12665a",
          samplingBounds: [-3.9, 6],
        },
        {
          expression: "-4",
          label: "Vertical asymptote x=-4",
          color: "#64748b",
          dashed: true,
          orientation: "horizontal",
        },
        { expression: "x-2", label: "Oblique asymptote y=x-2", color: "#64748b", dashed: true },
      ],
      instruction:
        "The curve has two branches separated by x=-4. The dashed line y=x-2 is the oblique asymptote.",
    },
    guided: {
      prompt: String.raw`Use Worksheet #11. Find the zeros and asymptotes of $f(x)=\frac{(x-4)^2}{x+2}$. Divide the numerator by the denominator to find the oblique asymptote. Then graph the function. Plot all 5 table points on the two branches.`,
      fields: [
        field("guided-11-function", "#11 original rational function", "(x-4)^2/(x+2)"),
        field("guided-11-zeros", "#11 zeros", "{4}", undefined, "numberSet"),
        field("guided-11-vertical-asymptote", "#11 vertical asymptote", "x=-2"),
        field(
          "guided-11-slant-asymptote",
          "#11 oblique asymptote",
          "y=x-10",
          "Divide (x−4)² by x+2. The quotient gives the oblique asymptote.",
        ),
        numberField("guided-11-remainder", "#11 division remainder", 36),
        field(
          "guided-11-restrictions",
          "#11 excluded value from the original denominator",
          "{-2}",
          undefined,
          "excludedX",
        ),
        ...guidedObliquePoints.map(({ x, y }) =>
          numberField(
            `guided-11-table-${String(x).replace("-", "m")}`,
            `#11 function value at x=${x}`,
            y,
          ),
        ),
      ],
      graph: {
        domain: [-9, 10],
        range: [-40, 50],
        axisLabels: ["x", "f(x)"],
        discretePoints: true,
        coordinateEntry: true,
        expectedPoints: guidedObliquePoints,
        rationalFunctions: [{ fieldId: "guided-11-function" }],
        rationalAsymptotes: [
          { fieldId: "guided-11-vertical-asymptote", orientation: "vertical" },
          { fieldId: "guided-11-slant-asymptote", orientation: "slant" },
        ],
        instruction:
          "Plot all 5 table points on the two branches. Enter the vertical and oblique asymptotes.",
      },
      table: {
        rows: guidedObliquePoints.map(({ x }) => ({
          input: String(x),
          fieldId: `guided-11-table-${String(x).replace("-", "m")}`,
        })),
      },
    },
    independent: {
      prompt: String.raw`Use Worksheet #14. Find the zeros and asymptotes of $f(x)=\frac{2x^2+7x}{x-2}$. Divide the numerator by the denominator to find the oblique asymptote. Then graph the function. Plot all 5 table points on the two branches.`,
      fields: [
        field("independent-14-function", "#14 original rational function", "(2x^2+7x)/(x-2)"),
        field("independent-14-zeros", "#14 zeros", "{-7/2,0}", undefined, "numberSet"),
        field("independent-14-vertical-asymptote", "#14 vertical asymptote", "x=2"),
        field("independent-14-slant-asymptote", "#14 oblique asymptote", "y=2x+11"),
        numberField("independent-14-remainder", "#14 division remainder", 22),
        field(
          "independent-14-restrictions",
          "#14 excluded value from the original denominator",
          "{2}",
          undefined,
          "excludedX",
        ),
        ...independentObliquePoints.map(({ x, y }) =>
          numberField(
            `independent-14-table-${String(x).replace("-", "m")}`,
            `#14 function value at x=${x}`,
            y,
          ),
        ),
      ],
      graph: {
        domain: [-5, 8],
        range: [-15, 45],
        axisLabels: ["x", "f(x)"],
        discretePoints: true,
        coordinateEntry: true,
        expectedPoints: independentObliquePoints,
        rationalFunctions: [{ fieldId: "independent-14-function" }],
        rationalAsymptotes: [
          { fieldId: "independent-14-vertical-asymptote", orientation: "vertical" },
          { fieldId: "independent-14-slant-asymptote", orientation: "slant" },
        ],
        instruction:
          "Plot all 5 table points on the two branches. Enter the vertical and oblique asymptotes.",
      },
      table: {
        rows: independentObliquePoints.map(({ x }) => ({
          input: String(x),
          fieldId: `independent-14-table-${String(x).replace("-", "m")}`,
        })),
      },
    },
  },
  {
    number: 5,
    title: "Graph with Point Discontinuity",
    worked: String.raw`Graph $f(x)=\frac{x^2-4}{x+2}$ and find its point discontinuity.

### Step 1. Factor the numerator.

$$x^2-4=(x+2)(x-2)$$

### Step 2. Simplify the rational expression.

$$\frac{x^2-4}{x+2}=\frac{(x+2)(x-2)}{x+2}$$

$$f(x)=x-2\quad\text{for }x\ne-2$$

The original function excludes $x=-2$, even though the reduced expression is defined there.

### Step 3. Find the y-coordinate of the hole.

Evaluate the reduced expression at $x=-2$.

$$y=-2-2=-4$$

The point discontinuity is $(-2,-4)$. Graph the line $y=x-2$ with an open point at $(-2,-4)$.`,
    workedGraph: {
      domain: [-7, 5],
      range: [-10, 4],
      axisLabels: ["x", "f(x)"],
      functions: [{ expression: "x-2", label: "Reduced function y=x-2", color: "#12665a" }],
      points: [{ x: -2, y: -4, type: "openEndpoint" }],
      instruction: "The graph follows y=x-2 but has an open point at (-2,-4).",
    },
    guided: {
      prompt: String.raw`Use Worksheet #17. Graph $f(x)=\frac{x^2-2x-8}{x-4}$. Find the point discontinuity. Give the reduced function and the original restriction.`,
      fields: [
        field(
          "guided-17-reduced-function",
          "#17 reduced function for the graph",
          "x+2",
          "Factor the numerator first. Keep the restriction from the original denominator.",
        ),
        field(
          "guided-17-restriction",
          "#17 excluded value in the original function",
          "{4}",
          undefined,
          "excludedX",
        ),
        numberField("guided-17-hole-x", "#17 hole x-coordinate", 4),
        numberField("guided-17-hole-y", "#17 hole y-coordinate", 6),
      ],
      graph: {
        domain: [-4, 8],
        range: [-5, 10],
        axisLabels: ["x", "f(x)"],
        functionFields: ["guided-17-reduced-function"],
        exactPointLabels: true,
        rationalHoles: [{ xFieldId: "guided-17-hole-x", yFieldId: "guided-17-hole-y" }],
        instruction: "Graph the reduced function. Mark the hole with an open point.",
      },
    },
    independent: {
      prompt: String.raw`Use Worksheet #22. Graph $f(x)=\frac{(x+5)(x^2+2x-3)}{x^2+8x+15}$. Find both point discontinuities. Give the reduced function and both original restrictions. Enter the holes from left to right.`,
      fields: [
        field("independent-22-reduced-function", "#22 reduced function for the graph", "x-1"),
        field(
          "independent-22-restrictions",
          "#22 excluded values in the original function",
          "{-5,-3}",
          undefined,
          "excludedX",
        ),
        numberField("independent-22-hole-1-x", "#22 first hole x-coordinate", -5),
        numberField("independent-22-hole-1-y", "#22 first hole y-coordinate", -6),
        numberField("independent-22-hole-2-x", "#22 second hole x-coordinate", -3),
        numberField("independent-22-hole-2-y", "#22 second hole y-coordinate", -4),
      ],
      graph: {
        domain: [-8, 5],
        range: [-10, 8],
        axisLabels: ["x", "f(x)"],
        functionFields: ["independent-22-reduced-function"],
        exactPointLabels: true,
        rationalHoles: [
          { xFieldId: "independent-22-hole-1-x", yFieldId: "independent-22-hole-1-y" },
          { xFieldId: "independent-22-hole-2-x", yFieldId: "independent-22-hole-2-y" },
        ],
        instruction: "Graph the reduced function. Mark both holes with open points.",
      },
    },
  },
];
