import type { Lesson11Example } from "../lib/activities/lesson-1-1-practice";

const near = (value: number, tolerance = 0.01) => ({ value, tolerance });

const textField = (id: string, label: string, answers: string[], hint?: string) => ({
  id,
  label,
  answer: answers,
  ...(hint ? { hint } : {}),
});

const numericField = (id: string, label: string, value: number, hint?: string) => ({
  id,
  label,
  answer: near(value),
  ...(hint ? { hint } : {}),
});

const guidedReflexGraph = {
  domain: [-2, 40] as [number, number],
  range: [-0.4, 7] as [number, number],
  axisLabels: ["Distance fallen, d (inches)", "Time, t (seconds)"] as [string, string],
  functions: [{ expression: "sqrt(x)", color: "#b54708", label: "Parent square root", dashed: true }],
  radicalFunctions: [{ fieldId: "curve", variable: "d" as const, domainFieldId: "domain" }],
  coordinateEntry: true,
  expectedPoints: [
    { x: 0, y: 0 },
    { x: 4, y: 0.5 },
    { x: 16, y: 1 },
    { x: 36, y: 1.5 },
  ],
  instruction: "Plot the time values. Compare your curve with the parent graph y=√d.",
};

const independentCyclistGraph = {
  domain: [-0.1, 1.1] as [number, number],
  range: [0, 8] as [number, number],
  axisLabels: ["Time, t (seconds)", "Distance, d (feet)"] as [string, string],
  radicalFunctions: [{ fieldId: "curve", variable: "t" as const, domainFieldId: "domain" }],
  coordinateEntry: true,
  expectedPoints: [
    { x: 0, y: 3 },
    { x: 3 / 8, y: 3.75 },
    { x: 2 / 3, y: 5 },
  ],
  instruction: "Plot the three values from your table. The time domain starts at zero.",
};

const workedInequalityGraph = {
  domain: [-5, 8] as [number, number],
  range: [-4, 6] as [number, number],
  axisLabels: ["x", "y"] as [string, string],
  functions: [{ expression: "sqrt(2*(x+2.5))", samplingBounds: [-2.5, 8] as [number, number], color: "#12665a", dashed: true, shade: "below" as const }],
  points: [{ x: 0, y: 0, label: true, type: "test" as const }],
  instruction: "Dashed boundary. Shade below the curve and only within x≥−2.5.",
};

const num = (id: string, label: string, answer: number, hint?: string) => ({ id, label, answer, ...(hint ? { hint } : {}) });
// The midline format accepts a number or y = value and rejects x = value.
const outputValue = (id: string, label: string, value: number) => ({
  ...num(id, label, value),
  answerFormat: "midline" as const,
});

function rayField(id: string, label: string, variable: "x" | "y", sign: ">=" | "<=", endpoint: string) {
  const right = sign === ">=";
  const bounds = [`${variable}${sign}${endpoint}`, `${endpoint}${right ? "<=" : ">="}${variable}`];
  const forms = [
    ...bounds,
    ...bounds.flatMap((bound) => [`{${variable}|${bound}}`, `{${variable}:${bound}}`]),
    ...(right
      ? [`[${endpoint},infinity)`, `[${endpoint},+infinity)`, `[${endpoint},inf)`, `[${endpoint},+inf)`]
      : [`(-infinity,${endpoint}]`, `(-inf,${endpoint}]`]),
  ];
  return { ...textField(id, label, forms), answerFormat: "closedRay" as const };
}

const txt = (id: string, label: string, answer: string[], hint?: string) => ({ id, label, answer, ...(hint ? { hint } : {}) });
const real = ["all real numbers", "all reals", "ℝ", "(-infinity,infinity)", "(-inf,inf)"];
const none = ["none", "does not exist", "no intercept"];
const increasing = ["increasing", "increases"];
const infinity = ["infinity", "∞", "+∞", "increases without bound"];
const negativeInfinity = ["-infinity", "-∞", "decreases without bound"];
const pt = (x: number, y: number, label = false) => ({ x, y, ...(label ? { label: true } : {}) });

export const lesson44Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Find the domain and range of a square root function",
    worked: String.raw`Identify the domain and range of $f(x)=\sqrt{2x-6}+1$.

### Step 1. Find where the radicand is nonnegative.

$$\begin{aligned}
2x-6&\ge0\\
2x&\ge6\\
x&\ge3
\end{aligned}$$

The domain is $\{x\mid x\ge3\}$.

### Step 2. Find the least output.

At the endpoint $x=3$:

$$f(3)=\sqrt{2(3)-6}+1=1$$

The square root can only increase from this endpoint. The range is $\{y\mid y\ge1\}$.`,
    guided: {
      prompt: String.raw`Find the domain and range of $y=\sqrt{3x-4}$. Show the inequality for the radicand, solve it, then state the minimum output.`,
      fields: [
        textField("guided-radicand-condition", "Condition on the radicand", ["3x-4>=0", "3x−4≥0", "0<=3x-4"], "A real square root has a nonnegative radicand."),
        num("guided-domain-endpoint", "Least x-value in the domain", 4 / 3),
        rayField("guided-domain", "Domain", "x", ">=", "4/3"),
        outputValue("guided-minimum-output", "Minimum output value", 0),
        rayField("guided-range", "Range", "y", ">=", "0"),
      ],
    },
    independent: {
      prompt: String.raw`Find the domain and range of $y=-\sqrt{x-2}+2$. Show the radicand condition and the output at the domain endpoint.`,
      fields: [
        textField("independent-radicand-condition", "Condition on the radicand", ["x-2>=0", "0<=x-2"]),
        num("independent-domain-endpoint", "Least x-value in the domain", 2),
        rayField("independent-domain", "Domain", "x", ">=", "2"),
        outputValue("independent-maximum-output", "Maximum output value", 2),
        rayField("independent-range", "Range", "y", "<=", "2"),
      ],
    },
  },
  {
    number: 2,
    title: "Graph and describe a transformed square root function",
    worked: String.raw`Graph $g(x)=-3\sqrt{x+1}+2$. State the domain and range. Then compare the graph with $f(x)=\sqrt{x}$.

### Step 1. Find the domain.

$$x+1\ge0\qquad x\ge-1$$

### Step 2. Make a table and graph the points.

| $x$ | $g(x)$ |
| ---: | ---: |
| $-1$ | $2$ |
| $0$ | $-1$ |
| $1$ | $2-3\sqrt2\approx-2.24$ |
| $2$ | $2-3\sqrt3\approx-3.20$ |
| $3$ | $-4$ |

The graph starts at $(-1,2)$ and decreases to the right.

### Step 3. State the range and transformations.

The domain is $x\ge-1$. The maximum output is 2, so the range is $y\le2$. The factor $-3$ reflects the parent graph across the x-axis and stretches it vertically by 3. The input $x+1$ shifts it 1 unit left. The $+2$ shifts it 2 units up.`,
    workedGraph: {
      domain: [-2, 5],
      range: [-6, 4],
      axisLabels: ["x", "g(x)"],
      functions: [{ expression: "-3*sqrt(x+1)+2", color: "#12665a" }],
      points: [
        { x: -1, y: 2, label: true }, { x: 0, y: -1, label: true },
        { x: 1, y: 2 - 3 * Math.sqrt(2), label: true },
        { x: 2, y: 2 - 3 * Math.sqrt(3), label: true }, { x: 3, y: -4, label: true },
      ],
      instruction: "The endpoint is (−1,2). The curve decreases to the right.",
    },
    guided: {
      prompt: String.raw`Graph $y=-\frac13\sqrt{x+1}$. Enter the rule using sqrt(...). Complete the table and plot all three pairs. Give the domain, range, and changes to the parent square root.`,
      fields: [
        textField("curve", "Curve rule", ["-(1/3)sqrt(x+1)", "-sqrt(x+1)/3"]),
        numericField("y-1", "Value at x=−1", 0, "Evaluate the radicand at −1 first."),
        numericField("y0", "Value at x=0", -1 / 3),
        numericField("y3", "Value at x=3", -2 / 3),
        rayField("domain", "Domain", "x", ">=", "-1"),
        rayField("range", "Range", "y", "<=", "0"),
        textField("reflection", "Axis of reflection", ["x-axis", "x axis", "x"]),
        numericField("scale", "Vertical scale factor", 1 / 3),
        textField("horizontal", "Horizontal shift", ["left 1", "1 unit left", "1 left"]),
      ],
      table: { rows: [{input:"−1",fieldId:"y-1"}, {input:"0",fieldId:"y0"}, {input:"3",fieldId:"y3"}] },
      graph: {
        domain: [-3, 5], range: [-2, 3], axisLabels: ["x", "y"],
        functions: [{expression:"sqrt(x)", color:"#b54708", label:"Parent square root", dashed:true}],
        radicalFunctions: [{fieldId:"curve"}], coordinateEntry:true,
        expectedPoints: [{x:-1,y:0},{x:0,y:-1/3},{x:3,y:-2/3}],
        instruction: "Use coordinate entry to plot fractions exactly.",
      },
    },
    independent: {
      prompt: String.raw`Graph $y=-\sqrt{x-2}+3$. Enter the rule using sqrt(...). Complete the table and plot all three pairs. State the domain, range, reflection, and both shifts from the parent square root.`,
      fields: [
        textField("curve", "Curve rule", ["-sqrt(x-2)+3", "3-sqrt(x-2)"]),
        numericField("y2", "Value at x=2", 3),
        numericField("y3", "Value at x=3", 2),
        numericField("y6", "Value at x=6", 1),
        rayField("domain", "Domain", "x", ">=", "2"),
        rayField("range", "Range", "y", "<=", "3"),
        textField("reflection", "Axis of reflection", ["x-axis", "x axis", "x"]),
        textField("horizontal", "Horizontal shift", ["right 2", "2 units right", "2 right"]),
        textField("vertical", "Vertical shift", ["up 3", "3 units up", "3 up"]),
      ],
      table: { rows: [{input:"2",fieldId:"y2"}, {input:"3",fieldId:"y3"}, {input:"6",fieldId:"y6"}] },
      graph: {
        domain: [0, 8], range: [-1, 5], axisLabels: ["x", "y"],
        radicalFunctions: [{fieldId:"curve"}], coordinateEntry:true,
        expectedPoints: [{x:2,y:3},{x:3,y:2},{x:6,y:1}],
        instruction: "Plot the three ordered pairs from your table.",
      },
    },
  },
  {
    number: 3,
    title: "Graph and interpret a radical model",
    worked: String.raw`A centrifuge with a radius of 7.8 centimeters uses a required g-force to set its rotations per minute (RPM). The RPM setting is the product of 104.23 and the square root of the g-force. Let $g$ be g-force and $r$ be RPM.

### Step 1. Write the function.

$$r(g)=104.23\sqrt g$$

### Step 2. Complete a table and graph the model.

| G-force $g$ | RPM $r(g)$ |
| ---: | ---: |
| 0 | 0 |
| 400 | 2,085 |
| 800 | 2,948 |
| 1,200 | 3,611 |
| 1,600 | 4,169 |

### Step 3. State the key features.

The domain is $g\ge0$ and the range is $r\ge0$. Both intercepts are at $(0,0)$. The function increases and is positive for $g>0$. As $g$ increases without bound, $r$ also increases without bound.`,
    workedGraph: {
      domain: [0, 1800], range: [0, 5000],
      axisLabels: ["Required g-force", "Centrifuge speed (RPM)"],
      functions: [{ expression: "104.23*sqrt(x)", color: "#12665a" }],
      points: [
        { x: 0, y: 0, label: true }, { x: 400, y: 2085, label: true },
        { x: 800, y: 2948, label: true }, { x: 1200, y: 3611, label: true },
        { x: 1600, y: 4169, label: true },
      ],
      instruction: "The domain and range are nonnegative because both quantities are nonnegative.",
    },
    guided: {
      prompt: String.raw`A ruler falls a distance $d$ inches. The catch time $t$ is one fourth of the square root of the distance. Write the function, state its key features, complete the table, and plot your points with the supplied parent graph $y=\sqrt d$. Enter the rule using sqrt(...).`,
      fields: [
        textField("curve", "Catch-time function t(d)", ["sqrt(d)/4", "(1/4)sqrt(d)"], "The input is distance. Compare the two outputs at the same distance."),
        textField("domain", "Physical domain", ["d>=0", "d≥0", "[0,infinity)", "[0,∞)"]),
        textField("guided-range", "Range", ["t>=0", "t≥0", "[0,infinity)", "[0,∞)"]),
        numericField("time-0", "Catch time at d=0 inches", 0),
        numericField("time-4", "Catch time at d=4 inches", 0.5),
        numericField("time-16", "Catch time at d=16 inches", 1),
        numericField("time-36", "Catch time at d=36 inches", 1.5),
        numericField("ratio", "Ratio of t(d) to the parent output for d>0", 1/4),
        numericField("x-intercept", "d-intercept", 0),
        numericField("y-intercept", "t-intercept", 0),
        textField("direction", "Increase or decrease", ["increasing", "increases"]),
        textField("positive", "Positive outputs occur where", ["d>0", "(0,infinity)", "(0,inf)"]),
        textField("far-right", "Output as distance increases without bound", ["infinity", "∞", "increases without bound"]),
      ],
      table: { rows: [{input:"0",fieldId:"time-0"},{input:"4",fieldId:"time-4"},{input:"16",fieldId:"time-16"},{input:"36",fieldId:"time-36"}] },
      graph: guidedReflexGraph,
    },
    independent: {
      prompt: String.raw`LaRez watches a cyclist from the side of a road. The distance in feet after $t$ seconds is the square root of the sum of 9 and 36 times the square of the time. Write the function using sqrt(...) and ^. Complete the table and graph the function. Give its physical domain, range, intercepts, increase or decrease, sign, and long-term behavior.`,
      fields: [
        textField("curve", "Distance function d(t)", ["sqrt(9+36t^2)", "√(9+36t²)" ]),
        textField("domain", "Physical time domain", ["t>=0", "t≥0", "[0,infinity)", "[0,∞)"]),
        textField("independent-range", "Range", ["d>=3", "d≥3", "[3,infinity)", "[3,∞)"]),
        numericField("distance-0", "Distance at t=0 seconds", 3),
        numericField("distance-3-8", "Distance at t=3/8 second", 3.75),
        numericField("distance-2-3", "Distance at t=2/3 second", 5),
        textField("x-intercept", "t-intercept", ["none", "no t-intercept", "does not exist"]),
        numericField("y-intercept", "d-intercept", 3),
        textField("direction", "Increase or decrease", ["increasing", "increases"]),
        textField("sign", "Sign on the physical domain", ["positive", "always positive"]),
        textField("far-right", "Output as time increases without bound", ["infinity", "∞", "increases without bound"]),
      ],
      table: { rows: [{input:"0",fieldId:"distance-0"},{input:"3/8",fieldId:"distance-3-8"},{input:"2/3",fieldId:"distance-2-3"}] },
      graph: independentCyclistGraph,
    },
  },
  {
    number: 4,
    title: "Graph a square root inequality",
    worked: String.raw`Graph $y<\sqrt{2x+5}$.

### Step 1. Find the domain of the boundary function.

$$2x+5\ge0\qquad x\ge-\frac52$$

The domain includes $x=-2.5$. The inequality's boundary has domain $x\ge-2.5$.

### Step 2. Draw the boundary and select its style.

Graph $y=\sqrt{2x+5}$. Use a dashed curve because the inequality is strict.

### Step 3. Shade the solution region.

Shade below the curve for all $x\ge-2.5$. At $x=-2.5$, values below zero are solutions. For example, $(0,0)$ is in the domain and satisfies $0<\sqrt5$. This test point is in the shaded solution region.`,
    workedGraph: workedInequalityGraph,
    guided: {
      prompt: String.raw`Graph $y\ge-4\sqrt{x+3}$. Find the boundary domain. Enter the square root rule using sqrt(...). Plot the boundary points at $x=-3$, $-2$, and $1$. Choose a boundary style and shaded side. Enter a test point in the graph window, the boundary value at its $x$-coordinate, and whether it satisfies the inequality. Use two decimal places if needed.`,
      fields: [
        textField("curve", "Boundary rule", ["-4sqrt(x+3)"]),
        textField("domain", "Boundary domain", ["x>=-3", "[-3,infinity)", "[-3,inf)"], "Set the radicand greater than or equal to zero."),
        textField("boundary-style", "Boundary style", ["solid"], "Check whether equality belongs to the solution."),
        textField("shade-side", "Shaded side", ["above"]),
        numericField("test-x", "Test point x-coordinate", -2),
        numericField("test-y", "Test point y-coordinate", 0),
        numericField("test-value", "Boundary value at the test point", -4),
        textField("test-satisfies", "Does the test point satisfy the inequality?", ["true", "yes"]),
      ],
      graph: {
        domain: [-6,6], range: [-12,6], axisLabels: ["x","y"],
        plotInequality: true, coordinateEntry: true,
        radicalFunctions: [{fieldId:"curve"}],
        expectedPoints: [{x:-3,y:0},{x:-2,y:-4},{x:1,y:-8}],
        instruction: "Plot the endpoint and two more points on the boundary.",
      },
      testPoint: { radical: "-4sqrt(x+3)", relation: "at-least" },
    },
    independent: {
      prompt: String.raw`Graph $y>2\sqrt{x+7}-5$. Find the boundary domain. Enter the square root rule using sqrt(...). Plot the boundary points at $x=-7$, $-6$, and $-3$. Choose a boundary style and shaded side. Enter a test point in the graph window, the boundary value at its $x$-coordinate, and whether it satisfies the inequality. Use two decimal places if needed.`,
      fields: [
        textField("curve", "Boundary rule", ["2sqrt(x+7)-5"]),
        textField("domain", "Boundary domain", ["x>=-7", "[-7,infinity)", "[-7,inf)"]),
        textField("boundary-style", "Boundary style", ["dashed"]),
        textField("shade-side", "Shaded side", ["above"]),
        numericField("test-x", "Test point x-coordinate", -3),
        numericField("test-y", "Test point y-coordinate", 0),
        numericField("test-value", "Boundary value at the test point", -1),
        textField("test-satisfies", "Does the test point satisfy the inequality?", ["true", "yes"]),
      ],
      graph: {
        domain: [-9,5], range: [-8,7], axisLabels: ["x","y"],
        plotInequality: true, coordinateEntry: true,
        radicalFunctions: [{fieldId:"curve"}],
        expectedPoints: [{x:-7,y:-5},{x:-6,y:-3},{x:-3,y:-1}],
        instruction: "Plot the endpoint and two more points on the boundary.",
      },
      testPoint: { radical: "2sqrt(x+7)-5", relation: "greater-than" },
    },
  },
  {
    number: 5,
    title: "Graph cube root functions",
    worked: String.raw`Graph each function. State its domain and range.

### Step 1. Graph $g(x)=\frac13\sqrt[3]{x}$

Multiply each output of $\sqrt[3]{x}$ by $\frac13$.

| $x$ | $g(x)$ |
|---:|---:|
| $-2$ | $\approx-0.42$ |
| $-1$ | $\approx-0.33$ |
| $0$ | $0$ |
| $1$ | $\approx0.33$ |
| $2$ | $\approx0.42$ |

The graph passes through $(0,0)$. The domain and range are all real numbers.

### Step 2. Graph $g(x)=\sqrt[3]{x+5}$

Shift the parent graph 5 units left. Its center is $(-5,0)$.

| $x$ | $g(x)$ |
|---:|---:|
| $-7$ | $\approx-1.26$ |
| $-6$ | $-1$ |
| $-5$ | $0$ |
| $-4$ | $1$ |
| $-3$ | $\approx1.26$ |

The domain and range are all real numbers.

### Step 3. Graph $g(x)=\sqrt[3]{4-x}+1$

Rewrite $4-x$ as $-(x-4)$. Reflect the parent graph across the $x$-axis, then shift it 4 units right and 1 unit up. Its center is $(4,1)$.

| $x$ | $g(x)$ |
|---:|---:|
| $2$ | $\approx2.26$ |
| $3$ | $2$ |
| $4$ | $1$ |
| $5$ | $0$ |
| $6$ | $\approx-0.26$ |

The domain and range are all real numbers.`,
    workedGraph: {
      domain: [-8, 8], range: [-3, 4], axisLabels: ["x", "g(x)"],
      functions: [
        { expression: "(1/3)*cbrt(x)", color: "#12665a", label: "a. Center (0, 0)" },
        { expression: "cbrt(x+5)", color: "#b54708", label: "b. Center (−5, 0)", dashed: true },
        { expression: "cbrt(4-x)+1", color: "#2563eb", label: "c. Center (4, 1)" },
      ],
      points: [
        ...[-2, -1, 0, 1, 2].map((x) => pt(x, Math.cbrt(x)/3, x===0)),
        ...[-7, -6, -5, -4, -3].map((x) => pt(x, Math.cbrt(x+5), x===-5)),
        ...[2, 3, 4, 5, 6].map((x) => pt(x, Math.cbrt(4-x)+1, x===4)),
      ],
      instruction: "Curves a, b, and c show the three functions. Each marked point is the curve center.",
    },
    guided: {
      prompt: String.raw`Graph $f(x)=3\sqrt[3]{x-2}$. Type the rule using cbrt(...). Complete the table and plot its three points. State the center, domain, and range.`,
      fields: [
        txt("curve", "Curve rule", ["3cbrt(x-2)"]),
        num("center-x", "Center x-coordinate", 2, "The input that makes the radicand zero gives the center."),
        num("center-y", "Center y-coordinate", 0),
        num("y-at-1", "f(1)", -3), num("y-at-2", "f(2)", 0), num("y-at-3", "f(3)", 3),
        txt("domain", "Domain", real),
        txt("range", "Range", real),
      ],
      table: { rows: [
        { input: "1", fieldId: "y-at-1" }, { input: "2", fieldId: "y-at-2" }, { input: "3", fieldId: "y-at-3" },
      ] },
      graph: {
        domain: [-2, 6], range: [-6, 6], axisLabels: ["x", "f(x)"],
        radicalFunctions: [{fieldId:"curve"}], coordinateEntry: true, expectedPoints: [pt(1, -3), pt(2, 0), pt(3, 3)],
        instruction: "Plot the three points from your table.",
      },
    },
    independent: {
      prompt: String.raw`Graph $f(x)=-\sqrt[3]{x-2}+9$. Type the rule using cbrt(...). Complete the table and plot its three points. State the center, domain, and range.`,
      fields: [
        txt("curve", "Curve rule", ["-cbrt(x-2)+9"]),
        num("center-x", "Center x-coordinate", 2), num("center-y", "Center y-coordinate", 9),
        num("y-at-1", "f(1)", 10), num("y-at-2", "f(2)", 9), num("y-at-3", "f(3)", 8),
        txt("domain", "Domain", real),
        txt("range", "Range", real),
      ],
      table: { rows: [
        { input: "1", fieldId: "y-at-1" }, { input: "2", fieldId: "y-at-2" }, { input: "3", fieldId: "y-at-3" },
      ] },
      graph: {
        domain: [-2, 6], range: [5, 13], axisLabels: ["x", "f(x)"],
        radicalFunctions: [{fieldId:"curve"}], coordinateEntry: true, expectedPoints: [pt(1, 10), pt(2, 9), pt(3, 8)],
        instruction: "Plot the three points from your table.",
      },
    },
  },
  {
    number: 6,
    title: "Compare radical functions",
    worked: String.raw`Examine $p(x)=-2\sqrt[3]{x-6}$ and the supplied graph of $q(x)$. Graph $p$. Compare the domain and range, intercepts, increase or decrease, positive and negative values, and end behavior.

### Step 1. Make a table for $p$.

| $x$ | $p(x)$ |
|---:|---:|
| $0$ | $\approx3.63$ |
| $2$ | $\approx3.17$ |
| $4$ | $\approx2.52$ |
| $6$ | $0$ |
| $8$ | $\approx-2.52$ |
| $10$ | $\approx-3.17$ |

Plot these points and draw the decreasing cube root curve. Its center and $x$-intercept are $(6,0)$.

### Step 2. Read the supplied graph of $q$.

The graph begins at $(6,0)$ and extends right and down. Thus, $q$ has domain $x\ge6$ and range $y\le0$.

### Step 3. Compare the features.

| Feature | $p(x)$ | $q(x)$ |
|---|---|---|
| Domain | all real numbers | $x\ge6$ |
| Range | all real numbers | $y\le0$ |
| Intercepts | $x=6$; $y\approx3.63$ | $x=6$; no $y$-intercept |
| Increase or decrease | decreasing | decreasing |
| Positive or negative | positive for $x<6$; negative for $x>6$ | negative for $x>6$ |
| End behavior | $x\to-\infty$, $p(x)\to\infty$; $x\to\infty$, $p(x)\to-\infty$ | $x\to\infty$, $q(x)\to-\infty$ |

$p$ has an odd root index, so its domain and range are all real numbers. $q$ has an even root index, so its graph has a domain endpoint.`,
    workedGraph: {
      domain: [-2, 12], range: [-5, 5], axisLabels: ["x", "y"],
      functions: [
        { expression: "-2*cbrt(x-6)", color: "#12665a", label: "p(x)" },
        { expression: "-2*sqrt(x-6)", samplingBounds: [6,12], color: "#b54708", label: "q(x)", dashed: true },
      ],
      points: [0,2,4,6,8,10].map((x)=>pt(x,-2*Math.cbrt(x-6),x===6)),
      instruction: "The curves are labeled p(x) and q(x). The labeled point is their shared x-intercept.",
    },
    guided: {
      prompt: String.raw`Examine $p(x)=\sqrt[3]{x}-2$ and the supplied graph of $q(x)$. Type the rule for $p$ using cbrt(...) or sqrt(...). Complete its table and plot its points. Compare the two functions. Use inequalities or interval notation for domains, ranges, and signs. Use none when a feature does not occur. State the parity of each root index. Enter the domain feature that justifies each choice.`,
      fields: [
        txt("curve", "Rule for p(x)", ["cbrt(x)-2"], "Use the cube root parent rule and adjust the output."),
        num("p-at-minus-8", "p(−8)", -4), num("p-at-minus-1", "p(−1)", -3), num("p-at-0", "p(0)", -2),
        num("p-at-1", "p(1)", -1), num("p-at-8", "p(8)", 0),
        txt("p-domain", "Domain of p", real), txt("p-range", "Range of p", real),
        txt("q-domain", "Domain of q", ["x>=0", "[0,infinity)", "[0,inf)"]),
        txt("q-range", "Range of q", ["y>=-2", "q(x)>=-2", "[-2,infinity)", "[-2,inf)"]),
        num("p-x", "x-intercept of p", 8), num("p-y", "y-intercept of p", -2),
        num("q-x", "x-intercept of q", 4), num("q-y", "y-intercept of q", -2),
        txt("p-order", "Increase or decrease for p", increasing),
        txt("q-order", "Increase or decrease for q", increasing),
        txt("p-positive", "Inputs where p is positive", ["x>8", "(8,infinity)", "(8,inf)"]),
        txt("p-negative", "Inputs where p is negative", ["x<8", "(-infinity,8)", "(-inf,8)"]),
        txt("q-positive", "Inputs where q is positive", ["x>4", "(4,infinity)", "(4,inf)"]),
        txt("q-negative", "Inputs where q is negative", ["0<=x<4", "[0,4)"]),
        txt("p-left", "Limit of p as x goes to negative infinity", negativeInfinity),
        txt("p-right", "Limit of p as x goes to infinity", infinity),
        txt("q-right", "Limit of q as x goes to infinity", infinity),
        txt("p-parity", "Root index parity of p", ["odd"]),
        txt("q-parity", "Root index parity of q", ["even"]),
        txt("p-evidence", "Domain feature that supports p’s index parity", ["all real numbers", "all real inputs", "no endpoint", "domain is all real numbers"]),
        txt("q-evidence", "Domain feature that supports q’s index parity", ["endpoint", "domain endpoint", "one endpoint", "domain is a ray"]),
      ],
      table: { rows: [
        { input: "−8", fieldId: "p-at-minus-8" }, { input: "−1", fieldId: "p-at-minus-1" },
        { input: "0", fieldId: "p-at-0" }, { input: "1", fieldId: "p-at-1" }, { input: "8", fieldId: "p-at-8" },
      ] },
      graph: {
        domain: [-10, 10], range: [-5, 5], axisLabels: ["x", "y"],
        functions: [{ expression: "sqrt(x)-2", samplingBounds:[0,10], color: "#b54708", label: "q(x)", dashed: true }],
        radicalFunctions: [{fieldId:"curve"}],
        coordinateEntry: true,
        expectedPoints: [pt(-8, -4), pt(-1, -3), pt(0, -2), pt(1, -1), pt(8, 0)],
        instruction: "Plot the table points for p(x). The supplied curve is q(x).",
      },
    },
    independent: {
      prompt: String.raw`Examine $p(x)=\sqrt{x-2}+5$ and the supplied graph of $q(x)$. Type the rule for $p$ using cbrt(...) or sqrt(...). Complete its table and plot its points. Compare the two functions. Use inequalities or interval notation for domains, ranges, and signs. Use none when a feature does not occur. State the parity of each root index. Enter the domain feature that justifies each choice.`,
      fields: [
        txt("curve", "Rule for p(x)", ["sqrt(x-2)+5"]),
        num("p-at-2", "p(2)", 5), num("p-at-3", "p(3)", 6), num("p-at-6", "p(6)", 7),
        txt("p-domain", "Domain of p", ["x>=2", "[2,infinity)", "[2,inf)"]),
        txt("p-range", "Range of p", ["y>=5", "p(x)>=5", "[5,infinity)", "[5,inf)"]),
        txt("q-domain", "Domain of q", ["x<=2", "(-infinity,2]", "(-inf,2]"]),
        txt("q-range", "Range of q", ["y>=5", "q(x)>=5", "[5,infinity)", "[5,inf)"]),
        txt("p-x", "x-intercept of p", none),
        txt("p-y", "y-intercept of p", none),
        txt("q-x", "x-intercept of q", none),
        {id:"q-y", label:"y-intercept of q, to the nearest tenth", answer:{value:6.4,tolerance:0.049}},
        txt("p-order", "Increase or decrease for p", increasing),
        txt("q-order", "Increase or decrease for q", ["decreasing", "decreases"]),
        txt("p-positive", "Inputs where p is positive", ["x>=2", "[2,infinity)", "[2,inf)", "all of its domain", "entire domain"]),
        txt("p-negative", "Inputs where p is negative", none),
        txt("q-positive", "Inputs where q is positive", ["x<=2", "(-infinity,2]", "(-inf,2]", "all of its domain", "entire domain"]),
        txt("q-negative", "Inputs where q is negative", none),
        txt("p-right", "Limit of p as x goes to infinity", infinity),
        txt("q-left", "Limit of q as x goes to negative infinity", infinity),
        txt("p-parity", "Root index parity of p", ["even"]),
        txt("q-parity", "Root index parity of q", ["even"]),
        txt("p-evidence", "Domain feature that supports p’s index parity", ["endpoint", "domain endpoint", "one endpoint", "x>=2"]),
        txt("q-evidence", "Domain feature that supports q’s index parity", ["endpoint", "domain endpoint", "one endpoint", "domain is a ray"]),
      ],
      table: { rows: [
        { input: "2", fieldId: "p-at-2" }, { input: "3", fieldId: "p-at-3" }, { input: "6", fieldId: "p-at-6" },
      ] },
      graph: {
        domain: [-2, 8], range: [0, 10], axisLabels: ["x", "y"],
        functions: [{ expression: "sqrt(2-x)+5", samplingBounds:[-2,2], color: "#b54708", label: "q(x)", dashed: true }],
        radicalFunctions: [{fieldId:"curve"}],
        coordinateEntry: true, expectedPoints: [pt(2, 5), pt(3, 6), pt(6, 7)],
        instruction: "Plot the table points for p(x). The supplied curve is q(x).",
      },
    },
  },
  {
    number: 7,
    title: "Write a radical function from its graph",
    worked: String.raw`Write a radical function for the supplied graph.

### Step 1. Identify the index.

The graph has all real inputs and outputs. Its index is odd. A cube root is an odd-index model that fits this graph.

### Step 2. Read the center.

The center is $(-3,-4)$. In $g(x)=a\sqrt[3]{x-h}+k$, this gives $h=-3$ and $k=-4$.

### Step 3. Use a second point to find $a$.

The graph passes through $(-2,-2)$.

Substitute the point and the center.

$$-2=a\sqrt[3]{-2-(-3)}-4$$

The cube root is 1. Add 4 to both sides to obtain $a=2$.

### Step 4. Write the function.

$$g(x)=2\sqrt[3]{x+3}-4$$`,
    workedGraph: {
      domain: [-8, 4], range: [-9, 2], axisLabels: ["x", "y"],
      functions: [{ expression: "2*cbrt(x+3)-4", color: "#12665a", label: "g(x)" }],
      points: [pt(-3, -4, true), pt(-2, -2, true)],
      instruction: "The supplied curve is labeled g(x). The marked points show its center and a second point.",
    },
    guided: {
      prompt: String.raw`Model the supplied graph with a square root or cube root. Identify the index and give the domain feature that supports it. Read the center. Use the point at $x=1$ to find $a$. Plot both points. Enter the center, scale, and function. Use sqrt(...) or cbrt(...) in the rule.`,
      fields: [
        num("root-index", "Index of the root model", 3),
        txt("index-evidence", "Domain feature that supports the index", ["all real numbers", "all real inputs", "no endpoint"]),
        num("center-x", "Center x-coordinate h", 2, "Find the point where the curve changes from bending up to bending down."), num("center-y", "Center y-coordinate k", 1),
        num("point-y", "Output at x=1", 0),
        num("scale", "Scale factor a", 1),
        txt("formula", "Function g(x)", ["cbrt(x-2)+1", "∛(x-2)+1"]),
      ],
      graph: {
        domain: [-4, 8], range: [-2, 5], axisLabels: ["x", "y"],
        functions: [{ expression: "cbrt(x-2)+1", color: "#b54708", label: "Supplied graph", dashed: true }],
        radicalFunctions: [{ fieldId: "formula" }], coordinateEntry: true,
        expectedPoints: [pt(2, 1), pt(1, 0)],
        instruction: "Use the supplied curve. Plot its center and the point where x=1. Enter your formula to graph it.",
      },
    },
    independent: {
      prompt: String.raw`Model the supplied graph with a square root or cube root. Identify the index and give the domain feature that supports it. Read the center and the output at $x=1$. Plot both points. Determine the scale and function. Use sqrt(...) or cbrt(...) in the rule.`,
      fields: [
        num("root-index", "Index of the root model", 3),
        txt("index-evidence", "Domain feature that supports the index", ["all real numbers", "all real inputs", "no endpoint"]),
        num("center-x", "Center x-coordinate h", 0), num("center-y", "Center y-coordinate k", 0),
        num("point-y", "Output at x=1", 4),
        num("scale", "Scale factor a", 4),
        txt("formula", "Function g(x)", ["4cbrt(x)"]),
      ],
      graph: {
        domain: [-4, 4], range: [-7, 7], axisLabels: ["x", "y"],
        functions: [{ expression: "4*cbrt(x)", color: "#b54708", label: "Supplied graph", dashed: true }],
        radicalFunctions: [{ fieldId: "formula" }], coordinateEntry: true,
        expectedPoints: [pt(0, 0), pt(1, 4)],
        instruction: "Use the supplied curve. Plot its center and the point where x=1. Enter your formula to graph it.",
      },
    },
  },
];
