import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

// Keep the exact prior text for the version 2 seed correction.
export const priorReciprocals95 =
  "## Graphing Reciprocal Trigonometric Functions\n\nThe reciprocal trigonometric functions are:\n\n- `csc x = 1/sin x`\n- `sec x = 1/cos x`\n- `cot x = 1/tan x`\n\nTheir asymptotes occur where the corresponding sine, cosine, or tangent value is `0`.\n\n### Key Concept: Graphs of Reciprocal Functions\n\n- `y = csc x`\n  - period `360°`\n  - range `y <= -1` or `y >= 1`\n- `y = sec x`\n  - period `360°`\n  - range `y <= -1` or `y >= 1`\n- `y = cot x`\n  - period `180°`\n  - range all real numbers";
export const reciprocals95 =
  "## Graphing Reciprocal Trigonometric Functions\n\nWrite each function as a quotient. Mark a vertical asymptote at each zero of its denominator.\n\n- csc x = 1 / sin x. The period is 360°. The range is y ≤ −1 or y ≥ 1.\n- sec x = 1 / cos x. The period is 360°. The range is y ≤ −1 or y ≥ 1.\n- cot x = cos x / sin x. The period is 180°. The range is all real numbers.\n\nUse cot x = 1 / tan x only where tangent is defined and nonzero. For example, cot 90° = 0 because cos 90° = 0 and sin 90° = 1. At this angle, tangent is undefined.\n\nThese functions have no amplitude. For y = 3 sec x, a positive branch has a local minimum of 3. A negative branch has a local maximum of −3.";
export const priorDiscussion95 =
  "## Discussion Questions\n\n1. Where do the vertical asymptotes of y = tan x occur, and why?\n2. How does the period of y = tan x compare to the period of y = sin x?\n3. What is the relationship between the asymptotes of y = sec x and the zeros of y = cos x?\n4. How do amplitude and period affect the graph of a reciprocal trigonometric function?";
export const discussion95 =
  "## Discussion Questions\n\n1. Where do the vertical asymptotes of y = tan x occur, and why?\n2. How does the period of y = tan x compare to the period of y = sin x?\n3. What is the relationship between the asymptotes of y = sec x and the zeros of y = cos x?\n4. How does the vertical multiplier in y = 3 sec x affect the extrema? Does it change the period?";

type Point = { x: number; y: number };

const numberField = (id: string, label: string, answer: number, hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

const degreeField = (...args: Parameters<typeof numberField>) => ({
  ...numberField(...args),
  answerFormat: "degrees" as const,
});

const radianField = (...args: Parameters<typeof numberField>) => ({
  ...numberField(...args),
  answerFormat: "piMultiple" as const,
});

const reviewField = (id: string, label: string, hint?: string) => ({
  id,
  label,
  answer: "",
  reviewText: true as const,
  ...(hint ? { hint } : {}),
});
const choiceField = (id: string, label: string, answer: string, options: string[]) => ({
  id,
  label,
  answer,
  options,
});

const tangentGraph = (
  domain: [number, number],
  range: [number, number],
  landmarks: Point[],
  poleFieldIds: string[],
  xLabel = "x",
  xTickStep?: number,
) => ({
  domain,
  range,
  axisLabels: [xLabel, "y"] as [string, string],
  ...(xTickStep ? { xTickStep } : {}),
  expectedPoints: landmarks,
  coordinateEntry: true,
  trigBranches: { kind: "tangent" as const, poleFieldIds, midlineFieldId: "midline" },
  instruction:
    "Enter each vertical asymptote and the midline. Plot the three quarter-cycle branch points between the poles.",
});

const cosecantGraph = (
  period: number,
  verticalScale: number,
  poleFieldIds: string[],
  xLabel = "x",
  radianTicks?: number,
) => ({
  domain: [0, period] as [number, number],
  range: [-Math.abs(verticalScale) * 1.5, Math.abs(verticalScale) * 1.5] as [number, number],
  axisLabels: [xLabel, "y"] as [string, string],
  ...(radianTicks ? { radianTicks } : { xTickStep: period / 4 }),
  expectedPoints: [
    { x: period / 4, y: verticalScale },
    { x: (3 * period) / 4, y: -verticalScale },
  ],
  coordinateEntry: true,
  trigBranches: { kind: "reciprocal" as const, poleFieldIds, midlineFieldId: "midline" },
  instruction:
    "Enter the three bordering vertical asymptotes and the midline. Plot each branch extremum between its neighboring poles.",
});

const cotangentGraph = (
  domain: [number, number],
  range: [number, number],
  landmarks: Point[],
  poleFieldIds: string[],
  xTickStep?: number,
) => ({
  domain,
  range,
  axisLabels: ["x (degrees)", "y"] as [string, string],
  ...(xTickStep ? { xTickStep } : {}),
  expectedPoints: landmarks,
  coordinateEntry: true,
  trigBranches: { kind: "tangent" as const, poleFieldIds, midlineFieldId: "midline" },
  instruction:
    "Enter both vertical asymptotes and the midline. Plot three quarter-cycle branch points between the poles.",
});

const cosecantReference = (
  verticalScale: number,
  coefficient: number,
  domain: [number, number],
  unit: "degrees" | "radians",
) => {
  const toGraphUnits = unit === "degrees" ? 180 / Math.PI : 1;
  const poleStep = (unit === "degrees" ? 180 : Math.PI) / Math.abs(coefficient);
  const margin = (Math.asin(1 / 3) / Math.abs(coefficient)) * toGraphUnits;
  const first = Math.ceil(domain[0] / poleStep) * poleStep;
  const last = Math.floor(domain[1] / poleStep) * poleStep;
  const expression =
    unit === "degrees"
      ? `${verticalScale}/sin(pi*${coefficient}*x/180)`
      : `${verticalScale}/sin(${coefficient}*x)`;
  const functions = [];
  const points = [];
  for (let left = first; left < last; left += poleStep) {
    const right = left + poleStep;
    if (right > domain[1]) break;
    const middle = (left + right) / 2;
    const angle =
      unit === "degrees" ? (Math.PI * coefficient * middle) / 180 : coefficient * middle;
    const sign = Math.sin(angle) >= 0 ? 1 : -1;
    functions.push({
      expression,
      samplingBounds: [left + margin, right - margin] as [number, number],
      color: "#1d4ed8",
    });
    points.push({ x: middle, y: sign * verticalScale, label: true });
  }
  return { functions, points };
};

export const lesson95Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Graph a Tangent Function",
    worked: String.raw`Graph $y=\tan 3x$ and identify its period, vertical asymptotes, x-intercepts, midline, and transformations. Use degrees.

### Step 1. Find the period.

The tangent parent period is $180^\circ$. The input coefficient is $b=3$.

$$T=\frac{180^\circ}{|b|}=\frac{180^\circ}{3}=60^\circ$$

### Step 2. Find the midline and vertical asymptotes.

The midline is $y=0$. The tangent function is undefined where $\cos 3x=0$.

$$3x=90^\circ+180^\circ n\quad\Longrightarrow\quad x=30^\circ+60^\circ n$$

### Step 3. Find the x-intercepts and transformations.

The x-intercepts occur where $\tan 3x=0$.

$$x=60^\circ n$$

The graph is compressed horizontally by a factor of $1/3$.

### Step 4. Mark one cycle and graph.

Use the cycle from $-30^\circ$ to $30^\circ$. The x-axis ticks are every $15^\circ$. The endpoints are vertical asymptotes. The three branch points are $(-15^\circ,-1),(0^\circ,0),(15^\circ,1)$. Plot these points and sketch the increasing tangent branch.`,
    workedGraph: {
      domain: [-30, 30],
      range: [-3, 3],
      axisLabels: ["x (degrees)", "y"],
      xTickStep: 15,
      functions: [{ expression: "tan(pi*x/60)", samplingBounds: [-23.854, 23.854] }],
      points: [
        { x: -15, y: -1, label: true },
        { x: 0, y: 0, label: true },
        { x: 15, y: 1, label: true },
      ],
    },
    guided: {
      prompt: String.raw`Use Worksheet Example 1, problem 1. For $y=\tan 5x$, find the period, midline, asymptotes, and x-intercept for one period. Give both scale factors and all five key x-positions and graph one complete period. Use the branch through the origin. Use degrees.`,
      fields: [
        degreeField(
          "period",
          "Period (degrees)",
          36,
          "Use the 180° parent period and the multiplier on x.",
        ),
        numberField("midline", "Midline y-value", 0),
        degreeField("left-pole", "Left vertical asymptote x-value", -18),
        degreeField("right-pole", "Right vertical asymptote x-value", 18),
        degreeField("x-intercept", "x-intercept x-value", 0),
        numberField("vertical-factor", "Vertical scale factor", 1),
        numberField("horizontal-factor", "Horizontal scale factor", 0.2),
      ],
      graph: tangentGraph(
        [-18, 18],
        [-3, 3],
        [
          { x: -9, y: -1 },
          { x: 0, y: 0 },
          { x: 9, y: 1 },
        ],
        ["left-pole", "right-pole"],
        "x (degrees)",
        9,
      ),
    },
    independent: {
      prompt: String.raw`Use Worksheet Example 1, problem 5. For $y=2\tan(\frac12x)$, find the period, midline, vertical asymptotes, x-intercept, and transformations. Give the three quarter-cycle branch points and graph one period. Use the branch through the origin. Use degrees.`,
      fields: [
        degreeField("period", "Period (degrees)", 360),
        numberField("midline", "Midline y-value", 0),
        degreeField("left-pole", "Left vertical asymptote x-value", -180),
        degreeField("right-pole", "Right vertical asymptote x-value", 180),
        degreeField("x-intercept", "x-intercept x-value", 0),
        numberField("vertical-factor", "Vertical scale factor", 2),
        numberField("horizontal-factor", "Horizontal scale factor", 2),
      ],
      graph: tangentGraph(
        [-180, 180],
        [-5, 5],
        [
          { x: -90, y: -2 },
          { x: 0, y: 0 },
          { x: 90, y: 2 },
        ],
        ["left-pole", "right-pole"],
        "x (degrees)",
        90,
      ),
    },
  },
  {
    number: 2,
    title: "Graph a Reflected and Dilated Tangent Function",
    worked: String.raw`Graph $y=-\frac13\tan 2x$ and identify its period, vertical asymptotes, x-intercepts, midline, and transformations. Use degrees.

### Step 1. Find the period and midline.

The tangent parent period is $180^\circ$. Here $b=2$.

$$T=\frac{180^\circ}{|b|}=90^\circ,\qquad y=0\text{ is the midline}$$

### Step 2. Find the vertical asymptotes and x-intercepts.

The asymptotes occur where $\cos 2x=0$.

$$2x=90^\circ+180^\circ n\quad\Longrightarrow\quad x=45^\circ+90^\circ n$$

The x-intercepts occur where $\tan 2x=0$.

$$x=90^\circ n$$

### Step 3. Describe the transformations.

The coefficient $-\frac13$ reflects the graph across the x-axis and compresses it vertically by a factor of $\frac13$. The input coefficient $2$ compresses it horizontally by a factor of $\frac12$.

### Step 4. Mark one cycle and graph.

Use the cycle from $-45^\circ$ to $45^\circ$. The x-axis ticks are every $22.5^\circ$. The endpoints are vertical asymptotes. Plot $(-22.5^\circ,\frac13),(0^\circ,0),(22.5^\circ,-\frac13)$ and sketch the decreasing branch.`,
    workedGraph: {
      domain: [-45, 45],
      range: [-1, 1],
      axisLabels: ["x (degrees)", "y"],
      xTickStep: 22.5,
      functions: [{ expression: "-(1/3)*tan(pi*x/90)", samplingBounds: [-35.782, 35.782] }],
      points: [
        { x: -22.5, y: 1 / 3, label: true },
        { x: 0, y: 0, label: true },
        { x: 22.5, y: -1 / 3, label: true },
      ],
    },
    guided: {
      prompt: String.raw`Use Worksheet Example 2, problem 6. For $y=-\frac12\tan 2x$, find the period, midline, asymptotes, and x-intercept for one period. Give both scale factors and all five key x-positions and graph one complete period. Use the branch through the origin. Use degrees.`,
      fields: [
        degreeField(
          "period",
          "Period (degrees)",
          90,
          "Use the tangent parent period and the input multiplier.",
        ),
        numberField("midline", "Midline y-value", 0),
        degreeField("left-pole", "Left vertical asymptote x-value", -45),
        degreeField("right-pole", "Right vertical asymptote x-value", 45),
        degreeField("x-intercept", "x-intercept x-value", 0),
        numberField("vertical-factor", "Signed vertical scale factor", -0.5),
        numberField("horizontal-factor", "Horizontal scale factor", 0.5),
      ],
      graph: tangentGraph(
        [-45, 45],
        [-2, 2],
        [
          { x: -22.5, y: 0.5 },
          { x: 0, y: 0 },
          { x: 22.5, y: -0.5 },
        ],
        ["left-pole", "right-pole"],
        "x (degrees)",
        22.5,
      ),
    },
    independent: {
      prompt: String.raw`Use a reflected variant of Worksheet Mixed Exercise 18: $y=-2\tan(\frac14\theta)$. Find the period, midline, asymptotes, x-intercept, and transformations. Give all five key x-positions and graph one complete period. Use the branch through the origin. Use degrees.`,
      fields: [
        degreeField("period", "Period (degrees)", 720),
        numberField("midline", "Midline y-value", 0),
        degreeField("left-pole", "Left vertical asymptote x-value", -360),
        degreeField("right-pole", "Right vertical asymptote x-value", 360),
        degreeField("x-intercept", "x-intercept x-value", 0),
        numberField("vertical-factor", "Signed vertical scale factor", -2),
        numberField("horizontal-factor", "Horizontal scale factor", 4),
      ],
      graph: tangentGraph(
        [-360, 360],
        [-5, 5],
        [
          { x: -180, y: 2 },
          { x: 0, y: 0 },
          { x: 180, y: -2 },
        ],
        ["left-pole", "right-pole"],
        "θ (degrees)",
        180,
      ),
    },
  },
  {
    number: 3,
    title: "Graph a Cosecant Function",
    worked: String.raw`Graph $y=\csc(0.5x)$ for one period, where $x$ is in radians.

### Step 1. Find the period.

The cosecant period matches the sine period.

$$T=\frac{2\pi}{|0.5|}=4\pi$$

### Step 2. Find the vertical asymptotes.

The denominator is zero when $\sin(0.5x)=0$.

$$0.5x=n\pi\quad\Longrightarrow\quad x=2\pi n$$

### Step 3. Find the relative extrema.

The reciprocal graph has extrema where its sine guide has extrema. The key x-values for one cycle are $0,\pi,2\pi,3\pi,4\pi$.

$$y(\pi)=1,\qquad y(3\pi)=-1$$

### Step 4. Graph one cycle.

Use an x-axis tick step of $\pi$. Mark vertical asymptotes at $0,2\pi,4\pi$. Plot the relative extrema $(\pi,1)$ and $(3\pi,-1)$. Draw separate reciprocal branches between the asymptotes.`,
    workedGraph: {
      domain: [0, 4 * Math.PI],
      range: [-3, 3],
      axisLabels: ["x (radians)", "y"],
      radianTicks: 1,
      ...cosecantReference(1, 0.5, [0, 4 * Math.PI], "radians"),
    },
    guided: {
      prompt: String.raw`Use Worksheet Example 3, problem 8. For $y=\csc 3x$, where $x$ is in radians, find the period, midline, and asymptotes. Graph one complete period starting at the asymptote $x=0$. Enter all three poles and plot both branch extrema.`,
      fields: [
        radianField(
          "period",
          "Period (radians)",
          (2 * Math.PI) / 3,
          "Use the sine-guide period. Find where the denominator is zero.",
        ),
        numberField("midline", "Midline y-value", 0),
        radianField("left-pole", "Left pole x-value", 0),
        radianField("middle-pole", "Middle pole x-value", Math.PI / 3),
        radianField("right-pole", "Right pole x-value", (2 * Math.PI) / 3),
      ],
      graph: cosecantGraph(
        (2 * Math.PI) / 3,
        1,
        ["left-pole", "middle-pole", "right-pole"],
        "x (radians)",
        6,
      ),
    },
    independent: {
      prompt: String.raw`Use Worksheet Example 3, problem 9. For $y=\frac12\csc x$, where $x$ is in radians, find the period, midline, and asymptotes. Graph one complete period starting at the asymptote $x=0$. Enter all three poles and plot both branch extrema.`,
      fields: [
        radianField("period", "Period (radians)", 2 * Math.PI),
        numberField("midline", "Midline y-value", 0),
        radianField("left-pole", "Left pole x-value", 0),
        radianField("middle-pole", "Middle pole x-value", Math.PI),
        radianField("right-pole", "Right pole x-value", 2 * Math.PI),
      ],
      graph: cosecantGraph(
        2 * Math.PI,
        0.5,
        ["left-pole", "middle-pole", "right-pole"],
        "x (radians)",
        2,
      ),
    },
  },
  {
    number: 4,
    title: "Graph a Cotangent Function",
    worked: String.raw`Graph $y=-4\cot 2x$. Use degrees.

### Step 1. Find the period and midline.

Cotangent has parent period $180^\circ$.

$$T=\frac{180^\circ}{2}=90^\circ,\qquad y=0\text{ is the midline}$$

### Step 2. Find the vertical asymptotes and x-intercepts.

The cotangent function is undefined where $\sin 2x=0$. Its zeros occur where $\cos 2x=0$.

$$\text{Asymptotes: }x=90^\circ n,\qquad \text{x-intercepts: }x=45^\circ+90^\circ n$$

### Step 3. Find the branch landmarks.

For the cycle from $0^\circ$ to $90^\circ$, use x-axis ticks every $22.5^\circ$.

$$(22.5^\circ,-4),\quad (45^\circ,0),\quad (67.5^\circ,4)$$

### Step 4. Graph the branch.

The negative coefficient reflects the cotangent graph across the x-axis and stretches it vertically by 4. Plot the three points and draw an increasing branch between the asymptotes.`,
    workedGraph: {
      domain: [0, 90],
      range: [-20, 20],
      axisLabels: ["x (degrees)", "y"],
      xTickStep: 22.5,
      functions: [{ expression: "-4*cos(pi*x/90)/sin(pi*x/90)", samplingBounds: [5.655, 84.345] }],
      points: [
        { x: 22.5, y: -4, label: true },
        { x: 45, y: 0, label: true },
        { x: 67.5, y: 4, label: true },
      ],
    },
    guided: {
      prompt: String.raw`Use Worksheet Example 4, problem 10. For $y=\cot 2x$, find the period, midline, asymptotes, and x-intercept over one period. State all five key x-positions and graph one complete period starting at the asymptote $x=0$. Use degrees.`,
      fields: [
        degreeField(
          "period",
          "Period (degrees)",
          90,
          "Use the cotangent parent period and the multiplier on x.",
        ),
        numberField("midline", "Midline y-value", 0),
        degreeField("left-pole", "Left vertical asymptote x-value", 0),
        degreeField("right-pole", "Right vertical asymptote x-value", 90),
        degreeField("x-intercept", "x-intercept x-value", 45),
      ],
      graph: cotangentGraph(
        [0, 90],
        [-3, 3],
        [
          { x: 22.5, y: 1 },
          { x: 45, y: 0 },
          { x: 67.5, y: -1 },
        ],
        ["left-pole", "right-pole"],
        22.5,
      ),
    },
    independent: {
      prompt: String.raw`Use Worksheet Example 4, problem 12. For $y=-2\cot x$, find the period, midline, asymptotes, and x-intercept over one period. State all five key x-positions and graph one complete period starting at the asymptote $x=0$. Use degrees.`,
      fields: [
        degreeField("period", "Period (degrees)", 180),
        numberField("midline", "Midline y-value", 0),
        degreeField("left-pole", "Left vertical asymptote x-value", 0),
        degreeField("right-pole", "Right vertical asymptote x-value", 180),
        degreeField("x-intercept", "x-intercept x-value", 90),
      ],
      graph: cotangentGraph(
        [0, 180],
        [-5, 5],
        [
          { x: 45, y: -2 },
          { x: 90, y: 0 },
          { x: 135, y: 2 },
        ],
        ["left-pole", "right-pole"],
        45,
      ),
    },
  },
  {
    number: 5,
    title: "Apply a Cosecant Function to a Distance",
    worked: String.raw`A plane tows a banner at a constant height of 1200 feet above level ground at a music festival. Let $d$ be the distance from the festival to the banner. Let $x$ be the directed viewing angle from a fixed horizontal ray. Find a function for $d$ and graph it.

### Step 1. Draw and label a right triangle.

Draw a horizontal ray from the festival toward the approaching plane. Mark the angle $x$ from that ray to the banner. The vertical side is $1200$ feet. The hypotenuse is $d$.

### Step 2. Write the trigonometric ratio.

The known side is opposite $x$. The distance $d$ is the hypotenuse.

$$\sin x=\frac{1200}{d}$$

Solve for $d$.

$$d=\frac{1200}{\sin x}=1200\csc x$$

### Step 3. Find the period, asymptotes, and extrema.

The period is $360^\circ$. The asymptotes occur where $\sin x=0$.

$$T=360^\circ,\qquad x=180^\circ n$$

The extrema over one cycle are $(90^\circ,1200)$ and $(270^\circ,-1200)$.

### Step 4. Interpret the graph in context.

The full positive cosecant branch uses the directed-angle interval $0^\circ<x<180^\circ$. If $x$ means the angle of elevation during approach, including the overhead position, use $0^\circ<x\le90^\circ$. A distance cannot be negative, so the negative branch is mathematical only.`,
    workedGraph: {
      domain: [0, 360],
      range: [-3600, 3600],
      axisLabels: ["Directed angle x (degrees)", "Distance d (feet)"],
      xTickStep: 90,
      ...cosecantReference(1200, 1, [0, 360], "degrees"),
    },
    guided: {
      prompt: String.raw`Use Worksheet Example 5, problem 17. A 300-foot tower casts a shadow of length $y$ when the Sun has an angle of elevation $x$ above the horizontal. Include the case when the Sun is directly overhead. Write the function rule and state its physical domain. Use the right triangle to relate the tower height to the shadow. Then graph one full mathematical branch starting at the asymptote $x=0$ and enter its two poles and three quarter-cycle points.`,
      fields: [
        reviewField(
          "model",
          "Shadow function",
          "Sketch a right triangle. Label the tower and shadow before choosing a ratio.",
        ),
        reviewField("domain", "Physical domain for the Sun angle"),
        degreeField("period", "Period (degrees)", 180),
        degreeField("x-intercept", "x-intercept x-value (degrees)", 90),
        choiceField("range", "Range over the graph interval", "all real numbers", [
          "all real numbers",
          "y ≥ 0",
          "y > 0",
        ]),
        numberField("midline", "Midline y-value", 0),
        degreeField("left-pole", "Left pole x-value (degrees)", 0),
        degreeField("right-pole", "Right pole x-value (degrees)", 180),
      ],
      graph: cotangentGraph(
        [0, 180],
        [-900, 900],
        [
          { x: 45, y: 300 },
          { x: 90, y: 0 },
          { x: 135, y: -300 },
        ],
        ["left-pole", "right-pole"],
        45,
      ),
    },
    independent: {
      prompt: String.raw`Use Worksheet Example 5, problem 16. An acrobat walks on a wire 200 feet above a camera. Let $d$ be the distance from the camera to the acrobat. Measure $x$ from a fixed horizontal ray toward the approaching acrobat. Write the function rule. State its period and the physical interval for the angle of elevation during approach, including the overhead position. Use the right triangle to relate the wire height to $d$. Then graph one complete mathematical cycle starting at the asymptote $x=0$. Enter all three poles and plot each branch extremum. The negative branch does not represent distance.`,
      fields: [
        reviewField("model", "Distance function"),
        degreeField("period", "Period (degrees)", 360),
        reviewField("domain", "Physical domain for the angle"),
        choiceField("range", "Range in the physical context", "d ≥ 200", [
          "d ≥ 200",
          "d ≤ -200",
          "all real numbers",
        ]),
        degreeField("minimum-angle", "Angle at the relative minimum (degrees)", 90),
        numberField("minimum-distance", "Relative minimum distance (feet)", 200),
        numberField("midline", "Midline y-value", 0),
        degreeField("left-pole", "Left pole x-value (degrees)", 0),
        degreeField("middle-pole", "Middle pole x-value (degrees)", 180),
        degreeField("right-pole", "Right pole x-value (degrees)", 360),
      ],
      graph: cosecantGraph(
        360,
        200,
        ["left-pole", "middle-pole", "right-pole"],
        "Directed angle x (degrees)",
      ),
    },
  },
];
