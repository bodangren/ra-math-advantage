import type { Lesson11Example } from "../lib/activities/lesson-1-1-practice";

const field = (id: string, label: string, answer: string | string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

const numberField = (id: string, label: string, answer: number) => ({ id, label, answer });

const logGraph = (
  domain: [number, number],
  range: [number, number],
  fieldIds: string[],
  expectedPoints: { x: number; y: number }[],
) => ({
  domain,
  range,
  axisLabels: ["x", "y"] as [string, string],
  coordinateEntry: true,
  instruction:
    "Enter the rules to draw the branches. Plot the requested points, then describe each graph.",
  logarithmicFunctions: fieldIds.map((fieldId) => ({ fieldId })),
  expectedPoints,
});

const logRule = (id: string, label: string, answer: string, hint?: string) =>
  field(id, label, answer, hint);

const allReal = ["all real numbers", "all reals", "(-∞,∞)", "(-infinity,infinity)"];
const positiveInfinity = ["∞", "+∞", "infinity", "+infinity"];
const negativeInfinity = ["-∞", "-infinity"];
const asymptote = (x: number) => ({
  expression: String(x),
  orientation: "horizontal" as const,
  color: "#64748b",
  dashed: true,
  label: `Asymptote x = ${x}`,
});

function parentFeatures(first: string, second: string) {
  return [
    field("domain", "Common domain", ["x>0", "(0,∞)", "(0,infinity)"]),
    field("range", "Common range", allReal),
    field("asymptote", "Common vertical asymptote", "x=0"),
    numberField("x-intercept", "Common x-intercept, x value", 1),
    field("y-intercept", "Common y-intercept", ["none", "no", "does not exist"]),
    field("first-direction", `${first} direction`, ["decreasing", "decreases"]),
    field("second-direction", `${second} direction`, ["increasing", "increases"]),
    field("first-left", `${first} limit as x approaches 0 from the right`, positiveInfinity),
    field("first-right", `${first} limit as x increases without bound`, negativeInfinity),
    field("second-left", `${second} limit as x approaches 0 from the right`, negativeInfinity),
    field("second-right", `${second} limit as x increases without bound`, positiveInfinity),
  ];
}

export const lesson61Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Write logarithmic equations in exponential form",
    worked: String.raw`Write each equation in exponential form.

### Step 1. Match the three positions.

In $\log_b a=c$, the base is $b$, the argument is $a$, and the exponent is $c$. The equivalent exponential equation is $b^c=a$.

### Step 2. Apply the rule.

$$\log_4 64=3\quad\Longrightarrow\quad4^3=64$$

$$\log_3\left(\frac1{243}\right)=-5\quad\Longrightarrow\quad3^{-5}=\frac1{243}$$

$$\log_9 3=\frac12\quad\Longrightarrow\quad9^{1/2}=3$$`,
    guided: {
      prompt: String.raw`Rewrite each equation in exponential form. #1: $\log_{15}225=2$. #2: $\log_3(1/27)=-3$. #6: $\log_4 32=5/2$. Enter the base, argument, and exponent for each equation. Then enter the exponential equation.`,
      fields: [
        {
          ...numberField("guided-1-base", "#1 base", 15),
          hint: "In $\\log_b a=c$, write $b^c=a$.",
        },
        numberField("guided-1-argument", "#1 argument", 225),
        numberField("guided-1-exponent", "#1 exponent", 2),
        field("guided-1-equation", "#1 exponential equation", ["15^2=225", "15²=225"]),
        numberField("guided-2-base", "#2 base", 3),
        numberField("guided-2-argument", "#2 argument", 1 / 27),
        numberField("guided-2-exponent", "#2 exponent", -3),
        field("guided-2-equation", "#2 exponential equation", ["3^-3=1/27", "3⁻³=1/27"]),
        numberField("guided-6-base", "#6 base", 4),
        numberField("guided-6-argument", "#6 argument", 32),
        numberField("guided-6-exponent", "#6 exponent", 2.5),
        field("guided-6-equation", "#6 exponential equation", ["4^(5/2)=32", "4^(2.5)=32"]),
      ],
    },
    independent: {
      prompt: String.raw`Rewrite each equation in exponential form. #4: $\log_3 243=5$. #3: $\log_5(1/25)=-2$. Then rewrite the Check equation $\log_{125}5=1/3$ in exponential form. Enter each position separately.`,
      fields: [
        numberField("independent-4-base", "#4 base", 3),
        numberField("independent-4-argument", "#4 argument", 243),
        numberField("independent-4-exponent", "#4 exponent", 5),
        field("independent-4-equation", "#4 exponential equation", ["3^5=243", "3⁵=243"]),
        numberField("independent-3-base", "#3 base", 5),
        numberField("independent-3-argument", "#3 argument", 1 / 25),
        numberField("independent-3-exponent", "#3 exponent", -2),
        field("independent-3-equation", "#3 exponential equation", ["5^-2=1/25", "5⁻²=1/25"]),
        numberField("independent-check-base", "Check base", 125),
        numberField("independent-check-argument", "Check argument", 5),
        numberField("independent-check-exponent", "Check exponent", 1 / 3),
        field("independent-check-equation", "Check exponential equation", [
          "125^(1/3)=5",
          "125^(0.3333333333333333)=5",
        ]),
      ],
    },
  },
  {
    number: 2,
    title: "Write exponential equations in logarithmic form",
    worked: String.raw`Write each equation in logarithmic form.

### Step 1. Identify the base, result, and exponent.

In $b^c=a$, the base is $b$, the result is $a$, and the exponent is $c$. Write $\log_b a=c$.

### Step 2. Apply the rule to each equation.

$$7^6=117649\quad\Longrightarrow\quad\log_7 117649=6$$

$$8^{-3}=\frac1{512}\quad\Longrightarrow\quad\log_8\left(\frac1{512}\right)=-3$$

$$8^{2/3}=4\quad\Longrightarrow\quad\log_8 4=\frac23$$`,
    guided: {
      prompt: String.raw`Rewrite each exponential equation in logarithmic form. #7: $2^7=128$. #8: $3^{-4}=1/81$. #12: $64^{2/3}=16$. Enter the base, argument, and exponent for each equation, then enter its logarithmic form.`,
      fields: [
        { ...numberField("guided-7-base", "#7 base", 2), hint: "In $b^c=a$, write $\\log_b a=c$." },
        numberField("guided-7-argument", "#7 argument", 128),
        numberField("guided-7-exponent", "#7 exponent", 7),
        field("guided-7-equation", "#7 logarithmic equation", ["log_2(128)=7", "log2(128)=7"]),
        numberField("guided-8-base", "#8 base", 3),
        numberField("guided-8-argument", "#8 argument", 1 / 81),
        numberField("guided-8-exponent", "#8 exponent", -4),
        field("guided-8-equation", "#8 logarithmic equation", ["log_3(1/81)=-4", "log3(1/81)=-4"]),
        numberField("guided-12-base", "#12 base", 64),
        numberField("guided-12-argument", "#12 argument", 16),
        numberField("guided-12-exponent", "#12 exponent", 2 / 3),
        field("guided-12-equation", "#12 logarithmic equation", [
          "log_64(16)=2/3",
          "log64(16)=2/3",
        ]),
      ],
    },
    independent: {
      prompt: String.raw`Rewrite each exponential equation in logarithmic form. #11: $2^9=512$. #9: $7^{-2}=1/49$. Mixed #42: $7776^{1/5}=6$. Enter the base, argument, and exponent for each equation, then enter its logarithmic form.`,
      fields: [
        numberField("independent-11-base", "#11 base", 2),
        numberField("independent-11-argument", "#11 argument", 512),
        numberField("independent-11-exponent", "#11 exponent", 9),
        field("independent-11-equation", "#11 logarithmic equation", [
          "log_2(512)=9",
          "log2(512)=9",
        ]),
        numberField("independent-9-base", "#9 base", 7),
        numberField("independent-9-argument", "#9 argument", 1 / 49),
        numberField("independent-9-exponent", "#9 exponent", -2),
        field("independent-9-equation", "#9 logarithmic equation", [
          "log_7(1/49)=-2",
          "log7(1/49)=-2",
        ]),
        numberField("independent-42-base", "#42 base", 7776),
        numberField("independent-42-argument", "#42 argument", 6),
        numberField("independent-42-exponent", "#42 exponent", 1 / 5),
        field("independent-42-equation", "#42 logarithmic equation", [
          "log_7776(6)=1/5",
          "log7776(6)=1/5",
        ]),
      ],
    },
  },
  {
    number: 3,
    title: "Evaluate logarithmic expressions",
    worked: String.raw`Evaluate $\log_{216}6$.

### Step 1. Convert to exponential form.

Let $\log_{216}6=y$. Then $216^y=6$.

### Step 2. Write both sides with base 6.

Since $216=6^3$, $(6^3)^y=6^1$, so $6^{3y}=6^1$.

### Step 3. Equate exponents and solve.

Therefore $3y=1$ and $y=\frac13$.

The base is $216$, the argument is $6$, and the value is $\frac13$.`,
    guided: {
      prompt: String.raw`Evaluate $\log_{27}81$. First set $y=\log_{27}81$. Show the common-base equation, solve for $y$, and give the logarithm value.`,
      fields: [
        {
          ...numberField("guided-16-base", "Base", 27),
          hint: "Write 27 and 81 as powers of 3, then equate the exponents.",
        },
        numberField("guided-16-argument", "Argument", 81),
        field("guided-16-common-base", "Common-base equation", ["(3^3)^y=3^4", "3^(3y)=3^4"]),
        field("guided-16-solution", "Equation and solution for y", ["3y=4;y=4/3", "3y=4, y=4/3"]),
        numberField("guided-16-value", "Logarithm value", 4 / 3),
      ],
    },
    independent: {
      prompt: String.raw`Evaluate $\log_4(1/32)$. First set $y=\log_4(1/32)$. Show the common-base equation, solve for $y$, and give the logarithm value.`,
      fields: [
        numberField("independent-17-base", "Base", 4),
        numberField("independent-17-argument", "Argument", 1 / 32),
        field("independent-17-common-base", "Common-base equation", [
          "(2^2)^y=2^-5",
          "2^(2y)=2^-5",
        ]),
        field("independent-17-solution", "Equation and solution for y", [
          "2y=-5;y=-5/2",
          "2y=-5, y=-5/2",
        ]),
        numberField("independent-17-value", "Logarithm value", -2.5),
      ],
    },
  },
  {
    number: 4,
    title: "Find an inverse of an exponential model",
    worked: String.raw`Air pressure outside the aircraft is $P=B(10^{-9h/100})$. Here $B=14.7$ pounds per square inch is sea-level pressure, and $h$ is altitude in miles. Find altitude from known pressure.

### Step 1. Isolate the exponential expression.

Substitute $B=14.7$. Then divide by $14.7$:

$$P=14.7(10^{-9h/100}),\qquad\frac{P}{14.7}=10^{-9h/100}$$

### Step 2. Take the logarithm with base 10.

$\log_{10}(P/14.7)=-9h/100$.

### Step 3. Solve for altitude $h$.

$$h=-\frac{100}{9}\log_{10}\left(\frac{P}{14.7}\right).$$

The inverse takes a pressure in pounds per square inch. It returns altitude in miles.`,
    guided: {
      prompt: String.raw`In Worksheet #23, the guitar value is $y=400(1.0065)^x$. Here $x$ is years, and $400$ dollars is the initial cost. Solve for $x$ when $y$ is known. Enter the equation after division and the inverse equation.`,
      fields: [
        {
          ...field("guided-23-divide", "After dividing by 400", "y/400=(1.0065)^x"),
          hint: "Divide by the initial cost, then use the inverse logarithm with base 1.0065.",
        },
        field("guided-23-solution", "Solve directly for x", [
          "x=log_(1.0065)(y/400)",
          "x=ln(y/400)/ln(1.0065)",
          "x=log(y/400)/log(1.0065)",
        ]),
        numberField("guided-23-base", "Exponential base", 1.0065),
        field("guided-23-argument", "Logarithm argument", "y/400"),
        field("guided-23-exponent", "Unknown exponent", "x"),
      ],
    },
    independent: {
      prompt: String.raw`In mixed exercise #44, Maria invests $1000 in a savings account that pays 4% interest compounded annually. The account value after $x$ years is $A=1000(1.04^x)$. Solve for $x$ when the account value $A$ is known. Enter the equation after division and the inverse equation.`,
      fields: [
        field("independent-44-divide", "After dividing by 1000", "A/1000=1.04^x"),
        field("independent-44-solution", "Solve directly for x", [
          "x=log_(1.04)(A/1000)",
          "x=ln(A/1000)/ln(1.04)",
          "x=log(A/1000)/log(1.04)",
        ]),
        numberField("independent-44-base", "Exponential base", 1.04),
        field("independent-44-argument", "Logarithm argument", "A/1000"),
        field("independent-44-exponent", "Unknown exponent", "x"),
      ],
    },
  },

  {
    number: 5,
    title: "Graph logarithmic functions",
    worked: String.raw`Graph $f(x)=\log_6x$ and $g(x)=\log_{1/4}x$.

### Step 1. Find the inputs that give outputs −1, 0, and 1.

Use $x=b^y$ to find each input. For example, $6^{-1}=\frac16$ and $(\frac14)^{-1}=4$.

| Output $y$ | Input for $f$ | Input for $g$ |
| ---: | ---: | ---: |
| $-1$ | $\frac16$ | $4$ |
| $0$ | $1$ | $1$ |
| $1$ | $6$ | $\frac14$ |

### Step 2. Plot the pairs and draw the curves.

Both curves pass through $(1,0)$. Draw each curve only to the right of $x=0$.`,
    workedGraph: {
      domain: [-1, 8],
      range: [-4, 4],
      axisLabels: ["x", "y"],
      functions: [
        { expression: "ln(x)/ln(6)", label: "f, base 6" },
        { expression: "ln(x)/ln(0.25)", label: "g, base 1/4" },
        asymptote(0),
      ],
      points: [
        { x: 1 / 6, y: -1 },
        { x: 1, y: 0 },
        { x: 6, y: 1 },
        { x: 4, y: -1 },
        { x: 0.25, y: 1 },
      ],
      instruction: "The two curves share a point at (1, 0). The dashed line shows the asymptote.",
    },
    workedAfterGraph: String.raw`### Step 3. Compare the properties.

Both domains are $(0,\infty)$. Both ranges are all real numbers. The $x$-intercept is $(1,0)$. There is no $y$-intercept. The vertical asymptote is $x=0$.

| Function | Direction | As $x\to0^+$ | As $x\to\infty$ |
| --- | --- | ---: | ---: |
| $f$ | Increasing | $-\infty$ | $\infty$ |
| $g$ | Decreasing | $\infty$ | $-\infty$ |`,
    guided: {
      prompt: String.raw`Worksheet #24 and #26 give $f(x)=\log_{1/9}x$ and $g(x)=\log_2x$. Type the two rules. Plot each curve's points with outputs $-1,0,1$. Plot a shared point once. Give the common graph properties and the end behavior of each curve. For a fractional base, you can enter log_(1/9)(x).`,
      fields: [
        logRule(
          "guided-24-rule",
          "#24 logarithmic rule",
          "log_(1/9)(x)",
          "Rewrite log_b(x) = y as x = b^y to find the first coordinate for each output.",
        ),
        logRule("guided-26-rule", "#26 logarithmic rule", "log_2(x)"),
        ...parentFeatures("#24", "#26"),
      ],
      graph: logGraph(
        [-1, 10],
        [-4, 4],
        ["guided-24-rule", "guided-26-rule"],
        [
          { x: 9, y: -1 },
          { x: 1, y: 0 },
          { x: 1 / 9, y: 1 },
          { x: 0.5, y: -1 },
          { x: 2, y: 1 },
        ],
      ),
    },
    independent: {
      prompt: String.raw`Worksheet #25 and #27 give $f(x)=\log_{1/5}x$ and $g(x)=\log_8x$. Type the two rules. Plot each curve's points with outputs $-1,0,1$. Plot a shared point once. Give the common graph properties and the end behavior of each curve.`,
      fields: [
        logRule("independent-25-rule", "#25 logarithmic rule", "log_(1/5)(x)"),
        logRule("independent-27-rule", "#27 logarithmic rule", "log_8(x)"),
        ...parentFeatures("#25", "#27"),
      ],
      graph: logGraph(
        [-1, 10],
        [-4, 4],
        ["independent-25-rule", "independent-27-rule"],
        [
          { x: 5, y: -1 },
          { x: 1, y: 0 },
          { x: 0.2, y: 1 },
          { x: 0.125, y: -1 },
          { x: 8, y: 1 },
        ],
      ),
    },
  },
  {
    number: 6,
    title: "Graph transformed logarithmic functions",
    worked: String.raw`Graph $g(x)=2\log_{10}(x+3)-1$.

### Step 1. Identify the changes to the parent graph.

Start with $f(x)=\log_{10}x$. Stretch the graph vertically by 2. Shift it left 3 and down 1.

### Step 2. Map the parent points and plot them.

Apply $(x,y)\mapsto(x-3,2y-1)$ to each pair.

| Parent $(x,y)$ | Transformed pair |
| --- | --- |
| $(0.1,-1)$ | $(-2.9,-3)$ |
| $(1,0)$ | $(-2,-1)$ |
| $(10,1)$ | $(7,1)$ |

### Step 3. Draw the transformed curve and asymptote.

The left shift moves the vertical asymptote to $x=-3$. The curve has domain $(-3,\infty)$ and range $(-\infty,\infty)$.`,
    workedGraph: {
      domain: [-4, 12],
      range: [-6, 5],
      axisLabels: ["x", "y"],
      functions: [
        { expression: "ln(x)/ln(10)", label: "Parent" },
        { expression: "2*ln(x+3)/ln(10)-1", label: "Transformed" },
        asymptote(-3),
      ],
      points: [
        { x: -2.9, y: -3 },
        { x: -2, y: -1 },
        { x: 7, y: 1 },
      ],
      instruction:
        "The three points are on the transformed curve. The dashed line is its asymptote.",
    },
    guided: {
      prompt: String.raw`Worksheet #28. Graph $g(x)=2\log_4(x+3)-2$. Use the parent points with outputs $-1,0,1$. Type the rule, plot the three transformed points, and report the transformations, asymptote, and domain.`,
      fields: [
        logRule("rule", "Logarithmic rule", "2log_4(x+3)-2"),
        {
          ...numberField("scale", "Vertical multiplier", 2),
          hint: "Apply the outside multiplier to each parent y-coordinate before you shift vertically.",
        },
        numberField("horizontal", "Horizontal shift, positive right", -3),
        numberField("vertical", "Vertical shift, positive up", -2),
        field("asymptote", "Vertical asymptote", "x=-3"),
        field("domain", "Domain", ["x>-3", "(-3,∞)", "(-3,infinity)"]),
      ],
      graph: logGraph(
        [-4, 5],
        [-6, 5],
        ["rule"],
        [
          { x: -2.75, y: -4 },
          { x: -2, y: -2 },
          { x: 1, y: 0 },
        ],
      ),
    },
    independent: {
      prompt: String.raw`Worksheet #29. Graph $g(x)=-3\log_{10}(x-2)+1$. Use the parent points with outputs $-1,0,1$. Type the rule, plot the three transformed points, and report the transformations, asymptote, and domain.`,
      fields: [
        logRule("rule", "Logarithmic rule", "-3log_10(x-2)+1"),
        numberField("scale", "Vertical multiplier, including sign", -3),
        numberField("horizontal", "Horizontal shift, positive right", 2),
        numberField("vertical", "Vertical shift, positive up", 1),
        field("asymptote", "Vertical asymptote", "x=2"),
        field("domain", "Domain", ["x>2", "(2,∞)", "(2,infinity)"]),
      ],
      graph: logGraph(
        [0, 14],
        [-6, 6],
        ["rule"],
        [
          { x: 2.1, y: 4 },
          { x: 3, y: 1 },
          { x: 12, y: -2 },
        ],
      ),
    },
  },
  {
    number: 7,
    title: "Compare logarithmic functions",
    worked: String.raw`Graph $g(x)=\log_{10}(x-2)$. Compare its end behavior with the given graph of $j$.

### Step 1. Graph the translated function.

Shift $\log_{10}x$ two units right. The parent points $(0.1,-1),(1,0),(10,1)$ become $(2.1,-1),(3,0),(12,1)$. Move the vertical asymptote to $x=2$.`,
    workedGraph: {
      domain: [0, 13],
      range: [-4, 4],
      axisLabels: ["x", "y"],
      functions: [{ expression: "ln(x-2)/ln(10)", label: "Graph of g" }, asymptote(2)],
      points: [
        { x: 2.1, y: -1 },
        { x: 3, y: 0 },
        { x: 12, y: 1 },
      ],
    },
    workedAfterGraph: String.raw`### Step 2. Read the given graph of $j$.

![Reveal Example 7 source graph of j. The curve crosses at (1,0). It rises steeply near the y-axis and goes down as x increases.](/im3-61-reveal-e7-j.png)

The vertical asymptote is $x=0$. To its right, the curve falls as $x$ increases.

### Step 3. Compare the limits.

| Graph | At the left boundary | As $x\to\infty$ |
| --- | --- | ---: |
| $g$ | $g(x)\to-\infty$ as $x\to2^+$ | $\infty$ |
| $j$ | $j(x)\to\infty$ as $x\to0^+$ | $-\infty$ |

The domains are $(2,\infty)$ and $(0,\infty)$. The curves have opposite end behavior.`,
    guided: {
      prompt: String.raw`Worksheet #32. Graph $g(x)=\log_{10}(x-4)$. Enter the rule and plot the points with outputs $-1,0,1$. Use the given graph of $p$ to compare their asymptotes and end behavior.

![Worksheet #32 graph of p. The curve crosses at (1,0). It rises steeply near the y-axis and goes down as x increases.](/im3-61-word32-p.png)`,
      fields: [
        logRule(
          "g-rule",
          "Rule for g",
          "log_10(x-4)",
          "To move a parent point right, add 4 to its x-coordinate. Keep its y-coordinate.",
        ),
        numberField("g-boundary", "Vertical asymptote of g, x value", 4),
        numberField("p-boundary", "Vertical asymptote of p, x value", 0),
        field(
          "g-left",
          "Limit of g as x approaches its asymptote from the right",
          negativeInfinity,
        ),
        field("g-right", "Limit of g as x increases without bound", positiveInfinity),
        field(
          "p-left",
          "Limit of p as x approaches its asymptote from the right",
          positiveInfinity,
        ),
        field("p-right", "Limit of p as x increases without bound", negativeInfinity),
      ],
      graph: logGraph(
        [-2, 16],
        [-5, 5],
        ["g-rule"],
        [
          { x: 4.1, y: -1 },
          { x: 5, y: 0 },
          { x: 14, y: 1 },
        ],
      ),
    },
    independent: {
      prompt: String.raw`Worksheet #33. Graph $f(x)=\log_{10}(x+2)$ with its points at outputs $-1,0,1$. The table gives values for $g(x)=\log_b x$. Find $b$ and type both rules. Plot all five points for $g$. Compare the domains, asymptotes, and end behavior.

| $x$ | $g(x)$ |
| ---: | ---: |
| $\frac13$ | $-1$ |
| $1$ | $0$ |
| $3$ | $1$ |
| $9$ | $2$ |
| $27$ | $3$ |`,
      fields: [
        logRule("f-rule", "Rule for f", "log_10(x+2)"),
        numberField("g-base", "Base of g", 3),
        logRule("g-rule", "Rule for g", "log_3(x)"),
        field("f-domain", "Domain of f", ["x>-2", "(-2,∞)", "(-2,infinity)"]),
        field("g-domain", "Domain of g", ["x>0", "(0,∞)", "(0,infinity)"]),
        numberField("f-boundary", "Vertical asymptote of f, x value", -2),
        numberField("g-boundary", "Vertical asymptote of g, x value", 0),
        field(
          "f-left",
          "Limit of f as x approaches its asymptote from the right",
          negativeInfinity,
        ),
        field(
          "g-left",
          "Limit of g as x approaches its asymptote from the right",
          negativeInfinity,
        ),
        field("f-right", "Limit of f as x increases without bound", positiveInfinity),
        field("g-right", "Limit of g as x increases without bound", positiveInfinity),
      ],
      graph: logGraph(
        [-3, 30],
        [-5, 5],
        ["f-rule", "g-rule"],
        [
          { x: -1.9, y: -1 },
          { x: -1, y: 0 },
          { x: 8, y: 1 },
          { x: 1 / 3, y: -1 },
          { x: 1, y: 0 },
          { x: 3, y: 1 },
          { x: 9, y: 2 },
          { x: 27, y: 3 },
        ],
      ),
    },
  },
  {
    number: 8,
    title: "Write logarithmic rules from graphs",
    worked: String.raw`The graph is a vertical translation of $f(x)=\log_4x$. Find the rule for $g$.

### Step 1. Read the same input on both graphs.

![Reveal Example 8 source graph. The marked point has coordinates (1,5).](/im3-61-reveal-e8-g.png)

The parent has $f(1)=0$. On the given graph, $g(1)=5$.

### Step 2. Find the vertical shift.

$$k=g(1)-f(1)=5-0=5$$

### Step 3. Write and check the rule.

$$g(x)=\log_4x+5$$

At $x=1$, the rule gives $g(1)=5$. The vertical asymptote stays at $x=0$.`,
    guided: {
      prompt: String.raw`Use Worksheet #34. The supplied graph shows a vertical translation of $f(x)=\log_5x$. Read the graph's y-coordinate where $x=1$. Use that value to find $k$, then write $g(x)=f(x)+k$.

![Worksheet #34 grid. The curve passes through (1,3) and reaches approximately (5,4). The curve is to the right of the y-axis.](/im3-61-word34-graph.png)`,
      fields: [
        {
          ...numberField("guided-34-ordinate", "Graph y-coordinate at x = 1", 3),
          hint: "The parent passes through (1, 0). Compare the new point at the same input.",
        },
        numberField("guided-34-k", "#34 value of k", 3),
        field("guided-34-rule", "#34 rule for g", ["log_5(x)+3", "log_5 x + 3"]),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #36. The supplied graph shows a vertical translation of $f(x)=\log_5x$. Read the graph's y-coordinate where $x=1$. Use that value to find $k$, then write $j(x)=f(x)+k$.

![Worksheet #36 grid. The curve passes through (1,−2) and reaches approximately (5,−1). The curve is to the right of the y-axis.](/im3-61-word36-graph.png)`,
      fields: [
        numberField("independent-36-ordinate", "#36 graph y-coordinate at x = 1", -2),
        numberField("independent-36-k", "#36 value of k", -2),
        field("independent-36-rule", "#36 rule for j", ["log_5(x)-2", "log_5 x - 2"]),
      ],
    },
  },
];
