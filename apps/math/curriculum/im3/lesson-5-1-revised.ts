import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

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

const realDomain = ["all real numbers", "all reals", "ℝ", "(-infinity,infinity)", "(-inf,inf)"];
const positive = ["y>0", "(0,infinity)", "(0,∞)", "positive real numbers"];

export const lesson51Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Graph an exponential growth function",
    worked: String.raw`Graph $f(x)=2^x$. Find its domain, range, $y$-intercept, asymptote, and end behavior.

### Step 1. Complete a table of values.

| $x$ | $f(x)=2^x$ |
|---:|---:|
| $-3$ | $\frac18=0.125$ |
| $-2$ | $\frac14=0.25$ |
| $-1$ | $\frac12=0.5$ |
| $0$ | $1$ |
| $1$ | $2$ |
| $2$ | $4$ |
| $3$ | $8$ |

### Step 2. Plot the ordered pairs and draw a smooth curve.

Plot $(-3,0.125)$, $(-2,0.25)$, $(-1,0.5)$, $(0,1)$, $(1,2)$, $(2,4)$, and $(3,8)$. The curve increases and approaches, but does not touch, the $x$-axis on the left.

### Step 3. State the features.

The domain is all real numbers. The range is $y>0$. The $y$-intercept is $(0,1)$. The horizontal asymptote is $y=0$. As $x\to-\infty$, $f(x)\to0$; as $x\to\infty$, $f(x)\to\infty$.`,
    workedGraph: {
      domain: [-4, 4],
      range: [-1, 9],
      axisLabels: ["x", "y"],
      functions: [{ expression: "2^x", label: "f(x)=2^x", color: "#12665a" }],
      points: [
        { x: -3, y: 0.125 }, { x: -2, y: 0.25 }, { x: -1, y: 0.5 }, { x: 0, y: 1 },
        { x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 8 },
      ],
      instruction: "The plotted points come from the table. The curve approaches y=0 as x decreases.",
    },
    guided: {
      prompt: String.raw`Graph $f(x)=1.5^x$. Enter the rule. Complete the table and plot every ordered pair. Use the entered rule to draw the curve. Then state the domain, range, $y$-intercept, horizontal asymptote, direction of change, and end behavior. Round table values and coordinates to four decimal places when needed. Type ^ for powers.`,
      fields: [
        field("rule", "Function rule", ["1.5^x", "(1.5)^x"], "For a negative exponent, take the reciprocal of the matching positive power."),
        numberField("y-neg1", "Value when x=−1", 0.6667, 0.00005),
        numberField("y0", "Value when x=0", 1),
        numberField("y1", "Value when x=1", 1.5),
        numberField("y2", "Value when x=2", 2.25),
        numberField("y3", "Value when x=3", 3.375),
        numberField("y4", "Value when x=4", 5.0625),
        field("domain", "Domain", realDomain),
        field("range", "Range", ["y>0", "(0,infinity)", "(0,∞)"]),
        field("intercept", "Y-intercept", ["(0,1)", "(0, 1)"]),
        field("direction", "Increase or decrease", ["increasing", "increases"]),
        field("asymptote", "Horizontal asymptote", ["y=0"]),
        field("left-end", "End behavior as x approaches negative infinity", ["f(x) approaches 0", "y approaches 0", "approaches 0"]),
        field("right-end", "End behavior as x approaches positive infinity", ["f(x) approaches infinity", "increases without bound", "approaches infinity"]),
      ],
      table: { rows: [
        { input: "−1", fieldId: "y-neg1" }, { input: "0", fieldId: "y0" },
        { input: "1", fieldId: "y1" }, { input: "2", fieldId: "y2" },
        { input: "3", fieldId: "y3" }, { input: "4", fieldId: "y4" },
      ] },
      graph: {
        domain: [-2, 5], range: [-1, 7], axisLabels: ["x", "f(x)"],
        exponentialFunctions: [{ fieldId: "rule", variable: "x" }],
        coordinateEntry: true,
        expectedPoints: [
          { x: -1, y: 0.6667 }, { x: 0, y: 1 }, { x: 1, y: 1.5 },
          { x: 2, y: 2.25 }, { x: 3, y: 3.375 }, { x: 4, y: 5.0625 },
        ],
        instruction: "Plot the six ordered pairs from your table. The rule you enter draws the curve.",
      },
    },
    independent: {
      prompt: String.raw`Graph $f(x)=\left(\frac52\right)^x$. Enter the rule. Complete the table, plot every ordered pair, and use the rule to draw the curve. Type ^ for powers. Then state the domain, range, $y$-intercept, horizontal asymptote, direction of change, and end behavior.`,
      fields: [
        field("rule", "Function rule", ["(5/2)^x", "(2.5)^x", "2.5^x"]),
        numberField("y-neg2", "Value when x=−2", 0.16),
        numberField("y-neg1", "Value when x=−1", 0.4),
        numberField("y0", "Value when x=0", 1),
        numberField("y1", "Value when x=1", 2.5),
        numberField("y2", "Value when x=2", 6.25),
        field("domain", "Domain", realDomain),
        field("range", "Range", ["y>0", "(0,infinity)", "(0,∞)"]),
        field("intercept", "Y-intercept", ["(0,1)", "(0, 1)"]),
        field("direction", "Increase or decrease", ["increasing", "increases"]),
        field("asymptote", "Horizontal asymptote", ["y=0"]),
        field("left-end", "End behavior as x approaches negative infinity", ["f(x) approaches 0", "y approaches 0", "approaches 0"]),
        field("right-end", "End behavior as x approaches positive infinity", ["f(x) approaches infinity", "increases without bound", "approaches infinity"]),
      ],
      table: { rows: [
        { input: "−2", fieldId: "y-neg2" }, { input: "−1", fieldId: "y-neg1" },
        { input: "0", fieldId: "y0" }, { input: "1", fieldId: "y1" }, { input: "2", fieldId: "y2" },
      ] },
      graph: {
        domain: [-3, 3], range: [-1, 8], axisLabels: ["x", "f(x)"],
        exponentialFunctions: [{ fieldId: "rule", variable: "x" }],
        coordinateEntry: true,
        expectedPoints: [
          { x: -2, y: 0.16 }, { x: -1, y: 0.4 }, { x: 0, y: 1 },
          { x: 1, y: 2.5 }, { x: 2, y: 6.25 },
        ],
        instruction: "Plot all five table pairs. The rule you enter draws the curve.",
      },
    },
  },
  {
    number: 2,
    title: "Graph transformations of exponential growth functions",
    worked: String.raw`Graph $g(x)=-\frac12\cdot3^{x+4}+1$ by transforming the parent graph $f(x)=3^x$.

### Step 1. Read the multiplier and horizontal shift.

The factor $-\frac12$ reflects the graph across the $x$-axis and compresses it vertically by a factor of $\frac12$. The exponent $x+4$ shifts the graph 4 units left.

### Step 2. Apply the vertical translation.

The $+1$ shifts the graph 1 unit up. The horizontal asymptote changes from $y=0$ to $y=1$.

### Step 3. Use values from the parent graph to check the transformed curve.

| $x$ | $3^{x+4}$ | $g(x)$ |
|---:|---:|---:|
| $-4$ | $1$ | $0.5$ |
| $-3$ | $3$ | $-0.5$ |
| $-2$ | $9$ | $-3.5$ |

The transformed graph has domain all real numbers and range $y<1$.`,
    workedGraph: {
      domain: [-8, 1], range: [-20, 8], axisLabels: ["x", "g(x)"],
      functions: [
        { expression: "3^x", label: "f(x)=3^x", color: "#64748b", dashed: true },
        { expression: "-0.5*3^(x+4)+1", label: "g(x)", color: "#12665a" },
      ],
      points: [{ x: -4, y: 0.5 }, { x: -3, y: -0.5 }, { x: -2, y: -3.5 }],
      instruction: "The solid graph is the transformed function. The dashed graph is the parent function.",
    },
    guided: {
      prompt: String.raw`Graph $h(x)=-0.4(3)^{x+2}+4$. Enter the rule, complete the table, and plot the ordered pairs. State the domain, range, horizontal asymptote, reflection, vertical scale factor, horizontal shift, and vertical shift.`,
      fields: [
        field("h-rule", "Function rule", ["-0.4*3^(x+2)+4", "-0.4(3^(x+2))+4"], "The sign of the multiplier shows whether the graph reflects. The exponent shows the horizontal shift."),
        numberField("h-neg2", "h(−2)", 3.6), numberField("h-neg1", "h(−1)", 2.8), numberField("h0", "h(0)", 0.4),
        field("domain", "Domain", realDomain),
        field("range", "Range", ["y<4", "(-infinity,4)", "(-∞,4)"]),
        field("asymptote", "Horizontal asymptote", ["y=4"]),
        field("reflection", "Reflection", ["x-axis", "x axis", "reflect across x-axis"]),
        numberField("scale", "Vertical scale factor", 0.4),
        field("horizontal", "Horizontal shift", ["left 2", "2 units left", "2 left"]),
        numberField("vertical", "Vertical shift", 4),
      ],
      table: { rows: [
        { input: "−2", fieldId: "h-neg2" }, { input: "−1", fieldId: "h-neg1" }, { input: "0", fieldId: "h0" },
      ] },
      graph: {
        domain: [-4, 1], range: [-8, 6], axisLabels: ["x", "h(x)"],
        functions: [{ expression: "3^x", label: "Parent curve", color: "#64748b", dashed: true }],
        exponentialFunctions: [{ fieldId: "h-rule", label: "Student curve h" }],
        coordinateEntry: true,
        expectedPoints: [{ x: -2, y: 3.6 }, { x: -1, y: 2.8 }, { x: 0, y: 0.4 }],
        instruction: "Plot the three table pairs. The legend labels the learner-entered curve h.",
      },
    },
    independent: {
      prompt: String.raw`Graph the paired rules: $f(x)=-2(4)^x$ and $g(x)=4^{x+1}-5$. Enter both rules, complete each table, and plot all six points. For both graphs, state the domain, range, horizontal asymptote, reflection, vertical scale factor, horizontal shift, and vertical shift. Use “none” when there is no shift.`,
      fields: [
        field("f-rule", "Rule for f", ["-2*4^x", "-2(4^x)"]),
        numberField("f-neg1", "f(−1)", -0.5), numberField("f0", "f(0)", -2), numberField("f1", "f(1)", -8),
        field("f-domain", "Domain of f", realDomain),
        field("f-range", "Range of f", ["y<0", "(-infinity,0)", "(-∞,0)"]),
        field("f-asymptote", "Horizontal asymptote of f", ["y=0"]),
        field("f-reflection", "Reflection of f", ["x-axis", "x axis", "reflect across x-axis"]),
        numberField("f-scale", "Vertical scale factor of f", 2),
        field("f-horizontal", "Horizontal shift of f", ["none", "no horizontal shift"]),
        field("f-vertical", "Vertical shift of f", ["none", "no vertical shift"]),
        field("g-rule", "Rule for g", ["4^(x+1)-5", "4^x*4-5"]),
        numberField("g-neg1", "g(−1)", -4), numberField("g0", "g(0)", -1), numberField("g1", "g(1)", 11),
        field("g-domain", "Domain of g", realDomain),
        field("g-range", "Range of g", ["y>-5", "(-5,infinity)", "(-5,∞)"]),
        field("g-asymptote", "Horizontal asymptote of g", ["y=-5"]),
        field("g-reflection", "Reflection of g", ["none", "no reflection"]),
        numberField("g-scale", "Vertical scale factor of g", 1),
        field("g-horizontal", "Horizontal shift of g", ["left 1", "1 unit left", "1 left"]),
        numberField("g-vertical", "Vertical shift of g", -5),
      ],
      table: { rows: [
        { input: "−1; f", fieldId: "f-neg1" }, { input: "0; f", fieldId: "f0" }, { input: "1; f", fieldId: "f1" },
        { input: "−1; g", fieldId: "g-neg1" }, { input: "0; g", fieldId: "g0" }, { input: "1; g", fieldId: "g1" },
      ] },
      graph: {
        domain: [-2, 1.2], range: [-12, 16], axisLabels: ["x", "output"],
        functions: [{ expression: "4^x", label: "Parent curve", color: "#64748b", dashed: true }],
        exponentialFunctions: [
          { fieldId: "f-rule", label: "Student curve f" },
          { fieldId: "g-rule", label: "Student curve g" },
        ],
        coordinateEntry: true,
        expectedPoints: [
          { x: -1, y: -0.5 }, { x: 0, y: -2 }, { x: 1, y: -8 },
          { x: -1, y: -4 }, { x: 0, y: -1 }, { x: 1, y: 11 },
        ],
        instruction: "Plot all six table pairs. The legend labels the learner-entered curves f and g.",
      },
    },
  },
  {
    number: 3,
    title: "Analyze graphs of exponential functions",
    worked: String.raw`Identify $k$ and write a rule for $j(x)=f(x)+k$, where $f(x)=3.5^x$. The supplied graph of $j$ approaches the horizontal line $y=-2$ and crosses the $y$-axis at $-1$. The parent graph $f$ approaches $y=0$ and crosses the $y$-axis at $1$.

### Step 1. Use the graph evidence to find the translation.

The asymptote moves from $y=0$ to $y=-2$. The intercept also moves from $1$ to $-1$. Both changes show a vertical translation 2 units down, so $k=-2$.

### Step 2. Write the transformed rule.

$$j(x)=3.5^x-2$$

The graph has horizontal asymptote $y=-2$ and $y$-intercept $(0,-1)$. Its domain is all real numbers and its range is $y>-2$.`,
    workedGraph: {
      domain: [-4, 3], range: [-4, 10], axisLabels: ["x", "j(x)"],
      functions: [
        { expression: "3.5^x", label: "f(x)=3.5^x", color: "#64748b", dashed: true },
        { expression: "3.5^x-2", label: "j(x)", color: "#12665a" },
      ],
      instruction: "The graph of j is 2 units below the parent graph f.",
    },
    guided: {
      prompt: String.raw`Use $f(x)=2^x$ and $g(x)=f(x)+k$. Read the supplied graph of $g$. Find $k$, write the rule for $g$, and state its domain, range, $y$-intercept, horizontal asymptote, and end behavior.`,
      fields: [
        { ...numberField("k", "Vertical translation k", -3), hint: "Compare the horizontal level the graph approaches with the parent level y=0." },
        field("rule", "Rule for g", ["2^x-3", "f(x)-3"]),
        field("domain", "Domain", realDomain),
        field("range", "Range", ["y>-3", "(-3,infinity)", "(-3,∞)"]),
        numberField("y-intercept", "Y-intercept value", -2),
        field("asymptote", "Horizontal asymptote", ["y=-3"]),
        field("left-end", "Left end behavior", ["g(x) approaches -3 from above", "approaches -3", "y approaches -3"]),
        field("right-end", "Right end behavior", ["g(x) approaches infinity", "increases without bound"]),
      ],
      graph: {
        domain: [-4, 3], range: [-5, 5], axisLabels: ["x", "g(x)"],
        functions: [{ expression: "2^x-3", label: "Supplied source graph g", color: "#12665a" }],
        instruction: "Read the vertical shift from the supplied curve. The parent rule is f(x)=2^x.",
      },
    },
    independent: {
      prompt: String.raw`Use $f(x)=3^x$ and $g(x)=f(x)+k$. Read the supplied graph of $g$. Find $k$, write the rule for $g$, and state its domain, range, $y$-intercept, horizontal asymptote, and end behavior.`,
      fields: [
        numberField("k", "Vertical translation k", 2),
        field("rule", "Rule for g", ["3^x+2", "f(x)+2"]),
        field("domain", "Domain", realDomain),
        field("range", "Range", ["y>2", "(2,infinity)", "(2,∞)"]),
        numberField("y-intercept", "Y-intercept value", 3),
        field("asymptote", "Horizontal asymptote", ["y=2"]),
        field("left-end", "Left end behavior", ["g(x) approaches 2 from above", "approaches 2", "y approaches 2"]),
        field("right-end", "Right end behavior", ["g(x) approaches infinity", "increases without bound"]),
      ],
      graph: {
        domain: [-3, 3], range: [-1, 12], axisLabels: ["x", "g(x)"],
        functions: [{ expression: "3^x+2", label: "Supplied source graph g", color: "#12665a" }],
        instruction: "Read the vertical shift from the supplied curve. The parent rule is f(x)=3^x.",
      },
    },
  },
  {
    number: 4,
    title: "Use exponential growth models",
    worked: String.raw`Mr. Lopez invests 50 million dollars at 5% annual interest. Model the account balance and estimate the balance after 20 years.

### Step 1. Define the variables and growth factor.

Let $t$ be years after the investment. Let $A(t)$ be the balance in millions of dollars. The initial amount is $a=50$ and the growth factor is $1+0.05=1.05$.

### Step 2. Write the growth model.

$$A(t)=50(1.05)^t$$

### Step 3. Complete a table and graph the model.

| $t$ (years) | $A(t)$ (million dollars) |
|---:|---:|
| $0$ | $50$ |
| $5$ | $63.81$ |
| $10$ | $81.44$ |
| $15$ | $103.95$ |
| $20$ | $132.66$ |

### Step 4. State the estimate with units.

After 20 years, the balance is about $132.66$ million, or about 132,664,885.26 dollars.

### Check. Model Alma's daily savings increase.

Alma saves one dollar on Day 1. The growth factor is $1.01$. Day $n$ is modeled by $S(n)=1(1.01)^{n-1}$ dollars because the first day is the initial term. On Day 180, the value of $1.01^{179}$ rounds to 5.94 dollars.`,
    workedGraph: {
      domain: [0, 20], range: [0, 200], axisLabels: ["Time, t (years)", "Balance, A(t) (millions of dollars)"],
      functions: [{ expression: "50*1.05^x", label: "A(t)=50(1.05)^t", color: "#12665a" }],
      points: [
        { x: 0, y: 50 }, { x: 5, y: 63.814 }, { x: 10, y: 81.445 },
        { x: 15, y: 103.946 }, { x: 20, y: 132.665 },
      ],
      instruction: "The horizontal axis shows years. The vertical axis shows millions of dollars.",
    },
    guided: {
      prompt: String.raw`A club starts with 40 members and grows by 20% each year. Let $t$ be years after it starts and $S(t)$ be members. Find the growth factor and write the model. Complete the table for years 0 through 5. Use four decimal places when needed. Plot the pairs. Give the number of members after year 4 to the nearest whole member.`,
      fields: [
        field("factor", "Annual growth factor", ["1.2", "1.20", "6/5"], "Add the growth rate as a decimal to 1."),
        field("model", "Membership model", ["40*1.2^t", "40(1.2)^t", "40(1+0.2)^t"]),
        numberField("s0", "Members at Year 0", 40), numberField("s1", "Members at Year 1", 48),
        numberField("s2", "Members at Year 2", 57.6), numberField("s3", "Members at Year 3", 69.12),
        numberField("s4", "Members at Year 4", 82.944), numberField("s5", "Members at Year 5", 99.5328),
        numberField("estimate", "Estimated members after Year 4", 83, 0.00001),
      ],
      table: { rows: [
        { input: "0", fieldId: "s0" }, { input: "1", fieldId: "s1" }, { input: "2", fieldId: "s2" },
        { input: "3", fieldId: "s3" }, { input: "4", fieldId: "s4" }, { input: "5", fieldId: "s5" },
      ] },
      graph: {
        domain: [0, 5], range: [0, 110], axisLabels: ["Time, t (years)", "Members, S(t)"],
        exponentialFunctions: [{ fieldId: "model", variable: "t" }], coordinateEntry: true,
        expectedPoints: [
          { x: 0, y: 40 }, { x: 1, y: 48 }, { x: 2, y: 57.6 },
          { x: 3, y: 69.12 }, { x: 4, y: 82.944 }, { x: 5, y: 99.5328 },
        ],
        instruction: "Plot all six table pairs. Use whole-year values on the horizontal axis.",
      },
    },
    independent: {
      prompt: String.raw`In 2018, a pair of athletic shoes costs 58.17 dollars. The average price grows by 5.1% each year. Let $t$ be years after 2018 and $C(t)$ be price in dollars. Write the model, complete the table at $t=0,5,10,15,20,25$, and graph it. Round table values and plotted coordinates to the nearest cent. Estimate the price in 25 years. Include the year and currency units.`,
      fields: [
        numberField("factor", "Annual growth factor", 1.051),
        field("model", "Price model", ["58.17*1.051^t", "58.17(1.051)^t", "58.17(1+0.051)^t"]),
        numberField("c0", "Price at t=0, in dollars", 58.17),
        numberField("c5", "Price at t=5, in dollars", 74.60),
        numberField("c10", "Price at t=10, in dollars", 95.66),
        numberField("c15", "Price at t=15, in dollars", 122.67),
        numberField("c20", "Price at t=20, in dollars", 157.31),
        numberField("c25", "Price at t=25, in dollars", 201.73),
        field("estimate", "Estimated price after 25 years", ["$201.73", "201.73 dollars", "about 201.73"]),
        numberField("year", "Calendar year at t=25", 2043),
      ],
      table: { rows: [
        { input: "0", fieldId: "c0" }, { input: "5", fieldId: "c5" }, { input: "10", fieldId: "c10" },
        { input: "15", fieldId: "c15" }, { input: "20", fieldId: "c20" }, { input: "25", fieldId: "c25" },
      ] },
      graph: {
        domain: [0, 25], range: [0, 250], axisLabels: ["Time, t (years after 2018)", "Price, C(t) (dollars)"],
        exponentialFunctions: [{ fieldId: "model", variable: "t" }], coordinateEntry: true,
        expectedPoints: [
          { x: 0, y: 58.17 }, { x: 5, y: 74.60 }, { x: 10, y: 95.66 },
          { x: 15, y: 122.67 }, { x: 20, y: 157.31 }, { x: 25, y: 201.73 },
        ],
        instruction: "Plot each table pair. The vertical axis shows dollars.",
      },
    },
  },
  {
    number: 5,
    title: "Identify exponential growth and decay",
    worked: String.raw`Decide whether each function represents exponential growth or decay. For $y=b^x$, compare the base $b$ with 1.

### Step 1. Classify each function.

| Function | Base | Comparison | Type |
|---|---:|---|---|
| $f(x)=5^x$ | $5$ | $5>1$ | Growth |
| $g(x)=(2/7)^x$ | $2/7$ | $0<2/7<1$ | Decay |
| $h(x)=(4/3)^x$ | $4/3$ | $4/3>1$ | Growth |
| $j(x)=1.05^x$ | $1.05$ | $1.05>1$ | Growth |
| $k(x)=0.85^x$ | $0.85$ | $0<0.85<1$ | Decay |

### Step 2. Explain the classification.

A base greater than 1 gives growth. A base between 0 and 1 gives decay. A positive coefficient in front of the power does not change this test. A base of 1 is constant, not growth or decay.`,
    guided: {
      prompt: String.raw`Classify the three rules. Enter each base, compare it with 1, and select growth or decay.

$$\text{17. }7^x\qquad \text{18. }0.99^x\qquad \text{19. }(2/3)^x$$`,
      fields: [
        field("base17", "#17 base in f(x)=7^x", ["7"], "The base is the number raised to the power x."),
        field("compare17", "#17 base comparison", ["7>1", "7 > 1"]),
        field("type17", "#17 classification", ["growth", "exponential growth"]),
        numberField("base18", "#18 base in g(x)=0.99^x", 0.99),
        field("compare18", "#18 base comparison", ["0<0.99<1", "0.99<1"]),
        field("type18", "#18 classification", ["decay", "exponential decay"]),
        numberField("base19", "#19 base in h(x)=(2/3)^x", 2 / 3),
        field("compare19", "#19 base comparison", ["0<2/3<1", "2/3<1"]),
        field("type19", "#19 classification", ["decay", "exponential decay"]),
      ],
    },
    independent: {
      prompt: String.raw`Classify the three rules. Enter each base, compare it with 1, and state whether the function shows growth or decay.

$$\text{20. }(5/4)^x\qquad\text{21. }0.75^x\qquad\text{22. }1.02^x$$`,
      fields: [
        numberField("base20", "#20 base in j(x)=(5/4)^x", 1.25),
        field("compare20", "#20 base comparison", ["5/4>1", "1.25>1"]),
        field("type20", "#20 classification", ["growth", "exponential growth"]),
        numberField("base21", "#21 base in k(x)=0.75^x", 0.75),
        field("compare21", "#21 base comparison", ["0<0.75<1", "0.75<1"]),
        field("type21", "#21 classification", ["decay", "exponential decay"]),
        numberField("base22", "#22 base in m(x)=1.02^x", 1.02),
        field("compare22", "#22 base comparison", ["1.02>1", "1.02 > 1"]),
        field("type22", "#22 classification", ["growth", "exponential growth"]),
      ],
    },
  },
  {
    number: 6,
    title: "Graph an exponential decay function",
    worked: String.raw`Graph $f(x)=(1/2)^x$. Find its domain, range, $y$-intercept, horizontal asymptote, direction of change, and end behavior.

### Step 1. Complete the table.

| $x$ | $-3$ | $-2$ | $-1$ | $0$ | $1$ | $2$ | $3$ |
|---:|---:|---:|---:|---:|---:|---:|---:|
| $f(x)$ | $8$ | $4$ | $2$ | $1$ | $1/2$ | $1/4$ | $1/8$ |

### Step 2. Plot the points and draw a smooth curve.

Plot $(-3,8),(-2,4),(-1,2),(0,1),(1,1/2),(2,1/4),(3,1/8)$. The curve decreases and approaches $y=0$ from above as $x$ increases.

### Step 3. State the features.

The domain is all real numbers. The range is $y>0$. The $y$-intercept is $(0,1)$. The horizontal asymptote is $y=0$. As $x\to-\infty$, $f(x)\to\infty$. As $x\to\infty$, $f(x)\to0$.`,
    workedGraph: {
      domain: [-4, 4], range: [-1, 9], axisLabels: ["x", "f(x)"],
      functions: [{ expression: "(1/2)^x", label: "f(x)=(1/2)^x", color: "#12665a" }],
      points: [
        { x: -3, y: 8 }, { x: -2, y: 4 }, { x: -1, y: 2 }, { x: 0, y: 1 },
        { x: 1, y: 0.5 }, { x: 2, y: 0.25 }, { x: 3, y: 0.125 },
      ],
      instruction: "The curve decreases and approaches y=0 from above to the right.",
    },
    guided: {
      acceptRoundedPlotFromTable: true,
      prompt: String.raw`Graph $f(x)=0.8^x$. Complete the table at $x=-2,-1,0,1,2$. Type ^ for powers. Enter the rule and plot each table pair. State the domain, range, $y$-intercept, asymptote, and both end behaviors.`,
      fields: [
        field("rule", "Function rule", ["0.8^x", "(0.8)^x"], "To evaluate a negative power, take the reciprocal of the corresponding positive power."),
        numberField("y-2", "f(−2)", 1.5625), numberField("y-1", "f(−1)", 1.25),
        numberField("y0", "f(0)", 1), numberField("y1", "f(1)", 0.8), numberField("y2", "f(2)", 0.64),
        field("domain", "Domain", realDomain), field("range", "Range", positive),
        field("intercept", "Y-intercept", ["(0,1)", "(0, 1)"]),
        field("asymptote", "Horizontal asymptote", ["y=0"]),
        field("left", "As x approaches negative infinity", ["f(x) approaches infinity", "f(x)→∞", "increases without bound"]),
        field("right", "As x approaches positive infinity", ["f(x) approaches 0", "f(x)→0", "approaches 0"]),
      ],
      table: { rows: [
        { input: "−2", fieldId: "y-2" }, { input: "−1", fieldId: "y-1" }, { input: "0", fieldId: "y0" },
        { input: "1", fieldId: "y1" }, { input: "2", fieldId: "y2" },
      ] },
      graph: {
        domain: [-3, 3], range: [-0.5, 2], axisLabels: ["x", "f(x)"],
        exponentialFunctions: [{ fieldId: "rule" }], coordinateEntry: true,
        expectedPoints: [
          { x: -2, y: 1.5625 }, { x: -1, y: 1.25 }, { x: 0, y: 1 }, { x: 1, y: 0.8 }, { x: 2, y: 0.64 },
        ],
        instruction: "Plot each table pair. Draw a smooth decreasing curve through the points.",
      },
    },
    independent: {
      acceptRoundedPlotFromTable: true,
      prompt: String.raw`Graph $f(x)=(2/3)^x$. Complete the table at $x=-2,-1,0,1,2$. Plot each pair. State the domain, range, $y$-intercept, asymptote, and both end behaviors.`,
      fields: [
        field("rule", "Function rule", ["(2/3)^x", "(2/3)^x"]),
        numberField("y-2", "f(−2)", 2.25), numberField("y-1", "f(−1)", 1.5),
        numberField("y0", "f(0)", 1), numberField("y1", "f(1)", 2 / 3), numberField("y2", "f(2)", 4 / 9),
        field("domain", "Domain", realDomain), field("range", "Range", positive),
        field("intercept", "Y-intercept", ["(0,1)", "(0, 1)"]), field("asymptote", "Horizontal asymptote", ["y=0"]),
        field("left", "As x approaches negative infinity", ["f(x) approaches infinity", "f(x)→∞", "increases without bound"]),
        field("right", "As x approaches positive infinity", ["f(x) approaches 0", "f(x)→0", "approaches 0"]),
      ],
      table: { rows: [
        { input: "−2", fieldId: "y-2" }, { input: "−1", fieldId: "y-1" }, { input: "0", fieldId: "y0" },
        { input: "1", fieldId: "y1" }, { input: "2", fieldId: "y2" },
      ] },
      graph: {
        domain: [-3, 3], range: [-0.5, 3], axisLabels: ["x", "f(x)"],
        exponentialFunctions: [{ fieldId: "rule" }], coordinateEntry: true,
        expectedPoints: [
          { x: -2, y: 2.25 }, { x: -1, y: 1.5 }, { x: 0, y: 1 }, { x: 1, y: 2 / 3 }, { x: 2, y: 4 / 9 },
        ],
        instruction: "Plot the five points and sketch the decreasing curve. It approaches y=0 to the right.",
      },
    },
  },
  {
    number: 7,
    title: "Graph transformations of exponential decay functions",
    worked: String.raw`Graph $g(x)=-2(1/4)^{x-4}+3$ as a transformation of $f(x)=(1/4)^x$.

### Step 1. Apply the multiplier.

The multiplier $-2$ reflects the graph across the $x$-axis and stretches it vertically by a factor of 2.

### Step 2. Apply the translations.

The exponent $x-4$ shifts the graph 4 units right. The $+3$ shifts it 3 units up. The horizontal asymptote is $y=3$.

### Step 3. Check points and features.

| $x$ | $g(x)$ |
| ---: | ---: |
| 4 | 1 |
| 5 | 2.5 |
| 6 | 2.875 |

Plot the table points. The domain is all real numbers and the range is $y<3$.`,
    workedGraph: {
      domain: [0, 8], range: [-15, 5], axisLabels: ["x", "g(x)"],
      functions: [{ expression: "-2*(1/4)^(x-4)+3", label: "g(x)", color: "#12665a" }],
      points: [{ x: 4, y: 1 }, { x: 5, y: 2.5 }, { x: 6, y: 2.875 }],
      instruction: "The curve increases toward the horizontal asymptote y=3 from below.",
    },
    guided: {
      prompt: String.raw`Graph $f(x)=-4(3/5)^{x+4}+3$. Enter the rule, complete the table at $x=-4,-3,-2$, and plot the points. State the reflection, vertical scale factor, horizontal and vertical shifts, and asymptote.`,
      fields: [
        field("rule", "Function rule", ["-4*(3/5)^(x+4)+3", "-4(3/5)^(x+4)+3"], "Evaluate the power before applying the multiplier and the vertical shift."),
        numberField("y-4", "f(−4)", -1), numberField("y-3", "f(−3)", 0.6), numberField("y-2", "f(−2)", 1.56),
        field("reflection", "Reflection", ["across the x-axis", "x-axis", "reflect over x-axis"]),
        numberField("scale", "Vertical scale factor", 4),
        field("horizontal", "Horizontal shift", ["left 4", "4 units left"]),
        numberField("vertical", "Vertical shift", 3),
        field("asymptote", "Horizontal asymptote", ["y=3"]),
      ],
      table: { rows: [{ input: "−4", fieldId: "y-4" }, { input: "−3", fieldId: "y-3" }, { input: "−2", fieldId: "y-2" }] },
      graph: {
        domain: [-7, 1], range: [-4, 4], axisLabels: ["x", "f(x)"],
        exponentialFunctions: [{ fieldId: "rule" }], coordinateEntry: true,
        expectedPoints: [{ x: -4, y: -1 }, { x: -3, y: 0.6 }, { x: -2, y: 1.56 }],
        instruction: "Plot all three values. The curve increases toward y=3 from below.",
      },
    },
    independent: {
      acceptRoundedPlotFromTable: true,
      prompt: String.raw`Graph $f(x)=-(1/2)(3/8)^{x+2}+9$. Type ^ for powers. Enter the rule and complete the table at $x=-2,-1,0$, plot the points, and describe each transformation and the asymptote.`,
      fields: [
        field("rule", "Function rule", ["-0.5*(3/8)^(x+2)+9", "-(1/2)*(3/8)^(x+2)+9", "-1/2(3/8)^(x+2)+9"]),
        numberField("y-2", "f(−2)", 8.5), numberField("y-1", "f(−1)", 8.8125), numberField("y0", "f(0)", 8.9296875),
        field("reflection", "Reflection", ["across the x-axis", "x-axis", "reflect over x-axis"]),
        numberField("scale", "Vertical scale factor", 0.5),
        field("horizontal", "Horizontal shift", ["left 2", "2 units left"]),
        numberField("vertical", "Vertical shift", 9), field("asymptote", "Horizontal asymptote", ["y=9"]),
      ],
      table: { rows: [{ input: "−2", fieldId: "y-2" }, { input: "−1", fieldId: "y-1" }, { input: "0", fieldId: "y0" }] },
      graph: {
        domain: [-5, 2], range: [0, 10], axisLabels: ["x", "f(x)"],
        exponentialFunctions: [{ fieldId: "rule" }], coordinateEntry: true,
        expectedPoints: [{ x: -2, y: 8.5 }, { x: -1, y: 8.8125 }, { x: 0, y: 8.9296875 }],
        instruction: "Plot the three pairs. The curve increases toward y=9 from below.",
      },
    },
  },
  {
    number: 8,
    title: "Compare piecewise exponential and linear functions",
    worked: String.raw`Compare the piecewise function $f$ with the supplied graph of $g$.

$$f(x)=\begin{cases}(1/2)^x,&x<-1\\2x+4,&x\ge -1\end{cases}$$

### Step 1. Graph each branch with its endpoint rule.

| $x$ | Branch rule | Output or endpoint |
| ---: | --- | ---: |
| $-5$ | $({1}/{2})^x$ | $32$ |
| $-4$ | $({1}/{2})^x$ | $16$ |
| $-3$ | $({1}/{2})^x$ | $8$ |
| $-2$ | $({1}/{2})^x$ | $4$ |
| $-1$ | left branch limit | $2$, open |
| $-1$ | $2x+4$ | $2$, closed |
| $0$ | $2x+4$ | $4$ |
| $1$ | $2x+4$ | $6$ |

Plot the table pairs. The exponential branch approaches $(-1,2)$ from the left. The linear branch contains $(-1,2)$.

### Step 2. Find the key features.

The domain is all real numbers. The range is $[2,\infty)$. The $y$-intercept is $(0,4)$. The function has an absolute minimum of 2 at $x=-1$ and no maximum. It decreases on $(-\infty,-1)$ and increases on $(-1,\infty)$. It is positive for every $x$. It has no symmetry. As $x\to-\infty$, $f(x)\to\infty$; as $x\to\infty$, $f(x)\to\infty$.`,
    workedGraph: {
      domain: [-6, 5], range: [-2, 35], axisLabels: ["x", "f(x)"],
      functions: [
        { expression: "(1/2)^x", label: "f exponential branch", color: "#12665a", samplingBounds: [-6, -1] },
        { expression: "2*x+4", label: "f linear branch", color: "#a44216", dashed: true, samplingBounds: [-1, 5] },
      ],
      points: [
        { x: -5, y: 32 }, { x: -4, y: 16 }, { x: -3, y: 8 }, { x: -2, y: 4 },
        { x: -1, y: 2, type: "openEndpoint" }, { x: -1, y: 2, type: "closedEndpoint" },
        { x: 0, y: 4 }, { x: 1, y: 6 },
      ],
      instruction: "The exponential branch has an open endpoint. The line includes (−1,2).",
    },
    workedAfterGraph: String.raw`### Step 3. Compare with the supplied graph of $g$.

![Supplied comparison graph of g](/im3-51-ex8-reveal-g.png)

The domains of $f$ and $g$ are both all real numbers. The range of $f$ is $[2,\infty)$, so its minimum is 2. The range of $g$ is $(2,\infty)$, so $g$ has no minimum. At $x=0$, $f(0)=4$ and $g(0)=3$. Both outputs grow without bound to the right. To the left, $f(x)$ grows without bound and $g(x)$ approaches 2.`,
    guided: {
      prompt: String.raw`Graph $f(x)=(3/4)^x$ for $x<0$ and $f(x)=3x+1$ for $x\ge0$. Use an open point for the exponential branch at $x=0$ and a closed point for the line branch. Then compare its domain, range, intercepts, increasing and decreasing intervals, sign, extrema, symmetry, and end behavior with the supplied graph of $g$. Read the reference graph below. Type ^ for an exponent. Enter fractions for exact table and coordinate values when needed.

![Supplied graph of g](/im3-51-ex8-word33-g.png)`,
      fields: [
        field("exp-rule", "Exponential branch rule", ["(3/4)^x", "0.75^x"]),
        {id:"line-rule",label:"Linear branch rule",answer:{polynomial:"3x+1"}},
        field("exp-domain", "Exponential branch domain", ["x<0"], "Use a strict inequality for an endpoint that does not belong to the branch."),
        field("line-domain", "Linear branch domain", ["x>=0", "x≥0"]),
        numberField("e-3", "Exponential branch at x=−3", 64 / 27),
        numberField("e-2", "Exponential branch at x=−2", 16 / 9),
        numberField("e-1", "Exponential branch at x=−1", 4 / 3),
        numberField("l0", "Linear branch at x=0", 1), numberField("l1", "Linear branch at x=1", 4), numberField("l2", "Linear branch at x=2", 7),
        field("endpoint", "Included point at x=0", ["(0,1)", "closed at (0,1)"]),
        field("domain", "Domain of f", realDomain),
        field("range", "Range of f", ["y>=1", "y≥1", "[1,infinity)", "[1,∞)"]),
        { id: "intercepts", label: "Intercepts of f", options: ["x-intercept (1,0); no y-intercept", "y-intercept (0,1); no x-intercept", "y-intercept (0,1); x-intercept (-1/3,0)"], answer: ["y-intercept (0,1); no x-intercept", "y-intercept (0,1); no x-intercept", "(0,1); no x-intercept"] },
        { id: "variation", label: "How f changes", options: ["decreases then increases", "increases then decreases", "always increases", "always decreases"], answer: ["decreases then increases", "decreases for x<0 and increases for x>0", "decreasing on (-infinity,0); increasing on (0,infinity)"] },
        { id: "sign", label: "Sign of f", options: ["always positive", "always negative", "positive only for x > 0"], answer: ["always positive", "positive for all x", "f(x)>0 for all real x"] },
        { id: "extrema", label: "Extrema of f", options: ["maximum at x = 0 and no minimum", "minimum at x = 0 and no maximum", "no extrema"], answer: ["minimum at x = 0 and no maximum", "absolute minimum 1 at x=0; no maximum", "minimum (0,1); no maximum"] },
        { id: "symmetry", label: "Symmetry of f", options: ["even", "odd", "neither even nor odd"], answer: ["neither even nor odd", "no symmetry"] },
        field("left-end", "Value approached by f as x → −∞", ["infinity", "∞", "increases without bound", "as x approaches negative infinity, f(x) approaches infinity", "f(x)→∞ as x→−∞"]),
        field("right-end", "Value approached by f as x → ∞", ["infinity", "∞", "increases without bound", "as x approaches infinity, f(x) approaches infinity", "f(x)→∞ as x→∞"]),
        field("g-intercept", "Point where supplied g crosses both axes", ["(0,0)", "0"]),
        field("g-domain", "Visible domain of supplied g", realDomain),
        field("g-range", "Visible range of supplied g", ["y>-1", "(-1,infinity)", "(-1,∞)"]),
        { id: "g-variation", label: "Visible variation of supplied g", options: ["increasing", "decreasing", "constant"], answer: ["increasing", "increasing", "increases from left to right"] },
        { id: "g-sign", label: "Visible positive and negative values of supplied g", options: ["negative for x < 0 and positive for x > 0", "positive for x < 0 and negative for x > 0", "always positive", "always negative"], answer: ["negative for x < 0 and positive for x > 0", "negative for x<0 and positive for x>0", "negative to the left of the origin and positive to the right"] },
        { id: "g-extrema", label: "Visible extrema of supplied g", options: ["no extrema", "maximum at the origin", "minimum at the origin"], answer: ["no extrema", "no relative minimum or maximum"] },
        { id: "g-ends", label: "Visible end behavior of supplied g", options: ["left to −∞, right to −1", "left to −1, right to ∞", "left to −1, right to −∞", "left to ∞, right to ∞"], answer: ["left to −1, right to ∞", "approaches y=-1 on the left and increases without bound on the right", "left approaches -1; right approaches infinity"] },
        { id: "g-symmetry", label: "Visible symmetry of supplied g", options: ["even", "odd", "neither even nor odd"], answer: ["neither even nor odd", "no symmetry"] },
      ],
      table: { rows: [
        { input: "−3", fieldId: "e-3" }, { input: "−2", fieldId: "e-2" }, { input: "−1", fieldId: "e-1" },
        { input: "0", fieldId: "l0" }, { input: "1", fieldId: "l1" }, { input: "2", fieldId: "l2" },
      ] },
      graph: {
        domain: [-4, 4], range: [-2, 9], axisLabels: ["x", "f(x)"], coordinateEntry: true,
        exponentialFunctions: [{ fieldId: "exp-rule", domainFieldId: "exp-domain", label: "f exponential branch" }],
        restrictedFunctions: [{ fieldId: "line-rule", domainFieldId: "line-domain", kind: "polynomial", showEndpoint: true }],
        expectedPoints: [
          { x: -3, y: 64 / 27 }, { x: -2, y: 16 / 9 }, { x: -1, y: 4 / 3 },
          { x: 0, y: 1 }, { x: 1, y: 4 }, { x: 2, y: 7 },
        ],
        instruction: "Draw both branches. Use an open endpoint for the exponential rule and a closed endpoint for the line rule at x=0. The reference curve is a visual sketch, not an equation.",
      },
    },
    independent: {
      prompt: String.raw`Graph $f(x)=-(1/2)^x+3$ for $x<-1$ and $f(x)=-(1/4)x+3/4$ for $x\ge-1$. The minus sign is outside $(1/2)^x$. Use an open point for the first branch and a closed point for the second. Compare domain, range, intercepts, increasing and decreasing intervals, sign, extrema, symmetry, and both end behaviors with the supplied graph of $g$. Read the reference graph below. Type ^ for an exponent. Give both x-intercepts of f to the nearest hundredth.

![Supplied graph of g](/im3-51-ex8-word34-g.png)`,
      fields: [
        field("exp-rule", "Exponential branch rule", ["-(1/2)^x+3", "-1*(1/2)^x+3", "-(0.5)^x+3", "3-(1/2)^x", "3-(0.5)^x"]),
        {id:"line-rule",label:"Linear branch rule",answer:{polynomial:"-x/4+3/4"}},
        field("exp-domain", "Exponential branch domain", ["x<-1", "x<−1"]),
        field("line-domain", "Linear branch domain", ["x>=-1", "x≥−1", "x>=−1"]),
        numberField("e-3", "Exponential branch at x=−3", -5),
        numberField("e-2", "Exponential branch at x=−2", -1),
        numberField("limit", "Open branch value as x approaches −1", 1),
        numberField("l-1", "Closed branch value at x=−1", 1),
        numberField("l0", "Linear branch at x=0", 0.75), numberField("l1", "Linear branch at x=1", 0.5),
        field("endpoint", "Included point at x=−1", ["(-1,1)", "closed at (-1,1)"]),
        field("domain", "Domain of f", realDomain),
        field("range", "Range of f", ["y<=1", "y≤1", "(-infinity,1]", "(-∞,1]"]),
        field("intercepts", "Y-intercept of f", ["(0,3/4)", "(0,0.75)"]),
        numberField("zero-left", "Left x-intercept of f", -1.58, 0.00001),
        numberField("zero-right", "Right x-intercept of f", 3, 0.00001),
        { id: "variation", label: "How f changes", options: ["decreases then increases", "increases then decreases", "always increases", "always decreases"], answer: ["increases then decreases", "increases for x<-1 and decreases for x>-1", "increasing on (-infinity,-1); decreasing on (-1,infinity)"] },
        { id: "sign", label: "Sign of f away from its zeros", options: ["positive between the zeros and negative outside", "negative between the zeros and positive outside", "always positive", "always negative"], answer: ["positive between the zeros and negative outside", "negative for x<-log base 2 of 3 or x>3; positive between those zeros", "negative for x<−log_2(3) or x>3; positive for −log_2(3)<x<3"] },
        { id: "extrema", label: "Extrema of f", options: ["minimum at x = −1 and no maximum", "no extrema", "maximum at x = −1 and no minimum"], answer: ["maximum at x = −1 and no minimum", "relative maximum 1 at x=-1; no minimum", "maximum (-1,1); no minimum"] },
        { id: "symmetry", label: "Symmetry of f", options: ["even", "odd", "neither even nor odd"], answer: ["neither even nor odd", "no symmetry"] },
        field("left-end", "Value approached by f as x → −∞", ["negative infinity", "−∞", "decreases without bound", "as x approaches negative infinity, f(x) approaches negative infinity", "f(x)→−∞ as x→−∞"]),
        field("right-end", "Value approached by f as x → ∞", ["negative infinity", "−∞", "decreases without bound", "as x approaches infinity, f(x) approaches negative infinity", "f(x)→−∞ as x→∞"]),
        field("g-intercept", "Point where supplied g crosses both axes", ["(0,0)", "0"]),
        field("g-domain", "Visible domain of supplied g", realDomain),
        field("g-range", "Visible range of supplied g", ["y<1", "(-infinity,1)", "(-∞,1)"]),
        { id: "g-variation", label: "Visible variation of supplied g", options: ["increasing", "decreasing", "constant"], answer: ["decreasing", "decreasing", "decreases from left to right"] },
        { id: "g-sign", label: "Visible positive and negative values of supplied g", options: ["negative for x < 0 and positive for x > 0", "positive for x < 0 and negative for x > 0", "always positive", "always negative"], answer: ["positive for x < 0 and negative for x > 0", "positive to the left of the origin and negative to the right", "positive for x<0 and negative for x>0"] },
        { id: "g-extrema", label: "Visible extrema of supplied g", options: ["no extrema", "maximum at the origin", "minimum at the origin"], answer: ["no extrema", "no relative minimum or maximum"] },
        { id: "g-ends", label: "Visible end behavior of supplied g", options: ["left to −∞, right to 1", "left to 1, right to ∞", "left to 1, right to −∞", "left to ∞, right to −∞"], answer: ["left to 1, right to −∞", "approaches y=1 on the left and decreases without bound on the right", "left approaches 1; right approaches negative infinity"] },
        { id: "g-symmetry", label: "Visible symmetry of supplied g", options: ["even", "odd", "neither even nor odd"], answer: ["neither even nor odd", "no symmetry"] },
      ],
      table: { rows: [
        { input: "−3, exponential", fieldId: "e-3" },
        { input: "−2, exponential", fieldId: "e-2" },
        { input: "−1, left limit", fieldId: "limit" },
        { input: "−1, linear", fieldId: "l-1" },
        { input: "0, linear", fieldId: "l0" },
        { input: "1, linear", fieldId: "l1" },
      ] },
      graph: {
        domain: [-4, 4], range: [-5, 4], axisLabels: ["x", "f(x)"], coordinateEntry: true,
        exponentialFunctions: [{ fieldId: "exp-rule", domainFieldId: "exp-domain", label: "f exponential branch" }],
        restrictedFunctions: [{ fieldId: "line-rule", domainFieldId: "line-domain", kind: "polynomial", showEndpoint: true }],
        expectedPoints: [
          { x: -3, y: -5 }, { x: -2, y: -1 }, { x: -1, y: 1 }, { x: 0, y: 0.75 }, { x: 1, y: 0.5 },
        ],
        instruction: "Enter each branch rule and domain. Plot the table pairs and compare with the supplied graph.",
      },
    },
  },
];
