import type { Lesson11Example, Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";

const polynomial = (expression: string) => ({ polynomial: expression });
const near = (value: number) => ({ value, tolerance: 1e-6 });

type PascalPractice = {
  left: string;
  right: string;
  operator?: "+" | "-";
  exponent: number;
  coefficients: number[];
  expansion: string;
  hint?: string;
};

export function pascalPractice(problem: PascalPractice): Lesson11Practice {
  const { left, right, operator = "+", exponent, coefficients, expansion, hint } = problem;
  return {
    prompt: String.raw`Use Pascal's triangle to expand $(${left}${operator}${right})^{${exponent}}$. Enter every coefficient in the required row, then enter the complete expanded polynomial. Keep the variable exponents in descending order for the first term and ascending order for the second term.`,
    fields: [
      ...coefficients.map((answer, index) => ({
        id: `coefficient-${index}`,
        label: `Pascal row coefficient ${index + 1}`,
        answer,
        ...(index === 0 && hint ? { hint } : {}),
      })),
      { id: "expansion", label: "Complete expanded polynomial", answer: polynomial(expansion) },
    ],
  };
}

type ProbabilityPractice = {
  outcomesPerTrial: string;
  trialCount: number;
  expansion: string;
  favorable: number;
  outcomes: number;
  fraction: string[];
  exactPercent: number;
  roundedPercent: number;
  context: string;
  hint?: string;
};

function probabilityPractice(problem: ProbabilityPractice): Lesson11Practice {
  return {
    prompt: String.raw`${problem.context} Assume the trials are independent and the two outcomes in each trial are equally likely. Build a binomial model from its base and exponent. Expand it. Use the coefficient for the stated outcome to find the number of favorable outcomes and the total number of outcomes. Enter the probability as a simplified fraction, as a percent, and rounded to the nearest whole percent. Enter the two percent values without percent signs.`,
    fields: [
      {
        id: "model-base",
        label: "Base of the binomial model",
        answer: polynomial(problem.outcomesPerTrial),
        ...(problem.hint ? { hint: problem.hint } : {}),
      },
      { id: "model-exponent", label: "Exponent of the binomial model", answer: problem.trialCount },
      { id: "expansion", label: "Expanded model", answer: polynomial(problem.expansion) },
      { id: "favorable", label: "Favorable outcomes from the coefficient", answer: problem.favorable },
      { id: "outcomes", label: "Total equally likely outcomes", answer: problem.outcomes },
      { id: "fraction", label: "Probability as a simplified fraction", answer: problem.fraction },
      { id: "exact-percent", label: "Probability as a percent before rounding", answer: near(problem.exactPercent) },
      { id: "rounded-percent", label: "Probability rounded to the nearest whole percent", answer: problem.roundedPercent },
    ],
  };
}

type TermPractice = {
  left: string;
  right: string;
  operator?: "+" | "-";
  exponent: number;
  coefficients: number[];
  termExpressions: string[];
  expansion: string;
  hint?: string;
};

function termPractice(problem: TermPractice): Lesson11Practice {
  const { left, right, operator = "+", exponent, coefficients, termExpressions, expansion, hint } = problem;
  return {
    prompt: String.raw`Use the Binomial Theorem to expand $(${left}${operator}${right})^{${exponent}}$. Enter the coefficient for each term. Then calculate each term and combine the terms into one expanded polynomial.`,
    fields: [
      ...coefficients.map((answer, index) => ({
        id: `coefficient-${index}`,
        label: `Binomial coefficient for term ${index + 1}`,
        answer,
        ...(index === 0 && hint ? { hint } : {}),
      })),
      ...termExpressions.map((expression, index) => ({
        id: `term-${index}`,
        label: `Expanded term ${index + 1}`,
        answer: polynomial(expression),
      })),
      { id: "expansion", label: "Complete expanded polynomial", answer: polynomial(expansion) },
    ],
  };
}

export const lesson25Examples: Lesson11Example[] = [
  {
    number: 1,
    title: "Use Pascal's triangle to expand a binomial",
    worked: String.raw`Use Pascal's triangle to expand $(x+y)^7$.

### Step 1. Start with row 6 of Pascal's triangle.

The coefficients in row 6 are $1,6,15,20,15,6,1$.

### Step 2. Add adjacent entries and place 1 at each end to build row 7.

$$\begin{aligned}
1+6&=7 & 6+15&=21 & 15+20&=35\\
20+15&=35 & 15+6&=21 & 6+1&=7
\end{aligned}$$

The row 7 coefficients are $1,7,21,35,35,21,7,1$.

### Step 3. Write eight terms. Decrease the exponent of $x$ and increase the exponent of $y$.

$$\begin{aligned}
(x+y)^7={}&x^7+7x^6y+21x^5y^2\\
&+35x^4y^3+35x^3y^4+21x^2y^5\\
&+7xy^6+y^7
\end{aligned}$$

The powers in each term add to 7.`,
    guided: pascalPractice({
      left: "c",
      right: "d",
      exponent: 4,
      coefficients: [1, 4, 6, 4, 1],
      expansion: "c^4+4c^3d+6c^2d^2+4cd^3+d^4",
      hint: "Each inside number in the new row is the sum of the two numbers above it.",
    }),
    independent: pascalPractice({
      left: "y",
      right: "z",
      operator: "-",
      exponent: 6,
      coefficients: [1, 6, 15, 20, 15, 6, 1],
      expansion: "y^6-6y^5z+15y^4z^2-20y^3z^3+15y^2z^4-6yz^5+z^6",
    }),
  },
  {
    number: 2,
    title: "Use a binomial expansion to find a probability",
    worked: String.raw`The Chicago Cubs played the Atlanta Braves six times during the 2016 regular season. They won three games and lost three games. Assume each game is an independent trial with an equal chance of a win or a loss. Find the probability of exactly three wins.

### Step 1. Write a binomial model.

Let $w$ represent a win and $\ell$ represent a loss. The expansion $(w+\ell)^6$ represents the possible win-loss outcomes for six games.

### Step 2. Expand the model.

$$\begin{aligned}
(w+\ell)^6={}&w^6+6w^5\ell+15w^4\ell^2\\
&+20w^3\ell^3+15w^2\ell^4\\
&+6w\ell^5+\ell^6
\end{aligned}$$

### Step 3. Find the favorable and total outcomes.

The coefficient of $w^3\ell^3$ is $\binom{6}{3}=20$. Each of these $20$ sequences has three wins and three losses. Each game has two outcomes, so there are $2^6=64$ equally likely sequences in all.

### Step 4. Write and round the probability.

$$P(3\text{ wins})=\frac{20}{64}=\frac{5}{16}$$

$$\frac{5}{16}=0.3125=31.25\%\approx31\%$$

This model assumes each game is independent and that the chance of a win equals the chance of a loss.`,
    guided: probabilityPractice({
      context: String.raw`A school band entered four competitions and received a superior rating in two. Let $s$ represent a superior rating and $n$ represent any other rating. Find the probability of exactly two superior ratings.`,
      outcomesPerTrial: "s+n",
      trialCount: 4,
      expansion: "s^4+4s^3n+6s^2n^2+4sn^3+n^4",
      favorable: 6,
      outcomes: 16,
      fraction: ["3/8"],
      exactPercent: 37.5,
      roundedPercent: 38,
      hint: "The base lists possible ratings for one competition. The exponent counts the competitions.",
    }),
    independent: probabilityPractice({
      context: String.raw`Oliver took eight free throws and made six. Let $m$ represent a made free throw and $n$ represent a missed free throw. Find the probability of making exactly six free throws.`,
      outcomesPerTrial: "m+n",
      trialCount: 8,
      expansion: "m^8+8m^7n+28m^6n^2+56m^5n^3+70m^4n^4+56m^3n^5+28m^2n^6+8mn^7+n^8",
      favorable: 28,
      outcomes: 256,
      fraction: ["7/64"],
      exactPercent: 10.9375,
      roundedPercent: 11,
    }),
  },
  {
    number: 3,
    title: "Use the Binomial Theorem with coefficients",
    worked: String.raw`Expand $(2c-6d)^4$.

### Step 1. Write the binomial coefficients for power 4.

The coefficients are $\binom{4}{0},\binom{4}{1},\binom{4}{2},\binom{4}{3},\binom{4}{4}$, or $1,4,6,4,1$. Use $\binom{4}{k}(2c)^{4-k}(-6d)^k$ for term index $k$.

### Step 2. Write and calculate each of the five terms.

$$T_0=1(2c)^4(-6d)^0=16c^4$$

$$T_1=4(2c)^3(-6d)^1=-192c^3d$$

$$T_2=6(2c)^2(-6d)^2=864c^2d^2$$

$$T_3=4(2c)^1(-6d)^3=-1728cd^3$$

$$T_4=1(2c)^0(-6d)^4=1296d^4$$

### Step 3. Combine the terms in descending powers of $c$.

$$\begin{aligned}
&(2c-6d)^4\\
&=16c^4-192c^3d+864c^2d^2\\
&\quad-1728cd^3+1296d^4
\end{aligned}$$`,
    guided: termPractice({
      left: "8h",
      right: "3j",
      operator: "-",
      exponent: 4,
      coefficients: [1, 4, 6, 4, 1],
      termExpressions: [
        "4096h^4",
        "-6144h^3j",
        "3456h^2j^2",
        "-864hj^3",
        "81j^4",
      ],
      expansion: "4096h^4-6144h^3j+3456h^2j^2-864hj^3+81j^4",
      hint: "The sign alternates because the second term is negative. For each term, raise both parts to their required powers.",
    }),
    independent: termPractice({
      left: "3x",
      right: "4y",
      exponent: 5,
      coefficients: [1, 5, 10, 10, 5, 1],
      termExpressions: [
        "243x^5",
        "1620x^4y",
        "4320x^3y^2",
        "5760x^2y^3",
        "3840xy^4",
        "1024y^5",
      ],
      expansion: "243x^5+1620x^4y+4320x^3y^2+5760x^2y^3+3840xy^4+1024y^5",
    }),
  },
];
