import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

type Point = { x: number; y: number };

const numberField = (id: string, label: string, answer: number, hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

const degreeField = (id: string, label: string, answer: number, hint?: string) => ({
  ...numberField(id, label, answer, hint),
  answerFormat: "degrees" as const,
});

const textField = (id: string, label: string, answer: string | string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

const choiceField = (id: string, label: string, answer: string, options: string[]) => ({
  id,
  label,
  answer,
  options,
});

const ratioField = (id: string, label: string, answer: string | string[], hint?: string) => ({
  ...textField(id, label, answer, hint),
  answerFormat: "trigExact" as const,
});

const sixFunctionFields = (answers: {
  sin: string | string[];
  cos: string | string[];
  tan: string | string[];
  csc: string | string[];
  sec: string | string[];
  cot: string | string[];
}) => [
  ratioField("sine", "Sine", answers.sin),
  ratioField("cosine", "Cosine", answers.cos),
  ratioField("tangent", "Tangent", answers.tan),
  ratioField("cosecant", "Cosecant", answers.csc),
  ratioField("secant", "Secant", answers.sec),
  ratioField("cotangent", "Cotangent", answers.cot),
];

const pointGraph = (point: Point, instruction: string) => ({
  domain: [
    -Math.max(10, Math.ceil(Math.abs(point.x) / 2) * 2 + 2),
    Math.max(10, Math.ceil(Math.abs(point.x) / 2) * 2 + 2),
  ] as [number, number],
  range: [
    -Math.max(10, Math.ceil(Math.abs(point.y) / 2) * 2 + 2),
    Math.max(10, Math.ceil(Math.abs(point.y) / 2) * 2 + 2),
  ] as [number, number],
  points: [],
  expectedPoints: [point],
  coordinateEntry: true,
  rayFromOrigin: true,
  instruction,
});

const rightTriangle = (
  adjacent: number,
  opposite: number,
): NonNullable<Lesson11Example["workedGraph"]> => ({
  domain: [-1, adjacent + 2],
  range: [-1, opposite + 2],
  axisLabels: ["Along the base", "Height"],
  functions: [
    { expression: "0", samplingBounds: [0, adjacent] },
    { expression: String(adjacent), orientation: "horizontal", samplingBounds: [0, opposite] },
    { expression: `${opposite / adjacent}*x`, samplingBounds: [0, adjacent] },
  ],
  instruction:
    "The marked reference angle is at the lower left. The right angle is at the lower right.",
});

const examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Evaluate Trigonometric Functions in a Right Triangle",
    workedGraph: rightTriangle(45, 28),
    worked: String.raw`Find the exact values of the six trigonometric functions for angle $\theta$.

The diagram gives $BC=28$, $AC=45$, and $AB=53$. The right angle is at $C$. Angle $\theta$ is at $A$.

### Step 1. Identify the sides relative to $\theta$.

The opposite side is $28$. The adjacent side is $45$. The hypotenuse is $53$.

### Step 2. Use the six trigonometric ratios.

$$
\begin{aligned}
\sin\theta&=\frac{28}{53} \\
\cos\theta&=\frac{45}{53} \\
\tan\theta&=\frac{28}{45}
\end{aligned}
$$

$$
\begin{aligned}
\csc\theta&=\frac{53}{28} \\
\sec\theta&=\frac{53}{45} \\
\cot\theta&=\frac{45}{28}
\end{aligned}
$$`,
    guided: {
      prompt: String.raw`Use Worksheet #4. The triangle is a right triangle. Angle $\theta$ is opposite the side of length $45$. The adjacent leg is $24$. Find the hypotenuse. Then find the exact values of the six trigonometric functions of $\theta$.`,
      fields: [
        numberField("hypotenuse", "Hypotenuse", 51, "Use 24² + 45² = c²."),
        ...sixFunctionFields({
          sin: "15/17",
          cos: "8/17",
          tan: "15/8",
          csc: "17/15",
          sec: "17/8",
          cot: "8/15",
        }),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #5. The triangle is a right triangle. The hypotenuse is $11$. The side opposite $\theta$ is $5$. Find the adjacent side. Then find the exact values of the six trigonometric functions of $\theta$.`,
      fields: [
        ratioField(
          "adjacent",
          "Adjacent leg",
          ["4√6", "√96", "sqrt(96)"],
          "Use the Pythagorean Theorem.",
        ),
        ...sixFunctionFields({
          sin: "5/11",
          cos: ["4√6/11", "4*sqrt(6)/11"],
          tan: ["5/(4√6)", "5√6/24", "5*sqrt(6)/24"],
          csc: "11/5",
          sec: ["11/(4√6)", "11√6/24", "11*sqrt(6)/24"],
          cot: ["4√6/5", "4*sqrt(6)/5"],
        }),
      ],
    },
  },
  {
    number: 2,
    title: "Find the Other Trigonometric Ratios",
    workedGraph: rightTriangle(9, 2 * Math.sqrt(22)),
    worked: String.raw`In a right triangle, $\angle A$ is acute and $\cos A=\frac{9}{13}$. Find the exact values of the five other trigonometric functions.

### Step 1. Use cosine to identify two sides.

$$\cos A=\frac{\text{adjacent}}{\text{hypotenuse}}=\frac{9}{13}$$

Let the adjacent leg be $9$ and the hypotenuse be $13$.

### Step 2. Find the opposite leg.

$$a^2+9^2=13^2$$

$$a^2=169-81=88,\qquad a=\sqrt{88}=2\sqrt{22}$$

The opposite leg is $2\sqrt{22}$. A length is positive.

### Step 3. Find the five remaining ratios.

$$
\begin{aligned}
\sin A&=\frac{2\sqrt{22}}{13} \\
\tan A&=\frac{2\sqrt{22}}{9} \\
\csc A&=\frac{13\sqrt{22}}{44} \\
\sec A&=\frac{13}{9} \\
\cot A&=\frac{9\sqrt{22}}{44}
\end{aligned}
$$`,
    guided: {
      prompt: String.raw`Use Worksheet #7. In a right triangle, angle $A$ is acute and $\tan A=\frac{8}{15}$. The adjacent leg is $15$ units long. Give the opposite and adjacent leg lengths. Find the hypotenuse. Then find the five remaining trigonometric functions.`,
      fields: [
        numberField("opposite", "Opposite leg", 8),
        numberField("adjacent", "Adjacent leg", 15),
        numberField("hypotenuse", "Hypotenuse", 17, "Use 8² + 15² = c²."),
        ...[
          ratioField("sine", "Sine", "8/17"),
          ratioField("cosine", "Cosine", "15/17"),
          ratioField("cosecant", "Cosecant", "17/8"),
          ratioField("secant", "Secant", "17/15"),
          ratioField("cotangent", "Cotangent", "15/8"),
        ],
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #10. In a right triangle, angle $B$ is acute and $\sin B=\frac{4}{9}$. The hypotenuse is $9$ units long. Find the adjacent leg. Then find the five remaining trigonometric functions. Give exact values.`,
      fields: [
        ratioField(
          "adjacent",
          "Adjacent leg",
          ["√65", "sqrt(65)"],
          "Use the Pythagorean Theorem. The leg length is positive.",
        ),
        ratioField("cosine", "Cosine", ["√65/9", "sqrt(65)/9"]),
        ratioField("tangent", "Tangent", ["4/√65", "4√65/65", "4*sqrt(65)/65"]),
        ratioField("cosecant", "Cosecant", "9/4"),
        ratioField("secant", "Secant", ["9/√65", "9√65/65", "9*sqrt(65)/65"]),
        ratioField("cotangent", "Cotangent", ["√65/4", "sqrt(65)/4"]),
      ],
    },
  },
  {
    number: 3,
    title: "Evaluate Trigonometric Functions from a Point",
    worked: String.raw`The terminal side of $\theta$ in standard position passes through $P(-6,4)$. Find the exact values of the six trigonometric functions.

### Step 1. Plot the point and identify its quadrant.

The point $(-6,4)$ is in Quadrant II.

### Step 2. Find the distance from the origin.

$$
\begin{aligned}
r&=\sqrt{x^2+y^2} \\
 &=\sqrt{(-6)^2+4^2} \\
 &=\sqrt{52}=2\sqrt{13}
\end{aligned}
$$

### Step 3. Use $x=-6$, $y=4$, and $r=2\sqrt{13}$.

$$
\begin{aligned}
\sin\theta&=\frac{y}{r}=\frac{2\sqrt{13}}{13} \\
\cos\theta&=\frac{x}{r}=-\frac{3\sqrt{13}}{13} \\
\tan\theta&=\frac{y}{x}=-\frac{2}{3}
\end{aligned}
$$

$$
\begin{aligned}
\csc\theta&=\frac{r}{y}=\frac{\sqrt{13}}{2} \\
\sec\theta&=\frac{r}{x}=-\frac{\sqrt{13}}{3} \\
\cot\theta&=\frac{x}{y}=-\frac{3}{2}
\end{aligned}
$$`,
    workedGraph: {
      domain: [-8, 2],
      range: [-2, 8],
      axisLabels: ["x", "y"],
      points: [{ x: -6, y: 4, label: true }],
      rayFromOrigin: true,
      instruction: "Point P is in Quadrant II.",
    },
    guided: {
      prompt: String.raw`Use Worksheet #16. The terminal side of $\theta$ in standard position passes through $(-4,3)$. Plot the point. Find $r$. Then find the exact values of the six trigonometric functions.`,
      graph: pointGraph({ x: -4, y: 3 }, "Plot the point on the terminal side of θ."),
      fields: [
        numberField("radius", "Distance r from the origin", 5, "Use r = √(x² + y²)."),
        ...sixFunctionFields({
          sin: "3/5",
          cos: "-4/5",
          tan: "-3/4",
          csc: "5/3",
          sec: "-5/4",
          cot: "-4/3",
        }),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #17. The terminal side of $\theta$ in standard position passes through $(-9,-40)$. Plot the point. Find $r$. Then find the exact values of the six trigonometric functions.`,
      graph: pointGraph({ x: -9, y: -40 }, "Plot the point on the terminal side of θ."),
      fields: [
        numberField("radius", "Distance r from the origin", 41),
        ...sixFunctionFields({
          sin: "-40/41",
          cos: "-9/41",
          tan: "40/9",
          csc: "-41/40",
          sec: "-41/9",
          cot: "9/40",
        }),
      ],
    },
  },
  {
    number: 4,
    title: "Evaluate Trigonometric Functions of Quadrantal Angles",
    worked: String.raw`The terminal side of $\theta$ passes through $P(-5,0)$. Find the exact values of all six trigonometric functions.

### Step 1. Identify the angle and distance.

The point is on the negative $x$-axis. The angle is coterminal with $180^\circ$. The distance from the origin is $r=5$.

### Step 2. Use the coordinate definitions.

$$
\begin{aligned}
\sin\theta&=\frac{y}{r}=\frac{0}{5}=0 \\
\cos\theta&=\frac{x}{r}=\frac{-5}{5}=-1 \\
\tan\theta&=\frac{y}{x}=\frac{0}{-5}=0
\end{aligned}
$$

$$
\begin{aligned}
\csc\theta&=\frac{r}{y}=\frac{5}{0}\text{ undefined} \\
\sec\theta&=\frac{r}{x}=\frac{5}{-5}=-1 \\
\cot\theta&=\frac{x}{y}=\frac{-5}{0}\text{ undefined}
\end{aligned}
$$

The cosecant and cotangent are undefined because their denominators are zero.`,
    workedGraph: {
      domain: [-8, 2],
      range: [-5, 5],
      axisLabels: ["x", "y"],
      points: [{ x: -5, y: 0, label: true }],
      rayFromOrigin: true,
      instruction: "The terminal side lies on the negative x-axis.",
    },
    guided: {
      prompt: String.raw`Use Worksheet #26. The terminal side of $\theta$ contains the point $(0,-7)$. Plot the point. Find $r$. Then find the exact values of the six trigonometric functions. State which functions are undefined and why.`,
      graph: pointGraph({ x: 0, y: -7 }, "Plot the given point on a coordinate plane."),
      fields: [
        numberField("radius", "Distance r from the origin", 7),
        ...sixFunctionFields({
          sin: "-1",
          cos: "0",
          tan: "undefined",
          csc: "-1",
          sec: "undefined",
          cot: "0",
        }),
        choiceField(
          "undefined-reason",
          "Why are two functions undefined?",
          "Their denominators are zero.",
          [
            "Their denominators are zero.",
            "Their numerators are zero.",
            "The point is not on a coordinate axis.",
          ],
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #25. The terminal side of $\theta$ contains the point $(3,0)$. Plot the point. Find $r$. Then find the exact values of the six trigonometric functions. State which functions are undefined and why.`,
      graph: pointGraph({ x: 3, y: 0 }, "Plot the given point on a coordinate plane."),
      fields: [
        numberField("radius", "Distance r from the origin", 3),
        ...sixFunctionFields({
          sin: "0",
          cos: "1",
          tan: "0",
          csc: "undefined",
          sec: "1",
          cot: "undefined",
        }),
        choiceField(
          "undefined-reason",
          "Why are two functions undefined?",
          "Their denominators are zero.",
          [
            "Their denominators are zero.",
            "Their numerators are zero.",
            "The point is not on a coordinate axis.",
          ],
        ),
      ],
    },
  },
  {
    number: 5,
    title: "Find Reference Angles",
    workedAngle: { angle: 155 },
    worked: String.raw`Sketch each angle and find its reference angle.

### Step 1. Find the reference angle for $155^\circ$.

The ray is in Quadrant II. The reference angle is the difference between $180^\circ$ and the angle.

$$180^\circ-155^\circ=25^\circ$$

The reference angle is $25^\circ$.

### Step 2. Find the reference angle for $-\frac{8\pi}{3}$.

First find a positive coterminal angle.

$$-\frac{8\pi}{3}+2(2\pi)=\frac{4\pi}{3}$$

The coterminal angle is in Quadrant III.

Then subtract $\pi$ to find the reference angle.

$$\theta'=\frac{4\pi}{3}-\pi=\frac{\pi}{3}$$

The reference angle is $\frac{\pi}{3}$.`,
    guided: {
      prompt: String.raw`Use Worksheet #34. Draw $135^\circ$ by plotting the terminal side. State its quadrant. Find its reference angle. Show your subtraction for teacher review.`,
      angleDrawing: { angleFieldId: "terminal-angle" },
      fields: [
        degreeField("terminal-angle", "Signed terminal angle (degrees)", 135),
        choiceField("quadrant", "Quadrant", "II", ["I", "II", "III", "IV"]),
        degreeField(
          "reference-angle-degrees",
          "Reference angle (degrees)",
          45,
          "In Quadrant II, subtract the angle from 180°.",
        ),
        {
          ...textField("subtraction", "Show the subtraction", "180° − 135° = 45°"),
          reviewText: true,
        },
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #38. Draw $-210^\circ$ by plotting the terminal side. State its quadrant. Give a positive coterminal angle and find the reference angle.`,
      angleDrawing: { angleFieldId: "terminal-angle" },
      fields: [
        degreeField("terminal-angle", "Signed terminal angle (degrees)", -210),
        {
          ...numberField("coterminal-angle-degrees", "Positive coterminal angle (degrees)", 150),
          answerFormat: "positiveCoterminal" as const,
        },
        choiceField("quadrant", "Quadrant", "II", ["I", "II", "III", "IV"]),
        degreeField("reference-angle-degrees", "Reference angle (degrees)", 30),
      ],
    },
  },
  {
    number: 6,
    title: "Use a Reference Angle to Find a Trigonometric Value",
    worked: String.raw`Find the exact value of $\tan\frac{7\pi}{4}$.

### Step 1. Identify the quadrant and reference angle.

$\frac{7\pi}{4}$ is in Quadrant IV. Its reference angle is

$$2\pi-\frac{7\pi}{4}=\frac{\pi}{4}$$

### Step 2. Use the special-angle value.

$$\tan\frac{\pi}{4}=1$$

### Step 3. Apply the sign for Quadrant IV.

Tangent is negative in Quadrant IV. Therefore,

$$\tan\frac{7\pi}{4}=-1$$`,
    guided: {
      prompt: String.raw`Use Worksheet #44. Find the exact value of $\sin(-150^\circ)$. Identify the quadrant, find the reference angle, and apply the correct sign.`,
      fields: [
        choiceField("quadrant", "Quadrant of −150°", "III", ["I", "II", "III", "IV"]),
        degreeField("reference-angle-degrees", "Reference angle (degrees)", 30),
        ratioField("trig-value", "Exact sine value", "-1/2"),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #41. Find the exact value of $\cos(-\frac{11\pi}{4})$. First find a coterminal angle between $0$ and $2\pi$. Then find the reference angle and apply the correct sign.`,
      fields: [
        {
          ...textField("coterminal-angle", "Coterminal angle in [0, 2π)", "5π/4"),
          answerFormat: "piMultiple" as const,
        },
        choiceField("quadrant", "Quadrant", "III", ["I", "II", "III", "IV"]),
        {
          ...textField("reference-angle", "Reference angle (radians)", "π/4"),
          answerFormat: "piMultiple" as const,
        },
        ratioField("trig-value", "Exact cosine value", ["-√2/2", "-1/√2", "-1/sqrt(2)"]),
      ],
    },
  },
  {
    number: 7,
    title: "Use Trigonometric Functions in Context",
    worked: String.raw`During a softball pitch, a pitcher's arm is $28$ inches long. The shoulder is $57$ inches above the ground. The arm makes an angle of $138^\circ$ from the positive horizontal axis. Find the ball's height.

### Step 1. Find the reference angle.

The terminal side is in Quadrant II.

$$180^\circ-138^\circ=42^\circ$$

### Step 2. Find the vertical distance from the shoulder to the ball.

The arm length is the hypotenuse. The vertical distance is opposite the reference angle.

$$\sin42^\circ=\frac{y}{28}$$

$$y=28\sin42^\circ\approx18.7\text{ in.}$$

### Step 3. Add the shoulder height.

$$57+18.7=75.7\text{ in.}$$

The ball is about $75.7$ inches above the ground.`,
    workedGraph: {
      domain: [-30, 10],
      range: [-60, 25],
      axisLabels: ["x (inches from shoulder)", "y (inches from shoulder)"],
      functions: [
        { expression: "-57", color: "#64748b" },
        { expression: "-0.899*x", color: "#12665a", samplingBounds: [-20.8, 0] },
      ],
      points: [
        { x: 0, y: 0, label: true },
        { x: -20.8, y: 18.7, label: true },
      ],
      instruction:
        "The shoulder is the origin. The horizontal line is the ground, 57 inches below the shoulder.",
    },
    guided: {
      prompt: String.raw`Use Worksheet #47. A ladder reaches $12$ feet up a building. It makes a $71.6^\circ$ angle with the ground. Let $x$ be the distance from the wall to the foot of the ladder. Select the tangent equation. Then find $x$ to the nearest tenth of a foot.`,
      fields: [
        choiceField("equation", "Equation using tangent", "tan(71.6°) = 12/x", [
          "tan(71.6°) = x/12",
          "tan(71.6°) = 12/x",
          "tan(71.6°) = 12x",
        ]),
        numberField(
          "distance",
          "Distance x (feet), nearest tenth",
          4.0,
          "Solve x = 12/tan(71.6°).",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #68. A tree is $15\frac{1}{3}$ feet tall. The tree stands upright on level ground. Parts (a) and (b) show the shadow at two different times. Measure both angles at the top of the tree between the trunk and the line to the tip of the shadow. In part (a), the angle is $13^\circ$. Find the distance from the top of the tree to the tip of the shadow. In part (b), the angle is $58^\circ$. Find the length of the shadow. Select an equation for each part. Round each length to the nearest tenth of a foot.`,
      fields: [
        choiceField(
          "part-a-equation",
          "Part (a) equation, where d is the distance",
          "cos(13°) = (46/3)/d",
          ["cos(13°) = (46/3)/d", "sin(13°) = (46/3)/d", "cos(13°) = d/(46/3)"],
        ),
        numberField("part-a-distance", "Part (a) distance (feet)", 15.7),
        choiceField(
          "part-b-equation",
          "Part (b) equation, where s is the shadow length",
          "tan(58°) = s/(46/3)",
          ["tan(58°) = s/(46/3)", "cos(58°) = (46/3)/s", "tan(58°) = (46/3)/s"],
        ),
        numberField("part-b-shadow", "Part (b) shadow length (feet)", 24.5),
      ],
    },
  },
];

const guidedHints = [
  "The hypotenuse is opposite the right angle.",
  "Compare the numerator and denominator of the given tangent ratio to the two legs.",
  "Use the distance formula with the two coordinates.",
  "A coordinate can be zero even when the distance from the origin is positive.",
  "Compare the terminal side with the nearest horizontal axis.",
  "Use the reference angle for the magnitude and the quadrant for the sign.",
  "Identify the opposite and adjacent sides from the angle at the base of the ladder.",
];

export const lesson92Examples = examples.map((example, index) => ({
  ...example,
  guided: {
    ...example.guided,
    fields: example.guided.fields.map((field, fieldIndex) =>
      fieldIndex === 0 && !field.hint ? { ...field, hint: guidedHints[index] } : field,
    ),
  },
  independent: {
    ...example.independent,
    fields: example.independent.fields.map(({ hint: _hint, ...field }) => field),
  },
}));
