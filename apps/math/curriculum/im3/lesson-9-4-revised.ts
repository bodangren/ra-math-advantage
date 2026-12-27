import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const field = (id: string, label: string, answer: string | string[]) => ({ id, label, answer });
const numberField = (id: string, label: string, answer: number) => ({ id, label, answer });

const degreeField = (id: string, label: string, answer: number) => ({
  ...numberField(id, label, answer),
  answerFormat: "degrees" as const,
});

type Point = { x: number; y: number };

const constructionGraph = (
  domain: [number, number],
  range: [number, number],
  points: Point[],
  xLabel: string,
  yLabel: string,
  instruction: string,
  midlineFieldId: string,
  trigModelFieldId?: string,
): NonNullable<Lesson11Example["guided"]["graph"]> => ({
  domain,
  range,
  axisLabels: [xLabel, yLabel],
  expectedPoints: points,
  coordinateEntry: true,
  sinusoidMidlineFieldId: midlineFieldId,
  ...(trigModelFieldId ? { trigModelFieldId } : {}),
  instruction,
});

const examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Identify Amplitude and Period from a Graph",
    worked: String.raw`A sinusoidal graph has a maximum of 4, a minimum of -4, a midline at $y=0$, and the same pattern every $\pi$ radians.

### Step 1. Find the amplitude.

$$\text{amplitude}=\frac{\text{maximum}-\text{minimum}}{2}=\frac{4-(-4)}{2}=4$$

### Step 2. Find the midline.

The midline is halfway between 4 and -4.

$$y=\frac{4+(-4)}{2}=0$$

### Step 3. Find the period.

The consecutive minimum points at $x=0$ and $x=\pi$ mark one cycle.

$$\text{period}=\pi-0=\pi\text{ radians}$$`,
    workedGraph: {
      domain: [-2 * Math.PI, 2 * Math.PI],
      range: [-5, 5],
      axisLabels: ["x (radians)", "f(x)"],
      radianTicks: 1,
      functions: [{ expression: "-4*cos(2*x)" }],
    },
    guided: {
      prompt: String.raw`Use Worksheet #1 and its graph. Find the amplitude, midline, and period. Read the maximum and minimum values. Measure the horizontal distance between consecutive peaks.`,
      graph: {
        domain: [0, 360],
        range: [-2.5, 2.5],
        axisLabels: ["θ (degrees)", "y"],
        functions: [{ expression: "2*cos(pi*x/180)" }],
        instruction: "Read the provided graph.",
      },
      fields: [
        numberField("guided-1-amplitude", "#1 amplitude", 2),
        {
          ...numberField("guided-1-midline", "#1 midline y-value", 0),
          answerFormat: "midline" as const,
        },
        degreeField("guided-1-period", "#1 period, degrees", 360),
      ],
    },
    independent: {
      prompt: String.raw`Use the graph from Worksheet #4. Find the amplitude, midline, and period.`,
      graph: {
        domain: [0, 360],
        range: [-1.5, 1.5],
        axisLabels: ["θ (degrees)", "y"],
        functions: [{ expression: "cos(2*pi*x/180)" }],
        instruction: "Read the provided graph.",
      },
      fields: [
        numberField("independent-4-amplitude", "#4 amplitude", 1),
        {
          ...numberField("independent-4-midline", "#4 midline y-value", 0),
          answerFormat: "midline" as const,
        },
        degreeField("independent-4-period", "#4 period, degrees", 180),
      ],
    },
  },
  {
    number: 2,
    title: "Find Amplitude and Period from an Equation",
    worked: String.raw`Find the amplitude and period of $f(x)=3\cos 5x$, where $x$ is in degrees.

### Step 1. Identify $a$ and $b$.

Compare the equation with $y=a\cos bx$. Here, $a=3$ and $b=5$.

### Step 2. Find the amplitude.

$$|a|=|3|=3$$

### Step 3. Find the period.

$$\text{period}=\frac{360^\circ}{|b|}=\frac{360^\circ}{5}=72^\circ$$`,
    guided: {
      prompt: String.raw`Use Worksheet #5. Find the amplitude and period of $y=2\cos θ$. The angle is in degrees.

### Step 1. Identify $a$ and $b$.

### Step 2. Use $|a|$ for the amplitude and $360^\circ/|b|$ for the period.`,
      fields: [
        numberField("guided-5-amplitude", "#5 amplitude", 2),
        degreeField("guided-5-period", "#5 period, degrees", 360),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #10. Find the amplitude and period of $y=3\cos 2θ$. The angle is in degrees.`,
      fields: [
        numberField("independent-10-amplitude", "#10 amplitude", 3),
        degreeField("independent-10-period", "#10 period, degrees", 180),
      ],
    },
  },
  {
    number: 3,
    title: "Graph a Sine Function",
    worked: String.raw`Graph $y=0.5\sin 4x$, where $x$ is in degrees.

### Step 1. Find the amplitude and period.

$$\begin{aligned}\text{amplitude} &= |0.5|=0.5\\\text{period} &= \frac{360^\circ}{4}=90^\circ\end{aligned}$$

### Step 2. Find the five quarter-cycle points.

The x-intercepts are at 0°, 45°, and 90°. The maximum is halfway between 0° and 45°. The minimum is halfway between 45° and 90°.

| Angle (degrees) | Value |
|---:|---:|
| 0 | 0 |
| 22.5 | 0.5 |
| 45 | 0 |
| 67.5 | -0.5 |
| 90 | 0 |

### Step 3. Plot and connect the points.

Plot the five points in order. Draw one smooth sine cycle through them. The curve rises from (0, 0), reaches a maximum of 0.5, and returns to the midline at 90°.`,
    workedGraph: {
      domain: [-8, 98],
      xTickStep: 22.5,
      range: [-1, 1],
      axisLabels: ["x (degrees)", "y"],
      functions: [{ expression: "0.5*sin(4*pi*x/180)", samplingBounds: [0, 90] }],
      points: [
        { x: 0, y: 0 },
        { x: 22.5, y: 0.5 },
        { x: 45, y: 0 },
        { x: 67.5, y: -0.5 },
        { x: 90, y: 0 },
      ],
    },
    guided: {
      prompt: String.raw`Use Worksheet #11. Find the amplitude, midline, and period of $y=3\sin θ$. Then graph one cycle. Plot the five quarter-cycle landmarks from $0^\circ$ through $360^\circ$ in order.`,
      fields: [
        numberField("guided-11-amplitude", "#11 amplitude", 3),
        degreeField("guided-11-period", "#11 period, degrees", 360),
        numberField("guided-11-midline", "#11 midline y-value", 0),
      ],
      graph: constructionGraph(
        [0, 360],
        [-4, 4],
        [
          { x: 0, y: 0 },
          { x: 90, y: 3 },
          { x: 180, y: 0 },
          { x: 270, y: -3 },
          { x: 360, y: 0 },
        ],
        "θ (degrees)",
        "y",
        "Plot the five landmarks in order. Sketch one smooth sine cycle through them.",
        "guided-11-midline",
      ),
    },
    independent: {
      prompt: String.raw`Use Worksheet #14. Find the amplitude, midline, and period of $y=\frac32\sin θ$. Then graph one cycle. Plot the five quarter-cycle landmarks from $0^\circ$ through $360^\circ$ in order.`,
      fields: [
        numberField("independent-14-amplitude", "#14 amplitude", 1.5),
        degreeField("independent-14-period", "#14 period, degrees", 360),
        numberField("independent-14-midline", "#14 midline y-value", 0),
      ],
      graph: constructionGraph(
        [0, 360],
        [-2, 2],
        [
          { x: 0, y: 0 },
          { x: 90, y: 1.5 },
          { x: 180, y: 0 },
          { x: 270, y: -1.5 },
          { x: 360, y: 0 },
        ],
        "θ (degrees)",
        "y",
        "Plot the five landmarks in order. Sketch one smooth sine cycle through them.",
        "independent-14-midline",
      ),
    },
  },
  {
    number: 4,
    title: "Graph a Cosine Function",
    worked: String.raw`Graph $y=2\cos 3x$, where $x$ is in degrees.

### Step 1. Find the amplitude and period.

$$\begin{aligned}\text{amplitude} &= |2|=2\\\text{period} &= \frac{360^\circ}{3}=120^\circ\end{aligned}$$

### Step 2. Find the five quarter-cycle points.

The x-intercepts are at 30° and 90°. The minimum is halfway between the intercepts, at 60°. The cosine curve begins at a maximum.

| Angle (degrees) | Value |
|---:|---:|
| 0 | 2 |
| 30 | 0 |
| 60 | -2 |
| 90 | 0 |
| 120 | 2 |

### Step 3. Plot and connect the points.

Plot the five points in order. Draw one smooth cosine cycle through them.`,
    workedGraph: {
      domain: [-10, 130],
      xTickStep: 30,
      range: [-3, 3],
      axisLabels: ["x (degrees)", "y"],
      functions: [{ expression: "2*cos(3*pi*x/180)", samplingBounds: [0, 120] }],
      points: [
        { x: 0, y: 2 },
        { x: 30, y: 0 },
        { x: 60, y: -2 },
        { x: 90, y: 0 },
        { x: 120, y: 2 },
      ],
    },
    guided: {
      prompt: String.raw`Use Worksheet #12. Find the amplitude, midline, and period of $y=\cos 3θ$. Then graph one cycle. Plot the five quarter-cycle landmarks from $0^\circ$ through one full period in order.`,
      fields: [
        numberField("guided-12-amplitude", "#12 amplitude", 1),
        degreeField("guided-12-period", "#12 period, degrees", 120),
        numberField("guided-12-midline", "#12 midline y-value", 0),
      ],
      graph: constructionGraph(
        [0, 240],
        [-1.5, 1.5],
        [
          { x: 0, y: 1 },
          { x: 30, y: 0 },
          { x: 60, y: -1 },
          { x: 90, y: 0 },
          { x: 120, y: 1 },
        ],
        "θ (degrees)",
        "y",
        "Plot the five landmarks in order. Sketch one smooth cosine cycle through them.",
        "guided-12-midline",
      ),
    },
    independent: {
      prompt: String.raw`Use Worksheet #15. Find the amplitude, midline, and period of $y=4\cos 2θ$. Then graph one cycle. Plot the five quarter-cycle landmarks from $0^\circ$ through one full period in order.`,
      fields: [
        numberField("independent-15-amplitude", "#15 amplitude", 4),
        degreeField("independent-15-period", "#15 period, degrees", 180),
        numberField("independent-15-midline", "#15 midline y-value", 0),
      ],
      graph: constructionGraph(
        [0, 240],
        [-5, 5],
        [
          { x: 0, y: 4 },
          { x: 45, y: 0 },
          { x: 90, y: -4 },
          { x: 135, y: 0 },
          { x: 180, y: 4 },
        ],
        "θ (degrees)",
        "y",
        "Plot the five landmarks in order. Sketch one smooth cosine cycle through them.",
        "independent-15-midline",
      ),
    },
  },
  {
    number: 5,
    title: "Find Period, Frequency, Domain, and Range",
    worked: String.raw`A spring object moves according to $y=40\cos(\pi t)$, where $y$ is its signed displacement in centimeters from equilibrium and $t$ is time in seconds.

### Step 1. Find the period.

For radians, $T=\frac{2\pi}{|b|}$. Here, $b=\pi$.

$$T=\frac{2\pi}{\pi}=2\text{ seconds}$$

### Step 2. Find the frequency.

Frequency is the reciprocal of the period.

$$f=\frac{1}{T}=\frac12\text{ cycle per second}$$

The object returns to its greatest positive displacement every 2 seconds. It completes half of one cycle per second.

### Step 3. State the contextual domain and range.

Time cannot be negative, so the contextual domain is $[0,\infty)$. The amplitude is 40, so the displacement range is $[-40,40]$ centimeters.`,
    guided: {
      prompt: String.raw`Use Worksheet #17. The spring follows $y=25\cos(\pi t)$, where $t$ is time in seconds and $y$ is signed displacement in inches from equilibrium.

### Step 1. Find the period in seconds and the frequency in cycles per second.

### Step 2. Explain what the period and frequency mean for the spring.

### Step 3. State the contextual domain and range.

Use $T=2\pi/|b|$ and $f=1/T$.`,
      fields: [
        numberField("guided-17-period", "#17 period, seconds", 2),
        numberField("guided-17-frequency", "#17 frequency, cycles per second", 0.5),
        {
          ...field("guided-17-interpretation", "#17 meaning of the period and frequency", ""),
          reviewText: true,
        },
        field("guided-17-domain", "#17 contextual domain", ["t ≥ 0", "0 ≤ t", "[0, ∞)"]),
        field("guided-17-range", "#17 displacement range, inches", ["[-25,25]", "-25 ≤ y ≤ 25"]),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #18. The swing's displacement is $y=\frac{\pi}{5}\cos(2t)$, where $t$ is time in seconds. The swing begins at its maximum displacement of $\pi/5$ radians. Find the angular frequency in radians per second, period, and frequency in cycles per second. Explain what the period and cycle frequency mean for the swing. State the contextual domain and range. Give the period as an exact multiple of $\pi$ and round the cycle frequency to four decimal places.`,
      fields: [
        numberField(
          "independent-18-angular-frequency",
          "#18 angular frequency, radians per second",
          2,
        ),
        {
          ...field("independent-18-period", "#18 period, seconds", "π"),
          answerFormat: "piMultiple" as const,
        },
        numberField(
          "independent-18-cycle-frequency",
          "#18 frequency, cycles per second, rounded to four decimals",
          0.3183,
        ),
        {
          ...field("independent-18-interpretation", "#18 meaning of the period and frequency", ""),
          reviewText: true,
        },
        field("independent-18-domain", "#18 contextual domain", ["t ≥ 0", "[0, ∞)", "0 ≤ t"]),
        field("independent-18-range", "#18 displacement range, radians", [
          "[-π/5, π/5]",
          "[-pi/5,pi/5]",
          "-π/5 ≤ y ≤ π/5",
          "-pi/5 ≤ y ≤ pi/5",
        ]),
      ],
    },
  },
  {
    number: 6,
    title: "Model Periodic Situations",
    worked: String.raw`An electrical outlet's voltage oscillates from -120 to 120 volts at 50 cycles per second. Let $t=0$ be a crossing of 0 volts where the voltage increases. Write and graph a sine model.

### Step 1. Find the amplitude.

$$a=\frac{120-(-120)}{2}=120$$

### Step 2. Find the period and coefficient.

One cycle takes $T=1/50=0.02$ second. For $y=a\sin(bt)$, $T=2\pi/|b|$.

$$0.02=\frac{2\pi}{b},\qquad b=100\pi$$

### Step 3. Write and graph the model.

$$v(t)=120\sin(100\pi t)$$

The quarter-period is $0.02/4=0.005$ second. The table gives one full cycle. The curve repeats this cycle five times in 0.1 second.

| Time (s) | Voltage (V) |
|---:|---:|
| 0 | 0 |
| 0.005 | 120 |
| 0.010 | 0 |
| 0.015 | -120 |
| 0.020 | 0 |`,
    workedGraph: {
      domain: [0, 0.1],
      xTickStep: 0.02,
      range: [-150, 150],
      axisLabels: ["Time t (seconds)", "Voltage v (volts)"],
      functions: [{ expression: "120*sin(100*pi*x)" }],
    },
    guided: {
      prompt: String.raw`Use Worksheet #19. A boat moves up and down through six complete cycles in 30 seconds. The difference between its highest and lowest points is 3 feet. Its average position is 0 feet, and it starts at the highest point.

### Step 1. Find the amplitude, midline, period, and cycle frequency.

### Step 2. Write a cosine model for the boat's vertical position.

### Step 3. Graph one complete cycle with five quarter-cycle landmarks.

Use seconds for the horizontal axis and feet for the vertical axis.`,
      fields: [
        numberField("guided-19-amplitude", "#19 amplitude, feet", 1.5),
        numberField("guided-19-period", "#19 period, seconds", 5),
        numberField("guided-19-frequency", "#19 frequency, cycles per second", 0.2),
        numberField("guided-19-midline", "#19 midline, feet", 0),
        field("guided-19-model", "#19 cosine model; enter the expression after the equals sign", [
          "1.5*cos(2*pi*x/5)",
          "3/2*cos(2*pi*x/5)",
          "1.5*cos(2*pi*θ/5)",
        ]),
      ],
      graph: constructionGraph(
        [0, 6],
        [-2, 2],
        [
          { x: 0, y: 1.5 },
          { x: 1.25, y: 0 },
          { x: 2.5, y: -1.5 },
          { x: 3.75, y: 0 },
          { x: 5, y: 1.5 },
        ],
        "Time x (seconds)",
        "Position y (feet)",
        "Plot the five landmarks in order. Sketch one smooth cosine cycle through them.",
        "guided-19-midline",
        "guided-19-model",
      ),
    },
    independent: {
      prompt: String.raw`Use Worksheet #20. A Ferris wheel has diameter 65 feet and makes four revolutions per minute. A rider starts at the lowest point and rides for two minutes. Measure the rider's signed height relative to the axle. Find the amplitude, midline, period, and cycle frequency. Write a cosine model that starts at the lowest point. Graph one cycle with five quarter-cycle landmarks. State how many cycles occur during the two-minute ride.

Use minutes on the horizontal axis and feet on the vertical axis. Enter only the expression after the equals sign in the model field.`,
      fields: [
        numberField("independent-20-amplitude", "#20 amplitude, feet", 32.5),
        numberField("independent-20-period", "#20 period, minutes", 0.25),
        numberField("independent-20-frequency", "#20 frequency, cycles per minute", 4),
        numberField("independent-20-midline", "#20 midline, feet", 0),
        numberField("independent-20-cycles", "#20 cycles during the two-minute ride", 8),
        field(
          "independent-20-model",
          "#20 cosine model; enter the expression after the equals sign",
          ["-32.5*cos(8*pi*x)", "-65/2*cos(8*pi*x)", "-32.5*cos(8*pi*θ)"],
        ),
      ],
      graph: constructionGraph(
        [0, 0.3],
        [-40, 40],
        [
          { x: 0, y: -32.5 },
          { x: 0.0625, y: 0 },
          { x: 0.125, y: 32.5 },
          { x: 0.1875, y: 0 },
          { x: 0.25, y: -32.5 },
        ],
        "Time x (minutes)",
        "Height from axle (feet)",
        "Plot the five landmarks for one smooth cosine cycle.",
        "independent-20-midline",
        "independent-20-model",
      ),
    },
  },
];

const guidedHints = [
  "Use the vertical distance between the extremes and the horizontal distance between adjacent peaks.",
  "Find the angle multiplier inside the cosine. A standard cosine cycle spans 360 degrees.",
  "Divide the period into four equal intervals. The sine curve starts on its midline.",
  "Divide the period into four equal intervals. The cosine curve starts at its maximum here.",
  "Name the time for one complete repetition. Compare this time with the number of cycles per second.",
  "Divide the elapsed time by the number of cycles. The highest and lowest positions are equally far from the midline.",
];

export const lesson94Examples = examples.map((example, index) => ({
  ...example,
  guided: {
    ...example.guided,
    fields: example.guided.fields.map((value, fieldIndex) =>
      fieldIndex === 0 ? { ...value, hint: guidedHints[index] } : value,
    ),
  },
}));
