import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const allReals = ["all real numbers", "(-∞,∞)", "(-∞,+∞)"];
const field = (id: string, label: string, answer: string | string[]) => ({ id, label, answer });
const written = (id: string, label: string) => ({
  id,
  label,
  answer: "",
  reviewText: true as const,
});
const numberField = (
  id: string,
  label: string,
  answer: number | { value: number; tolerance: number },
) => ({ id, label, answer });
const degreeField = (...args: Parameters<typeof numberField>) => ({
  ...numberField(...args),
  answerFormat: "degrees" as const,
});

const piField = (id: string, label: string, answer: string) => ({
  id,
  label,
  answer,
  answerFormat: "piMultiple" as const,
});
type Point = { x: number; y: number };

export const landmarkGraph = (
  domain: [number, number],
  range: [number, number],
  points: Point[],
  xLabel: string,
  instruction: string,
  bindings: Pick<
    NonNullable<Lesson11Example["guided"]["graph"]>,
    "sinusoidMidlineFieldId" | "trigModelFieldId"
  > = {},
): NonNullable<Lesson11Example["guided"]["graph"]> => ({
  domain,
  range,
  axisLabels: [xLabel, "y"],
  expectedPoints: points,
  coordinateEntry: true,
  instruction,
  ...(xLabel.includes("radians") ? { radianTicks: 4 } : {}),
  ...bindings,
});

export const sineCosinePoints = (
  fn: "sin" | "cos",
  amplitude: number,
  period: number,
  horizontalShift: number,
  verticalShift: number,
): Point[] => {
  return [0, 1, 2, 3, 4].map((index) => {
    const x = horizontalShift + (period * index) / 4;
    const phase = (2 * Math.PI * (x - horizontalShift)) / period;
    const trig = fn === "cos" ? Math.cos(phase) : Math.sin(phase);
    return { x, y: Math.abs(trig) < 1e-12 ? verticalShift : verticalShift + amplitude * trig };
  });
};

type Graph = NonNullable<Lesson11Example["workedGraph"]>;

function shownCycle(
  domain: [number, number],
  range: [number, number],
  points: Point[],
  xLabel: string,
  expression: string,
  ticks: Pick<Graph, "radianTicks" | "xTickStep"> = {},
): Graph {
  return {
    domain,
    range,
    points,
    axisLabels: [xLabel, "y"],
    functions: [{ expression, samplingBounds: domain }],
    ...ticks,
  };
}

const examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Graph a Phase Shift",
    worked: String.raw`Graph $y=\cos(\theta-270^\circ)$. State the amplitude, period, phase shift, domain, and range.

### Step 1. Identify the parameters.

Compare the function with $y=a\cos b(\theta-h)$. Then $a=1$, $b=1$, and $h=270^\circ$.

### Step 2. Find the key features.

The amplitude is $|a|=1$. The period is $360^\circ/|b|=360^\circ$. The phase shift is $270^\circ$ right. The domain is all real numbers. The range is $[-1,1]$.

### Step 3. Mark one cycle and graph.

Shift the cosine landmarks right $270^\circ$. The five landmarks are $(270^\circ,1)$, $(360^\circ,0)$, $(450^\circ,-1)$, $(540^\circ,0)$, and $(630^\circ,1)$. Plot them in order and draw a smooth cosine curve.`,
    workedGraph: shownCycle(
      [270, 630],
      [-1.5, 1.5],
      sineCosinePoints("cos", 1, 360, 270, 0),
      "θ (degrees)",
      "cos((x-270)*pi/180)",
      { xTickStep: 90 },
    ),
    guided: {
      prompt: String.raw`Worksheet Example 1, #4: $y=\cos(\theta-45^\circ)$. Find the amplitude, period, phase shift, midline, domain, and range. Use the signed shift in the given rule. A left shift is negative. Start at that shift and plot five points for one cycle in degrees.`,
      fields: [
        numberField("g1-amplitude", "Amplitude", 1),
        degreeField("g1-period", "Period in degrees", 360),
        degreeField("g1-shift", "Phase shift in degrees (positive is right)", 45),
        numberField("g1-midline", "Midline", 0),
        field("g1-domain", "Domain", allReals),
        field("g1-range", "Range", ["[-1, 1]", "-1 ≤ y ≤ 1"]),
      ],
      graph: landmarkGraph(
        [0, 450],
        [-1.5, 1.5],
        sineCosinePoints("cos", 1, 360, 45, 0),
        "θ (degrees)",
        "Mark five ordered points for one cycle of the shifted cosine graph.",
        { sinusoidMidlineFieldId: "g1-midline" },
      ),
    },
    independent: {
      prompt: String.raw`Worksheet Example 1, #6: $y=\cos(\theta+180^\circ)$. Find the amplitude, period, phase shift, midline, domain, and range. Use the signed shift in the given rule. A left shift is negative. Start at that shift and plot five points for one cycle in degrees.`,
      fields: [
        numberField("i1-amplitude", "Amplitude", 1),
        degreeField("i1-period", "Period in degrees", 360),
        degreeField("i1-shift", "Phase shift in degrees (positive is right)", -180),
        numberField("i1-midline", "Midline", 0),
        field("i1-domain", "Domain", allReals),
        field("i1-range", "Range", ["[-1, 1]", "-1 ≤ y ≤ 1"]),
      ],
      graph: landmarkGraph(
        [-240, 240],
        [-1.5, 1.5],
        sineCosinePoints("cos", 1, 360, -180, 0),
        "θ (degrees)",
        "Mark five ordered points for one cycle of the shifted cosine graph.",
        { sinusoidMidlineFieldId: "i1-midline" },
      ),
    },
  },
  {
    number: 2,
    title: "Graph a Trigonometric Function with an Amplitude Change",
    worked: String.raw`Graph $y=3\sin(\theta+\frac{\pi}{4})$. State the amplitude, period, phase shift, domain, and range.

### Step 1. Identify the parameters.

Write the input as $\theta-(-\frac{\pi}{4})$. Then $a=3$, $b=1$, and $h=-\frac{\pi}{4}$.

### Step 2. Find the key features.

The amplitude is $|3|=3$. The period is $2\pi/|1|=2\pi$. The phase shift is $\frac{\pi}{4}$ left. The domain is all real numbers. The range is $[-3,3]$.

### Step 3. Mark one cycle and graph.

Shift the sine landmarks left $\frac{\pi}{4}$. The five landmarks are $(-\frac{\pi}{4},0),(\frac{\pi}{4},3),(\frac{3\pi}{4},0),(\frac{5\pi}{4},-3),(\frac{7\pi}{4},0)$. Plot them and draw a smooth sine curve.`,
    workedGraph: shownCycle(
      [-Math.PI / 4, (7 * Math.PI) / 4],
      [-4, 4],
      sineCosinePoints("sin", 3, 2 * Math.PI, -Math.PI / 4, 0),
      "θ (radians)",
      "3*sin(x+pi/4)",
      { radianTicks: 4 },
    ),
    guided: {
      prompt: String.raw`Worksheet Example 2, #7: $y=3\cos(\theta-45^\circ)$. Find amplitude, period, phase shift, midline, domain, and range. Use the signed shift in the given rule. A left shift is negative. Start at that shift and plot five points for one cycle in degrees.`,
      fields: [
        numberField("g2-amplitude", "Amplitude", 3),
        degreeField("g2-period", "Period in degrees", 360),
        degreeField("g2-shift", "Phase shift in degrees", 45),
        numberField("g2-midline", "Midline", 0),
        field("g2-domain", "Domain", allReals),
        field("g2-range", "Range", ["[-3, 3]", "-3 ≤ y ≤ 3"]),
      ],
      graph: landmarkGraph(
        [0, 450],
        [-4, 4],
        sineCosinePoints("cos", 3, 360, 45, 0),
        "θ (degrees)",
        "Mark five ordered points for one cycle.",
        { sinusoidMidlineFieldId: "g2-midline" },
      ),
    },
    independent: {
      prompt: String.raw`Worksheet Example 2, #8: $y=2\sin(\theta+60^\circ)$. Find amplitude, period, phase shift, midline, domain, and range. Use the signed shift in the given rule. A left shift is negative. Start at that shift and plot five points for one cycle in degrees.`,
      fields: [
        numberField("i2-amplitude", "Amplitude", 2),
        degreeField("i2-period", "Period in degrees", 360),
        degreeField("i2-shift", "Phase shift in degrees", -60),
        numberField("i2-midline", "Midline", 0),
        field("i2-domain", "Domain", allReals),
        field("i2-range", "Range", ["[-2, 2]", "-2 ≤ y ≤ 2"]),
      ],
      graph: landmarkGraph(
        [-120, 360],
        [-3, 3],
        sineCosinePoints("sin", 2, 360, -60, 0),
        "θ (degrees)",
        "Mark five ordered points for one cycle.",
        { sinusoidMidlineFieldId: "i2-midline" },
      ),
    },
  },
  {
    number: 3,
    title: "Graph a Vertical Shift",
    worked: String.raw`Graph $y=\tan(\frac12x)-1$, where $x$ is in degrees. State the period, vertical shift, midline, domain, and range.

### Step 1. Find the period and shift.

The tangent period is $180^\circ/|b|$. Here $b=\frac12$, so the period is $360^\circ$. The vertical shift is $k=-1$, so the midline is $y=-1$. The angle has no added constant, so the phase shift is $0^\circ$. Tangent has unbounded values. Its amplitude is undefined.

### Step 2. Find asymptotes and branch points.

The parent graph $y=\tan(\frac12x)$ has asymptotes at $x=180^\circ+360^\circ n$. Use the cycle from $-180^\circ$ to $180^\circ$. The branch points are $(-90^\circ,-2),(0^\circ,-1),(90^\circ,0)$. The domain excludes $180^\circ+360^\circ n$. The range is all real numbers.

### Step 3. Graph.

Draw vertical asymptotes at $x=-180^\circ$ and $x=180^\circ$. Plot the branch points and draw an increasing tangent branch between the asymptotes.`,
    workedGraph: {
      domain: [-200, 200],
      range: [-4, 2],
      xTickStep: 90,
      axisLabels: ["x (degrees)", "y"],
      points: [
        { x: -90, y: -2 },
        { x: 0, y: -1 },
        { x: 90, y: 0 },
      ],
      functions: [
        { expression: "tan(pi*x/360)-1", samplingBounds: [-179.9, 179.9] },
        { expression: "-180", orientation: "horizontal", dashed: true },
        { expression: "180", orientation: "horizontal", dashed: true },
      ],
    },
    guided: {
      prompt: String.raw`Worksheet Example 3, #14: $y=\tan x-1$. State the amplitude, period, phase shift, vertical shift, midline, domain, and range. Draw the branch that contains $x=0$. Enter both bounding asymptotes and plot three landmarks. Use degrees.`,
      fields: [
        { ...field("g3-amplitude", "Amplitude", "Undefined"), options: ["Undefined", "0", "1"] },
        degreeField("g3-period", "Period in degrees", 180),
        degreeField("g3-phase", "Phase shift in degrees", 0),
        numberField("g3-shift", "Vertical shift", -1),
        numberField("g3-midline", "Midline y-value", -1),
        field("g3-domain", "Excluded x-values, use integer n", [
          "90° + 180°n",
          "90 + 180n",
          "x ≠ 90° + 180°n",
          "x ≠ 90 + 180n",
          "x != 90° + 180°n",
          "x != 90 + 180n",
        ]),
        field("g3-range", "Range", allReals),
        degreeField("g3-left-pole", "Left asymptote x-value (degrees)", -90),
        degreeField("g3-right-pole", "Right asymptote x-value (degrees)", 90),
      ],
      graph: {
        ...landmarkGraph(
          [-120, 120],
          [-4, 2],
          [
            { x: -45, y: -2 },
            { x: 0, y: -1 },
            { x: 45, y: 0 },
          ],
          "x (degrees)",
          "Mark the branch center and one quarter-period point on each side.",
        ),
        trigBranches: {
          kind: "tangent",
          poleFieldIds: ["g3-left-pole", "g3-right-pole"],
          midlineFieldId: "g3-midline",
        },
      },
    },
    independent: {
      prompt: String.raw`Worksheet Example 3, #17: $y=2\sin\theta-4$. Find amplitude, period, phase shift, vertical shift (the midline), domain, and range. Start at zero degrees and plot five points for one cycle.`,
      fields: [
        numberField("i3-amplitude", "Amplitude", 2),
        degreeField("i3-period", "Period in degrees", 360),
        degreeField("i3-phase", "Phase shift in degrees", 0),
        numberField("i3-shift", "Vertical shift / midline", -4),
        field("i3-domain", "Domain", allReals),
        field("i3-range", "Range", ["[-6, -2]", "-6 ≤ y ≤ -2"]),
      ],
      graph: landmarkGraph(
        [0, 360],
        [-7, -1],
        sineCosinePoints("sin", 2, 360, 0, -4),
        "θ (degrees)",
        "Mark five ordered points for one cycle.",
        { sinusoidMidlineFieldId: "i3-shift" },
      ),
    },
  },
  {
    number: 4,
    title: "Model Translations of Trigonometric Functions",
    worked: String.raw`A jump rope moves between a minimum height of 0 inches and a maximum height of 108 inches. It hits the ground twice per second and starts at height 0. Write and graph a model for its height $y$ after $t$ seconds.

### Step 1. Find the amplitude and midline.

$$a=\frac{108-0}{2}=54,\qquad k=\frac{108+0}{2}=54.$$

### Step 2. Find the period and frequency parameter.

The rope reaches the ground twice each second. The time from one minimum to the next is $T=0.5$ second. Thus $b=2\pi/T=4\pi$ radians per second.

### Step 3. Choose a model.

A cosine curve with a positive leading coefficient has a maximum at its phase shift. Since the rope starts at a minimum, use a negative cosine with no horizontal shift:
$$y=-54\cos(4\pi t)+54.$$
This is equivalent to the source model $y=54\cos(4\pi(t-0.25))+54$.

### Step 4. Graph and state the context domain.

The first landmarks are $(0,0),(0.125,54),(0.25,108),(0.375,54),(0.5,0)$. The physical domain is $t\ge0$ and the height range is $0\le y\le108$.`,
    workedGraph: shownCycle(
      [0, 0.5],
      [0, 120],
      [
        { x: 0, y: 0 },
        { x: 0.125, y: 54 },
        { x: 0.25, y: 108 },
        { x: 0.375, y: 54 },
        { x: 0.5, y: 0 },
      ],
      "t (seconds)",
      "-54*cos(4*pi*x)+54",
      { xTickStep: 0.125 },
    ),
    guided: {
      prompt: String.raw`Worksheet Example 4, #19: A clock center is 79 feet above ground. Its minute hand is 3 feet long. Let $h(t)$ be the tip height $t$ minutes after noon. Find the amplitude, midline, and period. Write a cosine rule, graph it for $0\le t\le60$, and state how many times it reaches its minimum on $0\le t\le120$.`,
      fields: [
        numberField("g4-amplitude", "Amplitude, feet", 3),
        numberField("g4-midline", "Midline, feet", 79),
        numberField("g4-period", "Period, minutes", 60),
        field("g4-model", "Cosine model", "h(t) = 3cos(πt/30) + 79"),
        numberField("g4-minimum-count", "Minimum occurrences from 0 to 120 minutes", 2),
        written("g4-meaning", "What does each minimum represent?"),
      ],
      graph: landmarkGraph(
        [0, 60],
        [75, 83],
        [
          { x: 0, y: 82 },
          { x: 15, y: 79 },
          { x: 30, y: 76 },
          { x: 45, y: 79 },
          { x: 60, y: 82 },
        ],
        "t (minutes)",
        "Mark the five landmarks for one minute-hand cycle. Sketch a smooth curve.",
        { sinusoidMidlineFieldId: "g4-midline", trigModelFieldId: "g4-model" },
      ),
    },
    independent: {
      prompt: String.raw`Worksheet Example 4, #20: Bay depth ranges from 15 m to 18 m. The tide takes 6.2 hours to come in and 6.2 hours to go out. Recording begins at high tide. Find the amplitude, midline, and period. Choose and justify a trig model, write the rule, graph one cycle, and estimate the depth at 9 hours to the nearest tenth of a meter.`,
      fields: [
        numberField("i4-amplitude", "Amplitude, meters", 1.5),
        numberField("i4-midline", "Midline, meters", 16.5),
        numberField("i4-period", "Period, hours", 12.4),
        field("i4-model", "Model equation", "d(t) = 1.5cos(2πt/12.4) + 16.5"),
        written("i4-choice", "Why does your model fit the starting depth?"),
        numberField("i4-at-9", "Depth at 9 hours, meters (nearest tenth)", {
          value: 16.3,
          tolerance: 0.05,
        }),
      ],
      graph: landmarkGraph(
        [0, 12.4],
        [14, 19],
        [
          { x: 0, y: 18 },
          { x: 3.1, y: 16.5 },
          { x: 6.2, y: 15 },
          { x: 9.3, y: 16.5 },
          { x: 12.4, y: 18 },
        ],
        "t (hours)",
        "Mark the five landmarks for one cycle. Sketch a smooth curve.",
        { sinusoidMidlineFieldId: "i4-midline", trigModelFieldId: "i4-model" },
      ),
    },
  },
  {
    number: 5,
    title: "Write a Trigonometric Function from a Graph",
    worked: String.raw`Write a cosine model for the graph shown.

### Step 1. Find the vertical shift and amplitude.

Read the maximum value $5$ and minimum value $-1$ from the graph.

$$\begin{aligned}k &= \frac{-1+5}{2}=2\\a &= \frac{5-(-1)}{2}=3\end{aligned}$$

### Step 2. Find the phase shift.

The cosine parent graph has a maximum at $x=0$. The shown maximum is at $x=\pi$, so $h=\pi$.

### Step 3. Find $b$ from the period.

The two minima occur at $-\pi$ and $3\pi$. Their horizontal distance is $4\pi$. Thus $4\pi=2\pi/|b|$, so $|b|=\frac12$.

### Step 4. Write the function.

$$y=3\cos\left(\frac12(x-\pi)\right)+2.$$`,
    workedGraph: shownCycle(
      [-Math.PI, 3 * Math.PI],
      [-2, 6],
      [
        { x: -Math.PI, y: -1 },
        { x: 0, y: 2 },
        { x: Math.PI, y: 5 },
        { x: 2 * Math.PI, y: 2 },
        { x: 3 * Math.PI, y: -1 },
      ],
      "x (radians)",
      "3*cos(0.5*(x-pi))+2",
      { radianTicks: 1 },
    ),
    guided: {
      prompt: String.raw`Use the graph from Worksheet #21. Find the vertical shift, amplitude, phase shift, and period. Write a cosine equation. Use positive coefficients for the trigonometric function and the input variable. Use a phase shift of $0\le h<T$.

![Worksheet 21 cosine graph. The horizontal axis shows angles in radians.](/im3-lesson-9-6-worksheet-21.png)`,
      fields: [
        { ...numberField("g5-shift", "Vertical shift / midline", -3), answerFormat: "midline" },
        numberField("g5-amplitude", "Amplitude", 1),
        numberField("g5-phase", "Phase shift in radians", 0),
        piField("g5-period", "Period in radians", "π"),
        field("g5-model", "Cosine equation", "y = cos(2θ) - 3"),
      ],
      trigonometricModel: { domain: [0, 2 * Math.PI], fieldId: "g5-model" },
    },
    independent: {
      prompt: String.raw`Use the graph from Worksheet #22. Find the vertical shift, amplitude, phase shift, and period. Write a sine equation. Use positive coefficients for the trigonometric function and the input variable. Use a phase shift of $0\le h<T$.

![Worksheet 22 sine graph. The horizontal axis shows angles in radians.](/im3-lesson-9-6-worksheet-22.png)`,
      fields: [
        { ...numberField("i5-shift", "Vertical shift / midline", -2), answerFormat: "midline" },
        numberField("i5-amplitude", "Amplitude", 3),
        numberField("i5-phase", "Phase shift in radians", 0),
        piField("i5-period", "Period in radians", "2π"),
        field("i5-model", "Sine equation", "y = 3sin(θ) - 2"),
      ],
      trigonometricModel: { domain: [0, 2 * Math.PI], fieldId: "i5-model" },
    },
  },
];

const guidedHints = [
  "Write the input as the angle minus a constant. Use that constant to shift the cosine landmarks.",
  "Find the horizontal shift from the parent function. Multiply the parent ordinates by the amplitude.",
  "Find where the cosine denominator of tangent is zero. Shift the tangent ordinates by the vertical translation.",
  "The minute hand begins straight up. Compare the tip height with the height of the clock center.",
  "Compare adjacent peaks. Read their horizontal distance and the midpoint of the highest and lowest values.",
];

export const lesson96Examples = examples.map((example, index) => ({
  ...example,
  guided: {
    ...example.guided,
    fields: example.guided.fields.map((value, fieldIndex) =>
      fieldIndex === 0 ? { ...value, hint: guidedHints[index] } : value,
    ),
  },
}));
