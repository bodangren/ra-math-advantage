import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const polynomial = (expression: string) => ({ polynomial: expression });
const near = (value: number, tolerance = 0.01) => ({ value, tolerance });

export const lesson31Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Solve a polynomial equation by graphing",
    worked: String.raw`Solve $x^4+3x^2-5=-4x^3$ by graphing.

### Step 1. Write a related polynomial equation with zero on one side.

$$\begin{aligned}
x^4+3x^2-5&=-4x^3\\
x^4+4x^3+3x^2-5&=0
\end{aligned}$$

Add $4x^3$ to both sides. The related function is

$$f(x)=x^4+4x^3+3x^2-5.$$

### Step 2. Graph the related function and locate its x-intercepts.`,
    workedGraph: {
      domain: [-4.5, 2.5],
      range: [-18, 50],
      coordinateEntry: true,
      functions: [{ expression: "x^4+4*x^3+3*x^2-5", color: "#12665a" }],
      points: [
        { x: -3.22, y: 0, label: true },
        { x: 0.84, y: 0, label: true },
      ],
      instruction: "The x-intercepts give the approximate solutions.",
    },
    workedAfterGraph: String.raw`### Step 3. Round the zeros to the nearest hundredth.

The graph crosses the x-axis between $-3.3$ and $-3.2$ and again between $0.8$ and $0.9$. A zero finder gives $-3.2177478$ and $0.8409131$.

$$\boxed{x\approx-3.22\quad\text{or}\quad x\approx0.84}$$

At each exact zero, the two sides of the original equation are equal. The graph gives approximate values for those zeros.`,
    guided: {
      prompt: String.raw`Solve $4x^2+x=\frac12x^4+1$ by graphing. Subtract one given expression from the other to get zero on the right. Keep the leading coefficient positive. Enter the polynomial, graph it, and mark every x-intercept. Enter the solutions to the nearest hundredth.`,
      fields: [
        { id: "related-function", label: "Related polynomial function", answer: polynomial("1/2x^4-4x^2-x+1"), hint: "Start with the side that has the fourth-degree term. Subtract the other side from both sides." },
        { id: "root-1", label: "Smallest real solution", answer: near(-2.64) },
        { id: "root-2", label: "Second real solution", answer: near(-0.66) },
        { id: "root-3", label: "Third real solution", answer: near(0.39) },
        { id: "root-4", label: "Largest real solution", answer: near(2.91) },
      ],
      graph: {
        domain: [-4, 4],
        range: [-32, 40],
        functionFields: ["related-function"],
        findIntersections: true,
        expectedPoints: [
          { x: -2.64, y: 0 },
          { x: -0.66, y: 0 },
          { x: 0.39, y: 0 },
          { x: 2.91, y: 0 },
        ],
        instruction: "Graph your related function. Select all four x-intercepts, then report their x-coordinates.",
      },
    },
    independent: {
      prompt: String.raw`Solve $x^3+1=4x^2$ by graphing. Subtract one given expression from the other to get zero on the right. Keep the leading coefficient positive. Enter the polynomial, graph it, and mark every x-intercept. List the solutions to the nearest hundredth in increasing order. Separate them with commas.`,
      fields: [
        { id: "related-function", label: "Related polynomial function", answer: polynomial("x^3-4x^2+1") },
        { id: "roots", label: "Real solutions in increasing order", answer: ["-0.47,0.54,3.94", "-.47,.54,3.94", "-0.47,.54,3.94", "-.47,0.54,3.94"] },
      ],
      graph: {
        domain: [-1.5, 5],
        range: [-12, 28],
        functionFields: ["related-function"],
        freePlot: true,
        findIntersections: true,
        expectedPoints: [
          { x: -0.47, y: 0 },
          { x: 0.54, y: 0 },
          { x: 3.94, y: 0 },
        ],
        instruction: "Graph your related function. Mark all x-intercepts, then report their x-coordinates.",
      },
    },
  },
  {
    number: 2,
    title: "Solve a polynomial model by graphing a system",
    worked: String.raw`A zoo needs a pool for five Emperor penguins. The pool must be at least 4 feet deep and provide at least $217\text{ ft}^3$ per bird. The pool has length $2x+3$, width $5x-2$, and depth $2x$. Find dimensions that meet the volume requirement.

### Step 1. Find the required pool volume.

$$217\text{ ft}^3\text{ per bird}\times5\text{ birds}=1085\text{ ft}^3$$

### Step 2. Write the volume model and expand it.

$$\begin{aligned}
V(x)&=(2x+3)(5x-2)(2x)\\
&=(10x^2+11x-6)(2x)\\
&=20x^3+22x^2-12x
\end{aligned}$$

### Step 3. Graph the volume function and the required volume.

$$y=20x^3+22x^2-12x\qquad y=1085$$

The minimum depth requires $2x\ge4$, so use $x\ge2$ on the graph.`,
    workedGraph: {
      domain: [2, 5],
      range: [0, 5000],
      axisLabels: ["x", "Volume (ft³)"],
      coordinateEntry: true,
      functions: [
        { expression: "20*x^3+22*x^2-12*x", color: "#12665a" },
        { expression: "1085", color: "#b54708" },
      ],
      points: [{ x: 3.5, y: 1085, label: true }],
      instruction: "The intersection x-coordinate gives the dimension parameter.",
    },
    workedAfterGraph: String.raw`### Step 4. Use the intersection to find the pool dimensions.

The graphs intersect at $(3.5,1085)$. Substitute $x=3.5$ into the dimension expressions.

$$\begin{aligned}
\text{Length}&=2(3.5)+3=10\text{ ft}\\
\text{Width}&=5(3.5)-2=15.5\text{ ft}\\
\text{Depth}&=2(3.5)=7\text{ ft}
\end{aligned}$$

### Step 5. Check the depth and volume.

The depth exceeds the 4-foot minimum.

$$10(15.5)(7)=1085\text{ ft}^3$$

This volume gives $217\text{ ft}^3$ for each of the five penguins.`,
    guided: {
      prompt: String.raw`A shipping company charges 7.50 dollars for a package with a volume of at most $15{,}000\text{ cm}^3$. The length is $3x-5$ cm, the width is $2x$ cm, and the height is $x+20$ cm. Write the expanded volume model. Find the lower bound on $x$ that keeps all three dimensions positive. Graph the volume and the maximum-volume line. Mark their intersection and use it to find the dimensions at the maximum volume.`,
      fields: [
        { id: "volume-function", label: "Expanded volume polynomial V(x)", answer: polynomial("6x^3+110x^2-200x"), hint: "Multiply the three dimension expressions. Enter the expanded polynomial that you will graph." },
        { id: "target-volume", label: "Maximum volume in cubic centimeters", answer: 15000 },
        { id: "domain-bound", label: "Lower bound for positive dimensions", answer: near(5/3, 0.005) },
        { id: "solution-x", label: "x-coordinate of the intersection", answer: near(10) },
        { id: "length", label: "Package length in centimeters", answer: 25 },
        { id: "width", label: "Package width in centimeters", answer: 20 },
        { id: "height", label: "Package height in centimeters", answer: 30 },
      ],
      graph: {
        domain: [1.67, 14],
        range: [0, 35000],
        axisLabels: ["x", "Volume (cm³)"],
        functionFields: ["volume-function"],
        horizontalTargetField: "target-volume",
        findIntersections: true,
        expectedPoints: [{ x: 10, y: 15000 }],
        instruction: "Graph the volume model and the maximum-volume line. Select their intersection.",
      },
    },
    independent: {
      prompt: String.raw`A cylinder has radius $x$ inches and height $x+3$ inches. Its volume is $628\text{ in}^3$. Use $3.14$ for $\pi$. Write and expand the volume model. Graph the model and the required volume. Select the intersection, then report the radius and height.`,
      fields: [
        { id: "volume-function", label: "Expanded volume polynomial V(x)", answer: polynomial("3.14x^3+9.42x^2") },
        { id: "target-volume", label: "Required volume in cubic inches", answer: 628 },
        { id: "solution-x", label: "Radius x-coordinate of the intersection", answer: 5 },
        { id: "radius", label: "Cylinder radius in inches", answer: 5 },
        { id: "height", label: "Cylinder height in inches", answer: 8 },
      ],
      graph: {
        domain: [0, 10],
        range: [0, 4000],
        axisLabels: ["x", "Volume (in³)"],
        functionFields: ["volume-function"],
        horizontalTargetField: "target-volume",
        findIntersections: true,
        expectedPoints: [{ x: 5, y: 628 }],
        instruction: "Graph the volume model and target line. Select their intersection to find x.",
      },
    },
  },
];
