import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const answerField = (id: string, label: string, answer: string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

const emptySet = ["{}", "empty set", "∅", "no solution", "no solutions"];

const inputNote =
  "Type roots as root(index,radicand) or sqrt(radicand). Use ^ for powers and write fractions as a/b.";

const numeric = (id: string, label: string, answer: number) => ({ id, label, answer });
const approximate = (id: string, label: string, value: number, tolerance = 0.01) => ({
  id,
  label,
  answer: { value, tolerance },
});

const point = (x: number, y: number, label = false) => ({ x, y, ...(label ? { label: true } : {}) });

export const lesson46Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Solve a square root equation",
    worked: String.raw`Solve $\sqrt{3x-5}+2=6$.

### Step 1. Isolate the radical.

$$\begin{aligned}
\sqrt{3x-5}+2&=6\\
\sqrt{3x-5}&=4
\end{aligned}$$

### Step 2. Square both sides and solve.

$$\begin{aligned}
3x-5&=16\\
3x&=21\\
x&=7
\end{aligned}$$

### Step 3. Check the candidate in the original equation.

$$\sqrt{3(7)-5}+2=\sqrt{16}+2=4+2=6$$

The check is true, so the solution set is $\{7\}$.`,
    guided: {
      prompt: String.raw`Solve $2+\sqrt{3p+7}=6$. Show both sides of each equation when you isolate the radical and remove the radical. Check your candidate in the original equation. ${inputNote}`,
      fields: [
        answerField("guided-isolated", "Equation after isolating the square root", ["sqrt(3p+7)=4", "4=sqrt(3p+7)", "√(3p+7)=4"], "Subtract 2 from both sides before taking a power."),
        answerField("guided-squared", "Equation after squaring both sides", ["3p+7=16", "16=3p+7", "3p+7=4^2"]),
        numeric("guided-candidate", "Candidate value of p", 3),
        answerField("guided-check-left", "Value of the original left side at your candidate", ["6"]),
        answerField("guided-check-right", "Value of the original right side", ["6"]),
        answerField("guided-set", "Checked solution set", ["{3}", "3"]),
      ],
    },
    independent: {
      prompt: String.raw`Solve $\sqrt{k-4}-1=5$. Show each equivalent equation. Check every candidate in the original equation, then state the checked solution set. ${inputNote}`,
      fields: [
        answerField("independent-isolated", "Equation after isolating the square root", ["sqrt(k-4)=6"]),
        answerField("independent-squared", "Equation after squaring both sides", ["k-4=36", "k-4=6^2"]),
        answerField("independent-candidate", "Candidate value of k", ["40"]),
        answerField("independent-check-left", "Value of the original left side at your candidate", ["5"]),
        answerField("independent-check-right", "Value of the original right side", ["5"]),
        answerField("independent-set", "Checked solution set", ["{40}", "40"]),
      ],
    },
  },
  {
    number: 2,
    title: "Solve a cube root equation",
    worked: String.raw`Solve $4\sqrt[3]{2x+6}-9=3$.

### Step 1. Isolate the cube root.

$$\begin{aligned}
4\sqrt[3]{2x+6}-9&=3\\
4\sqrt[3]{2x+6}&=12\\
\sqrt[3]{2x+6}&=3
\end{aligned}$$

### Step 2. Cube both sides and solve.

$$\begin{aligned}
2x+6&=27\\
2x&=21\\
x&=\frac{21}{2}
\end{aligned}$$

### Step 3. Check in the original equation.

Substitute $x=\frac{21}{2}$ into the left side.

$$4\sqrt[3]{2(21/2)+6}-9=4\sqrt[3]{27}-9$$

This is $4(3)-9=3$, which is the right side.

The check is true, so the solution set is $\left\{\frac{21}{2}\right\}$.`,
    guided: {
      prompt: String.raw`Solve $4-\sqrt[3]{1-7u}=0$. Show both sides of each equation. Check the candidate in the original equation and state the checked solution set. ${inputNote}`,
      fields: [
        answerField("guided-isolated", "Equation after isolating the cube root", ["cbrt(1-7u)=4", "root(3,1-7u)=4", "(1-7u)^(1/3)=4", "4=cbrt(1-7u)"], "Add the cube root to both sides."),
        answerField("guided-cubed", "Equation after cubing both sides", ["1-7u=64", "1-7u=4^3"]),
        answerField("guided-candidate", "Candidate value of u", ["-9"]),
        answerField("guided-check-left", "Value of the original left side at your candidate", ["0"]),
        answerField("guided-check-right", "Value of the original right side", ["0"]),
        answerField("guided-set", "Checked solution set", ["{-9}", "-9"]),
      ],
    },
    independent: {
      prompt: String.raw`Solve $\sqrt[3]{2v-7}=-2$. Show each equivalent equation. Check the candidate in the original equation, then state the checked solution set. ${inputNote}`,
      fields: [
        answerField("independent-cubed", "Equation after cubing both sides", ["2v-7=-8", "2v-7=(-2)^3"]),
        answerField("independent-candidate", "Candidate value of v", ["-1/2", "-0.5"]),
        answerField("independent-check-left", "Value of the original left side at your candidate", ["-2"]),
        answerField("independent-check-right", "Value of the original right side", ["-2"]),
        answerField("independent-set", "Checked solution set", ["{-1/2}", "{-0.5}", "-1/2"]),
      ],
    },
  },
  {
    number: 3,
    title: "Identify extraneous solutions",
    worked: String.raw`Solve $\sqrt{x+21}=3-\sqrt{x}$. Identify any extraneous candidate.

### Step 1. Square both sides.

$$\begin{aligned}
\sqrt{x+21}&=3-\sqrt{x}\\
x+21&=(3-\sqrt{x})^2\\
x+21&=9-6\sqrt{x}+x
\end{aligned}$$

### Step 2. Isolate the remaining radical.

$$\begin{aligned}
12&=-6\sqrt{x}\\
-2&=\sqrt{x}
\end{aligned}$$

### Step 3. Square again to get a candidate.

The principal square root is nonnegative, so $-2=\sqrt{x}$ has no solution. Squaring this equation gives $x=4$.

### Step 4. Check the candidate in the original equation.

At $x=4$, the left side is $\sqrt{4+21}=5$. The right side is $3-\sqrt4=1$. Since $5\ne1$, $4$ is extraneous. The checked solution set is $\varnothing$.`,
    guided: {
      prompt: String.raw`Solve $\sqrt{x-15}=3-\sqrt{x}$. Show both sides after each squaring step. Check each candidate in the original equation. Name any extraneous candidate and give the checked solution set. ${inputNote}`,
      fields: [
        answerField("guided-after-first-square", "Equation after the first squaring step", ["x-15=9-6sqrt(x)+x", "x-15=(3-sqrt(x))^2", "x-15=x-6sqrt(x)+9"], "Expand the squared binomial using the cross term."),
        answerField("guided-isolated", "Equation with the remaining radical isolated", ["sqrt(x)=4", "4=sqrt(x)", "6sqrt(x)=24", "-6sqrt(x)=-24"]),
        answerField("guided-candidate", "Candidate produced by solving", ["16"]),
        answerField("guided-original-left", "Original left side at the candidate", ["1"]),
        answerField("guided-original-right", "Original right side at the candidate", ["-1"]),
        answerField("guided-extraneous", "Extraneous candidate, or none", ["16"]),
        answerField("guided-set", "Checked solution set", emptySet),
      ],
    },
    independent: {
      prompt: String.raw`Solve $\sqrt{x-10}=1-\sqrt{x}$. Show both sides after each squaring step. Check each candidate in the original equation. Name any extraneous candidate and give the checked solution set. ${inputNote}`,
      fields: [
        answerField("independent-after-first-square", "Equation after the first squaring step", ["x-10=1-2sqrt(x)+x", "x-10=(1-sqrt(x))^2", "x-10=x-2sqrt(x)+1"]),
        answerField("independent-isolated", "Equation with the remaining radical isolated", ["sqrt(x)=11/2", "11/2=sqrt(x)", "sqrt(x)=5.5", "2sqrt(x)=11", "-2sqrt(x)=-11"]),
        answerField("independent-candidate", "Candidate produced by solving", ["121/4", "30.25"]),
        answerField("independent-original-left", "Original left side at the candidate", ["9/2", "4.5"]),
        answerField("independent-original-right", "Original right side at the candidate", ["-9/2", "-4.5"]),
        answerField("independent-extraneous", "Extraneous candidate, or none", ["121/4", "30.25"]),
        answerField("independent-set", "Checked solution set", emptySet),
      ],
    },
  },
  {
    number: 4,
    title: "Solve a higher-index radical equation",
    worked: String.raw`Solve $\frac{2}{3}(11x+14)^{1/6}+8=10$.

### Step 1. Isolate the sixth root.

$$\begin{aligned}
\frac{2}{3}(11x+14)^{1/6}+8&=10\\
\frac{2}{3}(11x+14)^{1/6}&=2\\
(11x+14)^{1/6}&=3
\end{aligned}$$

### Step 2. Raise both sides to the sixth power and solve.

$$\begin{aligned}
11x+14&=3^6=729\\
11x&=715\\
x&=65
\end{aligned}$$

### Step 3. Check in the original equation.

For $x=65$, the radicand is $11(65)+14=729$. Its sixth root is 3.

$$\frac{2}{3}(3)+8=10$$

The check is true, so the solution set is $\{65\}$.`,
    guided: {
      prompt: String.raw`Solve $\sqrt[6]{y+2}+9=14$. Show both sides of each equation as you isolate and remove the radical. Check the candidate in the original equation, then state the checked solution set. ${inputNote}`,
      fields: [
        answerField("guided-isolated", "Equation after isolating the sixth root", ["root(6,y+2)=5", "(y+2)^(1/6)=5"], "Subtract 9 first. The index gives the power to apply."),
        answerField("guided-radicand-equation", "Equation after raising both sides to the sixth power", ["y+2=15625", "15625=y+2", "y+2=5^6"]),
        answerField("guided-candidate", "Candidate value of y", ["15623"]),
        answerField("guided-check-left", "Value of the original left side at your candidate", ["14"]),
        answerField("guided-check-right", "Value of the original right side", ["14"]),
        answerField("guided-set", "Checked solution set", ["{15623}", "15623"]),
      ],
    },
    independent: {
      prompt: String.raw`Solve $\sqrt[4]{2x-1}-2=1$. Show both sides of each equation as you isolate and remove the radical. Check the candidate in the original equation, then state the checked solution set. ${inputNote}`,
      fields: [
        answerField("independent-isolated", "Equation after isolating the fourth root", ["root(4,2x-1)=3"]),
        answerField("independent-radicand-equation", "Equation after raising both sides to the fourth power", ["2x-1=81", "2x-1=3^4"]),
        answerField("independent-candidate", "Candidate value of x", ["41"]),
        answerField("independent-check-left", "Value of the original left side at your candidate", ["1"]),
        answerField("independent-check-right", "Value of the original right side", ["1"]),
        answerField("independent-set", "Checked solution set", ["{41}", "41"]),
      ],
    },
  },
  {
    number: 5,
    title: "Solve a radical equation by graphing",
    worked: String.raw`Solve $2\sqrt[3]{3x-4}+10=9$ by graphing the related function.

### Step 1. Rewrite the equation with zero on one side.

$$\begin{aligned}
2\sqrt[3]{3x-4}+10&=9\\
2\sqrt[3]{3x-4}+1&=0
\end{aligned}$$

### Step 2. Define the related function.

Replace $0$ with $f(x)$:

$$f(x)=2\sqrt[3]{3x-4}+1$$

### Step 3. Use the graph to locate the zero.

| $x$ | $f(x)$ |
| ---: | ---: |
| 1 | $2\sqrt[3]{-1}+1=-1$ |
| 2 | $2\sqrt[3]{2}+1\approx3.52$ |

The function changes sign between $x=1$ and $x=2$. Its zero is about $x=1.29$.

### Step 4. Check the exact value.

Set $2\sqrt[3]{3x-4}+1=0$. The cube root equals $-\frac12$.

$$3x-4=-\frac18,\qquad x=\frac{31}{24}$$

At this input, $2\sqrt[3]{3x-4}+1=2(-\frac12)+1=0$.

The solution is $x=\frac{31}{24}\approx1.29$.`,
    workedGraph: {
      domain: [-2, 5],
      range: [-6, 8],
      axisLabels: ["x", "f(x)"],
      functions: [{ expression: "2*cbrt(3*x-4)+1", color: "#12665a", label: "f(x)" }],
      points: [point(1, -1, true), point(2, 3.5198, true), point(31 / 24, 0, true)],
      instruction: "The graph crosses the x-axis between x=1 and x=2, at x=31/24.",
    },
    guided: {
      prompt: String.raw`Solve $\sqrt[3]{5b-4}=2$ by graphing its related function. Write the related function, mark its zero with the graph tool, and report the exact and approximate solution. Enter cbrt(...) for the cube root. Use $b$ as the graph variable.`,
      fields: [
        answerField("related-function", "Related function", ["cbrt(5b-4)-2", "∛(5b-4)-2"], "Move the constant so one side of the equation is zero."),
        answerField("cubed-equation", "Equation after cubing both sides", ["5b-4=8", "5b-4=2^3"]),
        answerField("solved-equation", "Equation after adding 4 and dividing by 5", ["b=12/5"]),
        answerField("exact-solution", "Exact solution for b", ["12/5", "2.4"]),
        approximate("approximate-solution", "Approximate solution for b", 2.4, 0.01),
      ],
      graph: {
        domain: [0, 5],
        range: [-5, 3],
        axisLabels: ["b", "related function"],
        radicalFunctions: [{ fieldId: "related-function", variable: "b" }],
        findIntersections: true,
        expectedPoints: [point(12 / 5, 0)],
        instruction: "Graph the related function. Choose bounds that show its zero and report the x-intercept.",
      },
    },
    independent: {
      prompt: String.raw`Solve $\sqrt[3]{2v+3}=-2$ by graphing its related function. Write the related function, mark its zero with the graph tool, and report the exact and approximate solution. Enter cbrt(...) for the cube root. Use $v$ as the graph variable.`,
      fields: [
        answerField("related-function", "Related function", ["cbrt(2v+3)+2", "∛(2v+3)+2"]),
        answerField("cubed-equation", "Equation after cubing both sides", ["2v+3=-8", "2v+3=(-2)^3"]),
        answerField("solved-equation", "Equation after subtracting 3 and dividing by 2", ["v=-11/2"]),
        answerField("exact-solution", "Exact solution for v", ["-11/2", "−11/2", "-5.5"]),
        approximate("approximate-solution", "Approximate solution for v", -5.5, 0.01),
      ],
      graph: {
        domain: [-9, 0],
        range: [-2, 5],
        axisLabels: ["v", "related function"],
        radicalFunctions: [{ fieldId: "related-function", variable: "v" }],
        findIntersections: true,
        expectedPoints: [point(-5.5, 0)],
        instruction: "Graph the related function. Choose bounds that show its zero and report the x-intercept.",
      },
    },
  },
  {
    number: 6,
    title: "Solve a radical equation with a system",
    worked: String.raw`Solve $\sqrt{x+6}-5=-\sqrt{2x}+1$ by graphing a system.

### Step 1. Write each side as a function.

$$y=\sqrt{x+6}-5,\qquad y=-\sqrt{2x}+1$$

The first function requires $x\ge-6$. The second requires $x\ge0$. The shared domain is $x\ge0$.

### Step 2. Graph both functions.

The graphs intersect at approximately $(4.01818,-1.83485)$.

### Step 3. State the solution.

The solution to the equation is the $x$-coordinate of the intersection:

$$x\approx4.01818\approx4.02$$

Check: at this value, both sides are about $-1.83485$.`,
    workedGraph: {
      domain: [-7, 10],
      range: [-6, 4],
      axisLabels: ["x", "y"],
      functions: [
        { expression: "sqrt(x+6)-5", samplingBounds: [-6,10], color: "#12665a", label: "Left side" },
        { expression: "-sqrt(2*x)+1", samplingBounds: [0,10], color: "#b54708", label: "Right side", dashed: true },
      ],
      points: [point(4.01818, -1.83485, true)],
      instruction: "The intersection's x-coordinate solves the original equation.",
    },
    guided: {
      prompt: String.raw`Solve $\sqrt{2x+7}=5-\sqrt{3x}$ by graphing a system. Enter a rule for each side using sqrt(...). Mark the crossing with the graph tool. Report both coordinates to the nearest hundredth. The x-coordinate is the solution.`,
      fields: [
        answerField("first-function", "First function rule", ["sqrt(2x+7)", "√(2x+7)"], "Use one function per side of the equation. Choose bounds that are in both domains."),
        answerField("second-function", "Second function rule", ["5-sqrt(3x)", "5-√(3x)"]),
        numeric("intersection-x", "Intersection x-coordinate and solution", 1.23),
        numeric("intersection-y", "Intersection y-coordinate", 3.08),
      ],
      graph: {
        domain: [-4, 9],
        range: [-1, 7],
        axisLabels: ["x", "y"],
        radicalFunctions: [
          { fieldId: "first-function", variable: "x" },
          { fieldId: "second-function", variable: "x" },
        ],
        findIntersections: true,
        expectedPoints: [point(1.23, 3.08)],
        instruction: "Graph both functions. Select bounds around their intersection.",
      },
    },
    independent: {
      prompt: String.raw`Solve $\sqrt{n+8}=\sqrt{4n-9}$ by graphing a system. Enter a rule for each side using sqrt(...). Mark the crossing with the graph tool. Report both coordinates to the nearest hundredth. To find the exact solution, square both sides of the equation on the shared domain.`,
      fields: [
        answerField("first-function", "First function rule", ["sqrt(n+8)", "√(n+8)"]),
        answerField("second-function", "Second function rule", ["sqrt(4n-9)", "√(4n-9)"]),
        answerField("squared-equation", "Equation after squaring", ["n+8=4n-9", "4n-9=n+8"]),
        {id: "exact-intersection-x", label:"Exact intersection n-coordinate and solution", answer: ["17/3"], answerFormat: "fraction"},
        answerField("exact-intersection-y", "Exact intersection y-coordinate", ["sqrt(41/3)", "√(41/3)", "sqrt(123)/3", "√123/3", "sqrt(41)/sqrt(3)"]),
        numeric("approximate-intersection-x", "Approximate n-coordinate", 5.67),
        numeric("approximate-intersection-y", "Approximate y-coordinate", 3.70),
      ],
      graph: {
        domain: [-9, 9],
        range: [0, 7],
        axisLabels: ["n", "y"],
        radicalFunctions: [
          { fieldId: "first-function", variable: "n" },
          { fieldId: "second-function", variable: "n" },
        ],
        findIntersections: true,
        expectedPoints: [point(5.67, 3.70)],
        instruction: "Graph both functions. Select bounds around their intersection.",
      },
    },
  },
  {
    number: 7,
    title: "Confirm solutions with technology",
    worked: String.raw`The relationship between a planet's orbital time $T$ in years and its mean distance $a$ from the Sun in astronomical units is $T=\sqrt{a^3}$. Mars takes $1.88$ years to orbit the Sun. Find its mean distance.

### Step 1. Substitute the known orbital time.

$$1.88=\sqrt{a^3}$$

### Step 2. Square both sides.

$$1.88^2=a^3,\qquad 3.5344=a^3$$

### Step 3. Take the cube root.

$$a=\sqrt[3]{3.5344}\approx1.5233$$

### Step 4. Confirm the distance on the graph.

The mean distance is about $1.5233$ astronomical units. The graph of $T=\sqrt{a^3}$ and the line $T=1.88$ confirms the solution at approximately $(1.5233,1.88)$.`,
    workedGraph: {
      domain: [0, 4],
      range: [0, 6],
      axisLabels: ["a (AU)", "T (years)"],
      functions: [
        { expression: "sqrt(x^3)", color: "#12665a", label: "T=√(a³)" },
        { expression: "1.88", color: "#b54708", label: "T=1.88", dashed: true },
      ],
      points: [point(1.5233, 1.88, true)],
      instruction: "The intersection's a-coordinate is the planet's mean distance.",
    },
    guided: {
      prompt: String.raw`Use Heron's formula to find the missing side $b$ of a triangle. The area is $270\text{ cm}^2$, the semiperimeter is $45\text{ cm}$, and the other sides are $a=15\text{ cm}$ and $c=39\text{ cm}$. Use $A=\sqrt{s(s-a)(s-b)(s-c)}$ to set up the equation and solve. Enter the radical rule using sqrt(...) with an expanded radicand. Graph it against the known area and mark the crossing. Check the area at your result.`,
      fields: [
        answerField("area-function", "Area rule in graph form", ["sqrt(364500-8100b)", "√(364500-8100b)"], "Leave the missing side as b. Substitute the three known lengths into the other factors."),
        numeric("area-target", "Horizontal graph level for area", 270),
        answerField("radical-equation", "Equation after substituting the known values", ["270=sqrt(8100*(45-b))", "270=√(8100(45-b))", "270=sqrt(364500-8100b)", "sqrt(8100*(45-b))=270"]),
        answerField("squared-equation", "Equation after squaring both sides", ["72900=8100*(45-b)", "72900=8100(45-b)"]),
        answerField("linear-equation", "Equation after dividing by 8100", ["9=45-b"]),
        numeric("side-b", "Missing side b (cm)", 36),
        numeric("check-area", "Area at this side length (square centimeters)", 270),
        answerField("verification", "Area check", ["sqrt(8100*(45-36))=270", "√(8100(45-36))=270"]),
      ],
      graph: {
        domain: [24, 45],
        range: [0, 430],
        axisLabels: ["b (cm)", "area (cm²)"],
        radicalFunctions: [{ fieldId: "area-function", variable: "b" }],
        horizontalTargetField: "area-target",
        findIntersections: true,
        expectedPoints: [point(36, 270)],
        instruction: "Graph the area rule and y=270. The intersection b-coordinate is the missing side.",
      },
    },
    independent: {
      prompt: String.raw`A ball of twine has volume $268\text{ ft}^3$. Use $V=\frac43\pi r^3$ to find its radius to the nearest tenth of a foot. Write a normalized system that has the same solution as the volume equation. Graph the system. Round the horizontal level to two decimals. Explain why the normalization keeps the same solution. Type a cube root with root(3,radicand).`,
      fields: [
        { id: "radius-cube", label: "Normalized curve rule in r", answer: { polynomial: "r^3" } },
        answerField("normalized-equation", "Equation after dividing by 4π/3", ["r^3=201/pi", "r³=201/π", "r^3=268*3/(4*pi)", "r^3=804/(4pi)", "r^3=268/(4pi/3)"]),
        { id: "normalized-explanation", label: "Why does the normalized system keep the same radius?", options: ["Division leaves the value of each side unchanged.", "Multiplication by 4π/3 reverses the division.", "Division makes both sides linear in the radius."], answer: ["Multiplication by 4π/3 reverses the division.", "dividing both sides by the same positive constant keeps the solution", "both sides were divided by the same positive constant", "dividing both sides by 4pi/3 does not change r"] },
        answerField("radius-exact", "Exact radius", ["root(3,201/pi)", "root(3,201/π)", "cbrt(201/pi)", "∛(201/π)", "root(3,804/(4pi))", "root(3,268*3/(4pi))", "(201/pi)^(1/3)"]),
        numeric("normalized-level", "Horizontal graph level to the nearest hundredth", 63.98),
        answerField("radius-rounded", "Radius to the nearest tenth (ft)", ["4", "4.0", "4.0 ft"]),
      ],
      graph: {
        domain: [0, 8],
        range: [0, 520],
        axisLabels: ["radius r (ft)", "normalized y"],
        functionFields: ["radius-cube"],
        horizontalTargetField: "normalized-level",
        findIntersections: true,
        expectedPoints: [point(4, 63.98)],
        instruction: "Mark the crossing of the rule and horizontal line. Read the radius on the horizontal axis.",
      },
    },
  },
];
