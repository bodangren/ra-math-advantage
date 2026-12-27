import type { Lesson11Example, Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";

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

const angleDrawingFields = (
  terminalAngleDegrees: number,
  wholeRevolutions?: number,
  guided = false,
): Lesson11Practice["fields"] => [
  degreeField(
    "terminal-angle-degrees",
    "Terminal-side angle within one turn (degrees)",
    terminalAngleDegrees,
    guided ? "Start at the positive x-axis. Use the ray to check the signed rotation." : undefined,
  ),
  ...(wholeRevolutions === undefined
    ? []
    : [
        numberField(
          "whole-revolutions",
          "Signed whole revolutions before the terminal-side angle",
          wholeRevolutions,
          guided
            ? "Use a positive number for counterclockwise turns and a negative number for clockwise turns."
            : undefined,
        ),
      ]),
];

const angleDrawing = (fullTurns = false) => ({
  angleFieldId: "terminal-angle-degrees",
  ...(fullTurns ? { revolutionsFieldId: "whole-revolutions" } : {}),
});

const piField = (id: string, label: string, answer: string, hint?: string) => ({
  ...textField(id, label, answer, hint),
  answerFormat: "piMultiple" as const,
});

const coterminalField = (
  id: string,
  label: string,
  answer: number,
  positive: boolean,
  hint?: string,
) => ({
  ...numberField(id, label, answer, hint),
  answerFormat: positive ? ("positiveCoterminal" as const) : ("negativeCoterminal" as const),
});

export const lesson91Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Draw an Angle in Standard Position",
    workedAngle: { angle: 200 },
    worked: String.raw`Draw an angle of $200^\circ$ in standard position.

### Step 1. Place the initial side.

Place the vertex at the origin. Place the initial side on the positive $x$-axis.

### Step 2. Set the direction and amount of rotation.

The angle is positive, so rotate counterclockwise. Since $200^\circ=180^\circ+20^\circ$, pass the negative $x$-axis by $20^\circ$.

### Step 3. Draw and locate the terminal side.


The terminal side is in Quadrant III. The angle measure is $200^\circ$.`,
    guided: {
      prompt: String.raw`Use Worksheet #1. Draw an angle of $160^\circ$ in standard position. Mark the initial side, show the direction of rotation, and label the terminal side. Enter the signed angle within one turn.`,
      fields: angleDrawingFields(160, undefined, true),
      angleDrawing: angleDrawing(),
    },
    independent: {
      prompt: String.raw`Use Worksheet #4. Draw an angle of $185^\circ$ in standard position. Mark the initial side, show the direction of rotation, and label the terminal side. Enter the signed angle within one turn.`,
      fields: angleDrawingFields(185),
      angleDrawing: angleDrawing(),
    },
  },
  {
    number: 2,
    title: "Draw an Angle with More Than One Rotation",
    workedAngle: { angle: 115, revolutions: 1 },
    worked: String.raw`Draw an angle of $475^\circ$ in standard position.

### Step 1. Separate full rotations from the remaining angle.

$$475^\circ=360^\circ+115^\circ$$

The angle has one full counterclockwise rotation and then another $115^\circ$ counterclockwise rotation.

### Step 2. Draw the terminal side.

After one full rotation, continue $115^\circ$ from the positive $x$-axis. The terminal side is in Quadrant II.


The terminal side is the same as for $115^\circ$. The full signed rotation is $475^\circ$.`,
    guided: {
      prompt: String.raw`Use Worksheet #7. Draw an angle of $495^\circ$ in standard position. Show each full rotation and the remaining rotation. Keep the same direction for each rotation. Mark the terminal side. Enter the signed terminal-side angle within one turn and the signed number of whole revolutions. Then enter the full signed angle measure.`,
      fields: [
        ...angleDrawingFields(135, 1, true),
        degreeField("full-angle-degrees", "Full signed angle measure (degrees)", 495),
      ],
      angleDrawing: angleDrawing(true),
    },
    independent: {
      prompt: String.raw`Use Worksheet #9. Draw an angle of $-420^\circ$ in standard position. Show each full rotation and the remaining rotation. Keep the same direction for each rotation. Mark the terminal side. Enter the signed terminal-side angle within one turn and the signed number of whole revolutions. Then enter the full signed angle measure.`,
      fields: [
        ...angleDrawingFields(-60, -1),
        degreeField("full-angle-degrees", "Full signed angle measure (degrees)", -420),
      ],
      angleDrawing: angleDrawing(true),
    },
  },
  {
    number: 3,
    title: "Identify Coterminal Angles",
    worked: String.raw`Find a positive angle and a negative angle that are coterminal with $35^\circ$.

### Step 1. Add one full turn to find a positive angle.

$$35^\circ+360^\circ=395^\circ$$

### Step 2. Subtract one full turn to find a negative angle.

$$35^\circ-360^\circ=-325^\circ$$

Both angles have the same terminal side as $35^\circ$. The positive coterminal angle is $395^\circ$. The negative coterminal angle is $-325^\circ$.`,
    guided: {
      prompt: String.raw`Use Worksheet #16. Find one positive and one negative angle coterminal with $65^\circ$. Give angles different from the angle in the question.`,
      fields: [
        coterminalField(
          "positive-coterminal-degrees",
          "Positive coterminal angle (degrees)",
          425,
          true,
          "Add 360° once.",
        ),
        coterminalField(
          "negative-coterminal-degrees",
          "Negative coterminal angle (degrees)",
          -295,
          false,
          "Subtract 360° once.",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #22. Find one positive and one negative angle coterminal with $-90^\circ$. Give angles different from the angle in the question.`,
      fields: [
        coterminalField(
          "positive-coterminal-degrees",
          "Positive coterminal angle (degrees)",
          270,
          true,
        ),
        coterminalField(
          "negative-coterminal-degrees",
          "Negative coterminal angle (degrees)",
          -450,
          false,
        ),
      ],
    },
  },
  {
    number: 4,
    title: "Convert Degrees to Radians",
    worked: String.raw`Rewrite $-100^\circ$ in radians.

### Step 1. Multiply by the conversion factor.

$$-100^\circ\cdot\frac{\pi\text{ radians}}{180^\circ}=\frac{-100\pi}{180}\text{ radians}$$

### Step 2. Simplify.

$$\frac{-100\pi}{180}=-\frac{5\pi}{9}$$

Therefore, $-100^\circ=-\frac{5\pi}{9}$ radians.`,
    guided: {
      prompt: String.raw`Use Worksheet #34. Rewrite $140^\circ$ in radians. Give the exact answer in terms of $\pi$.`,
      fields: [
        piField(
          "radians",
          "Angle in radians",
          "7π/9",
          "Multiply by π/180. Then simplify the fraction.",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #36. Rewrite $-75^\circ$ in radians. Give the exact answer in terms of $\pi$.`,
      fields: [piField("radians", "Angle in radians", "-5π/12")],
    },
  },
  {
    number: 5,
    title: "Convert Radians to Degrees",
    worked: String.raw`Rewrite $\frac{11\pi}{4}$ radians in degrees.

### Step 1. Multiply by the conversion factor.

$$\frac{11\pi}{4}\cdot\frac{180^\circ}{\pi\text{ radians}}$$

### Step 2. Cancel radians and simplify.

$$\frac{11\cdot180^\circ}{4}=11\cdot45^\circ=495^\circ$$

Therefore, $\frac{11\pi}{4}$ radians is $495^\circ$.`,
    guided: {
      prompt: String.raw`Use Worksheet #49. Rewrite $-\frac{3\pi}{4}$ radians in degrees. Use a conversion factor. Give the exact angle in degrees.`,
      fields: [degreeField("degrees", "Angle in degrees", -135, "Multiply by 180°/π.")],
    },
    independent: {
      prompt: String.raw`Use Worksheet #50. Rewrite $-\frac{7\pi}{6}$ radians in degrees. Use a conversion factor. Give the exact angle in degrees.`,
      fields: [degreeField("degrees", "Angle in degrees", -210)],
    },
  },
  {
    number: 6,
    title: "Find Arc Length",
    workedAngle: { angle: 270 },
    worked: String.raw`A traffic roundabout has a diameter of $160$ feet. A car travels three-fourths of the way around it. Find the distance the car travels.

### Step 1. Find the radius.

$$r=\frac{160}{2}=80\text{ ft}$$

### Step 2. Find the central angle in radians.

Three-fourths of a full rotation is

$$\theta=\frac{3}{4}(2\pi)=\frac{3\pi}{2}$$

### Step 3. Use the arc-length formula.

$$s=r\theta=80\left(\frac{3\pi}{2}\right)=120\pi\text{ ft}\approx376.99\text{ ft}$$

The car travels $120\pi$ feet, or about $376.99$ feet.`,
    guided: {
      prompt: String.raw`Use Worksheet #52. A traffic roundabout has a diameter of $200$ meters. A car travels one-fourth of the way around it. Find the central angle in radians and the arc length. Give the exact distance and an approximate distance to the nearest hundredth.`,
      fields: [
        numberField("radius", "Radius (meters)", 100, "The radius is one-half of the diameter."),
        piField("central-angle", "Central angle (radians)", "π/2"),
        piField("arc-length-exact", "Exact arc length (meters)", "50π"),
        numberField("arc-length-approx", "Arc length to the nearest hundredth (meters)", 157.08),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #53. The minute hand of a clock is $5$ inches long. It rotates from 12 noon to 12:40 P.M. Find the magnitude of the central angle in radians and the distance traveled by the tip. Give the exact distance and an approximate distance to the nearest hundredth. State the direction of rotation.`,
      fields: [
        numberField("radius", "Radius (inches)", 5),
        piField("central-angle", "Central angle magnitude (radians)", "4π/3"),
        textField("direction", "Direction of rotation", ["clockwise", "CW"]),
        piField("arc-length-exact", "Exact distance (inches)", "20π/3"),
        numberField("arc-length-approx", "Distance to the nearest hundredth (inches)", 20.94),
      ],
    },
  },
];
