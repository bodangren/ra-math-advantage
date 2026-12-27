import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const field = (id: string, label: string, answer: string | string[], hint?: string) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
});
const numberField = (id: string, label: string, value: number, tolerance?: number) => ({
  id,
  label,
  answer: tolerance === undefined ? value : { value, tolerance },
});
// A model can give the output or the constant. Either side can come first.
function models(...equations: string[]) {
  return equations.flatMap((equation) => [equation, equation.split("=").reverse().join("=")]);
}
const directModels = models("x=ky", "x=yk", "x=k*y", "x=y*k", "y=x/k", "y=x*(1/k)", "k=x/y");
const inverseModels = models("fg=k", "gf=k", "f*g=k", "g*f=k", "f=k/g", "g=k/f");
const jointOrders = ["kxz", "kzx", "xkz", "xzk", "zkx", "zxk"];
const jointModels = models(
  ...jointOrders.flatMap((order) => ["y=" + order, "y=" + order.split("").join("*")]),
  "k=y/(xz)",
  "k=y/(zx)",
  "k=y/(x*z)",
  "k=y/(z*x)",
);

function jointSubstitutions(values: Record<string, number>) {
  return jointOrders.flatMap((order) => {
    const factors = order.split("").map((symbol) => values[symbol]);
    const [a, b, c] = factors;
    const grouped = factors.map((n) => (n < 0 ? "(" + n + ")" : String(n)));
    return [
      "y=" + grouped[0] + "(" + b + ")(" + c + ")",
      "y=" + grouped.join("*"),
      ...(a < 0
        ? ["y=" + a + "(" + b + ")(" + c + ")", "y=" + a + "*" + grouped.slice(1).join("*")]
        : []),
    ];
  });
}
export const lesson75Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Direct Variation",
    worked: String.raw`If $y$ varies directly as $x$, and $y=-3$ when $x=24$, find $y$ when $x=-16$.

### Step 1. Write the direct variation model.

$$y=kx$$

### Step 2. Find the constant of variation.

Substitute $y=-3$ and $x=24$.

$$-3=24k\qquad k=\frac{-3}{24}=-\frac18$$

### Step 3. Substitute the new value of $x$.

$$y=-\frac18(-16)=2$$

When $x=-16$, $y=2$.`,
    guided: {
      prompt: String.raw`Use Worksheet #1. If $x$ varies directly as $y$, find $x$ when $y=8$ if $x=6$ when $y=32$. Write the model, find the constant of variation, substitute the new value, and find $x$.
`,
      fields: [
        field(
          "guided-1-model",
          "#1 direct variation model using x and y",
          directModels,
          "Use k to multiply the input variable.",
        ),
        numberField("guided-1-coefficient", "#1 constant of variation k", 3 / 16),
        field("guided-1-substitution", "#1 substitute the new y value into the model", [
          "x=(3/16)(8)",
          "x=(3/16)*8",
          "x=3/16*8",
        ]),
        numberField("guided-1-result", "#1 value of x", 1.5),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #2. If $x$ varies directly as $y$, find $x$ when $y=8$ if $x=11$ when $y=-3$. Write the model, find the constant of variation, substitute the new value, and find $x$.
`,
      fields: [
        field("independent-2-model", "#2 direct variation model using x and y", directModels),
        numberField("independent-2-coefficient", "#2 constant of variation k", -11 / 3),
        field("independent-2-substitution", "#2 substitute the new y value into the model", [
          "x=(-11/3)(8)",
          "x=(-11/3)*8",
          "x=-11/3*8",
        ]),
        numberField("independent-2-result", "#2 value of x", -88 / 3),
      ],
    },
  },
  {
    number: 2,
    title: "Joint Variation",
    worked: String.raw`Suppose $y$ varies jointly as $x$ and $z$. Find $y$ when $x=4$ and $z=-3$, if $y=-15$ when $x=-6$ and $z=1$.

### Step 1. Write the joint variation model.

$$y=kxz$$

### Step 2. Find the constant of variation.

Substitute $y=-15$, $x=-6$, and $z=1$.

$$-15=k(-6)(1)\qquad k=\frac{-15}{-6}=\frac52$$

### Step 3. Substitute the new values of $x$ and $z$.

$$y=\frac52(4)(-3)=-30$$

When $x=4$ and $z=-3$, $y=-30$.`,
    guided: {
      prompt: String.raw`Use Worksheet #11. If $y$ varies jointly as $x$ and $z$, find $y$ when $x=5$ and $z=6$ if $y=18$ when $x=2$ and $z=3$. Write the model, find the constant, substitute both new values, and find $y$.
`,
      fields: [
        field(
          "guided-11-model",
          "#11 joint variation model using x, y, and z",
          jointModels,
          "In a joint variation model, multiply the two input variables.",
        ),
        numberField("guided-11-coefficient", "#11 constant of variation k", 3),
        field(
          "guided-11-substitution",
          "#11 substitute the new x and z values into the model",
          jointSubstitutions({ k: 3, x: 5, z: 6 }),
        ),
        numberField("guided-11-result", "#11 value of y", 90),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #12. If $y$ varies jointly as $x$ and $z$, find $y$ when $x=-1$ and $z=7$ if $y=-16$ when $x=4$ and $z=2$. Write the model, find the constant, substitute both new values, and find $y$.
`,
      fields: [
        field("independent-12-model", "#12 joint variation model using x, y, and z", jointModels),
        numberField("independent-12-coefficient", "#12 constant of variation k", -2),
        field(
          "independent-12-substitution",
          "#12 substitute the new x and z values into the model",
          jointSubstitutions({ k: -2, x: -1, z: 7 }),
        ),
        numberField("independent-12-result", "#12 value of y", 14),
      ],
    },
  },
  {
    number: 3,
    title: "Inverse Variation",
    worked: String.raw`If $m$ varies inversely as $n$, and $m=-4$ when $n=6$, find $m$ when $n=-10$.

### Step 1. Write the inverse variation model.

$$mn=k$$

### Step 2. Find the constant of variation.

$$k=(-4)(6)=-24$$

### Step 3. Substitute $n=-10$ and solve for $m$.

$$m(-10)=-24\qquad m=\frac{-24}{-10}=\frac{12}{5}$$

When $n=-10$, $m=\frac{12}{5}$.`,
    guided: {
      prompt: String.raw`Use Worksheet #13. If $f$ varies inversely as $g$, find $f$ when $g=-6$ if $f=15$ when $g=9$. Write the inverse variation model, find the constant, substitute the new value, and find $f$.
`,
      fields: [
        field(
          "guided-13-model",
          "#13 inverse variation model using f and g",
          inverseModels,
          "The product of the two variables is constant.",
        ),
        numberField("guided-13-coefficient", "#13 constant of variation k", 135),
        field("guided-13-substitution", "#13 substitute the new g value into the model", [
          "f=135/(-6)",
          "f=135/-6",
          "f(-6)=135",
          "f*(-6)=135",
          "-6f=135",
          "(-6)f=135",
          "135=f(-6)",
          "135=-6f",
        ]),
        numberField("guided-13-result", "#13 value of f", -22.5),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #15. If $f$ varies inversely as $g$, find $f$ when $g=-6$ if $f=-12$ when $g=19$. Write the inverse variation model, find the constant, substitute the new value, and find $f$.
`,
      fields: [
        field("independent-15-model", "#15 inverse variation model using f and g", inverseModels),
        numberField("independent-15-coefficient", "#15 constant of variation k", -228),
        field("independent-15-substitution", "#15 substitute the new g value into the model", [
          "f=(-228)/(-6)",
          "f=-228/-6",
          "f=-228/(-6)",
          "f(-6)=-228",
          "f*(-6)=-228",
          "-6f=-228",
          "(-6)f=-228",
          "-228=f(-6)",
          "-228=-6f",
        ]),
        numberField("independent-15-result", "#15 value of f", 38),
      ],
    },
  },
  {
    number: 4,
    title: "Combined Variation",
    worked: String.raw`Suppose $a$ varies directly as $b$ and inversely as $c$. Find $b$ when $a=6$ and $c=28$, if $b=7$ when $a=-49$ and $c=3$.

### Step 1. Write the combined variation model.

Direct variation with $b$ and inverse variation with $c$ give

$$a=\frac{kb}{c}$$

### Step 2. Find the constant of variation.

Use $a=-49$, $b=7$, and $c=3$.

$$-49=\frac{7k}{3}\qquad k=\frac{(-49)(3)}{7}=-21$$

### Step 3. Substitute the new values and solve for $b$.

$$6=\frac{(-21)b}{28}$$

$$6(28)=-21b\qquad b=-8$$

When $a=6$ and $c=28$, $b=-8$.

### Step 4. Check the result.

$$\frac{(-21)(-8)}{28}=6$$`,
    guided: {
      prompt: String.raw`Use Worksheet #19. Suppose $a$ varies directly as $b$ and inversely as $c$. Find $b$ when $a=5$ and $c=-4$, if $b=12$ when $c=3$ and $a=8$. Write the model, find $k$, substitute the target values, and solve.

### Step 1. Write the model and find $k$ from the given values.

### Step 2. Substitute the target values and solve for $b$.

Keep the negative value $c=-4$ in the substitution.`,
      fields: [
        field(
          "guided-19-model",
          "#19 combined variation model using a, b, and c",
          models(
            "a=kb/c",
            "a=bk/c",
            "a=k*b/c",
            "a=b*k/c",
            "ac=kb",
            "ac=bk",
            "a*c=k*b",
            "k=ac/b",
            "k=ca/b",
            "k=a*c/b",
            "k=c*a/b",
          ),
          "Put the directly related quantity in the numerator and the inversely related quantity in the denominator.",
        ),
        numberField("guided-19-constant", "#19 constant of variation k", 2),
        field("guided-19-target-equation", "#19 equation after substituting target values", [
          "5=2b/(-4)",
          "5=2b/-4",
          "-20=2b",
        ]),
        numberField("guided-19-result", "#19 value of b", -10),
      ],
    },
    independent: {
      prompt: String.raw`Use Worksheet #20. Suppose $x$ varies directly as $y$ and inversely as $z$. Find $z$ when $x=10$ and $y=-7$, if $z=20$ when $x=6$ and $y=14$. Write the model, find $k$, substitute the target values, and solve.

### Step 1. Write the model.

### Step 2. Find $k$ from the first set of values.

### Step 3. Substitute $x=10$ and $y=-7$. Solve for $z$.`,
      fields: [
        field(
          "independent-20-model",
          "#20 combined variation model using x, y, and z",
          models(
            "x=ky/z",
            "x=yk/z",
            "x=k*y/z",
            "x=y*k/z",
            "xz=ky",
            "xz=yk",
            "x*z=k*y",
            "k=xz/y",
            "k=zx/y",
            "k=x*z/y",
            "k=z*x/y",
          ),
        ),
        numberField("independent-20-constant", "#20 constant of variation k", 60 / 7),
        field("independent-20-target-equation", "#20 equation after substituting target values", [
          "10=(60/7)(-7)/z",
          "10=(60/7)*(-7)/z",
          "10=-60/z",
          "10z=(60/7)(-7)",
          "10z=-60",
        ]),
        numberField("independent-20-result", "#20 value of z", -6),
      ],
    },
  },
  {
    number: 5,
    title: "Combined Variation in Context",
    worked: String.raw`A bicycle's speed $x$ varies jointly with the pedal rate $p$ and the number of teeth $f$ on the front gear, and inversely with the number of teeth $r$ on the rear gear. A cyclist rides at $17.1$ miles per hour at $70$ revolutions per minute with a 50-tooth front gear and a 16-tooth rear gear. Find the speed with the same pedal rate, a 34-tooth front gear, and a 23-tooth rear gear.

### Step 1. Write the model.

$$x=\frac{kpf}{r}$$

### Step 2. Find $k$ from the first gear setup.

$$17.1=\frac{k(70)(50)}{16}$$

$$k=\frac{17.1(16)}{70(50)}$$

### Step 3. Substitute the second gear setup.

$$x_2=\frac{k(70)(34)}{23}$$

Substitute the expression for $k$. The pedal rate of 70 rpm is the same in both setups, so it cancels in the ratio:

$$x_2=17.1\left(\frac{16}{23}\right)\left(\frac{34}{50}\right)$$

$$x_2=\frac{23256}{2875}\approx 8.089043$$

The new speed is about $8.1$ miles per hour.`,
    guided: {
      prompt: String.raw`Use Worksheet #23. The resistance $R$ of a wire varies directly with its length $L$ and inversely with its cross-sectional area $A$. A copper wire has length 3 meters and diameter 2 millimeters, with resistance $0.0107$ ohms. Find the resistance of a second wire with length 2 meters and diameter 6 millimeters. Use $A=\pi r^2$. Write the model, compare the areas, and find the new resistance.

### Step 1. Compare the radii.

The radii are 1 mm and 3 mm.

### Step 2. Use the first wire to find $k$, or form a ratio so $k$ and $\pi$ cancel.

### Step 3. Use the new length and area to find the resistance. Give the exact fraction or round the resistance in ohms to eight decimal places.`,
      fields: [
        field(
          "guided-23-model",
          "#23 variation model using R, L, and A",
          models(
            "R=kL/A",
            "R=k*L/A",
            "RA=kL",
            "AR=kL",
            "RA=k*L",
            "AR=k*L",
            "k=RA/L",
            "k=AR/L",
            "k=R*A/L",
            "k=A*R/L",
          ),
          "The cross-sectional area changes with the square of the radius.",
        ),
        numberField("guided-23-area-ratio", "#23 area ratio A₂/A₁, enter as a number", 9),
        field("guided-23-substitution", "#23 ratio substitution for the new resistance", [
          "0.0107(2/3)(1/9)",
          "0.0107*(2/3)*(1/9)",
          "0.0107*(2/27)",
        ]),
        numberField("guided-23-result", "#23 new resistance in ohms", 107 / 135000, 5e-9),
      ],
    },
    independent: {
      prompt: String.raw`Use Word Communication item #69.

The average number of daily calls $c$ between two cities varies directly as the product of their populations $P_1$ and $P_2$, and inversely as the square of the distance $d$ between them. Write the model, find $k$, and use the rounded value of $k$ to estimate the call counts.

The table gives populations and distances.

| City | Population |
| --- | ---: |
| Birmingham, Alabama | 210,710 |
| Indianapolis, Indiana | 872,680 |
| Tallahassee, Florida | 191,049 |
| San Francisco, California | 884,363 |

Distances from Tallahassee: Birmingham, 301 mi; Indianapolis, 778 mi; San Francisco, 2,637 mi. The average number of calls between Indianapolis and Birmingham is 16,000 per day, and their distance is 479 mi.

### Part a. Find $k$ and round it to the nearest hundredth.

### Part b. Use the rounded value of $k$ to estimate the daily calls from Tallahassee to each of the other three cities. Round each result to the nearest hundredth.

### Part c. Explain why this model cannot find the number of calls within one city.`,
      fields: [
        field(
          "independent-69-model",
          "#69 combined variation model using c, P1, P2, and d",
          models(
            "c=kP1P2/d^2",
            "c=kP2P1/d^2",
            "c=k*P1*P2/d^2",
            "c=k*P2*P1/d^2",
            "cd^2=kP1P2",
            "cd^2=kP2P1",
            "k=cd^2/(P1P2)",
            "k=cd^2/(P2P1)",
            "k=c*d^2/(P1*P2)",
            "k=c*d^2/(P2*P1)",
          ),
        ),
        numberField("independent-69-constant", "#69 k, rounded to the nearest hundredth", 0.02),
        numberField(
          "independent-69-birmingham",
          "#69 estimated calls per day: Tallahassee and Birmingham",
          8886.42,
        ),
        numberField(
          "independent-69-indianapolis",
          "#69 estimated calls per day: Tallahassee and Indianapolis",
          5508.97,
        ),
        numberField(
          "independent-69-san-francisco",
          "#69 estimated calls per day: Tallahassee and San Francisco",
          485.94,
        ),
        numberField(
          "independent-69-same-city-distance",
          "#69 distance d within one city, in miles",
          0,
        ),
        field("independent-69-same-city", "#69 what happens to the formula within one city?", [
          "undefined",
          "division by zero",
          "denominator is zero",
          "d=0 makes the denominator zero",
        ]),
      ],
    },
  },
];
