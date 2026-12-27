import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const field = (id: string, label: string, answer: string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

const value = (id: string, label: string, answer: number, tolerance = 1e-8) => ({
  id,
  label,
  answer: { value: answer, tolerance },
});

const allReal = ["all real numbers", "all reals", "ℝ", "(-infinity,infinity)", "(-inf,inf)"];

// Both endpoints are negative. Reverse both differences together.
function secantSetups(name: string, start: number, end: number) {
  return [[end, start], [start, end]].flatMap(([x, y]) => {
    const rise = `(${name}(${x})-${name}(${y}))`;
    const run = x - y;
    return [
      `${rise}/(${x}-(${y}))`,
      `${rise}/${run}`,
      `${rise}/(${run})`,
      `${rise}/(${x}+${-y})`,
    ];
  });
}

function continuousModel(principal: number, rate: number) {
  return ["A=", "", "A(t)="].flatMap((head) =>
    [`${rate}t`, `${rate}*t`, `t*${rate}`].flatMap((power) =>
      ["", "*"].flatMap((times) => [
        `${head}${principal}${times}e^(${power})`,
        `${head}${principal}${times}exp(${power})`,
      ]),
    ),
  );
}

function continuousSubstitution(principal: number, rate: number, years: number, product: number) {
  const powers = [
    `${rate}*${years}`,
    `(${rate})(${years})`,
    `${rate}(${years})`,
    `${years}(${rate})`,
    `${years}*${rate}`,
    product,
  ];
  return ["", "A=", `A(${years})=`].flatMap((head) =>
    ["", "*"].flatMap((times) => {
      const prefix = `${head}${principal}${times}`;
      return [
        ...powers.flatMap((power) => [`${prefix}e^(${power})`, `${prefix}exp(${power})`]),
        `${prefix}e^${product}`,
      ];
    }),
  );
}

export const lesson53Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Simplify expressions with base e",
    worked: String.raw`Simplify each expression. Keep exact answers in powers of $e$.

### Step 1. Simplify $e^7\cdot e^{-2}$.

$$\begin{aligned}
e^7\cdot e^{-2}&=e^{7+(-2)}\\
&=e^5
\end{aligned}$$

### Step 2. Simplify $(-3e^{2x})^4$.

$$\begin{aligned}
(-3e^{2x})^4&=(-3)^4(e^{2x})^4\\
&=81e^{2x\cdot4}\\
&=81e^{8x}
\end{aligned}$$

### Step 3. Simplify $\frac{42e^7}{14e^5}$.

$$\begin{aligned}
\frac{42e^7}{14e^5}&=3e^{7-5}\\
&=3e^2
\end{aligned}$$`,
    guided: {
      prompt: String.raw`Simplify the three expressions. Give each coefficient, show the exponent calculation, and write each exact result. Use ^ for powers.

$$\text{2. }e^4e^{-1}\qquad\text{6. }(-4e^{5x})^2\qquad\text{8. }\frac{-39e^7}{13e^2}$$`,
      fields: [
        value("guided-2-coefficient", "#2 coefficient", 1),
        field("guided-2-exponents", "#2 exponent calculation", ["4+(-1)=3", "4-1=3"], "When you multiply powers with the same base, add their exponents."),
        field("guided-2-answer", "#2 exact result", ["e^3", "e³"]),
        value("guided-6-coefficient", "#6 coefficient", 16),
        field("guided-6-exponents", "#6 exponent calculation", ["5x*2=10x", "5x(2)=10x"]),
        field("guided-6-answer", "#6 exact result", ["16e^(10x)", "16e¹⁰ˣ"]),
        value("guided-8-coefficient", "#8 coefficient", -3),
        field("guided-8-exponents", "#8 exponent calculation", ["7-2=5"]),
        field("guided-8-answer", "#8 exact result", ["-3e^5", "-3e⁵"]),
      ],
    },
    independent: {
      prompt: String.raw`Simplify the three expressions. Give each coefficient, show the exponent calculation, and write each exact result. Use ^ for powers.

$$\text{3. }e^9e^{-7}\qquad\text{5. }(3e^{4x})^3\qquad\text{9. }\frac{-16e^9}{2e^3}$$`,
      fields: [
        value("independent-3-coefficient", "#3 coefficient", 1),
        field("independent-3-exponents", "#3 exponent calculation", ["9+(-7)=2", "9-7=2"]),
        field("independent-3-answer", "#3 exact result", ["e^2", "e²"]),
        value("independent-5-coefficient", "#5 coefficient", 27),
        field("independent-5-exponents", "#5 exponent calculation", ["4x*3=12x", "4x(3)=12x"]),
        field("independent-5-answer", "#5 exact result", ["27e^(12x)", "27e¹²ˣ"]),
        value("independent-9-coefficient", "#9 coefficient", -8),
        field("independent-9-exponents", "#9 exponent calculation", ["9-3=6"]),
        field("independent-9-answer", "#9 exact result", ["-8e^6", "-8e⁶"]),
      ],
    },
  },
  {
    number: 2,
    title: "Graph functions with base e",
    worked: String.raw`Consider $g(x)=-2e^{x-3}+2$ and the parent function $f(x)=e^x$.

### Step 1. Graph both functions and identify the transformations.

The multiplier $-2$ reflects $f$ across the $x$-axis and stretches it vertically by a factor of 2. The exponent $x-3$ shifts the graph 3 units right. The $+2$ shifts the graph 2 units up.

| $x$ | $f(x)$ | $g(x)$ |
| ---: | ---: | ---: |
| $-1$ | $0.368$ | $1.963$ |
| $0$ | $1$ | $1.900$ |
| $2$ | $7.389$ | $1.264$ |
| $3$ | $20.086$ | $0$ |

The parent approaches $y=0$. The transformed function approaches $y=2$.`,
    workedGraph: {
      domain: [-5, 5], range: [-12, 24], axisLabels: ["x", "y"],
      functions: [
        { expression: "e^x", label: "Parent f", color: "#64748b", dashed: true },
        { expression: "-2*e^(x-3)+2", label: "Transformed g", color: "#12665a" },
      ],
      points: [-1, 0, 2, 3].flatMap((x) => [{ x, y: Math.exp(x) }, { x, y: 2 - 2 * Math.exp(x-3) }]),
      instruction: "The parent curve is dashed. The transformed curve is solid.",
    },
    workedAfterGraph: String.raw`### Step 2. State the domain and range.

The domain of $g$ is all real numbers. The quantity $-2e^{x-3}$ is negative, so its range is $(-\infty,2)$.

### Step 3. Find the average rates of change.

The solid curve is $g$. Each dashed secant connects the endpoints of its interval.

![The graph of g on three intervals, with a secant connecting each pair of endpoints](/im3-53-secant-intervals.png)

From the graphs, the output falls about 0.035 across 3, about 2 across 3, and about 290 across 4. The slopes are about $-0.01$, $-0.7$, and $-73$. Calculate each rate with $\frac{g(b)-g(a)}{b-a}$. Keep full precision until the final rounding step.

| Interval | Rise ÷ run | Slope |
| --- | ---: | ---: |
| $[-4,-1]$ | $-0.034808\div3$ | $-0.012$ |
| $[0,3]$ | $-1.900426\div3$ | $-0.633$ |
| $[4,8]$ | $-291.389755\div4$ | $-72.847$ |

The table shows rounded differences. Use the full calculator values to find the slopes.

For example, on $[4,8]$ use $g(4)=2-2e$ and $g(8)=2-2e^5$. Subtract $g(4)$ from $g(8)$. Divide by $8-4$.`,
    guided: {
      prompt: String.raw`Use Worksheet #10, $f(x)=3e^{x-1}+3$. Enter the rule, complete the table, and plot each table pair with the parent $y=e^x$. Round table and plotted values to four decimal places. State the transformations, domain, range, and horizontal asymptote. Estimate the average rate over $[-5,-2]$ from the graph. Then calculate it using unrounded calculator values. Round the rate to the nearest thousandth.`,
      fields: [
        field("guided-rule", "Function rule", ["3*e^(x-1)+3", "3exp(x-1)+3", "3e^(x-1)+3"], "Compare the multiplier, exponent, and outside constant with the parent function e^x."),
        value("guided-y-neg5", "f(−5)", 3.0074, 0.000049),
        value("guided-y-neg2", "f(−2)", 3.1494, 0.000049),
        value("guided-y-neg1", "f(−1)", 3.4060, 0.000049),
        value("guided-y0", "f(0)", 4.1036, 0.000049),
        field("guided-reflection", "Reflection", ["none", "no reflection"]),
        value("guided-scale", "Vertical scale factor", 3),
        field("guided-horizontal", "Horizontal shift", ["right 1", "1 unit right", "1 right"]),
        value("guided-vertical", "Vertical shift", 3),
        field("guided-domain", "Domain", allReal),
        field("guided-range", "Range", ["y>3", "(3,infinity)", "(3,∞)"]),
        field("guided-asymptote", "Horizontal asymptote", ["y=3"]),
        value("guided-estimate", "Estimated average rate from the graph", 0.047, 0.03),
        field("guided-secant-setup", "Average rate setup on [−5,−2]", secantSetups("f", -5, -2)),
        value("guided-secant", "Average rate of change, rounded to the nearest thousandth", 0.047, 0.0005),
      ],
      table: { rows: [
        { input: "−5", fieldId: "guided-y-neg5" }, { input: "−2", fieldId: "guided-y-neg2" },
        { input: "−1", fieldId: "guided-y-neg1" }, { input: "0", fieldId: "guided-y0" },
      ] },
      graph: {
        domain: [-6, 1], range: [0, 5], axisLabels: ["x", "f(x)"],
        functions: [{ expression: "e^x", label: "Parent curve", color: "#64748b", dashed: true }],
        exponentialFunctions: [{ fieldId: "guided-rule", label: "Student curve f" }],
        coordinateEntry: true,
        expectedPoints: [
          { x: -5, y: 3.0074 }, { x: -2, y: 3.1494 },
          { x: -1, y: 3.4060 }, { x: 0, y: 4.1036 },
        ],
        instruction: "Plot all four table pairs. The legend labels the student curve f.",
      },
    },
    independent: {
      prompt: String.raw`Use Worksheet #12, $g(x)=-2e^{x+3}+2$. Enter the rule, complete the table, and plot each table pair with the parent $y=e^x$. Round table and plotted values to four decimal places. State the transformations, domain, range, and horizontal asymptote. Estimate the average rate over $[-7,-4]$ from the graph. Then calculate it using unrounded calculator values. Round the rate to the nearest thousandth.`,
      fields: [
        field("independent-rule", "Function rule", ["-2*e^(x+3)+2", "-2exp(x+3)+2", "-2e^(x+3)+2"]),
        value("independent-y-neg7", "g(−7)", 1.9634, 0.000049),
        value("independent-y-neg4", "g(−4)", 1.2642, 0.000049),
        value("independent-y-neg3", "g(−3)", 0),
        value("independent-y-neg2", "g(−2)", -3.4366, 0.000049),
        field("independent-reflection", "Reflection", ["x-axis", "x axis", "reflect across x-axis"]),
        value("independent-scale", "Vertical scale factor", 2),
        field("independent-horizontal", "Horizontal shift", ["left 3", "3 units left", "3 left"]),
        value("independent-vertical", "Vertical shift", 2),
        field("independent-domain", "Domain", allReal),
        field("independent-range", "Range", ["y<2", "(-infinity,2)", "(-∞,2)"]),
        field("independent-asymptote", "Horizontal asymptote", ["y=2"]),
        value("independent-estimate", "Estimated average rate from the graph", -0.233, 0.06),
        field("independent-secant-setup", "Average rate setup on [−7,−4]", secantSetups("g", -7, -4)),
        value("independent-secant", "Average rate of change, rounded to the nearest thousandth", -0.233, 0.0005),
      ],
      table: { rows: [
        { input: "−7", fieldId: "independent-y-neg7" }, { input: "−4", fieldId: "independent-y-neg4" },
        { input: "−3", fieldId: "independent-y-neg3" }, { input: "−2", fieldId: "independent-y-neg2" },
      ] },
      graph: {
        domain: [-8, -1], range: [-5, 4], axisLabels: ["x", "g(x)"],
        functions: [{ expression: "e^x", label: "Parent curve", color: "#64748b", dashed: true }],
        exponentialFunctions: [{ fieldId: "independent-rule", label: "Student curve g" }],
        coordinateEntry: true,
        expectedPoints: [
          { x: -7, y: 1.9634 }, { x: -4, y: 1.2642 },
          { x: -3, y: 0 }, { x: -2, y: -3.4366 },
        ],
        instruction: "Plot all four table pairs. The legend labels the student curve g.",
      },
    },
  },
  {
    number: 3,
    title: "Apply functions with base e",
    worked: String.raw`LaShawndra deposits 1,500 dollars in an account that earns 2.5% annual interest, compounded continuously. Find the balance after 4 years.

### Step 1. Select the continuous-compounding model.

$$A=Pe^{rt}$$

Here $P=1500$, $r=0.025$, and $t=4$.

### Step 2. Substitute the parameters.

$$A=1500e^{(0.025)(4)}=1500e^{0.1}$$

### Step 3. Evaluate and round to cents.

$$A\approx\$1657.76$$

After 4 years, the account balance is about 1,657.76 dollars. Keep the exact expression $1500e^{0.1}$ until the final rounding step.`,
    guided: {
      prompt: String.raw`Worksheet #13: Ryan invests 5,000 dollars in an account that grows continuously at 2.5% per year. Write the model $A=Pe^{rt}$, substitute the parameters, and find the balance after 7 years. Give the amount to the nearest cent.`,
      fields: [
        field("model", "Continuous-growth model", continuousModel(5000, 0.025), "Use A=Pe^(rt). Convert the percent to a decimal first."),
        value("principal", "Principal P, in dollars", 5000),
        value("rate", "Annual rate r as a decimal", 0.025),
        value("time", "Time t, in years", 7),
        field("substitution", "Substitution before evaluation", continuousSubstitution(5000, 0.025, 7, 0.175), "Multiply r by t in the exponent."),
        value("balance", "Balance after 7 years, in dollars", 5956.23, 0.00001),
      ],
    },
    independent: {
      prompt: String.raw`Worksheet #14: Jariah invests 6,500 dollars in a savings account that grows continuously at 3.25% per year. Write the model $A=Pe^{rt}$, substitute the parameters, and find the balance after 18 years. Give the amount to the nearest cent.`,
      fields: [
        field("model", "Continuous-growth model", continuousModel(6500, 0.0325)),
        value("principal", "Principal P, in dollars", 6500),
        value("rate", "Annual rate r as a decimal", 0.0325),
        value("time", "Time t, in years", 18),
        field("substitution", "Substitution before evaluation", continuousSubstitution(6500, 0.0325, 18, 0.585)),
        value("balance", "Balance after 18 years, in dollars", 11667.44, 0.00001),
      ],
    },
  },
  {
    number: 4,
    title: "Solve an exponential equation with technology",
    worked: String.raw`Solve $5=2e^x$ by graphing. Use the graph and a table to estimate the solution to the nearest thousandth.

### Step 1. Graph each side as a function.

Graph $y=5$ and $y=2e^x$. The intersection gives the solution to $5=2e^x$.

### Step 2. Estimate the intersection from the graph.

The graphs intersect near $(0.916,5)$. This gives the estimate $x\approx0.916$.

### Step 3. Check the estimate with a table.

Use a starting value of $0.915$ and a step size of $0.001$. Use the calculator's $e$ or exp key to retain full precision.

| $x$ | $y_1=5$ | $y_2=2e^x$ |
|---:|---:|---:|
| $0.915$ | $5$ | $4.9936$ |
| $0.916$ | $5$ | $4.9985$ |
| $0.917$ | $5$ | $5.0035$ |

At $x=0.916$, the two outputs are approximately equal to the nearest thousandth in $x$. The next table value is above 5, so the intersection estimate is $x\approx0.916$.`,
    workedGraph: {
      domain: [-2, 3],
      range: [-1, 15],
      axisLabels: ["x", "y"],
      exactPointLabels: true,
      functions: [
        { expression: "5", label: "y=5", color: "#64748b", dashed: true },
        { expression: "2*e^x", label: "y=2e^x", color: "#12665a" },
      ],
      points: [{ x: 0.916, y: 5, label: true }],
      instruction: "Use the intersection, then verify the estimate with the table values at 0.915, 0.916, and 0.917.",
    },
    guided: {
      prompt: String.raw`Worksheet #18: Solve $3=0.5e^x$ by graphing. Enter each side as a function, graph the two functions, and mark their intersection. Check the values at $x=1.79$ and $x=1.80$ to four decimal places. Report the solution to the nearest hundredth.`,
      fields: [
        field("target-rule", "Target function rule", ["y=3", "3"], "Enter the constant side as a horizontal function."),
        field("exponential-rule", "Exponential function rule", ["y=0.5e^x", "0.5e^x", "0.5*e^x"], "Enter the coefficient and the exponential term."),
        value("crossing-x", "Intersection x-coordinate and solution", 1.79, 0.005),
        value("crossing-y", "Intersection y-coordinate", 3, 0.01),
        value("v179", "0.5e^x at x=1.79", 2.9947, 0.000049),
        value("v180", "0.5e^x at x=1.80", 3.0248, 0.000049),
      ],
      table: { rows: [
        { input: "x=1.79", fieldId: "v179" },
        { input: "x=1.80", fieldId: "v180" },
      ] },
      graph: {
        domain: [-2, 4],
        range: [-1, 12],
        axisLabels: ["x", "y"],
        exponentialFunctions: [{ fieldId: "exponential-rule", variable: "x" }],
        horizontalTargetField: "target-rule",
        findIntersections: true,
        expectedPoints: [{ x: 1.79, y: 3 }],
        instruction: "Graph both entered rules. Mark the intersection and check the exponential values at 1.79 and 1.80.",
      },
    },
    independent: {
      prompt: String.raw`Worksheet #21: Solve $-11/2=(2/3)e^{x+1}-6$ by graphing. Enter each side as a function, graph the two functions, and mark their intersection. Check the exponential function at $x=-1.29$ and $x=-1.28$ to four decimal places. Report the solution to the nearest hundredth.`,
      fields: [
        field("target-rule", "Target function rule", ["y=-11/2", "-11/2", "y=-5.5", "-5.5"]),
        field("exponential-rule", "Exponential function rule", ["y=(2/3)e^(x+1)-6", "(2/3)*e^(x+1)-6", "2/3*e^(x+1)-6"]),
        value("crossing-x", "Intersection x-coordinate and solution", -1.29, 0.005),
        value("crossing-y", "Intersection y-coordinate", -5.5, 0.01),
        value("v129", "Exponential function at x=−1.29", -5.5012, 0.000049),
        value("v128", "Exponential function at x=−1.28", -5.4961, 0.000049),
      ],
      table: { rows: [
        { input: "x=−1.29", fieldId: "v129" },
        { input: "x=−1.28", fieldId: "v128" },
      ] },
      graph: {
        domain: [-5, 4],
        range: [-8, 2],
        axisLabels: ["x", "y"],
        exponentialFunctions: [{ fieldId: "exponential-rule", variable: "x" }],
        horizontalTargetField: "target-rule",
        findIntersections: true,
        expectedPoints: [{ x: -1.29, y: -5.5 }],
        instruction: "Graph both entered rules. Mark the intersection and check the exponential values at −1.29 and −1.28.",
      },
    },
  },
];
