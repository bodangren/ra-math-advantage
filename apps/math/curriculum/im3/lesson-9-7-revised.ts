import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const numberField = (
  id: string,
  label: string,
  answer: number | { value: number; tolerance: number },
  hint?: string,
) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});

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

const choiceField = (id: string, label: string, answer: string, options: string[]) => ({
  id,
  label,
  answer,
  options,
});

export const lesson97Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Evaluate an Inverse Trigonometric Function",
    worked: String.raw`Find $\tan^{-1}(\sqrt3)$. Write the angle in degrees and radians.

### Step 1. Use the principal range.

The range of $\tan^{-1}x$ is $-90^\circ<\theta<90^\circ$. Find an angle in this interval whose tangent is $\sqrt3$.

### Step 2. Identify the special angle.

$$\tan 60^\circ=\frac{\sin60^\circ}{\cos60^\circ}=\frac{\sqrt3/2}{1/2}=\sqrt3$$

Therefore, $\tan^{-1}(\sqrt3)=60^\circ$.

### Step 3. Convert to radians.

$$60^\circ\left(\frac{\pi}{180^\circ}\right)=\frac{\pi}{3}\text{ radians}$$

$$\boxed{\tan^{-1}(\sqrt3)=60^\circ=\frac{\pi}{3}}$$

The principal range selects the angle $60^\circ$.`,
    workedAngle: { angle: 60 },
    guided: {
      prompt: String.raw`Use Worksheet Example 1, problem 1. Evaluate $\cos^{-1}\left(\frac{\sqrt3}{2}\right)$. Enter the angle in degrees and as an exact multiple of $\pi$ in radians. Use the principal range of arccosine.`,
      fields: [
        degreeField(
          "guided-1-degrees",
          "Angle (degrees)",
          30,
          "Use the principal range of arccosine and the unit-circle cosine value.",
        ),
        piField("guided-1-radians", "Angle (radians)", "π/6"),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet Example 1, problem 2. Evaluate $\sin^{-1}\left(-\frac{\sqrt3}{2}\right)$. Enter the angle in degrees and as an exact multiple of $\pi$ in radians. Use the principal range of arcsine.`,
      fields: [
        degreeField("independent-2-degrees", "Angle (degrees)", -60),
        piField("independent-2-radians", "Angle (radians)", "-π/3"),
      ],
    },
  },
  {
    number: 2,
    title: "Evaluate a Composite Trigonometric Expression",
    worked: String.raw`Find $\sin(\cos^{-1}0.36)$. Round to the nearest hundredth.

### Step 1. Name the inverse angle.

Let $\theta=\cos^{-1}(0.36)$. The principal range of arccosine is $0\leq\theta\leq\pi$. Since $\cos\theta=0.36>0$, the principal angle is in Quadrant I.

### Step 2. Use the Pythagorean identity.

$$\cos\theta=0.36$$
$$\sin^2\theta+\cos^2\theta=1$$
$$\sin\theta=\sqrt{1-(0.36)^2}=\sqrt{0.8704}\approx0.9330$$

### Step 3. Round the result.

$$\sin(\cos^{-1}0.36)\approx\boxed{0.93}$$

Use the positive square root because the principal angle is in Quadrant I.`,
    workedAngle: { angle: (Math.acos(0.36) * 180) / Math.PI },
    guided: {
      prompt: String.raw`Use Worksheet Example 2, problem 13. Evaluate $\cos(\arcsin(-0.7))$. Round to the nearest hundredth. Use the principal range of arcsine to choose the sign.`,
      fields: [
        numberField(
          "guided-13-value",
          "Value (nearest hundredth)",
          { value: 0.71, tolerance: 0.005 },
          "The angle from arcsine is in [−90°, 90°]. Use the Pythagorean identity to find the other coordinate and choose its sign.",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet Example 2, problem 14. Evaluate $\cos(\arctan 5)$. Round to the nearest hundredth.`,
      fields: [
        numberField("independent-14-value", "Value (nearest hundredth)", {
          value: 0.2,
          tolerance: 0.005,
        }),
      ],
    },
  },
  {
    number: 3,
    title: "Find an Angle with a Calculator",
    teacherCheck: {
      worked: String.raw`### Find every solution in one turn

Solve $\sin\theta=-1/2$ for $0^\circ\le\theta<360^\circ$.

The principal angle is $\arcsin(-1/2)=-30^\circ$. It lies outside the interval. Add a full turn to get $330^\circ$.

On the unit circle, sine is the vertical coordinate. Reflect the point across the vertical axis to keep the same height. This gives $180^\circ+30^\circ=210^\circ$.

Both angles have sine $-1/2$. The horizontal line $y=-1/2$ meets the circle twice. Each point occurs once in this interval. The complete set is $\{210^\circ,330^\circ\}$.`,
      guided: String.raw`### Check both unit circle points

On paper, solve $\cos\theta=-\sqrt{3}/2$ for $0\le\theta<2\pi$. Work in radians. Which coordinate represents cosine? Find the principal angle. Reflect the point across the horizontal axis. How can you tell that you found every solution?

Show your teacher both points and the corresponding angles. The activity score covers the principal angle in Worksheet #19 only.`,
      independent: String.raw`### Find every solution in two turns

On paper, solve each equation separately for $-\pi\le\theta<3\pi$. Give exact answers in radians.

1. $\sin\theta=-\sqrt{2}/2$
2. $\tan\theta=0$

Explain how the period of each function gives all the solutions. Check both endpoints and verify your answers. Give both solution sets to your teacher. The activity score covers the principal angle in Worksheet #22 only.`,
    },
    worked: String.raw`If $\sin\theta=-0.17$, find the principal angle $\theta$ in degrees. Round to the nearest hundredth.

### Step 1. Set the calculator to degree mode.

Use the inverse sine operation to find the principal angle.

### Step 2. Evaluate the inverse sine.

$$\theta=\sin^{-1}(-0.17)\approx-9.79^\circ$$

### Step 3. Check the principal range.

The arcsine range is $-90^\circ\leq\theta\leq90^\circ$. The result $-9.79^\circ$ is in this range.`,
    workedAngle: { angle: (Math.asin(-0.17) * 180) / Math.PI },
    guided: {
      prompt: String.raw`Use Worksheet Example 3, problem 19. Solve $\sin\theta=0.8$ for the principal angle in degrees. Round to the nearest hundredth. Use a calculator in degree mode.`,
      fields: [
        degreeField(
          "guided-19-angle",
          "Principal angle θ (degrees, nearest hundredth)",
          { value: 53.13, tolerance: 0.005 },
          "Use the inverse sine function in degree mode. Check that the result is in the arcsine range.",
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet Example 3, problem 22. Solve $\cos\theta=-0.95$ for the principal angle in degrees. Round to the nearest hundredth. Use a calculator in degree mode.`,
      fields: [
        degreeField("independent-22-angle", "Principal angle θ (degrees, nearest hundredth)", {
          value: 161.81,
          tolerance: 0.005,
        }),
      ],
    },
  },
  {
    number: 4,
    title: "Model with an Inverse Trigonometric Function",
    worked: String.raw`A pilot is 15,000 feet above level ground. The horizontal distance to the airport is 30 miles. Find the angle of descent $\theta$ in degrees.

### Step 1. Draw and label a right triangle.

The vertical leg is 15,000 feet. The horizontal leg is 30 miles. The angle of descent is measured below the horizontal toward the airport.

### Step 2. Convert the horizontal distance to feet.

$$30\text{ mi}\left(5280\frac{\text{ft}}{\text{mi}}\right)=158{,}400\text{ ft}$$

### Step 3. Use tangent to find the angle.

$$\tan\theta=\frac{15{,}000}{158{,}400}$$
$$\theta=\tan^{-1}\left(\frac{15{,}000}{158{,}400}\right)\approx\boxed{5.4^\circ}$$

### Step 4. State the result in context.

The plane must descend at about $5.4^\circ$ below the horizontal.

Use a straight flight path and level ground. The terminal ray shows the clockwise direction of descent.`,
    workedAngle: { angle: (-Math.atan(15000 / 158400) * 180) / Math.PI },
    guided: {
      prompt: String.raw`Use Worksheet Example 4, problem 31. Two 3-foot kitchen doors meet at the center of a 6-foot opening. A 2-foot cart passes straight through the center. Ignore door thickness and extra clearance. The doors open by the same angle $\theta$ from the closed position. Find the smallest angle that leaves a 2-foot gap between the door tips. Round to the nearest tenth. Draw a top view and use cosine to relate each door's length to its horizontal projection. Then state your assumption about the door and cart positions.`,
      fields: [
        degreeField(
          "guided-31-angle",
          "Minimum angle θ (degrees, nearest tenth)",
          { value: 48.2, tolerance: 0.05 },
          "Draw a top view. Use each door's horizontal projection to express the gap between the door tips.",
        ),
        choiceField(
          "guided-31-assumption",
          "Assumption used",
          "The doors open symmetrically, and their tips are 2 feet apart when the cart just clears.",
          [
            "The doors open symmetrically, and their tips are 2 feet apart when the cart just clears.",
            "One door stays closed while the other opens.",
            "The cart becomes narrower as it passes through the doorway.",
          ],
        ),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet Example 4, problem 32. Bong-Cha rides 2 miles east and 4 miles south. Find the direction of the direct route from her home to Marco's house. Measure the acute angle from south. State which way to turn. Round the angle to the nearest tenth of a degree.`,
      fields: [
        degreeField("independent-32-angle", "Angle from south (degrees, nearest tenth)", {
          value: 26.6,
          tolerance: 0.05,
        }),
        choiceField("independent-32-bearing", "Bearing from south", "east", [
          "east",
          "west",
          "north",
        ]),
      ],
    },
  },
];
