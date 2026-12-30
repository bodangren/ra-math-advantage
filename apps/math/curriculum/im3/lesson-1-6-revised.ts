import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

export const lesson16Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Use the Quadratic Formula in a projectile model",
    worked: String.raw`A pumpkin's height is modeled by $h(t)=-4.9t^2+11.7t+42$. Find when it reaches the ground. Explain which time is possible.

### Step 1. Set the height equal to zero.

At the ground, $h=0$.

$$-4.9t^2+11.7t+42=0$$

The coefficients are $a=-4.9$, $b=11.7$, and $c=42$.

### Step 2. Substitute into the Quadratic Formula.

$$t=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$$

$$t=\frac{-11.7\pm\sqrt{(11.7)^2-4(-4.9)(42)}}{2(-4.9)}$$

### Step 3. Simplify and calculate both times.

$$t=\frac{-11.7\pm\sqrt{960.09}}{-9.8}$$

$$t\approx4.4\quad\text{or}\quad t\approx-2.0$$

### Step 4. Interpret both times.

Time starts at $t=0$ when the pumpkin launches. A time of about $-2.0$ seconds is before launch, so it is not possible in this model. The pumpkin reaches the ground about $4.4$ seconds after launch.`,
    guided: {
      prompt: String.raw`A ball's height is $h(t)=-16t^2+32t+48$ feet. Use the Quadratic Formula to find when it hits the ground. Keep the leading coefficient $-16$. Write the equation, give the formula inputs and both candidate times, and use the time restriction to select the feasible time.`,
      fields: [
        {
          id: "target-equation",
          label: "Ground-contact equation with zero on the right",
          answer: "-16t^2+32t+48=0",
          hint: "Set the height equal to its value at ground contact.",
        },
        { id: "a", label: "Coefficient a", answer: -16 },
        { id: "b", label: "Coefficient b", answer: 32 },
        { id: "c", label: "Coefficient c", answer: 48 },
        { id: "discriminant", label: "Discriminant b² − 4ac", answer: 4096 },
        { id: "negated-b", label: "Numerator term −b", answer: -32 },
        { id: "denominator", label: "Denominator 2a", answer: -32 },
        { id: "time-1", label: "Smaller candidate time (seconds)", answer: -1 },
        { id: "time-2", label: "Greater candidate time (seconds)", answer: 3 },
        { id: "feasible-time", label: "Feasible time, in seconds", answer: 3 },
        { id: "earliest-time", label: "Earliest possible time in the model (seconds)", answer: 0 },
      ],
    },
    independent: {
      prompt: String.raw`A ball's height is $h(t)=-16t^2+64t+16$ feet. Use the Quadratic Formula to find when the ball reaches a height of $64$ feet. Subtract $64$ from both sides. Keep the leading coefficient $-16$. Write the equation, give the formula inputs, and find both candidate times. Use the model's time restriction to decide how many times are possible.`,
      fields: [
        {
          id: "target-equation",
          label: "Target-height equation with zero on the right",
          answer: "-16t^2+64t-48=0",
        },
        { id: "discriminant", label: "Discriminant b² − 4ac", answer: 1024 },
        { id: "negated-b", label: "Numerator term −b", answer: -64 },
        { id: "denominator", label: "Denominator 2a", answer: -32 },
        { id: "time-1", label: "Smaller candidate time (seconds)", answer: 1 },
        { id: "time-2", label: "Greater candidate time (seconds)", answer: 3 },
        { id: "earliest-time", label: "Earliest possible time in the model (seconds)", answer: 0 },
        { id: "feasible-count", label: "Number of feasible candidate times", answer: 2 },
      ],
    },
  },
  {
    number: 2,
    title: "Use the Quadratic Formula for exact real roots",
    worked: String.raw`Solve $x^2+4x-17=0$ by using the Quadratic Formula.

### Step 1. Identify the coefficients.

$$a=1,\qquad b=4,\qquad c=-17$$

### Step 2. Substitute the coefficients into the formula.

$$x=\frac{-4\pm\sqrt{4^2-4(1)(-17)}}{2(1)}$$

### Step 3. Calculate the discriminant and reduce the radical.

$$x=\frac{-4\pm\sqrt{84}}{2}=\frac{-4\pm2\sqrt{21}}{2}$$

### Step 4. State both roots in exact form.

$$\boxed{x=-2\pm\sqrt{21}}$$`,
    guided: {
      prompt: String.raw`Solve $x^2-6x-3=0$ by using the Quadratic Formula. Give the coefficients and discriminant. Write its square root in the form $m\sqrt{r}$ with $r$ square-free. Write both exact roots in the form $p+k\sqrt{r}$ by entering $p$ and the signed $k$ for each root.`,
      fields: [
        {
          id: "a",
          label: "Coefficient a",
          answer: 1,
          hint: "Read a, b, and c from standard form ax² + bx + c = 0.",
        },
        { id: "b", label: "Coefficient b", answer: -6 },
        { id: "c", label: "Coefficient c", answer: -3 },
        { id: "discriminant", label: "Discriminant b² − 4ac", answer: 48 },
        { id: "negated-b", label: "Numerator term −b", answer: 6 },
        { id: "radical-factor", label: "Coefficient m before dividing", answer: 4 },
        { id: "radicand", label: "Square-free radicand r", answer: 3 },
        { id: "denominator", label: "Denominator 2a", answer: 2 },
        { id: "center", label: "Value of p in both roots", answer: 3 },
        { id: "root-1", label: "Signed coefficient k in the smaller root", answer: -2 },
        { id: "root-2", label: "Signed coefficient k in the larger root", answer: 2 },
      ],
    },
    independent: {
      prompt: String.raw`Solve $2x^2+8x-1=0$ by using the Quadratic Formula. Give the discriminant and write its square root as $m\sqrt{r}$ with $r$ square-free. Write both exact roots in the form $p+k\sqrt{r}$ by entering $p$ and the signed $k$ for each root.`,
      fields: [
        { id: "discriminant", label: "Discriminant b² − 4ac", answer: 72 },
        { id: "negated-b", label: "Numerator term −b", answer: -8 },
        { id: "radical-factor", label: "Coefficient m before dividing", answer: 6 },
        { id: "radicand", label: "Square-free radicand r", answer: 2 },
        { id: "denominator", label: "Denominator 2a", answer: 4 },
        { id: "center", label: "Value of p in both roots", answer: -2 },
        { id: "root-1", label: "Signed coefficient k in the smaller root", answer: -3 / 2 },
        { id: "root-2", label: "Signed coefficient k in the larger root", answer: 3 / 2 },
      ],
    },
  },
  {
    number: 3,
    title: "Use the Quadratic Formula for complex roots",
    worked: String.raw`Solve $5x^2+8x+11=0$ by using the Quadratic Formula.

### Step 1. Identify the coefficients.

$$a=5,\qquad b=8,\qquad c=11$$

### Step 2. Substitute into the formula.

$$x=\frac{-8\pm\sqrt{8^2-4(5)(11)}}{2(5)}$$

### Step 3. Evaluate the discriminant and rewrite the negative radical.

$$x=\frac{-8\pm\sqrt{-156}}{10}=\frac{-8\pm2i\sqrt{39}}{10}$$

### Step 4. Reduce and state both conjugate roots.

$$\boxed{x=\frac{-4+i\sqrt{39}}5\quad\text{or}\quad x=\frac{-4-i\sqrt{39}}5}$$`,
    guided: {
      prompt: String.raw`Solve $2x^2+4x+7=0$ by using the Quadratic Formula. Give the discriminant and simplify its principal square root to $mi\sqrt{r}$. Give both exact roots in the form $p+ki\sqrt{r}$ by entering $p$ and the signed $k$ for each root.`,
      fields: [
        {
          id: "discriminant",
          label: "Discriminant b² − 4ac",
          answer: -40,
          hint: "If the discriminant is negative, take out i. Then look for a perfect-square factor in its absolute value.",
        },
        { id: "negated-b", label: "Numerator term −b", answer: -4 },
        { id: "radical-factor", label: "Coefficient m before dividing", answer: 2 },
        { id: "radicand", label: "Square-free radicand r", answer: 10 },
        { id: "denominator", label: "Denominator 2a", answer: 4 },
        { id: "real-part", label: "Real part of both roots", answer: -1 },
        {
          id: "positive-imaginary-root",
          label: "Signed k in the root with a positive imaginary part",
          answer: 1 / 2,
        },
        {
          id: "negative-imaginary-root",
          label: "Signed k in the root with a negative imaginary part",
          answer: -1 / 2,
        },
      ],
    },
    independent: {
      prompt: String.raw`Solve $3x^2-12x+17=0$ by using the Quadratic Formula. Give the discriminant and simplify its principal square root to $mi\sqrt{r}$. Give both exact roots in the form $p+ki\sqrt{r}$ by entering $p$ and the signed $k$ for each root.`,
      fields: [
        { id: "discriminant", label: "Discriminant b² − 4ac", answer: -60 },
        { id: "negated-b", label: "Numerator term −b", answer: 12 },
        { id: "radical-factor", label: "Coefficient m before dividing", answer: 2 },
        { id: "radicand", label: "Square-free radicand r", answer: 15 },
        { id: "denominator", label: "Denominator 2a", answer: 6 },
        { id: "real-part", label: "Real part of both roots", answer: 2 },
        {
          id: "positive-imaginary-root",
          label: "Signed k in the root with a positive imaginary part",
          answer: 1 / 3,
        },
        {
          id: "negative-imaginary-root",
          label: "Signed k in the root with a negative imaginary part",
          answer: -1 / 3,
        },
      ],
    },
  },
  {
    number: 4,
    title: "Classify roots from the discriminant",
    worked: String.raw`Examine $2x^2-10x+7=0$. Find the discriminant. Then state the number and type of roots. Do not solve the equation.

### Step 1. Identify the coefficients.

$$a=2,\qquad b=-10,\qquad c=7$$

### Step 2. Calculate the discriminant.

$$D=b^2-4ac=(-10)^2-4(2)(7)=100-56=44$$

### Step 3. Use the sign and square status of D.

$D$ is positive, so there are two distinct real roots. Since $44$ is not a perfect square, the roots are irrational. No root calculation is needed.`,
    guided: {
      prompt: String.raw`For each equation, find $D=b^2-4ac$ and give the number of distinct real roots. Classify the roots from the discriminant alone. Enter one of these codes.

- repeated-real
- two-rational-real
- two-irrational-real
- two-nonreal-conjugate`,
      fields: [
        {
          id: "zero-d",
          label: "For x² − 6x + 9 = 0: discriminant",
          answer: 0,
          hint: "Use the sign of D first. Then check whether a positive D is a perfect square.",
        },
        {
          id: "zero-count",
          label: "For x² − 6x + 9 = 0: number of distinct real roots",
          answer: 1,
        },
        {
          id: "zero-type",
          label: "For x² − 6x + 9 = 0: classification code",
          answer: "repeated-real",
        },
        { id: "square-d", label: "For x² − 5x + 6 = 0: discriminant", answer: 1 },
        {
          id: "square-count",
          label: "For x² − 5x + 6 = 0: number of distinct real roots",
          answer: 2,
        },
        {
          id: "square-type",
          label: "For x² − 5x + 6 = 0: classification code",
          answer: "two-rational-real",
        },
        { id: "nonsquare-d", label: "For 2x² − 4x + 1 = 0: discriminant", answer: 8 },
        {
          id: "nonsquare-count",
          label: "For 2x² − 4x + 1 = 0: number of distinct real roots",
          answer: 2,
        },
        {
          id: "nonsquare-type",
          label: "For 2x² − 4x + 1 = 0: classification code",
          answer: ["two-irrational-real", "two real irrational roots"],
        },
        { id: "negative-d", label: "For x² + 2x + 5 = 0: discriminant", answer: -16 },
        {
          id: "negative-count",
          label: "For x² + 2x + 5 = 0: number of distinct real roots",
          answer: 0,
        },
        {
          id: "negative-type",
          label: "For x² + 2x + 5 = 0: classification code",
          answer: "two-nonreal-conjugate",
        },
      ],
    },
    independent: {
      prompt: String.raw`For each equation, find $D=b^2-4ac$ and give the number of distinct real roots. Classify the roots from the discriminant alone. Enter one of these codes.

- repeated-real
- two-rational-real
- two-irrational-real
- two-nonreal-conjugate`,
      fields: [
        { id: "square-d", label: "For 3x² + 2x − 1 = 0: discriminant", answer: 16 },
        {
          id: "square-count",
          label: "For 3x² + 2x − 1 = 0: number of distinct real roots",
          answer: 2,
        },
        {
          id: "square-type",
          label: "For 3x² + 2x − 1 = 0: classification code",
          answer: "two-rational-real",
        },
        { id: "nonsquare-d", label: "For 2x² + 2x − 1 = 0: discriminant", answer: 12 },
        {
          id: "nonsquare-count",
          label: "For 2x² + 2x − 1 = 0: number of distinct real roots",
          answer: 2,
        },
        {
          id: "nonsquare-type",
          label: "For 2x² + 2x − 1 = 0: classification code",
          answer: "two-irrational-real",
        },
        { id: "zero-d", label: "For x² + 4x + 4 = 0: discriminant", answer: 0 },
        {
          id: "zero-count",
          label: "For x² + 4x + 4 = 0: number of distinct real roots",
          answer: 1,
        },
        {
          id: "zero-type",
          label: "For x² + 4x + 4 = 0: classification code",
          answer: "repeated-real",
        },
        { id: "negative-d", label: "For 2x² + 2x + 3 = 0: discriminant", answer: -20 },
        {
          id: "negative-count",
          label: "For 2x² + 2x + 3 = 0: number of distinct real roots",
          answer: 0,
        },
        {
          id: "negative-type",
          label: "For 2x² + 2x + 3 = 0: classification code",
          answer: "two-nonreal-conjugate",
        },
      ],
    },
  },
  {
    number: 5,
    title: "Classify nonreal roots from a negative discriminant",
    worked: String.raw`Examine $-5x^2+10x-15=0$. Find the discriminant and classify the roots. Do not solve the equation.

### Step 1. Identify the coefficients.

$$a=-5,\qquad b=10,\qquad c=-15$$

### Step 2. Calculate the discriminant.

$$D=b^2-4ac=10^2-4(-5)(-15)=100-300=-200$$

### Step 3. Classify the roots.

The discriminant is negative. The equation has two distinct nonreal complex roots. They are conjugates. No root calculation is needed.`,
    guided: {
      prompt: String.raw`Find the discriminant of $3x^2+6x+9=0$. Use the sign of the discriminant to state the number of distinct real roots and classify all roots as repeated real, two rational real, two irrational real, or two nonreal conjugates.`,
      fields: [
        {
          id: "discriminant",
          label: "Discriminant b² − 4ac",
          answer: -72,
          hint: "If D is negative, the square root in the formula is nonreal.",
        },
        { id: "root-count", label: "Number of distinct real roots", answer: 0 },
        {
          id: "root-type",
          label: "Root classification",
          answer: [
            "two-nonreal-conjugate",
            "two nonreal conjugate roots",
            "two nonreal conjugates",
          ],
        },
        {
          id: "discriminant-sign",
          label: "Sign of the discriminant (positive, zero, or negative)",
          answer: "negative",
        },
      ],
    },
    independent: {
      prompt: String.raw`Find the discriminant of $4x^2-4x+5=0$. Use the sign of the discriminant to state the number of distinct real roots and classify all roots as repeated real, two rational real, two irrational real, or two nonreal conjugates.`,
      fields: [
        { id: "discriminant", label: "Discriminant b² − 4ac", answer: -64 },
        { id: "root-count", label: "Number of distinct real roots", answer: 0 },
        {
          id: "root-type",
          label: "Root classification",
          answer: [
            "two-nonreal-conjugate",
            "two nonreal conjugate roots",
            "two nonreal conjugates",
          ],
        },
        {
          id: "discriminant-sign",
          label: "Sign of the discriminant (positive, zero, or negative)",
          answer: "negative",
        },
      ],
    },
  },
];
