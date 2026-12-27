import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

type Point = { x: number; y: number; label?: boolean };

const numberField = (id: string, label: string, answer: number, hint?: string) => ({
  id,
  label,
  answer,
  ...(id === "coterminal-angle" ? { answerFormat: "degrees" as const } : {}),
  ...(hint ? { hint } : {}),
});

const trigExactField = (id: string, label: string, answer: string) => ({
  id,
  label,
  answer,
  answerFormat: answer.includes("π") ? ("piMultiple" as const) : ("trigExact" as const),
});

const unitCircleGraph = (point: Point) => ({
  domain: [-1, 1] as [number, number],
  range: [-1, 1] as [number, number],
  axisLabels: ["cos θ", "sin θ"] as [string, string],
  points: [point],
  functions: [{ expression: "sqrt(1-x^2)" }, { expression: "-sqrt(1-x^2)" }],
  instruction: "The marked point P is on the unit circle.",
});

const landmarkGraph = (
  domain: [number, number],
  range: [number, number],
  points: Point[],
  xLabel: string,
  yLabel: string,
  instruction: string,
) => ({
  domain,
  range,
  axisLabels: [xLabel, yLabel] as [string, string],
  expectedPoints: points.map(({ x, y }) => ({ x, y })),
  coordinateEntry: true,
  sinusoidMidlineFieldId: "midline",
  trigModelFieldId: "model",
  instruction,
});

const examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Find Sine and Cosine from a Unit-Circle Point",
    worked: String.raw`The terminal side of $\theta$ intersects the unit circle at $P\left(-\frac{12}{13},\frac{5}{13}\right)$. Find $\cos\theta$ and $\sin\theta$.

### Step 1. Match the coordinates to cosine and sine.

On the unit circle, $P(x,y)=P(\cos\theta,\sin\theta)$. Thus $x=\cos\theta$ and $y=\sin\theta$.

### Step 2. Read the coordinates.

$$\cos\theta=-\frac{12}{13},\qquad \sin\theta=\frac{5}{13}$$`,
    workedGraph: {
      domain: [-1, 1],
      range: [-1, 1],
      axisLabels: ["x", "y"],
      points: [
        { x: -12 / 13, y: 5 / 13, label: true },
        { x: 0, y: 0 },
      ],
      functions: [
        { expression: "sqrt(1-x^2)" },
        { expression: "-sqrt(1-x^2)" },
        { expression: "-5*x/12", samplingBounds: [-12 / 13, 0] },
      ],
    },
    guided: {
      prompt: String.raw`Use Worksheet #1. The point $P\left(-\frac{\sqrt3}{2},\frac12\right)$ lies on the unit circle at the terminal side of $\theta$. Find $\cos\theta$ and $\sin\theta$.`,
      graph: unitCircleGraph({ x: -Math.sqrt(3) / 2, y: 0.5, label: true }),
      fields: [trigExactField("cosine", "cos θ", "-√3/2"), trigExactField("sine", "sin θ", "1/2")],
    },
    independent: {
      prompt: String.raw`Use Worksheet #5. The point $P\left(\frac16,-\frac{\sqrt{35}}6\right)$ lies on the unit circle at the terminal side of $\theta$. Find $\cos\theta$ and $\sin\theta$.`,
      graph: unitCircleGraph({ x: 1 / 6, y: -Math.sqrt(35) / 6, label: true }),
      fields: [trigExactField("cosine", "cos θ", "1/6"), trigExactField("sine", "sin θ", "-√35/6")],
    },
  },
  {
    number: 2,
    title: "Find Trigonometric Values at a Special Angle",
    worked: String.raw`Find the exact values of the six trigonometric functions for $\theta=\frac{5\pi}{4}$.

### Step 1. Locate the angle on the unit circle.

$\frac{5\pi}{4}$ is in Quadrant III. Its reference angle is $\frac{\pi}{4}$. The unit-circle point is $\left(-\frac{\sqrt2}{2},-\frac{\sqrt2}{2}\right)$.

### Step 2. Find sine and cosine from the coordinates.

$$\cos\theta=-\frac{\sqrt2}{2},\qquad \sin\theta=-\frac{\sqrt2}{2}$$

### Step 3. Find the other four functions.

$$\tan\theta=\frac{\sin\theta}{\cos\theta}=1,\qquad \csc\theta=\frac{1}{\sin\theta}=-\sqrt2$$

$$\sec\theta=\frac{1}{\cos\theta}=-\sqrt2,\qquad \cot\theta=\frac{\cos\theta}{\sin\theta}=1$$`,
    guided: {
      prompt: String.raw`Use Worksheet #8. Find the exact values of all six trigonometric functions for $\theta=\frac{3\pi}{4}$. Use the unit-circle coordinates, then use reciprocal ratios.`,
      fields: [
        trigExactField("sine", "sin θ", "√2/2"),
        trigExactField("cosine", "cos θ", "-√2/2"),
        trigExactField("tangent", "tan θ", "-1"),
        trigExactField("cosecant", "csc θ", "√2"),
        trigExactField("secant", "sec θ", "-√2"),
        trigExactField("cotangent", "cot θ", "-1"),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #12. Find the exact values of all six trigonometric functions for $\theta=\frac{7\pi}{6}$. Use the unit-circle coordinates, then use reciprocal ratios.`,
      fields: [
        trigExactField("sine", "sin θ", "-1/2"),
        trigExactField("cosine", "cos θ", "-√3/2"),
        trigExactField("tangent", "tan θ", "√3/3"),
        trigExactField("cosecant", "csc θ", "-2"),
        trigExactField("secant", "sec θ", "-2√3/3"),
        trigExactField("cotangent", "cot θ", "√3"),
      ],
    },
  },
  {
    number: 3,
    title: "Identify the Period of a Function",
    worked: String.raw`Determine the period of the function shown.

The graph begins a cycle at $\theta=0$. Its pattern rises to $1$, stays at $1$, falls to $-1$, and returns to $0$.

### Step 1. Find two consecutive matching points.

The same value and pattern occur at $\theta=0$ and $\theta=\frac{3\pi}{2}$.

### Step 2. Subtract their x-values.

$$\text{period}=\frac{3\pi}{2}-0=\frac{3\pi}{2}$$`,
    workedGraph: {
      domain: [0, 3 * Math.PI],
      range: [-1.25, 1.25],
      axisLabels: ["θ (radians)", "f(θ)"],
      functions: [0, 1].flatMap((cycle) => {
        const base = cycle * ((3 * Math.PI) / 2);
        const offset = cycle === 0 ? "0" : "3*pi/2";
        const u = `(x-${offset})`;
        const bounds = [
          0,
          Math.PI / 4,
          Math.PI / 2,
          (3 * Math.PI) / 4,
          Math.PI,
          (5 * Math.PI) / 4,
          (3 * Math.PI) / 2,
        ];
        const expressions = [`4*${u}/pi`, "1", `3-4*${u}/pi`, `3-4*${u}/pi`, "-1", `4*${u}/pi-6`];
        return expressions.map((expression, index) => ({
          expression,
          color: "#1d4ed8",
          samplingBounds: [base + bounds[index]!, base + bounds[index + 1]!] as [number, number],
        }));
      }),
      radianTicks: 2,
      points: [
        { x: 0, y: 0 },
        { x: (3 * Math.PI) / 2, y: 0 },
      ],
    },
    guided: {
      prompt: String.raw`Adapted from Worksheet #16. Determine the period of this graph. Use two consecutive upward crossings of the horizontal axis, beginning at the origin.`,
      graph: {
        domain: [0, 4 * Math.PI],
        radianTicks: 1,
        range: [-1.25, 1.25],
        axisLabels: ["θ (radians)", "f(θ)"],
        functions: [{ expression: "sin(x)" }],
        points: [],
        instruction: "Read the x-values where the same cycle point repeats.",
      },
      fields: [
        numberField("first-cycle-point", "First x-value", 0),
        trigExactField("next-cycle-point", "Next matching x-value", "2π"),
        trigExactField("period", "Period", "2π"),
      ],
    },
    independent: {
      prompt: String.raw`Adapted from Worksheet #14. Determine the period of this graph. Use the first two maximum points on the graph.`,
      graph: {
        domain: [0, 12],
        range: [-1.25, 1.25],
        axisLabels: ["x", "f(x)"],
        functions: [{ expression: "cos(pi*x/3)" }],
        points: [],
        instruction: "Read the x-values of two consecutive maximum points.",
      },
      fields: [
        numberField("first-maximum", "First maximum x-value", 0),
        numberField("next-maximum", "Next maximum x-value", 6),
        numberField("period", "Period", 6),
      ],
    },
  },
  {
    number: 4,
    title: "Graph a Periodic Model",
    worked: String.raw`A carousel has a diameter of $50$ feet and makes $10$ rotations per minute. A rider on the rim starts closest to the wall, at a distance of $20$ feet. Let $d(t)$ be the rider's distance from the wall, in feet, after $t$ seconds. Identify the period and graph one cycle.

### Step 1. Find the minimum, maximum, and midline.

The minimum distance is $20$ feet. The carousel's diameter is $50$ feet, so the maximum distance is $20+50=70$ feet. The midline is $\frac{20+70}{2}=45$ feet. The amplitude is $25$ feet.

### Step 2. Find the period.

The carousel makes $10$ rotations in $60$ seconds. One rotation takes $60\div10=6$ seconds. The period is $6$ seconds.

### Step 3. Record the five quarter-cycle landmarks.

| Time $t$ (s) | 0 | 1.5 | 3 | 4.5 | 6 |
|---:|---:|---:|---:|---:|---:|
| Distance $d$ (ft) | 20 | 45 | 70 | 45 | 20 |

### Step 4. Write a cosine model and graph one cycle.

The rider starts at the minimum, so use a reflected cosine curve.

$$d(t)=45-25\cos\left(\frac{\pi}{3}t\right)$$`,
    workedGraph: {
      domain: [0, 6],
      range: [0, 80],
      axisLabels: ["Time t (seconds)", "Distance d (feet)"],
      functions: [{ expression: "45-25*cos(pi*x/3)" }],
      points: [
        { x: 0, y: 20, label: true },
        { x: 1.5, y: 45, label: true },
        { x: 3, y: 70, label: true },
        { x: 4.5, y: 45, label: true },
        { x: 6, y: 20, label: true },
      ],
    },
    guided: {
      prompt: String.raw`Use Worksheet #20. Model the height of a pendulum as a sinusoidal function of time. The pendulum starts at its minimum height of $1.5$ feet. It takes $3$ seconds to reach its next high point at $3$ feet. Find the period, midline, and amplitude. Give a sinusoidal model. Graph one complete cycle using the five quarter-cycle landmarks.`,
      fields: [
        numberField("period", "Period (seconds)", 6),
        numberField("midline", "Midline (feet)", 2.25),
        numberField("amplitude", "Amplitude (feet)", 0.75),
        { id: "model", label: "Sinusoidal model", answer: "h(t)=2.25-0.75cos(pi*t/3)" },
      ],
      graph: landmarkGraph(
        [0, 6],
        [0, 4],
        [
          { x: 0, y: 1.5 },
          { x: 1.5, y: 2.25 },
          { x: 3, y: 3 },
          { x: 4.5, y: 2.25 },
          { x: 6, y: 1.5 },
        ],
        "Time (seconds)",
        "Height (feet)",
        "Plot all five landmarks. Connect them with one smooth cosine cycle. Do not extend past the given cycle.",
      ),
    },
    independent: {
      prompt: String.raw`Use Worksheet #19. A gear has a diameter of $24$ inches and makes $15$ rotations per minute. At time $t=0$, a point on the rim is closest to the machine edge. Its distance from the edge is $10$ inches. Measure $t$ in seconds. Find the period, minimum, maximum, and midline of the point's distance from the edge. Give a sinusoidal model. Graph one complete cycle with the five quarter-cycle landmarks.`,
      fields: [
        numberField("period", "Period (seconds)", 4),
        numberField("minimum", "Minimum distance (inches)", 10),
        numberField("maximum", "Maximum distance (inches)", 34),
        numberField("midline", "Midline (inches)", 22),
        { id: "model", label: "Sinusoidal model", answer: "d(t)=22-12cos(pi*t/2)" },
      ],
      graph: landmarkGraph(
        [0, 4],
        [0, 40],
        [
          { x: 0, y: 10 },
          { x: 1, y: 22 },
          { x: 2, y: 34 },
          { x: 3, y: 22 },
          { x: 4, y: 10 },
        ],
        "Time (seconds)",
        "Distance from the edge (inches)",
        "Plot all five landmarks. Connect them with one smooth cosine cycle. Do not extend past the given cycle.",
      ),
    },
  },
  {
    number: 5,
    title: "Evaluate Expressions Using Periodicity",
    worked: String.raw`Find the exact value of $\cos\frac{10\pi}{3}$.

### Step 1. Separate a full period.

$$\frac{10\pi}{3}=2\pi+\frac{4\pi}{3}$$

Cosine has period $2\pi$, so $\cos(x+2\pi)=\cos x$.

### Step 2. Evaluate the coterminal angle.

$$\cos\frac{10\pi}{3}=\cos\frac{4\pi}{3}=-\frac12$$

The exact value is $-\frac12$.`,
    guided: {
      prompt: String.raw`Use Worksheet #21. Find the exact value of $\sin(-510^\circ)$. Use a coterminal angle between $0^\circ$ and $360^\circ$.`,
      fields: [
        numberField(
          "coterminal-angle",
          "Coterminal angle (degrees)",
          210,
          "Add 720° to place the angle between 0° and 360°.",
        ),
        trigExactField("sine", "Exact sine value", "-1/2"),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #22. Find the exact value of $\sin495^\circ$. Give the coterminal angle between $0^\circ$ and $360^\circ$.`,
      fields: [
        numberField("coterminal-angle", "Coterminal angle (degrees)", 135),
        trigExactField("sine", "Exact sine value", "√2/2"),
      ],
    },
  },
];

const guidedHints = [
  "On the unit circle, cosine is the horizontal coordinate and sine is the vertical coordinate.",
  "Use the reference angle for the magnitude and the quadrant for the sign.",
  "Measure the horizontal distance between two matching places in the pattern.",
  "The highest point occurs half a period after the lowest point.",
  "Add or subtract a whole period before evaluating the trigonometric function.",
];

export const lesson93Examples = examples.map((example, index) => ({
  ...example,
  guided: {
    ...example.guided,
    fields: example.guided.fields.map((field, fieldIndex) =>
      fieldIndex === 0 && !field.hint ? { ...field, hint: guidedHints[index] } : field,
    ),
  },
}));
