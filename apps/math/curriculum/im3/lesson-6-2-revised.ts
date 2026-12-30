import type { Lesson11Example } from "../../lib/activities/lesson-1-1-practice";

const field = (
  id: string,
  label: string,
  answer: string | string[],
  hint?: string,
  answerFormat?: "numberSet",
) => ({
  id,
  label,
  answer,
  ...(hint ? { hint } : {}),
  ...(answerFormat ? { answerFormat } : {}),
});

const numberField = (id: string, label: string, answer: number) => ({ id, label, answer });

export const lesson62EqualityLearn = String.raw`## Logarithmic equations

A logarithmic equation contains one or more logarithms. Use a base $b>0$ with $b\ne1$.

### Property of equality

For positive $x$ and $y$:

$$\log_b x=\log_b y\quad\Longleftrightarrow\quad x=y.$$

When you solve an equation, check each candidate in the original arguments. Each argument must be positive.

### Inequalities

For $b>1$, a logarithm preserves the order of positive inputs. For $0<b<1$, it reverses their order.`;

export const lesson62Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Solve logarithmic equations by using definitions",
    worked: String.raw`Solve $\log_4x=\frac52$.

### Step 1. Rewrite the logarithmic equation in exponential form.

$$\log_4x=\frac52\quad\Longrightarrow\quad x=4^{5/2}$$

### Step 2. Evaluate the power.

$$x=(2^2)^{5/2}=2^5=32$$

The solution is $32$. Check it: $\log_4 32=\frac52$ because $4^{5/2}=32$.

For $\log_bx=c$, use the definition $x=b^c$.`,
    guided: {
      prompt: String.raw`Solve $\log_{16}x=\frac32$. Rewrite the equation in exponential form. Then evaluate the power.`,
      fields: [
        field(
          "guided-2-exponential",
          "Exponential form",
          ["16^(3/2)=x", "x=16^(3/2)"],
          "The logarithm value becomes the exponent. Keep the same base.",
        ),
        field("guided-2-power", "Equation with 16 written as a power of 2", [
          "(2^4)^(3/2)=x",
          "x=(2^4)^(3/2)",
        ]),
        field("guided-2-simplify", "Equation with a simplified exponent", ["2^6=x", "x=2^6"]),
        numberField("guided-2-solution", "Solution", 64),
      ],
    },
    independent: {
      prompt: String.raw`Solve $\log_{25}x=\frac52$. Write the exponential form and show one power-of-a-power step.`,
      fields: [
        field("independent-3-exponential", "Exponential form", ["25^(5/2)=x", "x=25^(5/2)"]),
        field("independent-3-power", "Power-of-a-power step", [
          "(5^2)^(5/2)=x",
          "x=(5^2)^(5/2)",
          "x=5^(2*5/2)",
          "x=5^(2*(5/2))",
        ]),
        field("independent-3-simplify", "Equation with a simplified exponent", [
          "5^5=x",
          "x=5^5",
        ]),
        numberField("independent-3-solution", "Solution", 3125),
      ],
    },
  },
  {
    number: 2,
    title: "Solve logarithmic equations by using properties of equality",
    worked: String.raw`Solve $\log_5(2x^2-6)=\log_5(4x)$.

### Step 1. Set the arguments equal.

Both logarithm arguments must be positive. This requires $x>\sqrt3$. The bases are equal, so

$$2x^2-6=4x.$$

### Step 2. Solve the quadratic equation.

$$2x^2-4x-6=0\quad\Longrightarrow\quad x^2-2x-3=0$$

$$ (x-3)(x+1)=0\quad\Longrightarrow\quad x=3\text{ or }x=-1.$$

### Step 3. Check the original logarithms.

For $x=3$, both arguments equal $12$, so $\log_5 12=\log_5 12$. This value is valid.

For $x=-1$, both arguments equal $-4$. The logarithm of a negative number is undefined, so $-1$ is extraneous. The solution is $x=3$.

When you solve a logarithmic equation, check every candidate in the original arguments. Each argument must be positive.`,
    guided: {
      prompt: String.raw`Use $\log_4(2x^2-4)=\log_4(2x)$. Set the arguments equal. Solve for both candidates. Then substitute each candidate into the original left and right arguments. Enter the checks in order from the smaller candidate to the larger candidate.`,
      fields: [
        field(
          "guided-7-equal-arguments",
          "Equation after setting arguments equal",
          ["2x^2-4=2x", "2x=2x^2-4"],
          "Equate the expressions inside the two logs. Check positivity in the original arguments after solving.",
        ),
        field("guided-7-quadratic", "Quadratic equation with zero on one side. Divide both sides by 2.", "x^2-x-2=0"),
        field("guided-7-factor", "Factorization", "(x-2)(x+1)=0"),
        field(
          "guided-7-candidates",
          "Candidate solutions",
          "-1,2",
          "Enter both candidates. Order does not matter.",
          "numberSet",
        ),
        numberField("guided-7-left-small", "Left argument at the smaller candidate", -2),
        numberField("guided-7-right-small", "Right argument at the smaller candidate", -2),
        numberField("guided-7-left-large", "Left argument at the larger candidate", 4),
        numberField("guided-7-right-large", "Right argument at the larger candidate", 4),
        numberField("guided-7-valid", "Valid solution after checking the arguments", 2),
      ],
    },
    independent: {
      prompt: String.raw`Use $\log_6(6x^2-3)=\log_6(7x)$. Set the arguments equal. Find both candidates. Enter both original arguments for the smaller candidate and then for the larger candidate. Reject a candidate if either argument is nonpositive.`,
      fields: [
        field(
          "independent-12-equal-arguments",
          "Equation after setting arguments equal",
          "6x^2-3=7x",
        ),
        field("independent-12-quadratic", "Quadratic equation with zero on one side and leading coefficient 6", "6x^2-7x-3=0"),
        field("independent-12-factor", "Factorization", "(3x+1)(2x-3)=0"),
        field(
          "independent-12-candidates",
          "Candidate solutions",
          "-1/3,3/2",
          "Enter both candidates. Order does not matter.",
          "numberSet",
        ),
        numberField("independent-12-left-small", "Left argument at the smaller candidate", -7 / 3),
        numberField(
          "independent-12-right-small",
          "Right argument at the smaller candidate",
          -7 / 3,
        ),
        numberField("independent-12-left-large", "Left argument at the larger candidate", 21 / 2),
        numberField("independent-12-right-large", "Right argument at the larger candidate", 21 / 2),
        numberField("independent-12-valid", "Valid solution after checking the arguments", 3 / 2),
      ],
    },
  },
  {
    number: 3,
    title: "Use the Product Property of Logarithms",
    worked: String.raw`Approximate $\log_3 405$ using $\log_3 5\approx1.465$.

### Step 1. Write 405 as a product of a power of 3 and 5.

$$405=3^4\cdot5$$

### Step 2. Apply the Product Property.

$$\log_3 405=\log_3(3^4\cdot5)=\log_3 3^4+\log_3 5$$

### Step 3. Evaluate and substitute.

$$\log_3 405=4+\log_3 5\approx4+1.465=5.465$$

So $\log_3 405\approx5.465$.

The Product Property changes the logarithm of a product into a sum.`,
    guided: {
      prompt: String.raw`Approximate $\log_4 20$ using $\log_4 5\approx1.1610$. Write 20 as a product that includes a power of 4. Apply the Product Property. Give the answer to four decimal places.`,
      fields: [
        field(
          "guided-14-factorization",
          "Factor 20",
          ["20=4*5", "20=5*4", "4*5"],
          "One factor is the base 4. The logarithm of that factor is 1.",
        ),
        field("guided-14-expand", "Apply the Product Property", "log_4(20)=log_4(4)+log_4(5)"),
        field("guided-14-evaluate", "Use the inverse property", "1+log_4(5)"),
        numberField("guided-14-approximation", "Approximation", 2.161),
      ],
    },
    independent: {
      prompt: String.raw`Approximate $\log_4 30$ using $\log_4 2=0.5$, $\log_4 3\approx0.7925$, and $\log_4 5\approx1.1610$. Factor 30 into positive factors. Expand the logarithm and add the values. Give the answer to four decimal places.`,
      fields: [
        field("independent-13-factorization", "Factor 30", "30=2*3*5"),
        field(
          "independent-13-expand",
          "Apply the Product Property",
          "log_4(30)=log_4(2)+log_4(3)+log_4(5)",
        ),
        field("independent-13-substitute", "Substitute the given values", "0.5+0.7925+1.1610"),
        numberField("independent-13-approximation", "Approximation", 2.4535),
      ],
    },
  },
  {
    number: 4,
    title: "Use the Quotient Property of Logarithms",
    worked: String.raw`Approximate $\log_3\left(\frac95\right)$ using $\log_3 5\approx1.465$.

### Step 1. Rewrite the numerator as a power of 3.

$$\frac95=\frac{3^2}{5}$$

### Step 2. Apply the Quotient Property.

$$\log_3\left(\frac{3^2}{5}\right)=\log_3 3^2-\log_3 5$$

### Step 3. Evaluate and substitute.

$$2-1.465=0.535$$

So $\log_3\left(\frac95\right)\approx0.535$.

The Quotient Property changes the logarithm of a quotient into a difference.`,
    guided: {
      prompt: String.raw`Approximate $\log_4\left(\frac23\right)$ using $\log_4 2=0.5$ and $\log_4 3\approx0.7925$. Apply the Quotient Property. Give the answer to four decimal places.`,
      fields: [
        field(
          "guided-15-quotient-property",
          "Expand with the Quotient Property",
          ["log_4(2/3)=log_4(2)-log_4(3)", "log_4(2)-log_4(3)"],
          "Subtract the logarithm of the denominator from the logarithm of the numerator.",
        ),
        field("guided-15-substitute", "Substitute the given values", "0.5-0.7925"),
        numberField("guided-15-approximation", "Approximation", -0.2925),
      ],
    },
    independent: {
      prompt: String.raw`Approximate $\log_4\left(\frac43\right)$ using $\log_4 3\approx0.7925$. Rewrite the numerator as a power of 4. Apply the Quotient Property. Give the answer to four decimal places.`,
      fields: [
        field("independent-16-rewrite", "Numerator as a power of 4", ["4^1", "4=4^1"]),
        field(
          "independent-16-quotient-property",
          "Expand with the Quotient Property",
          "log_4(4/3)=log_4(4)-log_4(3)",
        ),
        field("independent-16-substitute", "Substitute the given values", "1-0.7925"),
        numberField("independent-16-approximation", "Approximation", 0.2075),
      ],
    },
  },
  {
    number: 5,
    title: "Use the Power Property of Logarithms",
    worked: String.raw`Approximate $\log_2 1296$ using $\log_2 6\approx2.585$.

### Step 1. Write 1296 as a power.

$$1296=6^4$$

### Step 2. Apply the Power Property.

$$\log_2(6^4)=4\log_2 6$$

### Step 3. Substitute and multiply.

$$4(2.585)=10.340$$

So $\log_2 1296\approx10.34$.

The Power Property moves the exponent to a factor in front of the logarithm.`,
    guided: {
      prompt: String.raw`Approximate $\log_2 25$ using $\log_2 5\approx2.3219$. Write 25 as a power. Apply the Power Property. Give the answer to four decimal places.`,
      fields: [
        field(
          "guided-19-power",
          "Write 25 as a power",
          ["25=5^2", "5^2"],
          "Write the argument as a power. Use its exponent as the multiplier.",
        ),
        field("guided-19-expand", "Apply the Power Property", "log_2(5^2)=2log_2(5)"),
        field("guided-19-substitute", "Substitute the given value", "2(2.3219)"),
        numberField("guided-19-approximation", "Approximation", 4.6438),
      ],
    },
    independent: {
      prompt: String.raw`Approximate $\log_2 81$ using $\log_2 3\approx1.5850$. Write 81 as a power of 3. Apply the Power Property. Give the answer to four decimal places.`,
      fields: [
        field("independent-23-power", "Write 81 as a power", "81=3^4"),
        field("independent-23-expand", "Apply the Power Property", "log_2(3^4)=4log_2(3)"),
        field("independent-23-substitute", "Substitute the given value", "4(1.5850)"),
        numberField("independent-23-approximation", "Approximation", 6.34),
      ],
    },
  },
  {
    number: 6,
    title: "Apply logarithmic properties in context",
    worked: String.raw`A choir has $x$ members. One person has relative intensity $10^6$. Find the number of members that produce a loudness of 80 decibels. Use $L=10\log_{10}R$.

### Step 1. Write the relative intensity for the choir.

The choir's relative intensity is $x$ times the intensity for one person:

$$R=x\cdot10^6.$$

### Step 2. Substitute into the loudness formula.

$$80=10\log_{10}(x\cdot10^6).$$

Divide by 10:

$$8=\log_{10}(x\cdot10^6).$$

### Step 3. Use the definition of logarithm and solve.

$$10^8=x\cdot10^6\quad\Longrightarrow\quad x=10^2=100.$$

The choir needs 100 members. Check: $R=100(10^6)=10^8$, so $L=10\log_{10}(10^8)=10(8)=80$ decibels.`,
    guided: {
      prompt: String.raw`The new relative intensity is 10 times the original intensity $R$. The new loudness is 120 decibels, and $L=10\log_{10}R$. Write the equation with $10R$. Then write each intensity as a power of 10. Enter both exponents.`,
      fields: [
        field(
          "guided-25-model",
          "Equation for new loudness",
          ["120=10log_10(10R)", "120=10log(10R)"],
          "The new relative intensity is 10R. Put it inside the common logarithm.",
        ),
        field("guided-25-divide", "Divide by 10", "12=log_10(10R)"),
        field("guided-25-exponential", "Exponential form for the new intensity", "10^12=10R"),
        numberField("guided-25-new-intensity", "Exponent of 10 for the new relative intensity", 12),
        numberField(
          "guided-25-original-intensity",
          "Exponent of 10 for the original relative intensity",
          11,
        ),
      ],
    },
    independent: {
      prompt: String.raw`The magnitude is $m=\log_{10}x$. A seismic wave has one tenth the amplitude of a wave with magnitude 4.5. Write the new amplitude in terms of the original amplitude. Find the new magnitude.`,
      fields: [
        field("independent-26-original-amplitude", "Amplitude for magnitude 4.5", "10^4.5"),
        field("independent-26-new-amplitude", "Amplitude 10 times less", ["10^4.5/10=10^3.5", "10^3.5", "10^4.5/10", "0.1*10^4.5", "(1/10)*10^4.5"]),
        field("independent-26-log", "New magnitude", ["log_10(10^3.5)=3.5", "3.5", "m=3.5"]),
        numberField("independent-26-magnitude", "Richter magnitude", 3.5),
      ],
    },
  },
];
