import { numericAnswer } from "@math-platform/practice-core";

type Field = [label: string, answer: number | string, choices?: string[]];
type Chart = {
  kind: "curve" | "scatter" | "histogram" | "angle" | "wave";
  points: [number, number][];
  description: string;
  inputStart?: number;
  comparison?: [number, number][];
};
function q(prompt: string, fields: Field[], hint: string, chart?: Chart) {
  return { prompt, fields, hint, chart };
}
function choice(label: string, correct: string, ...others: string[]): Field {
  return [label, correct, [correct, ...others].sort()];
}
function yes(label: string, pass: boolean): Field {
  return [label, pass ? "Yes" : "No", ["Yes", "No"]];
}
const round = (x: number, places = 2) => Number(x.toFixed(places));
function samples(
  start: number,
  stop: number,
  steps: number,
  fn: (x: number) => number,
): [number, number][] {
  return Array.from({ length: steps + 1 }, (_, i) => {
    const x = start + ((stop - start) * i) / steps;
    return [round(x, 5), round(fn(x), 5)];
  });
}
function parabola(h: number, k: number, sign = -1): Chart {
  return {
    kind: "curve",
    points: samples(h - 3, h + 3, 60, (x) => k + sign * (x - h) ** 2),
    description: `A parabola through (${h - 2}, ${k + 4 * sign}), (${h}, ${k}) and (${h + 2}, ${k + 4 * sign}). Both arms continue beyond the window.`,
  };
}
function sign(label: string, n: number): Field {
  return choice(label, n > 0 ? "Positive" : "Negative", n > 0 ? "Negative" : "Positive", "Zero");
}
function graphInputs(
  xs: number[],
  ys: number[],
  label: string,
  kind: "scatter" | "wave" = "scatter",
): Chart {
  return { kind, points: xs.map((x, i) => [x, ys[i]]), description: label, inputStart: 0 };
}

type SkillSet = {
  // Direct target row in the teacher report, matched by the full skill ID.
  prerequisiteTarget?: number;
  id: string;
  title: string;
  lessons: string[];
  make: (form: number) => ReturnType<typeof q>;
};

// Exact IM3 lesson placements from the shared HS crosswalk. These checks are
// practice evidence only. The original Independent credit map is unchanged.
export const im3SkillSets: SkillSet[] = [
  {
    id: "math.us-hs.skill.build-and-simplify-a-quadratic-profit-model-from-context",
    title: "Build and simplify a quadratic profit model from context",
    lessons: ["1.1"],
    make: (i) => {
      const p = 20 + 2 * i,
        n = 10 + 5 * i;
      return q(
        `A seller earns $${p} per item after costs and sells ${n} items. Each $1 price cut increases sales by one item. The cost per item stays fixed. Write the profit after x cuts as ax² + bx + c.`,
        [
          ["a", -1],
          ["b", p - n],
          ["c", p * n],
        ],
        "Multiply the profit per item by the quantity. A price cut reduces the first factor.",
      );
    },
  },
  {
    id: "math.us-hs.skill.compare-maximum-values-of-quadratic-functions",
    title: "Compare maximum values of quadratic functions",
    lessons: ["1.1"],
    make: (i) => {
      const a = 6 + i,
        b = [4, 10, 7][i];
      return q(
        `Compare A(x) = ${a} − (x − 1)² with the parabola B shown below.`,
        [
          ["Maximum of A", a],
          ["Maximum of B", b],
          choice("Greater maximum", a > b ? "A" : "B", a > b ? "B" : "A", "Equal"),
        ],
        "Use the output at each vertex.",
        parabola(2 - i, b),
      );
    },
  },
  {
    id: "math.us-hs.skill.determine-the-contextual-domain-and-range-of-a-quadratic-model",
    prerequisiteTarget: 740,
    title: "Determine the contextual domain and range of a quadratic model",
    lessons: ["1.1"],
    make: (i) => {
      const t = 4 + 2 * i;
      return q(
        `A ball starts at the ground. Its height is h(t) = t(${t} − t) meters. Use only the time from launch until it lands.`,
        [
          ["First time (s)", 0],
          ["Last time (s)", t],
          ["Minimum height (m)", 0],
          ["Maximum height (m)", (t * t) / 4],
          yes("Can the ball reach every height between these limits?", true),
        ],
        "Use the roots as the time limits. The highest point occurs halfway between them.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-and-interpret-the-average-rate-of-change",
    prerequisiteTarget: 735,
    title: "Find and interpret the average rate of change",
    lessons: ["1.1"],
    make: (i) => {
      const a = 1 + i,
        b = 5 + i,
        v = [3, -4, 2][i];
      return q(
        `At hour ${a}, a tank contains 45 liters. At hour ${b}, it contains ${45 + 4 * v} liters. Interpret its average rate of change.`,
        [
          ["Change in liters", 4 * v],
          ["Liters per hour", v],
          choice(
            "Average direction",
            v > 0 ? "Filling" : "Draining",
            v > 0 ? "Draining" : "Filling",
          ),
          yes("Do two readings prove a constant flow?", false),
        ],
        "Divide the signed change in volume by elapsed time.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-and-interpret-the-maximum-of-a-quadratic-profit-model",
    title: "Find and interpret the maximum of a quadratic profit model",
    lessons: ["1.1"],
    make: (i) => {
      const h = 4 + i;
      return q(
        `A store makes a daily profit of P(x) = −2x² + ${4 * h}x + 30 dollars after x one-dollar price cuts. It can make 0 to 10 cuts.`,
        [
          ["Best price cut in dollars", h],
          ["Highest daily profit in dollars", 2 * h * h + 30],
          ["Profit lost from one more cut after the best price (dollars)", 2],
        ],
        "Use −b/(2a). Substitute the best input and the next input.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-a-quadratic-maximum-from-its-graph",
    title: "Identify a quadratic maximum from its graph",
    lessons: ["1.1"],
    make: (i) => {
      const h = i - 2,
        k = 5 + 2 * i;
      return q(
        `Read the peak of curve ${i + 1}. Distinguish the maximizing input from the maximum value.`,
        [["Input at the peak", h], ["Maximum output", k], yes("Is there a minimum?", false)],
        "Read the horizontal and vertical coordinates separately.",
        parabola(h, k),
      );
    },
  },
  {
    id: "math.us-hs.skill.interpret-average-rate-of-change-in-context",
    title: "Interpret average rate of change in context",
    lessons: ["1.1", "2.2"],
    make: (i) => {
      const b = 5 + i,
        t = 2 + i,
        v = [-3, 4, -2][i];
      return q(
        `At minute ${b}, a diver is 20 m below the surface. After another ${t} minutes the depth is ${20 + t * v} m. Use depth below the surface as the positive measurement.`,
        [
          ["Change in depth (m)", t * v],
          ["Average change in depth (m/min)", v],
          choice(
            "Net motion",
            v < 0 ? "Toward the surface" : "Away from the surface",
            v < 0 ? "Away from the surface" : "Toward the surface",
          ),
          yes("Can you infer the depth halfway through?", false),
        ],
        "Subtract initial depth from final depth. A smaller depth means the diver moved upward overall.",
      );
    },
  },
  {
    id: "math.us-hs.skill.state-the-domain-and-range-of-a-quadratic-from-its-graph",
    title: "State the domain and range of a quadratic function from its graph",
    lessons: ["1.1"],
    make: (i) => {
      const s = i === 1 ? -1 : 1,
        k = 2 * i - 2;
      return q(
        `Read the domain and range of parabola ${i + 1}. The curve continues beyond the graph window.`,
        [
          choice("Domain", "All real numbers", "Only the displayed inputs", "Nonnegative inputs"),
          ["Finite range boundary", k],
          choice(
            "Outputs",
            s > 0 ? "At or above the boundary" : "At or below the boundary",
            s > 0 ? "At or below the boundary" : "At or above the boundary",
            "All real numbers",
          ),
        ],
        "A graph window can hide parts of a curve. Check the vertex and direction of opening.",
        parabola(i - 1, k, s),
      );
    },
  },
  {
    id: "math.us-hs.skill.interpret-zeros-of-a-quadratic-function-in-real-world-contex",
    title: "Interpret quadratic roots in context",
    lessons: ["1.2"],
    make: (i) => {
      const a = 2 + i,
        b = 6 + i;
      return q(
        `A rock has height h(t) = (t + ${a})(${b} − t) meters. Time starts at release. Interpret the roots.`,
        [
          ["Earlier root", -a],
          ["Later root", b],
          ["Time from release to impact (s)", b],
          choice(
            "Meaning of the other root",
            "Outside the time domain",
            "Second impact",
            "Highest point",
          ),
        ],
        "A zero corresponds to ground level. Reject times before release.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-quadratic-equations-by-finding-x-intercepts-of-the-rel",
    title: "Solve quadratic equations by graphing",
    lessons: ["1.2"],
    make: (i) => {
      const h = i - 1;
      return q(
        `Use the graph of f to solve f(x) = 0 in case ${i + 1}.`,
        [
          ["Left intercept, x", h - 2],
          ["Right intercept, x", h + 2],
          ["Output at each intercept", 0],
        ],
        "Look for intersections with the horizontal axis.",
        parabola(h, 4),
      );
    },
  },
  {
    id: "math.us-hs.skill.perform-operations-with-complex-numbers",
    prerequisiteTarget: 751,
    title: "Perform operations with complex numbers",
    lessons: ["1.3"],
    make: (i) => {
      const a = 2 + i,
        b = 4 + i;
      return q(
        `Let z = ${a} + 2i and w = ${b} − i. Calculate z + w, z − w, zw and z/w. Give each part as a number or fraction.`,
        [
          ["Sum, real", a + b],
          ["Sum, imaginary coefficient", 1],
          ["Difference, real", a - b],
          ["Difference, imaginary coefficient", 3],
          ["Product, real", a * b + 2],
          ["Product, imaginary coefficient", 2 * b - a],
          ["Quotient, real", (a * b - 2) / (b * b + 1)],
          ["Quotient, imaginary coefficient", (a + 2 * b) / (b * b + 1)],
        ],
        "Use i² = −1. Multiply both parts of the quotient by the conjugate of w.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-real-zeros-of-factored-polynomials",
    title: "Find real zeros of a factored polynomial",
    lessons: ["1.4"],
    make: (i) => {
      const a = 2 + i,
        b = 3 + i;
      return q(
        `Find all real zeros of (x + ${a})²(2x − ${b})(x² + 1).`,
        [
          ["Smaller zero", -a],
          ["Larger zero", b / 2],
          ["Multiplicity of the smaller zero", 2],
          yes("Does x² + 1 add another real zero?", false),
        ],
        "Set each factor to zero. Count a repeated factor only once when listing distinct zeros.",
      );
    },
  },
  {
    id: "math.us-hs.skill.recognize-special-factor-patterns-gcf-trinomials-difference",
    title: "Recognize special factor patterns (GCF, trinomials, difference of squares)",
    lessons: ["1.4"],
    make: (i) => {
      const a = i + 2;
      return q(
        `Factor ${a}x² + ${3 * a}x, x² + ${2 * a + 1}x + ${a * (a + 1)} and x² − ${a * a}.`,
        [
          ["First expression, coefficient of the greatest common monomial", a],
          ["First expression, power of x in that factor", 1],
          ["Trinomial, smaller constant in the two monic factors", a],
          ["Trinomial, larger constant", a + 1],
          choice(
            "Pattern for the last polynomial",
            "Difference of squares",
            "Perfect square trinomial",
            "Common monomial",
          ),
          ["Positive zero of the last polynomial", a],
        ],
        "Check common factors first. For a monic trinomial, compare the sum and product of the two constants.",
      );
    },
  },
  {
    id: "math.us-hs.skill.use-the-discriminant-to-determine-the-number-and-type-of-sol",
    title: "Use the discriminant to count real quadratic roots",
    lessons: ["1.6"],
    make: (i) => {
      const c = [3, 4, 7][i];
      return q(
        `For x² − 4x + ${c} = 0, use the discriminant to classify the roots.`,
        [
          ["Discriminant", 16 - 4 * c],
          ["Distinct real roots", 2 - i],
          choice(
            "Graph at the x-axis",
            ["Crosses twice", "Touches once", "Does not meet"][i],
            ...["Crosses twice", "Touches once", "Does not meet"].filter((_, j) => i !== j),
          ),
        ],
        "Compare b² − 4ac with zero. A repeated root gives a single intercept.",
      );
    },
  },
  {
    id: "math.us-hs.skill.model-and-solve-a-quadratic-inequality-in-context",
    title: "Model and solve a quadratic inequality in context",
    lessons: ["1.7"],
    make: (i) => {
      const a = 4 + i,
        b = a + 3;
      return q(
        `A rectangle has width x meters and length x + 3 meters. Its area cannot exceed ${a * b} m². Write x² + bx + c ≤ 0. Check the polynomial on all three intervals, then enforce positive dimensions.`,
        [
          ["b", 3],
          ["c", -a * b],
          ["Smaller root", -b],
          ["Larger root", a],
          sign("Left interval", 1),
          sign("Middle interval", -1),
          sign("Right interval", 1),
          yes("Is zero width allowed?", false),
          ["Largest allowed width", a],
          yes("Is the upper bound included?", true),
        ],
        "Multiply the sides and move the area limit to the left. The rectangle must have positive width.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-polynomial-inequalities-using-sign-charts",
    prerequisiteTarget: 760,
    title: "Solve polynomial inequalities using sign charts",
    lessons: ["1.7"],
    make: (i) => {
      const k = i + 1;
      return q(
        `Solve (x + ${k})(x − ${k + 1})(x − ${k + 3}) ≤ 0. Enter the three critical values and the signs from left to right.`,
        [
          ["First zero", -k],
          ["Second zero", k + 1],
          ["Third zero", k + 3],
          ...[-1, 1, -1, 1].map((n, j) => sign(`Interval ${j + 1}`, n)),
          choice(
            "Solution",
            `(−∞, −${k}] ∪ [${k + 1}, ${k + 3}]`,
            `[−${k}, ${k + 1}] ∪ [${k + 3}, ∞)`,
            `(−∞, −${k}) ∪ (${k + 1}, ${k + 3})`,
          ),
        ],
        "Each simple zero reverses the sign. Include the zeros for a non-strict inequality.",
      );
    },
  },
  {
    id: "math.us-hs.skill.locate-a-zero-by-continuity-and-opposite-signs",
    title: "Locate a zero using continuity and opposite signs",
    lessons: ["2.2"],
    make: (i) => {
      const a = i + 1;
      return q(
        `A polynomial has values f(${a}) = −${a + 1}, f(${a + 1}) = −1 and f(${a + 2}) = ${a + 3}. Find the shortest interval between consecutive readings that must contain a zero.`,
        [
          ["Left endpoint", a + 1],
          ["Right endpoint", a + 2],
          choice(
            "Reason",
            "Continuity and a change of sign",
            "A negative first value",
            "The outputs are integers",
          ),
          yes("Do the data prove exactly one zero?", false),
        ],
        "A polynomial cannot jump across zero. It can cross more than once.",
      );
    },
  },
  {
    id: "math.us-hs.skill.divide-a-polynomial-by-a-monomial",
    prerequisiteTarget: 978,
    title: "Divide a polynomial by a monomial",
    lessons: ["2.4"],
    make: (i) => {
      const k = i + 2;
      return q(
        `Simplify (${3 * k}x⁴ − ${5 * k}x³ + ${k * k}x²)/(${k}x²). Give the coefficients and exponents in descending powers and retain the original restriction.`,
        [
          ["Leading coefficient", 3],
          ["Leading exponent", 2],
          ["Next coefficient", -5],
          ["Next exponent", 1],
          ["Constant", k],
          ["Excluded input", 0],
        ],
        "Divide each coefficient by the denominator coefficient. Subtract exponents and keep the original exclusion.",
      );
    },
  },
  {
    id: "math.us-hs.skill.compute-a-probability-from-a-binomial-expansion",
    title: "Compute a probability from a binomial expansion",
    lessons: ["2.5"],
    make: (i) => {
      const n = 4 + i,
        c = (n * (n - 1)) / 2;
      return q(
        `A fair coin is tossed independently ${n} times. Use (H + T)^${n} to find the probability of exactly two heads.`,
        [
          ["Power of T in the required term", n - 2],
          ["Coefficient of that term", c],
          ["Number of equally likely outcomes", 2 ** n],
          ["Probability", c / 2 ** n],
        ],
        "Choose two positions for heads. Divide the number of favorable sequences by the total.",
      );
    },
  },
  {
    id: "math.us-hs.skill.factor-sums-and-differences-of-cubes",
    title: "Factor sums and differences of cubes",
    lessons: ["3.2"],
    make: (i) => {
      const k = 2 + i,
        g = i + 2;
      return q(
        `Factor both ${g}x³ + ${g * k ** 3} and ${g}x³ − ${g * k ** 3}. After taking out the greatest common factor, use a monic linear factor and a monic quadratic factor.`,
        [
          ["Greatest common factor", g],
          ["Sum, linear factor constant", k],
          ["Sum, quadratic x coefficient", -k],
          ["Sum, quadratic constant", k * k],
          ["Difference, linear factor constant", -k],
          ["Difference, quadratic x coefficient", k],
          ["Difference, quadratic constant", k * k],
        ],
        "The linear factor takes the original sign. Reverse it in the middle term of the quadratic.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-a-polynomial-in-quadratic-form",
    prerequisiteTarget: 981,
    title: "Write a polynomial in quadratic form",
    lessons: ["3.2"],
    make: (i) => {
      const k = i + 2;
      return q(
        `Rewrite ${k}x^${2 * k} − ${k + 3}x^${k} + 7 as a quadratic in u. Choose a positive integer n so that u = xⁿ. Can the same substitution make a quadratic in u from x^${2 * k + 1} + x^${k} + 4?`,
        [
          ["n", k],
          ["Coefficient of u²", k],
          ["Coefficient of u", -k - 3],
          ["Constant", 7],
          yes("Is the second expression also a quadratic in u?", false),
        ],
        "The larger nonzero exponent must be twice the smaller one.",
      );
    },
  },
  {
    id: "math.us-hs.skill.apply-complex-conjugate-zeros-theorem",
    title: "Apply the Complex Conjugate Zeros Theorem",
    lessons: ["3.5"],
    make: (i) => {
      const a = i + 1,
        b = i + 2;
      return q(
        `A monic cubic with real coefficients has zeros ${a} + ${b}i and −3. Complete the factorization as (x + c)(x² + dx + e).`,
        [
          ["Missing zero, real part", a],
          ["Missing zero, imaginary coefficient", -b],
          ["c", 3],
          ["d", -2 * a],
          ["e", a * a + b * b],
        ],
        "A nonreal zero has a conjugate. Multiply the conjugate factors before using the real root.",
      );
    },
  },
  {
    id: "math.us-hs.skill.count-possible-zeros-with-descartes-rule-of-signs",
    prerequisiteTarget: 982,
    title: "Count possible zeros with Descartes’ Rule of Signs",
    lessons: ["3.5"],
    make: (i) => {
      const expression = ["x⁴ − 2x³ + 3x − 8", "x⁴ + 3x³ − 4x − 8", "x⁴ − 4x³ + 5x + 8"][i];
      const positive = [3, 1, 2][i],
        negative = [1, 3, 2][i];
      const counts = ["3 or 1", "2 or 0", "1 only"];
      const options = (label: string, n: number) =>
        choice(label, counts[3 - n], ...counts.filter((_, j) => j !== 3 - n));
      return q(
        "Use Descartes’ rule for f(x) = " +
          expression +
          ". Count multiplicities. Ignore missing terms.",
        [
          ["Changes for f(x)", positive],
          ["Changes for f(−x)", negative],
          options("Possible positive counts", positive),
          options("Possible negative counts", negative),
        ],
        "Change the signs of odd powers only. Reduce each count of sign changes by pairs.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-sums-differences-products-and-quotients-of-functions",
    prerequisiteTarget: 779,
    title: "Find sums, differences, products, and quotients of functions",
    lessons: ["4.1"],
    make: (i) => {
      const a = 2 + i,
        b = 5 + i;
      return q(
        `Let f(x) = x + ${a} and g(x) = x − ${b}. Find f + g, f − g, the product f · g and the quotient f/g. Give the domain of each.`,
        [
          ["Sum, x coefficient", 2],
          ["Sum, constant", a - b],
          ["Difference, constant", a + b],
          ["Product, x coefficient", a - b],
          ["Product, constant", -a * b],
          ["Quotient, numerator constant after x", a],
          ["Quotient, denominator constant after x", -b],
          ["Excluded quotient input", b],
          yes("Do the first three functions include all real inputs?", true),
        ],
        "Distribute the subtraction sign. Only the quotient excludes a zero of g.",
      );
    },
  },
  {
    id: "math.us-hs.skill.describe-domain-and-range-restrictions-in-terms-of-real-worl",
    title: "Describe domain and range restrictions in terms of real-world context",
    lessons: ["4.4"],
    make: (i) => {
      const a = 3 + i,
        b = 6 + i;
      return q(
        `A machine sells whole tickets for $${a} each. It has ${b} tickets left. Let x be the number sold from now and R the new revenue.`,
        [
          ["Smallest x", 0],
          ["Largest x", b],
          ["Smallest R", 0],
          ["Largest R", a * b],
          ["Step between possible revenues", a],
          yes("Can x take fractional values?", false),
        ],
        "Use the remaining stock to limit the inputs. Each whole ticket increases revenue by its price.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-domain-and-range-from-graphs-tables-equations-and-word",
    title: "Find domain and range from graphs, tables, equations, and word problems",
    lessons: ["4.4"],
    make: (i) => {
      const a = i + 2,
        b = a + 2;
      return q(
        `Compare the drawn parabola, the listed points (−2, ${a}), (0, 3), (1, ${b}), the rule y = √(x − ${a}), and a tank filled at 2 L/min for ${b} minutes from empty.`,
        [
          yes("Graph, all real inputs allowed?", true),
          ["Graph, minimum output", a],
          ["Listed points, least input", -2],
          ["Listed points, greatest output", b],
          yes("Do the listed points include x = −1?", false),
          ["Rule, least input", a],
          ["Rule, least output", 0],
          ["Tank, greatest time", b],
          ["Tank, greatest volume", 2 * b],
        ],
        "Use only listed pairs for a finite set. A square root requires a nonnegative input.",
        parabola(i, a, 1),
      );
    },
  },
  {
    id: "math.us-hs.skill.find-domain-and-range-of-a-square-root-function-algebraically",
    title: "Find the domain and range of a square root function algebraically",
    lessons: ["4.4"],
    make: (i) => {
      const h = i + 1,
        k = 4 + i,
        s = [1, -1, 1][i];
      return q(
        `Give the domain and range of y = ${s < 0 ? "−" : ""}√(x − ${h}) + ${k}.`,
        [
          ["Least allowed x", h],
          ["Output at that input", k],
          choice(
            "Range",
            s > 0 ? "y ≥ " + k : "y ≤ " + k,
            s > 0 ? "y ≤ " + k : "y ≥ " + k,
            "All outputs",
          ),
          yes("Is the endpoint included?", true),
        ],
        "Solve the radicand inequality. Use the sign in front of the square root to determine the range.",
      );
    },
  },
  {
    id: "math.us-hs.skill.add-subtract-and-multiply-radicals",
    prerequisiteTarget: 786,
    title: "Add, subtract, and multiply radicals",
    lessons: ["4.5"],
    make: (i) => {
      const a = i + 2,
        b = i + 4;
      return q(
        `Let A = √${2 * a * a} and B = √${2 * b * b}. Simplify A + B, A − B and AB.`,
        [
          ["Coefficient of √2 in A + B", a + b],
          ["Coefficient of √2 in A − B", a - b],
          ["Product AB", 2 * a * b],
        ],
        "Take the square factors outside each radical. Multiply both square roots in the product.",
      );
    },
  },
  {
    id: "math.us-hs.skill.analyze-expressions-and-functions-involving-the-natural-base",
    title: "Analyze expressions and functions involving the natural base \\e\\",
    lessons: ["5.3"],
    make: (i) => {
      const a = i + 2,
        k = [-2, 1, -3][i];
      return q(
        `For f(x) = ${a}e^(${k}x) + 1, analyze the graph and solve f(x) = ${a + 1}.`,
        [
          ["f(0)", a + 1],
          ["Horizontal asymptote, y", 1],
          choice("Behavior", k > 0 ? "Growth" : "Decay", k > 0 ? "Decay" : "Growth"),
          ["Solution, x", 0],
          yes("Can f equal 1?", false),
        ],
        "The exponential factor stays positive. Check the sign of the rate and evaluate e⁰.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-a-continuously-compounded-balance",
    prerequisiteTarget: 983,
    title: "Calculate a continuously compounded balance",
    lessons: ["5.3", "6.4"],
    make: (i) => {
      const p = 1000 + 250 * i,
        t = 2 + i,
        r = 3 + i;
      return q(
        `An account earns ${r}% a year with continuous compounding. Deposit $${p} for ${12 * t} months. Round only the final balance to cents.`,
        [
          ["Principal", p],
          ["Annual decimal rate", r / 100],
          ["Time in years", t],
          ["Exponent", (r * t) / 100],
          ["Balance in dollars", round(p * Math.exp((r * t) / 100))],
        ],
        "Express time in years before evaluating P times e raised to rt.",
      );
    },
  },
  {
    id: "math.us-hs.skill.convert-an-explicit-geometric-formula-to-a-recursive-formula",
    title: "Convert an explicit geometric formula to a recursive formula",
    lessons: ["5.4"],
    make: (i) => {
      const a = i + 4,
        r = [-2, 3, 0.5][i];
      return q(
        `Write a recursive definition for aₙ = ${a}(${r})^(n−1) starting at n = 1. Check it at n = 3.`,
        [
          ["First term", a],
          ["Factor multiplying the preceding term", r],
          ["First index to use the update", 2],
          ["Third term", a * r * r],
        ],
        "Compare adjacent terms. The update starts after the initial term.",
      );
    },
  },
  {
    id: "math.us-hs.skill.derive-the-finite-geometric-sum-formula",
    title: "Derive the finite geometric sum formula",
    lessons: ["5.4"],
    make: (i) => {
      const n = i + 4;
      return q(
        `Let S = a + ar + … + ar^${n - 1}. Derive the finite sum by subtracting rS from S. Then verify it for a = 2 and r = 1.`,
        [
          ["Number of terms", n],
          ["Largest exponent in rS", n],
          ["Number of matching terms that cancel", n - 1],
          choice(
            "Expression that remains on the right",
            `a − ar^${n}`,
            `a − ar^${n - 1}`,
            `a + ar^${n}`,
          ),
          choice("Factor dividing the result for r ≠ 1", "1 − r", "r − 1", "1 + r"),
          yes("Can you divide by this factor when r = 1?", false),
          ["Sum when a = 2 and r = 1", 2 * n],
        ],
        "Line up the equal powers. If the factor is zero, add the equal terms directly.",
      );
    },
  },
  {
    id: "math.us-hs.skill.extend-and-graph-a-geometric-sequence",
    title: "Extend and graph a geometric sequence",
    lessons: ["5.4"],
    make: (i) => {
      const a = 1 + i,
        r = [2, -2, 0.5][i],
        ys = Array.from({ length: 6 }, (_, j) => a * r ** j);
      return q(
        `The first two terms are ${a}, ${a * r}. Extend this geometric sequence and plot the first six terms by entering each height at its index. Use only the six indices.`,
        [
          ...ys.map((v, j): Field => [`Height at ${j + 1}`, v]),
          ["Common ratio", r],
          ["Least plotted output", Math.min(...ys)],
          ["Greatest plotted output", Math.max(...ys)],
          yes("Should the points be connected?", false),
        ],
        "Divide consecutive terms and multiply by that ratio. Indices are whole numbers.",
        graphInputs([1, 2, 3, 4, 5, 6], ys, "Each point represents one term."),
      );
    },
  },
  {
    id: "math.us-hs.skill.find-all-real-common-ratios-and-intermediate-geometric-terms",
    title: "Find all real common ratios and intermediate geometric terms",
    lessons: ["5.4"],
    make: (i) => {
      const a = i + 1,
        b = 2 + i;
      return q(
        `A real geometric sequence has first term ${a} and third term ${a * b * b}. Find all possible ratios and middle terms.`,
        [
          ["Number of steps between the terms", 2],
          ["Square of the ratio", b * b],
          ["Negative ratio", -b],
          ["Positive ratio", b],
          ["Middle term for negative ratio", -a * b],
          ["Middle term for positive ratio", a * b],
        ],
        "Two equal multiplications give a square. Both signs can produce the same third term.",
      );
    },
  },
  {
    id: "math.us-hs.skill.recover-the-first-term-from-a-finite-geometric-sum",
    title: "Recover the first term from a finite geometric sum",
    lessons: ["5.4"],
    make: (i) => {
      const a = 4 + i,
        r = [2, 1, -2][i],
        m = 1 + r + r * r;
      return q(
        `The sum of the first three terms of a geometric sequence is ${a * m}. Its common ratio is ${r}. Recover the first term.`,
        [
          ["Coefficient of the first term in the sum", m],
          ["First term", a],
          ["Third term", a * r * r],
          yes("Would a zero sum determine the first term for two terms with ratio −1?", false),
        ],
        "Factor out the initial term. Test whether the remaining factor is zero before dividing.",
      );
    },
  },
  {
    id: "math.us-hs.skill.sum-a-geometric-series-from-a-later-index",
    prerequisiteTarget: 987,
    title: "Sum a geometric series from a later index",
    lessons: ["5.4"],
    make: (i) => {
      const n = 2 + i,
        t = 2 ** (n - 1);
      return q(
        `For aₖ = 2^(k−1), sum the terms from k = ${n} through k = ${n + 3}. Then remove the first included term.`,
        [
          ["First included term", t],
          ["Number of included terms", 4],
          ["Sum", 15 * t],
          ["Sum with the first included term removed", 14 * t],
        ],
        "Count both endpoints. The initial value for this sum can differ from a₁.",
      );
    },
  },
  {
    id: "math.us-hs.skill.compare-regression-fits-on-the-original-response-scale",
    title: "Compare regression fits on the original response scale",
    lessons: ["5.5"],
    make: (i) => {
      const a = 10 + i,
        b = 5 + 4 * i;
      return q(
        `Two regression models use the same observations. Repeated readings are separate measurements. On the original scale the total sum of squares is 100. Residual sums of squares are ${a} for A and ${b} for B. Model A also has R² = 0.99 on a log scale.`,
        [
          ["R² for A on original scale", 1 - a / 100],
          ["R² for B on original scale", 1 - b / 100],
          choice("Closer fit on the original scale", a < b ? "A" : "B", a < b ? "B" : "A", "Equal"),
          yes("Can the log-scale R² settle this comparison?", false),
          yes("Should repeated observations be discarded?", false),
        ],
        "Subtract the residual-to-total ratio from one. Compare values only on the same scale.",
      );
    },
  },
  {
    id: "math.us-hs.skill.construct-scatter-plots-from-paired-data",
    title: "Construct scatter plots from paired data",
    lessons: ["5.5", "6.4"],
    make: (i) => {
      const xs = [1, 2, 2, 4],
        ys = [
          [3, 1, 4, 6],
          [6, 5, 3, 2],
          [2, 5, 1, 3],
        ][i];
      return q(
        `Plot the data for four separate trips. The travel times are 1, 2, 2 and 4 hours. The distances in kilometers, in the same order, are ${ys.join(", ")}. Use hours on the horizontal axis.`,
        [
          ...ys.map((y, j): Field => [`Distance at hour ${xs[j]} (observation ${j + 1})`, y]),
          ["Number of points at hour 2", 2],
          yes("Should you connect the observations?", false),
        ],
        "Keep each distance with its own hour. Two inputs may coincide.",
        graphInputs(xs, ys, "A point represents one observation."),
      );
    },
  },
  {
    id: "math.us-hs.skill.distinguish-interpolation-from-extrapolation",
    title: "Distinguish interpolation from extrapolation",
    lessons: ["5.5", "6.4"],
    make: (i) => {
      const x = [3, 10, 0][i],
        other = [12, 4, -2][i];
      return q(
        `Observed temperatures range from 1 to 8 °C. Use a fitted rule at ${x} °C and at ${other} °C. The residuals show a strong curve.`,
        [
          choice(
            "Prediction at " + x + " °C",
            i === 0 ? "Interpolation" : "Extrapolation",
            i === 0 ? "Extrapolation" : "Interpolation",
          ),
          choice(
            "Prediction at " + other + " °C",
            i === 1 ? "Interpolation" : "Extrapolation",
            i === 1 ? "Extrapolation" : "Interpolation",
          ),
          yes("Does being inside the range guarantee a reliable linear prediction?", false),
        ],
        "Compare each input with the observed interval. Also check the residual pattern.",
      );
    },
  },
  {
    id: "math.us-hs.skill.source-objective-3-6",
    title:
      "Use regression equations to make predictions and interpret the coefficient of determination (R²)",
    lessons: ["5.5", "6.4"],
    make: (i) => {
      const m = 3 + i,
        r = 75 + 5 * i;
      return q(
        `A fitted sales rule is y = ${m}x + 12 with R² = ${r / 100}. The observed advertising spend x is from 1 to 10 hundreds of dollars. Predict sales for $500.`,
        [
          ["Input in hundreds", 5],
          ["Predicted sales", m * 5 + 12],
          ["Percent of variation in sales explained by this fit", r],
          yes("Does this prove advertising caused the sales?", false),
        ],
        "Convert the input units. R² describes explained variation in the fitted sample.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-logarithmic-expressions-in-exponential-form-and-write",
    title:
      "Write logarithmic expressions in exponential form and write exponential expressions in logarithmic form",
    lessons: ["6.1", "6.4"],
    make: (i) => {
      const b = i + 2,
        t = b ** 3;
      return q(
        `Rewrite log base ${b} of ${t} = 3 as A^B = C. Rewrite ${b}² = ${b * b} as log base D of E = F.`,
        [
          ["A", b],
          ["B", 3],
          ["C", t],
          ["D", b],
          ["E", b * b],
          ["F", 2],
        ],
        "The logarithm gives the exponent. Keep the original base.",
      );
    },
  },
  {
    id: "math.us-hs.skill.expand-and-condense-logarithmic-expressions",
    title: "Expand and condense logarithmic expressions",
    lessons: ["6.2", "6.4"],
    make: (i) => {
      const k = 2 + i;
      return q(
        `Use base 10 and positive x, y and z. Expand log((x^${k}) · y / z²). Then condense 3 log x − ${k} log y + log z as log(xᵃyᵇzᶜ).`,
        [
          ["Coefficient of log x", k],
          ["Coefficient of log y", 1],
          ["Coefficient of log z", -2],
          ["a", 3],
          ["b", -k],
          ["c", 1],
          yes("Does log(x + y) always equal log x + log y?", false),
        ],
        "Products add logarithms. A denominator contributes a negative coefficient.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-a-logarithmic-model-by-graph-intersection",
    title: "Solve a logarithmic model by graph intersection",
    lessons: ["6.3"],
    make: (i) => {
      const t = i + 2,
        k = 2 ** t;
      return q(
        `The model y = log₂(x) estimates downloads in thousands for x ≥ 1 days after release. The target is ${t * 1000} downloads. Locate the intersection of the model and the target line.`,
        [
          ["Target in thousands", t],
          ["Intersection x", k],
          ["Intersection y", t],
          ["Day the target is reached", k],
          yes("Does the model include day 0?", false),
        ],
        "Read the input where the two curves meet. Use the same units for both outputs.",
        {
          kind: "curve",
          points: samples(1, 18, 136, Math.log2),
          comparison: [
            [1, t],
            [18, t],
          ],
          description: `Logarithmic curve through (1, 0), (2, 1), (4, 2), (8, 3) and (16, 4). A horizontal line represents ${t} thousand downloads.`,
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.fit-a-natural-logarithmic-regression",
    title: "Fit a natural logarithmic regression to data",
    lessons: ["6.4"],
    make: (i) => {
      const a = 2 + i,
        b = 3 + i;
      return q(
        `Fit y = a + b ln x to the points (1, ${a}), (e, ${a + b}) and (e², ${a + 2 * b}). Plot their heights against ln x. Predict at x = e³.`,
        [
          ["Height at ln x = 0", a],
          ["Height at ln x = 1", a + b],
          ["Height at ln x = 2", a + 2 * b],
          ["Intercept a", a],
          ["Slope b", b],
          ["R²", 1],
          ["Prediction", a + 3 * b],
          yes("Is x = 0 allowed?", false),
          yes("Is this prediction an extrapolation?", true),
        ],
        "Transform the input with the natural logarithm. Check all three residuals before deciding the fit.",
        graphInputs([0, 1, 2], [a, a + b, a + 2 * b], "Horizontal inputs are natural logarithms."),
      );
    },
  },
  {
    id: "math.us-hs.skill.compare-exponential-models-at-a-strict-crossing",
    title: "Compare exponential models at a strict crossing",
    lessons: ["6.5"],
    make: (i) => {
      const k = i + 2;
      return q(
        `At time t ≥ 0, compare A(t) = 5 · 4^t with B(t) = ${5 * 2 ** k} · 2^t. Find when A is strictly larger.`,
        [
          ["Time of equality", k],
          choice("Times when A is larger", `t > ${k}`, `t ≥ ${k}`, `t < ${k}`),
          ["First whole time when A is larger", k + 1],
        ],
        "Divide both models by the positive factor 5 · 2^t. A strict comparison excludes equality.",
      );
    },
  },
  {
    id: "math.us-hs.skill.fit-a-continuous-exponential-rate",
    title: "Fit a continuous exponential rate",
    lessons: ["6.5"],
    make: (i) => {
      const t = 2 + i,
        r = [2, 0.5, 3][i];
      return q(
        `A quantity changes from 40 to ${40 * r} in ${t} hours. Use Q(t) = 40e^(kt). Report k per hour to four decimal places. Use the unrounded rate for the prediction.`,
        [
          ["Final to initial ratio", r],
          ["k", round(Math.log(r) / t, 4)],
          choice("Behavior", r < 1 ? "Decay" : "Growth", r < 1 ? "Growth" : "Decay"),
          ["Quantity after " + 2 * t + " hours", 40 * r * r],
        ],
        "Take the natural logarithm of the ratio and divide by the elapsed hours.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-excluded-inputs-from-original-denominators",
    title: "Find excluded inputs from original denominators",
    lessons: ["7.1", "7.2", "7.3", "7.4", "7.6"],
    make: (i) => {
      const a = i + 2,
        b = a + 2;
      return q(
        `For [(x − ${a})/(x + 1)] ÷ [(x − ${b})/(x − ${a})], find every input excluded before simplification.`,
        [
          ["Zero of the first denominator", -1],
          ["Zero of the second denominator", a],
          ["Additional zero of the divisor", b],
          yes("Does cancellation restore any excluded input?", false),
        ],
        "Check both original denominators. Also check where the entire divisor equals zero.",
      );
    },
  },
  {
    id: "math.us-hs.skill.distinguish-holes-from-vertical-asymptotes",
    title: "Distinguish holes from vertical asymptotes in rational functions",
    lessons: ["7.4"],
    make: (i) => {
      const a = i + 2,
        b = a + 1;
      return q(
        `Analyze (x − ${a})(x + 2)/[(x − ${a})(x + ${b})]. Distinguish the two excluded inputs.`,
        [
          ["Hole, x", a],
          ["Hole, y", (a + 2) / (a + b)],
          ["Vertical asymptote, x", -b],
          choice(
            "Reason for the hole",
            "The entire factor cancels",
            "A factor remains in the denominator",
            "The numerator alone vanishes",
          ),
        ],
        "Evaluate the reduced function at the canceled zero. A remaining denominator zero gives a pole.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-slant-asymptotes-by-long-division",
    prerequisiteTarget: 819,
    title: "Find slant asymptotes using polynomial long division",
    lessons: ["7.4"],
    make: (i) => {
      const k = 2 + i;
      return q(
        `Divide (x² + ${k + 2}x + ${2 * k + 1}) by x + 2. Write the result as mx + b + r/(x + 2) and find the slant asymptote.`,
        [
          ["m", 1],
          ["b", k],
          ["Remainder r", 1],
          ["Slant line height at x = 3", 3 + k],
          ["Limit of the remainder term as x increases without bound", 0],
        ],
        "Divide the leading terms and subtract each product. The remainder fraction approaches zero.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-vertical-asymptotes-by-factoring",
    title: "Identify vertical asymptotes by factoring and canceling",
    lessons: ["7.4"],
    make: (i) => {
      const k = i + 2;
      return q(
        `Find the vertical asymptotes of (x − ${k})/[(x² − ${k * k})(x − ${k})]. Factor and cancel first.`,
        [
          ["Copies of x − " + k + " left in the denominator", 1],
          ["Left asymptote, x", -k],
          ["Right asymptote, x", k],
          yes("Is there a hole at the positive critical input?", false),
        ],
        "Count repeated factors. A canceled copy alone does not create a hole.",
      );
    },
  },
  {
    id: "math.us-hs.skill.locate-holes-in-a-rational-graph",
    title: "Locate holes in a rational graph",
    lessons: ["7.4"],
    make: (i) => {
      const a = 2 + i;
      return q(
        `Locate every hole of (x² − ${a * a})(x + 1)/(x² − ${a * a}).`,
        [
          ["Left hole, x", -a],
          ["Left hole, y", 1 - a],
          ["Right hole, x", a],
          ["Right hole, y", 1 + a],
          ["Number of vertical asymptotes", 0],
        ],
        "Factor the difference of squares. Evaluate the remaining rule at both excluded inputs.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-and-solve-combined-variation",
    title: "Identify and solve combined variation problems",
    lessons: ["7.5"],
    make: (i) => {
      const k = 2 + i;
      return q(
        `The quantity y varies jointly with x and z² and inversely with w. When x = 3, z = 2 and w = 4, y = ${3 * k}. Predict y for x = −2, z = 3 and w = 6.`,
        [
          choice("Rule", "kx z²/w", "kx z/w²", "kw/(x z²)"),
          ["k", k],
          ["Prediction", -3 * k],
          yes("Is w = 0 allowed?", false),
        ],
        "Multiply by both direct factors and divide by the inverse factor before solving for k.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-and-solve-direct-variation",
    title: "Identify and solve direct variation problems",
    lessons: ["7.5"],
    make: (i) => {
      const k = [-2, 3, -4][i];
      return q(
        `Choose direct or inverse variation from (2, ${2 * k}) and (5, ${5 * k}). Predict y for x = −3.`,
        [choice("Variation", "Direct", "Inverse"), ["Constant", k], ["Prediction", -3 * k]],
        "Compare both output-to-input ratios and both products.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-and-solve-inverse-variation",
    title: "Identify and solve inverse variation problems",
    lessons: ["7.5"],
    make: (i) => {
      const k = 12 + 6 * i;
      return q(
        `Choose direct or inverse variation from (2, ${k / 2}) and (3, ${k / 3}). Find x when y = 6.`,
        [
          choice("Variation", "Inverse", "Direct"),
          ["Constant", k],
          ["Required x", k / 6],
          yes("Can x be zero?", false),
        ],
        "Check whether the products or the ratios stay constant.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-and-solve-joint-variation",
    title: "Identify and solve joint variation problems",
    lessons: ["7.5"],
    make: (i) => {
      const k = 2 + i;
      return q(
        `Suppose y varies jointly with x and z. At x = 2 and z = 5, y = ${10 * k}. Find y when x = −3 and z = 4.`,
        [choice("Rule", "kxz", "kx/z", "k/(xz)"), ["Constant", k], ["Prediction", -12 * k]],
        "Divide the known output by the product of the two inputs. Retain the negative sign.",
      );
    },
  },
  {
    id: "math.us-hs.skill.recognize-and-solve-direct-and-joint-variation-equations",
    title: "Recognize and solve direct and joint variation equations",
    lessons: ["7.5"],
    make: (i) => {
      const k = 3 + i;
      return q(
        `A cable costs $${2 * k} for 2 meters at a fixed price per meter. A panel costs $${6 * (k + 1)} for 2 by 3 meters at a fixed price per square meter. Classify both cost rules and find the new costs.`,
        [
          choice("Cable", "Direct", "Joint", "Inverse"),
          ["Cable price per meter", k],
          ["Cost of 7 meters", 7 * k],
          choice(
            "Panel in terms of length and width",
            "Joint",
            "Direct in length alone",
            "Inverse",
          ),
          ["Panel price per square meter", k + 1],
          ["Cost of a 4 by 5 panel", 20 * (k + 1)],
        ],
        "One cost depends on length. The other depends on the product of two dimensions.",
      );
    },
  },
  {
    id: "math.us-hs.skill.recognize-and-solve-inverse-and-combined-variation-equations",
    title: "Recognize and solve inverse and combined variation equations",
    lessons: ["7.5"],
    make: (i) => {
      const k = i + 4;
      return q(
        `Two identical pumps drain a fixed pool in ${k} hours. Each pump operates at a constant rate. Two pumps drain 6 tanks of equal volume in ${3 * k} hours. Compare the time rules.`,
        [
          choice("Time for the fixed pool versus pump count", "Inverse", "Direct"),
          ["Pump hours for the fixed pool", 2 * k],
          ["Hours with 4 pumps on the fixed pool", k / 2],
          choice("Time for V tanks with n pumps", "kV/n", "kn/V", "kVn"),
          ["k in the tank rule", k],
          ["Hours for 8 tanks with 4 pumps", 2 * k],
        ],
        "For a fixed job, the product of time and pump count stays constant. Scale the work by volume.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-a-rational-inequality-by-graph-comparison",
    title: "Solve a rational inequality by comparing graphs",
    lessons: ["7.6"],
    make: (i) => {
      const a = i + 1;
      return q(
        `Use the graph to solve ${a}/x ≥ 1. Identify the excluded input and the intersection.`,
        [
          ["Excluded x", 0],
          ["Intersection x", a],
          yes("Is the left branch above the line?", false),
          choice("Solution", `(0, ${a}]`, `[0, ${a}]`, `[${a}, ∞)`, `(−∞, 0)`),
        ],
        "Read where the reciprocal curve is at least as high as the horizontal line.",
        reciprocal(a),
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-rational-equations-by-graphing",
    title: "Solve rational equations by graphing",
    lessons: ["7.6"],
    make: (i) => {
      const k = 2 + i;
      return q(
        `Use the graph to solve ${k}/x = 1. Find the intersection and test it in the original equation.`,
        [
          ["Intersection x", k],
          ["Intersection y", 1],
          ["Forbidden x", 0],
          ["Number of solutions", 1],
        ],
        "Read the common point of both graphs. Do not count a vertical asymptote as a crossing.",
        reciprocal(k),
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-rational-inequalities-by-sign-chart",
    prerequisiteTarget: 880,
    title: "Solve rational inequalities using sign charts",
    lessons: ["7.6"],
    make: (i) => {
      const h = i + 1,
        k = h + 3;
      return q(
        `Use a sign chart to solve (x − ${h})/(x − ${k}) ≤ 0.`,
        [
          ["Numerator zero", h],
          ["Denominator zero", k],
          sign("Left interval", 1),
          sign("Middle interval", -1),
          sign("Right interval", 1),
          choice("Solution", `[${h}, ${k})`, `[${h}, ${k}]`, `(${h}, ${k}]`, `(−∞, ${h}]`),
        ],
        "Test one value in each interval. Never include a denominator zero.",
      );
    },
  },
  {
    id: "math.us-hs.skill.classify-sampling-methods-and-identify-bias-in-samples-and-s",
    prerequisiteTarget: 825,
    title: "Classify sampling methods and identify bias in samples and survey questions",
    lessons: ["8.1"],
    make: (i) => {
      const cases = [
        [
          "A student surveys the first 20 people at the sports club entrance to learn about the whole school.",
          "Convenience",
          "Nonmembers may be missed",
        ],
        [
          "A public link invites students to volunteer for a school survey.",
          "Voluntary response",
          "Strong opinions may dominate",
        ],
        [
          "Every tenth name after a random start is selected from the full roster.",
          "Systematic",
          "A repeating roster pattern may bias the sample",
        ],
      ];
      const [prompt, method, bias] = cases[i];
      return q(
        prompt,
        [
          choice("Sampling method", method, ...cases.filter((_, j) => j !== i).map((x) => x[1])),
          choice("Risk", bias, ...cases.filter((_, j) => j !== i).map((x) => x[2])),
          yes("Is “Why do you love sports?” neutral?", false),
        ],
        "Identify who can participate and who chooses the participants. Check the wording for an assumed answer.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-a-systematic-sample",
    title: "Identify a systematic sample",
    lessons: ["8.1"],
    make: (i) => {
      const k = 3 + i;
      return q(
        `A researcher numbers ${k * 30} households from 1. A random start selects household 2. Each next household number is ${k} greater than the previous one.`,
        [
          choice("Method", "Systematic", "Simple random", "Convenience"),
          ["Population size", 30 * k],
          ["Sample size", 30],
          ["Third selected household", 2 + 2 * k],
          yes("Does this guarantee a representative sample?", false),
        ],
        "Count the fixed gap from the initial household. A regular pattern in the population can affect the result.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-the-intended-population-for-a-survey",
    title: "Identify the intended population for a survey",
    lessons: ["8.1"],
    make: (i) => {
      const place = ["school", "town", "district"][i],
        n = 600 + 100 * i;
      return q(
        `Leaders want the views of all ${n} residents of a ${place} community. They invite 80 library users. Only 52 answer.`,
        [
          ["Intended population size", n],
          ["Number of respondents", 52],
          choice(
            "Who belongs in the population?",
            "All residents",
            "Only invited users",
            "Only respondents",
          ),
          yes("Does this selection cover people who do not visit the library?", false),
        ],
        "Use the stated research goal to identify the group the leaders want to describe.",
      );
    },
  },
  {
    id: "math.us-hs.skill.plan-a-sample-survey-with-unbiased-questions",
    title: "Plan a sample survey with unbiased questions",
    lessons: ["8.1"],
    make: (i) => {
      const topic = ["lunch service", "bus service", "library hours"][i];
      return q(
        `Plan a survey of all students about satisfaction with ${topic}. Choose the objective, sample and wording.`,
        [
          choice(
            "Objective",
            `Estimate student satisfaction with ${topic}`,
            "Prove the service is excellent",
            "Count staff opinions",
          ),
          choice(
            "Sampling plan",
            "Randomly select from the full student roster",
            "Ask only volunteers",
            "Ask only daily users",
          ),
          choice(
            "Question",
            `How satisfied or dissatisfied are you with ${topic}?`,
            `Why is ${topic} excellent?`,
            "Should the service and its cost change?",
          ),
          choice(
            "How to include nonusers",
            "Offer a separate option for no experience",
            "Count them as dissatisfied",
            "Delete them from the population",
          ),
        ],
        "Match the sample to the target population. Avoid leading wording and combined questions.",
      );
    },
  },
  {
    id: "math.us-hs.skill.compare-theoretical-and-experimental-probabilities",
    title: "Compare theoretical and experimental probabilities",
    lessons: ["8.2"],
    make: (i) => {
      const n = [14, 22, 18][i];
      return q(
        `A fair six-sided die shows a six ${n} times in 120 independent rolls. Compare theory with the observed results.`,
        [
          ["Theoretical probability", 1 / 6],
          ["Observed relative frequency", n / 120],
          ["Observed minus theoretical probability", (n - 20) / 120],
          yes("Does a difference by itself prove the die is unfair?", false),
        ],
        "Use the sample size in the observed fraction. Random variation is expected.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-probabilities-of-independent-and-dependent-events",
    title: "Find probabilities of independent and dependent events",
    lessons: ["8.2"],
    make: (i) => {
      const r = i + 3,
        n = r + 4;
      return q(
        `A bag has ${r} red and 4 blue balls. Draw one ball at random twice. Compare the chances of two reds with and without replacement.`,
        [
          ["First red", r / n],
          ["Second red given the first red, without replacement", (r - 1) / (n - 1)],
          ["Both red without replacement", (r * (r - 1)) / (n * (n - 1))],
          ["Both red with replacement", (r / n) ** 2],
          yes("Are draws independent without replacement?", false),
        ],
        "For the second draw without replacement, reduce both the red count and total count.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-standard-deviation-under-a-stated-divisor-convention",
    title: "Calculate standard deviation under a stated divisor convention",
    lessons: ["8.3"],
    make: (i) => {
      const a = i + 3,
        d = i === 1 ? 2 : 3;
      return q(
        `Use the ${i === 1 ? "sample" : "population"} standard deviation for ${a - 2}, ${a}, ${a + 2}. Round the final result to three decimal places.`,
        [
          ["Mean", a],
          ["Sum of squared differences", 8],
          ["Divisor", d],
          ["Standard deviation", round(Math.sqrt(8 / d), 3)],
        ],
        "Square each difference from the mean. Use n for a population or n − 1 for a sample.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-the-arithmetic-mean-of-a-data-set",
    title: "Calculate the arithmetic mean of a data set",
    lessons: ["8.3"],
    make: (i) => {
      const a = i + 3;
      return q(
        `Find the mean for ${a}, ${a}, ${a + 2}, ${a + 4}. Keep repeated data.`,
        [
          ["Sum", 4 * a + 6],
          ["Number of observations", 4],
          ["Mean", a + 1.5],
        ],
        "Add each observation once. Divide by the total count.",
      );
    },
  },
  {
    id: "math.us-hs.skill.compare-distribution-centers-using-given-evidence",
    title: "Compare distribution centers using given evidence",
    lessons: ["8.3"],
    make: (i) => {
      const a = 20 + i,
        b = [25, 18, 22][i];
      return q(
        `Team A has a median time of ${a} seconds. Team B has a median of ${b} seconds. Both have an interquartile range of 4 seconds. Compare the centers.`,
        [
          choice(
            "Lower median",
            a < b ? "A" : a > b ? "B" : "Equal",
            ...["A", "B", "Equal"].filter((x) => x !== (a < b ? "A" : a > b ? "B" : "Equal")),
          ),
          ["Absolute median difference in seconds", Math.abs(a - b)],
          yes("Does the interquartile range measure center?", false),
        ],
        "Use the median values for location. Compare spread separately.",
      );
    },
  },
  {
    id: "math.us-hs.skill.compare-distribution-spreads-using-given-evidence",
    title: "Compare distribution spreads using given evidence",
    lessons: ["8.3"],
    make: (i) => {
      const a = 2 + i,
        b = [5, 2, 6][i];
      return q(
        `Two machines have the same mean output. Standard deviations are ${a} grams for A and ${b} grams for B. Compare consistency.`,
        [
          choice("More consistent machine", a < b ? "A" : "B", a < b ? "B" : "A", "Equal"),
          ["Difference in standard deviations (g)", Math.abs(a - b)],
          yes("Do equal means require equal spread?", false),
        ],
        "A smaller standard deviation indicates less variation around the mean.",
      );
    },
  },
  {
    id: "math.us-hs.skill.interpret-standard-deviation-in-context",
    title: "Interpret standard deviation in context",
    lessons: ["8.3"],
    make: (i) => {
      const a = 10 + i,
        d = 2 + i;
      return q(
        `A trip has mean duration ${a} minutes and standard deviation ${d} minutes. Interpret the spread.`,
        [
          ["One standard deviation below the mean", a - d],
          ["One standard deviation above the mean", a + d],
          choice("Unit of standard deviation", "Minutes", "Minutes squared", "Trips"),
          yes("Must every trip fall within this interval?", false),
        ],
        "Standard deviation describes distance from the mean in the original units. It gives no fixed bound.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-a-signed-z-score",
    title: "Calculate a signed z-score",
    lessons: ["8.4"],
    make: (i) => {
      const x = [38, 66, 46][i];
      return q(
        `A measured value is ${x}. The mean is 50 and the standard deviation is 8. Find the signed standard score.`,
        [
          ["Signed difference", x - 50],
          ["z", (x - 50) / 8],
          choice(
            "Position relative to the mean",
            x > 50 ? "Above" : "Below",
            x > 50 ? "Below" : "Above",
            "At the mean",
          ),
        ],
        "Subtract the mean before dividing by standard deviation. Keep the sign.",
      );
    },
  },
  {
    id: "math.us-hs.skill.classify-a-random-variable",
    title: "Classify a random variable",
    lessons: ["8.4"],
    make: (i) => {
      const label = ["number of visitors", "waiting time in minutes", "number of packages"][i];
      return q(
        `A researcher records the ${label} during one hour. Classify the variable before any rounding.`,
        [
          choice(
            "Quantity",
            label,
            ...["number of visitors", "waiting time in minutes", "number of packages"].filter(
              (x) => x !== label,
            ),
          ),
          choice("Type", i === 1 ? "Continuous" : "Discrete", i === 1 ? "Discrete" : "Continuous"),
          yes("Can a value of 2.5 occur?", i === 1),
        ],
        "Counts take whole values. A duration can include part of a minute.",
      );
    },
  },
  {
    id: "math.us-hs.skill.classify-variables-and-analyze-probability-distributions-to",
    title: "Classify random variables and analyze probability distributions",
    lessons: ["8.4"],
    make: (i) => {
      const a = 2 + i;
      return q(
        `During 10 observations, a counter reads 0 on ${a} occasions, 1 on ${8 - a} occasions and 2 on 2 occasions. Build an empirical probability distribution.`,
        [
          choice("Type", "Discrete", "Continuous"),
          ["P(0)", a / 10],
          ["P(1)", (8 - a) / 10],
          ["P(2)", 0.2],
          ["P(at least 1)", 1 - a / 10],
          ["Mean count", (12 - a) / 10],
        ],
        "Divide each frequency by 10. Weight each count by its probability to find the mean.",
      );
    },
  },
  {
    id: "math.us-hs.skill.describe-distribution-shape-from-a-histogram",
    title: "Describe distribution shape from a histogram",
    lessons: ["8.4"],
    make: (i) => {
      const counts = [
          [1, 3, 6, 3, 1],
          [7, 4, 2, 1, 1],
          [1, 1, 2, 4, 7],
        ][i],
        shapes = ["Symmetric", "Longer right tail", "Longer left tail"];
      return q(
        `Describe histogram ${i + 1}. The bins have equal width and run from 1 to 5 in order.`,
        [
          ["Most frequent bin", counts.indexOf(Math.max(...counts)) + 1],
          ["Number of observations", counts.reduce((a, b) => a + b)],
          choice("Shape", shapes[i], ...shapes.filter((_, j) => j !== i)),
        ],
        "Use the bar heights for frequencies. The longer tail determines the direction of skew.",
        {
          kind: "histogram",
          points: counts.map((v, j) => [j + 1, v]),
          description: "Bin counts from left to right are " + counts.join(", ") + ". ",
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.read-areas-from-a-cumulative-normal-table",
    title: "Read areas from a cumulative normal table",
    lessons: ["8.4"],
    make: (i) => {
      const z = [0.5, 1, 1.5][i],
        p = [0.6915, 0.8413, 0.9332][i];
      return q(
        `A left cumulative normal table gives Φ(−${z}) = ${round(1 - p, 4)} and Φ(${z}) = ${p}. Use those table entries.`,
        [
          ["Area to the right of " + z, round(1 - p, 4)],
          ["Area between the two z-scores", round(2 * p - 1, 4)],
          ["Area in the two outer tails", round(2 * (1 - p), 4)],
        ],
        "Subtract cumulative areas for the interval. Use a complement for a right tail.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-the-margin-of-error-for-a-population-mean",
    title: "Calculate the margin of error for a population mean",
    lessons: ["8.5"],
    make: (i) => {
      const k = 5 + i,
        s = k * (i + 2);
      return q(
        `A random sample of ${k * k} independent observations comes from a normal population with known standard deviation ${s}. The sample mean is 50. Use critical value 1.96 for a 95% interval.`,
        [
          ["Standard error", s / k],
          ["Margin of error", (1.96 * s) / k],
          ["Lower bound", 50 - (1.96 * s) / k],
          ["Upper bound", 50 + (1.96 * s) / k],
          yes("Could this calculation correct selection bias?", false),
        ],
        "Divide the population standard deviation by the square root of the sample size. Multiply by the critical value.",
      );
    },
  },
  {
    id: "math.us-hs.skill.check-the-counts-behind-a-proportion-interval",
    title: "Check the counts behind a proportion interval",
    lessons: ["8.5"],
    make: (i) => {
      const p = [0.08, 0.45, 0.725][i];
      return q(
        `An interval centered on the sample proportion from 100 trials has exact bounds ${round(p - 0.05, 3)} and ${round(p + 0.05, 3)}. The method requires integer counts with at least 10 successes and 10 failures.`,
        [
          ["Center", p],
          ["Implied success count", p * 100],
          ["Implied failure count", 100 - p * 100],
          yes("Are both counts possible integers?", i !== 2),
          yes("Are all requirements met?", i === 1),
        ],
        "Use the midpoint as the estimated proportion. Test whether the implied counts are whole numbers before checking their size.",
      );
    },
  },
  {
    id: "math.us-hs.skill.convert-between-degree-and-radian-measures-and-find-arc-leng",
    title: "Convert between degrees and radians and find arc length",
    lessons: ["9.1"],
    make: (i) => {
      const d = [60, 90, 120][i],
        r = 6 + i;
      return q(
        `A circle has radius ${r} cm and a central angle of ${d}°. Compute the arc length. Also convert ${i + 1}π/4 radians to degrees.`,
        [
          ["Angle in radians, coefficient of π", d / 180],
          ["Arc length in cm, coefficient of π", (r * d) / 180],
          ["Second angle in degrees", (i + 1) * 45],
        ],
        "Use π radians per half turn. Multiply the radian measure by the radius.",
      );
    },
  },
  {
    id: "math.us-hs.skill.convert-between-degrees-and-radians",
    title: "Convert angle measures between degrees and radians",
    lessons: ["9.1"],
    make: (i) => {
      const d = [-60, 135, 210][i],
        n = [3, -2, 5][i];
      return q(
        `Convert ${d}° to radians and ${n}π/6 radians to degrees. Retain signs.`,
        [
          ["First angle, coefficient of π", d / 180],
          ["Second angle in degrees", n * 30],
        ],
        "Use 180 degrees per π radians. Check the sign in both conversions.",
      );
    },
  },
  {
    id: "math.us-hs.skill.draw-a-directed-angle-in-standard-position",
    title: "Draw a directed angle in standard position",
    lessons: ["9.1"],
    make: (i) => {
      return directedAngle(i, false);
    },
  },
  {
    id: "math.us-hs.skill.draw-angles-in-standard-position-and-identify-coterminal-ang",
    title: "Draw angles in standard position and identify coterminal angles",
    lessons: ["9.1"],
    make: (i) => {
      return directedAngle(i, true);
    },
  },
  {
    id: "math.us-hs.skill.find-arc-length-from-radius-and-radian-measure",
    title: "Find arc length from radius and radian measure",
    lessons: ["9.1"],
    make: (i) => {
      const r = 5 + i,
        t = [-1.5, 0.8, 2.25][i];
      return q(
        `An arm of length ${r} meters rotates through ${t} radians. Find the distance moved by its tip along the circle.`,
        [
          ["Magnitude of the rotation in radians", Math.abs(t)],
          ["Travel distance in meters", r * Math.abs(t)],
          yes("Does reversing the direction change the distance?", false),
        ],
        "Use the radius times the absolute radian measure.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-positive-and-negative-coterminal-angles",
    title: "Find positive and negative coterminal angles",
    lessons: ["9.1"],
    make: (i) => {
      const a = [425, -410, 750][i],
        p = ((a % 360) + 360) % 360;
      return q(
        `Find two angles coterminal with ${a}°. Use one strictly between 0° and 360° and another strictly between −360° and 0°.`,
        [
          ["Positive angle in degrees", p],
          ["Negative angle in degrees", p - 360],
          ["Signed number of turns added to reach the positive angle", (p - a) / 360],
        ],
        "Add or subtract multiples of 360 degrees. Check both intervals.",
      );
    },
  },
  {
    id: "math.us-hs.skill.apply-reciprocal-and-quotient-identities-to-simplify-and-eva",
    title:
      "Apply reciprocal and quotient identities to simplify and evaluate trigonometric expressions",
    lessons: ["9.2"],
    make: (i) => {
      const a = [3, 5, 8][i],
        b = [4, 12, 15][i],
        h = [5, 13, 17][i];
      return q(
        `For acute θ with sin θ = ${a}/${h} and cos θ = ${b}/${h}, simplify sin θ · sec θ and evaluate it. Then find cot θ.`,
        [
          choice("Equivalent function", "tan θ", "cot θ", "csc θ"),
          ["Product", a / b],
          ["cot θ", b / a],
          ["csc θ", h / a],
        ],
        "Replace secant by the reciprocal of cosine. Use the quotient identities.",
      );
    },
  },
  {
    id: "math.us-hs.skill.evaluate-tangent-from-terminal-ray-coordinates",
    title: "Evaluate tangent from terminal ray coordinates",
    lessons: ["9.2", "9.3"],
    make: (i) => {
      const x = [-3, 5, -8][i],
        y = [4, -12, -15][i];
      return q(
        `The terminal ray passes through (${x}, ${y}). Evaluate its tangent. Compare with the tangent for a ray through (0, 5).`,
        [
          ["Tangent for the first ray", y / x],
          choice("Second tangent", "Undefined", "Zero", "One"),
          choice(
            "Reason",
            "Horizontal coordinate is zero",
            "Vertical coordinate is zero",
            "Radius is negative",
          ),
        ],
        "Divide the vertical coordinate by the horizontal coordinate. Check the denominator.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-a-reference-angle",
    title: "Find a reference angle",
    lessons: ["9.2"],
    make: (i) => {
      const a = [145, 215, 318][i],
        r = [35, 35, 42][i];
      return q(
        `Find the reference angle for ${a}°. Identify the quadrant and the closer half of the horizontal axis.`,
        [
          ["Quadrant number", i + 2],
          choice(
            "Nearer half-axis",
            i === 2 ? "Positive" : "Negative",
            i === 2 ? "Negative" : "Positive",
          ),
          ["Reference angle in degrees", r],
        ],
        "Find the acute distance to the closest multiple of 180 degrees.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-trigonometric-ratios-sine-cosine-tangent-for-acute-angl",
    title: "Find trigonometric ratios (sine, cosine, tangent) for acute angles in right triangles",
    lessons: ["9.2"],
    make: (i) => {
      const a = [3, 5, 8][i],
        b = [4, 12, 15][i],
        h = [5, 13, 17][i];
      return q(
        `In a right triangle the leg opposite θ is ${a} cm and the adjacent leg is ${b} cm. Find the three primary ratios.`,
        [
          ["Hypotenuse", h],
          ["sin θ", a / h],
          ["cos θ", b / h],
          ["tan θ", a / b],
        ],
        "Use the Pythagorean theorem first. Compare opposite and adjacent sides relative to θ.",
      );
    },
  },
  {
    id: "math.us-hs.skill.use-trigonometric-ratios-to-find-missing-side-lengths-and-an",
    title:
      "Use trigonometric ratios to find missing side lengths and angle measures; solve right triangles",
    lessons: ["9.2"],
    make: (i) => {
      const a = [30, 45, 60][i],
        h = 10 + i;
      return q(
        `A right triangle has hypotenuse ${h} cm and acute angle ${a}°. Give lengths to two decimal places.`,
        [
          ["Other acute angle in degrees", 90 - a],
          ["Leg opposite the given angle", round(h * Math.sin((a * Math.PI) / 180))],
          ["Adjacent leg", round(h * Math.cos((a * Math.PI) / 180))],
        ],
        "Use sine for the opposite leg and cosine for the adjacent leg. The acute angles add to 90 degrees.",
      );
    },
  },
  {
    id: "math.us-hs.skill.analyze-periodic-phenomena-and-periodic-functions",
    title: "Analyze periodic phenomena and evaluate periodic functions",
    lessons: ["9.3"],
    make: (i) => {
      const p = 4 * (i + 1),
        a = 3 + i;
      return q(
        `The wave repeats. Read its smallest period and extend the pattern to time ${2 * p + p / 4}.`,
        [
          ["Period", p],
          ["Output at that time", 0],
          ["Next peak time after the last displayed peak", 3 * p],
          ["Peak output", a],
        ],
        "Find the distance between successive peaks. Subtract whole periods from the requested time.",
        wave(a, p),
      );
    },
  },
  {
    id: "math.us-hs.skill.evaluate-sine-cosine-and-tangent-using-the-unit-circle",
    title: "Evaluate sine, cosine, and tangent using the unit circle",
    lessons: ["9.3"],
    make: (i) => {
      const s = [1, 1, -1][i],
        c = [1, -1, -1][i],
        n = [1, 3, 5][i];
      return q(
        `At θ = ${n}π/4 on the unit circle, give the exact sine, cosine and tangent. For sine and cosine give the coefficient multiplying √2.`,
        [
          ["Sine coefficient", s / 2],
          ["Cosine coefficient", c / 2],
          ["Tangent", s / c],
        ],
        "Read sine from y and cosine from x. The signs depend on the quadrant.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-exact-trigonometric-values-at-special-angles",
    prerequisiteTarget: 913,
    title: "Find exact trigonometric values at special angles",
    lessons: ["9.3"],
    make: (i) => {
      const a = [120, 240, 300][i],
        s = [1, -1, -1][i],
        c = [-1, -1, 1][i];
      return q(
        `Find the exact trigonometric values at ${a}°. Enter only the requested coefficients.`,
        [
          ["Reference angle in degrees", 60],
          ["Sine, coefficient of √3", s / 2],
          ["Cosine", c / 2],
          ["Tangent, coefficient of √3", s / c],
        ],
        "Use the 30°–60°–90° triangle. Apply the signs for the terminal quadrant.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-values-of-trigonometric-functions-that-model-periodic-e",
    title: "Find values of trigonometric functions that model periodic events",
    lessons: ["9.3"],
    make: (i) => {
      const r = i + 2,
        t = [3, 6, 9][i];
      return q(
        `A seat has height h(t) = 8 + ${r}cos(πt/6) meters after t seconds. Evaluate the height at ${t} seconds and one cycle later.`,
        [
          ["Cosine value", [0, -1, 0][i]],
          ["Height in meters", 8 + (i === 1 ? -r : 0)],
          ["Time one cycle later", t + 12],
          ["Height then", 8 + (i === 1 ? -r : 0)],
        ],
        "Find the angle in radians. One full rotation adds 2π to the angle.",
      );
    },
  },
  {
    id: "math.us-hs.skill.read-a-period-from-consecutive-peaks-or-troughs",
    title: "Read a period from consecutive peaks or troughs",
    lessons: ["9.3"],
    make: (i) => {
      const p = 4 * (i + 1);
      return q(
        `Read consecutive troughs from the wave. Time is measured in seconds. Give the period for signal ${i + 1}.`,
        [
          ["First trough time", p / 2],
          ["Second trough time", 1.5 * p],
          ["Period in seconds", p],
        ],
        "Measure the horizontal gap between successive low points.",
        wave(2, p),
      );
    },
  },
  {
    id: "math.us-hs.skill.use-periodicity-to-evaluate-a-trigonometric-value",
    title: "Use periodicity to evaluate a trigonometric value",
    lessons: ["9.3"],
    make: (i) => {
      const a = [-600, 780, -300][i],
        r = [120, 60, 60][i];
      return q(
        `Reduce ${a}° to the interval [0°, 360°). Find its exact cosine.`,
        [
          ["Reduced angle", r],
          ["Whole turns added", (r - a) / 360],
          ["Cosine", i === 0 ? -0.5 : 0.5],
        ],
        "Remove full rotations. Use the reference angle and horizontal coordinate.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-amplitude-and-period-from-a-sinusoidal-rule",
    title: "Find amplitude and period from a sinusoidal rule",
    lessons: ["9.4"],
    make: (i) => {
      const a = 3 + i,
        b = 2 + i;
      return q(
        `For y = −${a}sin(${b}θ) + ${2 - i}, give the amplitude, period in degrees and number of cycles in 360°.`,
        [
          ["Amplitude", a],
          ["Period in degrees", 360 / b],
          ["Cycles", b],
        ],
        "Take the magnitude of the vertical factor. Divide a full turn by the input multiplier.",
      );
    },
  },
  {
    id: "math.us-hs.skill.identify-sinusoidal-function-parameters",
    title: "Identify sinusoidal function parameters from graphs and max-min data",
    lessons: ["9.4"],
    make: (i) => {
      const a = 2 + i,
        p = 4 * (i + 1);
      return q(
        `Read the sinusoid shown over ${2 * p} seconds. Find its amplitude, midline, period and frequency.`,
        [
          ["Amplitude", a],
          ["Midline, y", 0],
          ["Period in seconds", p],
          ["Cycles per second", 1 / p],
        ],
        "Take half the difference of the extreme outputs. Frequency is the reciprocal of the period.",
        wave(a, p),
      );
    },
  },
  {
    id: "math.us-hs.skill.interpret-sinusoidal-frequency-period-and-domain",
    title: "Interpret sinusoidal frequency, period and domain",
    lessons: ["9.4"],
    make: (i) => {
      const k = 2 + i;
      return q(
        `A pump runs for 24 seconds from t = 0. Its displacement is 3 sin(πt/${k}) cm. Use radians.`,
        [
          ["Angular frequency, coefficient of π per second", 1 / k],
          ["Period in seconds", 2 * k],
          ["Frequency in cycles per second", 1 / (2 * k)],
          ["Last valid time", 24],
          ["Cycles during operation", 12 / k],
          yes("Does this physical model apply at t = −1?", false),
        ],
        "A cycle advances the angle by 2π. Limit the domain to the operating time.",
      );
    },
  },
  {
    id: "math.us-hs.skill.write-and-graph-sinusoidal-function-transformations",
    title: "Write and graph sinusoidal function transformations",
    lessons: ["9.4"],
    make: (i) => {
      const a = 2 + i,
        p = 4 * (i + 1),
        m = 3 + i;
      const ys = [m + a, m, m - a, m, m + a];
      return q(
        `A sinusoid starts at time 0 at its maximum ${m + a}, reaches its minimum ${m - a} at t = ${p / 2}, then reaches its next maximum at t = ${p}. Plot one cycle and write y = A cos(Bπt) + D for positive A and B.`,
        [
          ...ys.map((y, j): Field => [`Height at ${(p * j) / 4}`, y]),
          ["A", a],
          ["B", 2 / p],
          ["D", m],
        ],
        "Use the midpoint and half the difference of the extreme heights. Move one quarter of the period per point.",
        graphInputs(
          ys.map((_, j) => (j * p) / 4),
          ys,
          "Plot five quarter-cycle points.",
          "wave",
        ),
      );
    },
  },
  {
    id: "math.us-hs.skill.analyze-reciprocal-trigonometric-functions",
    title: "Analyze secant, cosecant, and cotangent functions",
    lessons: ["9.5"],
    make: (i) => {
      const k = 1 + i;
      return q(
        `Compare sec(${k}x), csc(${k}x) and cot(${k}x) in degrees. Find the first strictly positive vertical asymptote of each. Then solve sec(${k}x) = 2 for the smallest positive x.`,
        [
          ["First secant pole", 90 / k],
          ["First cosecant pole", 180 / k],
          ["First cotangent pole", 180 / k],
          yes("Can secant have output 0.5?", false),
          ["Smallest solution", 60 / k],
        ],
        "Find zeros of the denominator. Rewrite the equation using cosine.",
      );
    },
  },
  {
    id: "math.us-hs.skill.analyze-the-tangent-function-and-its-transformations",
    title: "Analyze the tangent function and its transformations",
    lessons: ["9.5"],
    make: (i) => {
      const b = i + 2;
      return q(
        `For f(x) = ${i + 1} tan(${b}x) − 2 in degrees, find the period, value at zero and neighboring poles.`,
        [
          ["Period", 180 / b],
          ["f(0)", -2],
          ["Nearest negative pole", -90 / b],
          ["Nearest positive pole", 90 / b],
          yes("Is the shifted function odd?", false),
        ],
        "Tangent repeats every 180 degrees. Poles occur halfway between successive centers.",
      );
    },
  },
  {
    id: "math.us-hs.skill.model-distance-with-a-reciprocal-trigonometric-function",
    title: "Model distance with a reciprocal trigonometric function",
    lessons: ["9.5"],
    make: (i) => {
      const h = 5 + i;
      return q(
        `A straight ramp rises ${h} m. Its angle θ is measured from level ground. Write the ramp length as a function of θ for an acute incline. Evaluate it at 30°.`,
        [
          choice("Length", `${h} csc θ`, `${h} sec θ`, `${h} sin θ`),
          choice("Physical domain", "0° < θ < 90°", "0° ≤ θ ≤ 90°", "−90° < θ < 90°"),
          ["Length at 30°", 2 * h],
          choice(
            "Why exclude 0°?",
            "A level ramp cannot reach this rise",
            "The rise becomes infinite",
            "Cosine is zero",
          ),
        ],
        "The vertical rise is opposite θ. The length is the hypotenuse.",
      );
    },
  },
  {
    id: "math.us-hs.skill.model-periodic-contexts-with-sinusoidal-functions",
    title: "Model periodic contexts with sinusoidal functions",
    lessons: ["9.6"],
    make: (i) => {
      const r = 2 + i,
        p = 4 * (i + 2);
      return q(
        `A vertical wheel has radius ${r} m. Its lowest seat is 1 m above ground. It rotates at constant speed and completes one turn every ${p} seconds. A rider starts at the bottom. Model the height with h(t) = A cos(Bπt) + D and B positive.`,
        [
          ["Signed A", -r],
          ["B", 2 / p],
          ["D in meters", r + 1],
          ["Height at " + p / 2 + " seconds", 2 * r + 1],
          ["Seconds until first return to the bottom", p],
        ],
        "Locate the axle first. A negative cosine starts at the lowest point.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-all-solutions-of-a-basic-trigonometric-equation-on-an-interval",
    title: "Find every solution of a basic trigonometric equation on an interval",
    lessons: ["9.7"],
    make: (i) => {
      const k = 1 + i;
      return q(
        `Find every solution of sin(${k}x) = 0 for 0° ≤ x ≤ ${360 / k}°. Check both endpoints.`,
        [
          ["Number of solutions", 3],
          ["First angle", 0],
          ["Second angle", 180 / k],
          ["Third angle", 360 / k],
        ],
        "Sine vanishes at each multiple of 180 degrees. Divide by the input multiplier.",
      );
    },
  },
  {
    id: "math.us-hs.skill.solve-trigonometric-equations-on-specified-intervals",
    title: "Solve trigonometric equations and inequalities on specified intervals",
    lessons: ["9.7"],
    make: (i) => {
      const k = 1 + i;
      return q(
        `Solve cos(${k}x) = 1/2 on [0°, ${360 / k}°]. Use those boundaries to solve cos(${k}x) < 1/2 on the same interval.`,
        [
          ["First solution in degrees", 60 / k],
          ["Second solution in degrees", 300 / k],
          choice(
            "Where is the inequality true?",
            "Between the solutions",
            "Outside the solutions",
            "Throughout the domain",
          ),
          yes("Include either equality point in the inequality?", false),
        ],
        "Use both unit-circle angles with horizontal coordinate one half. Test a point in the middle interval.",
      );
    },
  },
];

function reciprocal(a: number): Chart {
  return {
    kind: "curve",
    points: [...samples(-4, -0.25, 75, (x) => a / x), ...samples(0.25, 4, 75, (x) => a / x)],
    comparison: [
      [-4, 1],
      [4, 1],
    ],
    description: `A reciprocal curve with vertical asymptote at x = 0 goes through (−${a}, −1) and (${a}, 1). The other graph is y = 1.`,
  };
}
function wave(a: number, p: number): Chart {
  return {
    kind: "curve",
    points: samples(0, 2 * p, 100, (t) => a * Math.cos((2 * Math.PI * t) / p)),
    description: `Peaks of height ${a} occur at 0, ${p} and ${2 * p}. Troughs of height −${a} occur at ${p / 2} and ${1.5 * p}.`,
  };
}
function directedAngle(i: number, pair: boolean) {
  const a = (pair ? [410, -495, 825] : [-420, 510, -765])[i];
  const r = ((a % 360) + 360) % 360;
  return q(
    `Construct a directed angle of ${a}° from the positive horizontal axis. Enter the direction, number of complete turns and final partial turn to draw it. Give the terminal direction measured counterclockwise from 0°.`,
    [
      choice(
        "Direction",
        a > 0 ? "Counterclockwise" : "Clockwise",
        a > 0 ? "Clockwise" : "Counterclockwise",
      ),
      ["Complete turns", Math.floor(Math.abs(a) / 360)],
      ["Partial turn in degrees (positive)", Math.abs(a) % 360],
      ["Terminal direction in [0°, 360°)", r],
      ...(pair ? [["Coterminal measure in (−360°, 0°)", r - 360] as Field] : []),
    ],
    "Follow the sign of the rotation. Each full turn leaves the terminal ray unchanged.",
    {
      kind: "angle",
      points: [],
      description: "Directed rotation from the positive horizontal axis.",
    },
  );
}

function problem(id: string, form: number) {
  if (!Number.isInteger(form) || form < 0 || form > 2) return;
  return im3SkillSets.find((set) => set.id === id)?.make(form);
}
export function publicProblem(id: string, form: number) {
  const item = problem(id, form);
  if (!item) return null;
  const { prompt, fields, chart } = item;
  return {
    prompt,
    fields: fields.map(([label, , options]) => ({ label, options })),
    chart:
      chart?.inputStart === undefined
        ? chart
        : { ...chart, points: chart.points.map(([x]): [number, number] => [x, 0]) },
  };
}
export function checkProblem(id: string, form: number, answers: string[]) {
  const item = problem(id, form);
  if (!item || answers.length !== item.fields.length || answers.some((a) => !a.trim())) return null;
  const correct = item.fields.map(([, key], index) => {
    const value = answers[index];
    if (typeof key === "string") return value === key;
    const n = numericAnswer(value);
    return n !== undefined && Math.abs(n - key) < 1e-9;
  });
  return { correct, hint: correct.every(Boolean) ? undefined : item.hint };
}
