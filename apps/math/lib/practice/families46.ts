import { q, choice, yes, samples, graphInputs, round, type Family } from "./im3-questions";

export const families46: Record<string, Family> = {
  "step-by-step-solver:function-operations": (i) => {
    const x = 2 + i,
      f = x * x + 1,
      g = x - 1;
    return {
      task: q(
        `Let f(x) = x² + 1 and g(x) = x − 1. Evaluate each function operation at x = ${x}. Find the input that makes the quotient undefined.`,
        [
          ["Sum", f + g],
          ["Difference f − g", f - g],
          ["Product", f * g],
          ["Quotient f/g", f / g],
          ["Excluded input for f/g", 1],
        ],
        "Evaluate both functions first. The divisor g(x) must be nonzero.",
      ),
      bridge: q(
        `For p(x) = x² − 2, evaluate p(−${x}). Then add 1 to the output.`,
        [
          ["Output", x * x - 2],
          ["Output plus 1", x * x - 1],
        ],
        "Square the entire negative input before you subtract 2.",
      ),
    };
  },
  "step-by-step-solver:function-compositions": (i) => {
    const x = 2 + i;
    return {
      task: q(
        `Let f(x) = 2x − 1 and g(x) = x² + 3. Evaluate both orders of composition at x = ${x}.`,
        [
          [`g(${x})`, x * x + 3],
          [`f(g(${x}))`, 2 * x * x + 5],
          [`g(f(${x}))`, (2 * x - 1) ** 2 + 3],
        ],
        "Start with the inner function. Use its full output as the input to the outer function.",
      ),
      bridge: q(
        `A machine adds 4 to ${x}. A second machine triples that result.`,
        [
          ["Output of the first machine", x + 4],
          ["Final output", 3 * (x + 4)],
        ],
        "Multiply the sum by 3. Put the sum in parentheses.",
      ),
    };
  },
  "step-by-step-solver:find-inverse-functions": (i) => {
    const a = 2 + i;
    return {
      task: q(
        `Find the inverse of f(x) = ${a}x + ${2 * a}. Write it as g(x) = (x + b)/d. Verify that f(g(x)) = mx + c is the identity.`,
        [
          ["b", -2 * a],
          ["d", a],
          ["m", 1],
          ["c", 0],
        ],
        "Undo the addition before the multiplication. Substitute the entire expression for g into f.",
      ),
      bridge: q(
        `Solve ${a}x + 5 = ${a * a + 5}. Give the value of ${a}x first.`,
        [
          [`${a}x`, a * a],
          ["x", a],
        ],
        "Subtract 5 from both sides. Then divide by the coefficient of x.",
      ),
    };
  },
  "graphing-explorer:inverse-functions": (i) => {
    const a = 1 + i;
    return {
      task: q(
        `Use the graph of f(x) = (x − 3)² + 1. Find where the dashed line y = ${a * a + 1} crosses it. Test whether the inverse is a function.`,
        [
          ["Smaller input", 3 - a],
          ["Larger input", 3 + a],
          yes("Is the inverse a function on the full range without a domain restriction?", false),
          yes("Does restricting f to x ≥ 3 give an inverse function?", true),
        ],
        "A horizontal line that meets the graph twice gives two inputs with the same output. Check each branch separately.",
        {
          kind: "curve",
          points: samples(0, 6, 60, (x) => (x - 3) ** 2 + 1),
          comparison: [
            [0, a * a + 1],
            [6, a * a + 1],
          ],
          description: `An upward parabola has its vertex at (3, 1). The horizontal line is at height ${a * a + 1}.`,
        },
      ),
      bridge: q(
        `Reverse the ordered pair (${a}, ${a + 5}) to get a point on the inverse relation.`,
        [
          ["New input", a + 5],
          ["New output", a],
        ],
        "The original output becomes the input of the inverse.",
      ),
    };
  },
  "step-by-step-solver:nth-roots-rational-exponents": (i) => {
    const a = 2 + i,
      n = a ** 3;
    return {
      task: q(
        `Evaluate two rational powers of ${n}. Use exact values.`,
        [
          [`${n}^(2/3)`, a * a],
          [`${n}^(−1/3)`, 1 / a],
        ],
        "Take the cube root first. A negative exponent gives the reciprocal of the corresponding positive power.",
      ),
      bridge: q(
        `Build the perfect cube of ${a + 1}. Start with its square.`,
        [
          ["Square", (a + 1) ** 2],
          ["Cube", (a + 1) ** 3],
        ],
        "Multiply the square by the original number once more.",
      ),
    };
  },
  "step-by-step-solver:radical-expressions": (i) => {
    const a = 2 + i;
    return {
      task: q(
        `Simplify 2√${3 * a * a} + √${12 * a * a} as k√3. Then multiply this simplified sum by √3.`,
        [
          ["Coefficient k", 4 * a],
          ["Product", 12 * a],
        ],
        "Extract perfect squares. Combine the coefficients of √3. Use √3 × √3 = 3.",
      ),
      bridge: q(
        `Write ${5 * a * a} as s × 5. Find s and its principal square root.`,
        [
          ["s", a * a],
          ["√s", a],
        ],
        "Divide by 5. Find the nonnegative number whose square equals that quotient.",
      ),
    };
  },
  "graphing-explorer:square-root-functions": (i) => {
    const h = 1 + i,
      k = 2 + i;
    return {
      task: q(
        `Plot three points for f(x) = √(x − ${h}) + ${k}. Enter the outputs. Identify the lower limits of the domain and range.`,
        [
          [`f(${h})`, k],
          [`f(${h + 1})`, k + 1],
          [`f(${h + 4})`, k + 2],
          ["Least input", h],
          ["Least output", k],
        ],
        "The expression inside the square root must be nonnegative. Start at the input that makes it zero.",
        graphInputs(
          [h, h + 1, h + 4],
          [k, k + 1, k + 2],
          "The points show the square root function at your three inputs.",
        ),
      ),
      bridge: q(
        `Find the least real x for which √(x − ${h + 3}) exists. Then evaluate the root there.`,
        [
          ["Least input", h + 3],
          ["Square root", 0],
        ],
        "Set the expression under the radical equal to zero.",
      ),
    };
  },
  "graphing-explorer:cube-root-functions": (i) => {
    const a = 1 + i;
    return {
      task: q(
        `Plot f(x) = ∛x + ${a} at the given inputs. Compare its real domain with the domain of g(x) = √x + ${a}.`,
        [
          ["f(−8)", a - 2],
          ["f(0)", a],
          ["f(8)", a + 2],
          yes("Is g(−8) real?", false),
          yes("Does f accept every real input?", true),
        ],
        "A negative number has a negative real cube root. A real square cannot be negative.",
        graphInputs(
          [-8, 0, 8],
          [a - 2, a, a + 2],
          "Three points on the translated cube root graph.",
        ),
      ),
      bridge: q(
        `Compare the square and cube of −${a + 1}.`,
        [
          ["Square", (a + 1) ** 2],
          ["Cube", -((a + 1) ** 3)],
        ],
        "Multiply negative factors in pairs. Each pair has a positive product.",
      ),
    };
  },
  "step-by-step-solver:solve-radical-equations": (i) => {
    const r = 2 + i;
    return {
      task: q(
        `Solve √(x + ${r * (r - 1)}) = x. Squaring gives two candidates. Test both in the given equation.`,
        [
          ["Solution", r],
          ["Extraneous candidate", 1 - r],
        ],
        "Factor the quadratic after squaring. The principal square root cannot equal a negative output.",
      ),
      bridge: q(
        `Find both real solutions of u² = ${(r + 1) ** 2}. Identify the principal square root.`,
        [
          ["Negative solution", -r - 1],
          ["Principal square root", r + 1],
        ],
        "Both signs give the same square. The principal root is nonnegative.",
      ),
    };
  },
  "graphing-explorer:solve-radical-equations": (i) => {
    const y = 1 + i;
    return {
      task: q(
        `Solve √x = ${y} by graphing. Read the intersection of the solid curve and the dashed line. Find the number of solutions.`,
        [
          ["Intersection x", y * y],
          ["Intersection y", y],
          ["Number of solutions", 1],
        ],
        "Trace the intersection vertically to the x-axis. Check by squaring the height.",
        {
          kind: "curve",
          points: samples(0, 10, 100, (x) => Math.sqrt(x)),
          comparison: [
            [0, y],
            [10, y],
          ],
          description: `The increasing square root graph starts at the origin. The line has constant height ${y}.`,
        },
      ),
      bridge: q(
        `A line y = ${y + 3} crosses y = 2x. Find the coordinates.`,
        [
          ["x", (y + 3) / 2],
          ["y", y + 3],
        ],
        "Set 2x equal to the height of the horizontal line. Divide by 2.",
      ),
    };
  },
  "graphing-explorer:function-transformations": (i) => {
    const h = 1 + i,
      k = 4 + i;
    return {
      task: q(
        `The graph shows g(x) = a|x − h| + k for inputs from ${h - 3} to ${h + 3}. Find the translation and the signed scale factor relative to y = |x|.`,
        [
          ["Right shift h", h],
          ["Vertical shift k", k],
          ["Factor a", -2],
        ],
        "Read the vertex. Move one unit to the right and measure the signed change in height.",
        {
          kind: "curve",
          points: [
            [h - 3, k - 6],
            [h, k],
            [h + 3, k - 6],
          ],
          description: `A downward V joins (${h - 3}, ${k - 6}), (${h}, ${k}) and (${h + 3}, ${k - 6}).`,
        },
      ),
      bridge: q(
        `Evaluate the absolute value of −${h + 1}. Then multiply it by −3.`,
        [
          ["Absolute value", h + 1],
          ["Product", -3 * (h + 1)],
        ],
        "The absolute value is the distance from zero. Apply the outside factor last.",
      ),
    };
  },
  "comprehension-quiz:inverse-radical-vocabulary": (i) => {
    const n = i + 2;
    return {
      task: q(
        `The function f(x) = x^${n} has domain x ≥ 0. Its inverse takes the principal root of order ${n}. Name each part of the notation.`,
        [
          ["Index of the radical", n],
          choice("Quantity under the radical", "Radicand", "Index", "Coefficient"),
          choice("Function that reverses f", "Inverse", "Reciprocal", "Product"),
        ],
        "The index gives the order of the root. The inverse undoes the original operation.",
      ),
      bridge: q(
        `A machine raises 2 to the power ${n}. Another machine undoes this step.`,
        [
          ["First output", 2 ** n],
          ["Recovered input", 2],
        ],
        "Multiply the indicated number of factors of 2. The inverse returns the original input.",
      ),
    };
  },
  "graphing-explorer:exponential-growth": (i) => {
    const a = 2 + i;
    return {
      task: q(
        `Plot f(x) = ${a} × 2^x + 1. Identify the horizontal asymptote and the direction of the curve.`,
        [
          ["f(−1)", a / 2 + 1],
          ["f(0)", a + 1],
          ["f(1)", 2 * a + 1],
          ["Horizontal asymptote y", 1],
          choice("As x increases, f is", "Increasing", "Decreasing", "Constant"),
        ],
        "Evaluate the power first. At very negative inputs the power approaches zero. The vertical shift remains.",
        graphInputs(
          [-1, 0, 1],
          [a / 2 + 1, a + 1, 2 * a + 1],
          "Three points for the translated growth curve.",
        ),
      ),
      bridge: q(
        `Evaluate powers of ${a} with exponents 0 and −1.`,
        [
          [`${a}⁰`, 1],
          [`${a}⁻¹`, 1 / a],
        ],
        "Each step down by one in the exponent divides the value by the base.",
      ),
    };
  },
  "graphing-explorer:exponential-decay": (i) => {
    const a = 4 * (i + 1);
    return {
      task: q(
        `Plot g(x) = ${a} × (1/2)^x − 2. Identify the horizontal asymptote and the direction of approach.`,
        [
          ["g(0)", a - 2],
          ["g(1)", a / 2 - 2],
          ["g(2)", a / 4 - 2],
          ["Horizontal asymptote y", -2],
          choice("The graph approaches this line from", "Above", "Below"),
        ],
        "Halve the exponential term at each step. Subtract 2 after you calculate that term.",
        graphInputs(
          [0, 1, 2],
          [a - 2, a / 2 - 2, a / 4 - 2],
          "Three points for the translated decay curve.",
        ),
      ),
      bridge: q(
        `Start with ${a + 4} liters. Remove half of the remaining liquid each day.`,
        [
          ["Liters after one day", (a + 4) / 2],
          ["Liters after two days", (a + 4) / 4],
        ],
        "Divide the amount by 2 each day.",
      ),
    };
  },
  "step-by-step-solver:solve-exponential-equations": (i) => {
    const b = 2 + i,
      n = [11, 13, 19][i];
    return {
      task: q(
        `Solve ${b}^(2x − 1) = ${n}. Use logarithms. Round each requested value to three decimal places. Keep full precision between steps.`,
        [
          ["Value of 2x − 1", round(Math.log(n) / Math.log(b), 3)],
          ["x", round((Math.log(n) / Math.log(b) + 1) / 2, 3)],
        ],
        "Apply the natural logarithm to both sides. Divide by the logarithm of the base before you isolate x.",
      ),
      bridge: q(
        `Solve ${b}^(u + 1) = ${b ** (b + 1)} by writing both sides with the same base.`,
        [
          ["Exponent on the right", b + 1],
          ["u", b],
        ],
        "Count the factors of the base on the right. Equate the exponents.",
      ),
    };
  },
  "step-by-step-solver:exponential-models": (i) => {
    const n = 30 + 10 * i,
      j = 3 + i;
    return {
      task: q(
        `A culture starts with ${n} cells. The count doubles every 2 hours. Model the count after t hours by N(t) = A × b^(t/d). Use one doubling per period. When will the count reach ${n * 2 ** j}?`,
        [
          ["A", n],
          ["b", 2],
          ["d in hours", 2],
          ["Elapsed hours", 2 * j],
        ],
        "Divide the target count by the initial count. Count the doublings and convert periods to hours.",
      ),
      bridge: q(
        `A device records a value every ${j} minutes. Start the clock at the first reading.`,
        [
          ["Minutes for two intervals", 2 * j],
          ["Intervals in one hour", 60 / j],
        ],
        "Multiply the interval duration by the number of intervals to find the elapsed time.",
      ),
    };
  },
  "step-by-step-solver:natural-base-e": (i) => {
    const a = 10 * (i + 2),
      k = [0.1, 0.2, 0.25][i];
    return {
      task: q(
        `Let F(t) = ${a}e^(${k}t). Find F(0), F(4) and the time when F(t) first reaches twice its initial value. Round final answers to two decimal places.`,
        [
          ["F(0)", a],
          ["F(4)", round(a * Math.exp(k * 4))],
          ["Doubling time", round(Math.log(2) / k)],
        ],
        "Divide the target by the starting amount. Use the natural logarithm to recover the exponent.",
      ),
      bridge: q(
        `Solve e^u = ${3 + i}. Round the logarithm to three decimal places.`,
        [["u", round(Math.log(3 + i), 3)], yes("Is u positive?", true)],
        "The natural logarithm undoes exponentiation with base e. Compare the given value with e⁰.",
      ),
    };
  },
  "graphing-explorer:exponential-base-e": (i) => {
    const a = 1 + i;
    return {
      task: q(
        `Plot f(x) = ${a} × e^x. Round outputs to two decimal places. Identify the horizontal asymptote.`,
        [
          ["f(−1)", round(a / Math.E)],
          ["f(0)", a],
          ["f(1)", round(a * Math.E)],
          ["Horizontal asymptote y", 0],
        ],
        "Use e⁻¹ = 1/e. Multiplying the function by a positive constant preserves the horizontal asymptote.",
        graphInputs(
          [-1, 0, 1],
          [round(a / Math.E), a, round(a * Math.E)],
          "Three points on the natural exponential graph.",
        ),
      ),
      bridge: q(
        `For b = ${a + 2}, evaluate b raised to the powers −1 and 1.`,
        [
          ["b⁻¹", 1 / (a + 2)],
          ["b¹", a + 2],
        ],
        "A negative exponent takes the reciprocal of the matching positive power.",
      ),
    };
  },
  "step-by-step-solver:geometric-sequences": (i) => {
    const a = 2 + i,
      r = [-2, 3, -3][i];
    return {
      task: q(
        `A geometric sequence begins with ${a}, ${a * r}, ${a * r * r}. The first term has index 1. Continue the sequence.`,
        [
          ["Common ratio", r],
          ["Fourth term", a * r ** 3],
          ["Sixth term", a * r ** 5],
        ],
        "Divide consecutive terms to find the signed ratio. Multiply the first term by the fifth power of the ratio for term six.",
      ),
      bridge: q(
        `A value starts at ${a + 1}. Multiply it by −2 twice in succession.`,
        [
          ["After one multiplication", -2 * (a + 1)],
          ["After two multiplications", 4 * (a + 1)],
        ],
        "A negative multiplier changes the sign at each step.",
      ),
    };
  },
  "step-by-step-solver:geometric-series": (i) => {
    const n = 4 + i,
      a = i + 3;
    return {
      task: q(
        `A theater has ${a} lights in the first row. Each new row has twice as many lights as the prior row. Find the number in row ${n} and the total for rows 1 through ${n}.`,
        [
          ["Lights in the last row", a * 2 ** (n - 1)],
          ["Total lights", a * (2 ** n - 1)],
        ],
        "The final term has one fewer doubling than the row number. Add all the terms or use the geometric sum formula.",
      ),
      bridge: q(
        `Start a geometric series at ${a + 2}. The common ratio is 3. Use the first two terms.`,
        [
          ["Second term", 3 * (a + 2)],
          ["Sum of both terms", 4 * (a + 2)],
        ],
        "Multiply by the ratio to get the next term. Then add the terms.",
      ),
    };
  },
  "step-by-step-solver:compare-exponential-linear": (i) => {
    const a = 2 + i,
      b = i + 3;
    return {
      task: q(
        `Models A and B give outputs at x = 0, 1, 2. A gives ${a}, ${a + b}, ${a + 2 * b}. B gives ${a}, ${2 * a}, ${4 * a}. One model is linear. The other is exponential. Extend both to x = 4.`,
        [
          choice("Linear model", "A", "B"),
          ["A(4)", a + 4 * b],
          ["B(4)", 16 * a],
          ["Difference B(4) − A(4)", 15 * a - 4 * b],
        ],
        "Check for a constant difference and a constant ratio. Apply the same rule at each new input.",
      ),
      bridge: q(
        `Two consecutive values are ${b} and ${3 * b}. Compare the second value with the first.`,
        [
          ["Difference", 2 * b],
          ["Ratio", 3],
        ],
        "Subtract the first value from the second. Then divide the second by the first.",
      ),
    };
  },
  "graphing-explorer:exponential-vs-linear": (i) => {
    const x = 2 + i,
      m = [3, 7, 15][i];
    return {
      task: q(
        `Compare the solid exponential curve E(x) = 2^x with the dashed line L(x) = 1 + (${m}/${x})x. Find their second intersection for x ≥ 0. Compare them one unit farther right.`,
        [
          ["Second intersection x", x],
          ["Second intersection y", 2 ** x],
          choice("Higher graph one unit to the right", "E", "L", "Equal"),
        ],
        "The graphs first meet at x = 0. Find the next point with equal heights. Compare the heights at the next integer.",
        {
          kind: "curve",
          points: samples(0, x + 1, 80, (t) => 2 ** t),
          comparison: [
            [0, 1],
            [x + 1, 1 + (m * (x + 1)) / x],
          ],
          description: `The curve and line share a vertical intercept of 1. The input window extends from 0 to ${x + 1}.`,
        },
      ),
      bridge: q(
        `For the line y = 1 + ${x}t, compare the outputs at t = 0 and t = 1.`,
        [
          ["Output at 0", 1],
          ["Output at 1", 1 + x],
        ],
        "Multiply the slope by the input and then add the intercept.",
      ),
    };
  },
  "comprehension-quiz:exponential-vocabulary": (i) => {
    const a = 30 + 5 * i,
      b = [1.2, 0.9, 1.04][i],
      growing = b > 1;
    return {
      task: q(
        `Consider P(t) = ${a}(${b})^t. Name the model type and interpret its parameters. Give the percent change with its sign.`,
        [
          choice("Type", growing ? "Growth" : "Decay", growing ? "Decay" : "Growth", "Constant"),
          ["Initial amount", a],
          ["Factor per period", b],
          ["Percent change", round(100 * (b - 1))],
        ],
        "The coefficient is the output at time zero. Subtract 1 from the factor before converting to a percent.",
      ),
      bridge: q(
        `Write ${5 * (i + 1)}% as a decimal. Find the multiplier for an increase of that size.`,
        [
          ["Decimal", (i + 1) / 20],
          ["Multiplier", 1 + (i + 1) / 20],
        ],
        "Divide the percent by 100. Add this decimal to 1 for an increase.",
      ),
    };
  },
  "step-by-step-solver:logarithmic-exponential-form": (i) => {
    const b = i + 2,
      n = b ** 3;
    return {
      task: q(
        `Rewrite the statement “the logarithm of ${n} to base ${b} equals 3” as b^p = N. Use it to evaluate the logarithm of 1/${n} to the same base.`,
        [
          ["Base b", b],
          ["Power p", 3],
          ["Result N", n],
          ["Logarithm of the reciprocal", -3],
        ],
        "The logarithm gives the exponent. Negating an exponent takes the reciprocal.",
      ),
      bridge: q(
        `Evaluate the square of ${b + 1} and the reciprocal of that square.`,
        [
          ["Square", (b + 1) ** 2],
          ["Reciprocal", 1 / (b + 1) ** 2],
        ],
        "Multiply the base by itself. Then divide 1 by the product.",
      ),
    };
  },
  "graphing-explorer:logarithmic-functions": (i) => {
    const h = 1 + i,
      k = 3 - i;
    return {
      task: q(
        `Plot f(x) = log₂(x − ${h}) + ${k}. Identify the vertical asymptote and the side of the line that contains the graph.`,
        [
          [`f(${h + 1})`, k],
          [`f(${h + 2})`, k + 1],
          [`f(${h + 4})`, k + 2],
          ["Vertical asymptote x", h],
          choice("Side", "Right", "Left", "Both"),
        ],
        "The argument must be positive. Write each argument as a power of 2. Add the vertical shift to its exponent.",
        graphInputs(
          [h + 1, h + 2, h + 4],
          [k, k + 1, k + 2],
          "Three points of a translated base 2 logarithm.",
        ),
      ),
      bridge: q(
        `Find the boundary of the inequality x − ${h + 4} > 0. Test the boundary value.`,
        [["Boundary x", h + 4], yes("Is the boundary included?", false)],
        "First solve the equality. A strict inequality excludes the boundary.",
      ),
    };
  },
  "graphing-explorer:exponential-functions-log": (i) => {
    const b = 2 + i;
    return {
      task: q(
        `Plot f(x) = ${b}^x. Its inverse g is a logarithm. Reflect the point with x = 2 across y = x. Give the coordinates on g.`,
        [
          ["f(0)", 1],
          ["f(1)", b],
          ["f(2)", b * b],
          ["Reflected x", b * b],
          ["Reflected y", 2],
        ],
        "Multiply by the base when the input increases by one. Exchange the input and output to find the inverse point.",
        graphInputs(
          [0, 1, 2],
          [1, b, b * b],
          "Three points of the exponential function before reflection.",
        ),
      ),
      bridge: q(
        `If a one-to-one function sends ${b + 7} to ${2 * b}, find a point on its inverse.`,
        [
          ["Input of the inverse", 2 * b],
          ["Output of the inverse", b + 7],
        ],
        "Start the inverse with the original output. Recover the original input.",
      ),
    };
  },
  "step-by-step-solver:solve-logarithmic-equations": (i) => {
    const r = 2 ** (2 + i),
      d = r - 2;
    return {
      task: q(
        `Solve log₂(x − ${d}) + log₂(x) = ${3 + i}. Combine the logarithms into one. Check both roots of the resulting quadratic.`,
        [
          ["Value of the product of the arguments", 2 * r],
          ["Valid solution", r],
          ["Rejected root", -2],
        ],
        "Add logarithms by multiplying their arguments. Both original arguments must be positive.",
      ),
      bridge: q(
        `For log₂(u − ${d + 1}), find the value where the argument is zero. Then give the smallest integer u in the domain.`,
        [
          ["Boundary", d + 1],
          ["Smallest allowed integer", d + 2],
        ],
        "The logarithm requires a strictly positive argument. Use the next integer above the boundary.",
      ),
    };
  },
  "step-by-step-solver:properties-of-logarithms": (i) => {
    const n = i + 2;
    return {
      task: q(
        `Condense ${n} log₂(4) + log₂(8) − log₂(2) into log₂(M). Then evaluate it.`,
        [
          ["M", 4 ** (n + 1)],
          ["Logarithm", 2 * n + 2],
        ],
        "Move the coefficient into an exponent. Multiply for addition and divide for subtraction. Express the result as a power of 2.",
      ),
      bridge: q(
        `Write (2^${n} × 2³)/2² as a single power of 2. Evaluate that power.`,
        [
          ["Exponent", n + 1],
          ["Value", 2 ** (n + 1)],
        ],
        "Add exponents in the product. Subtract the exponent in the denominator.",
      ),
    };
  },
  "step-by-step-solver:change-of-base": (i) => {
    const b = 3 + i,
      x = [10, 15, 21][i];
    return {
      task: q(
        `Evaluate the logarithm of ${x} to base ${b}. Write it as ln(A)/ln(B). Round the final value to three decimal places.`,
        [
          ["A", x],
          ["B", b],
          ["Value", round(Math.log(x) / Math.log(b), 3)],
        ],
        "Put the logarithm of the argument in the numerator. Divide by the logarithm of the original base.",
      ),
      bridge: q(
        `Compare ${x} with powers of ${b}. Give the first and second powers of the base.`,
        [
          ["First power", b],
          ["Second power", b * b],
        ],
        "The first power is the base. Multiply by the base again for the second power.",
      ),
    };
  },
  "step-by-step-solver:natural-logarithms": (i) => {
    const a = i + 2;
    return {
      task: q(
        `Solve ln(x + ${a}) = ln(${a + 1}) + 2. Write the solution as x = A × e² + B. Then round x to two decimal places.`,
        [
          ["A", a + 1],
          ["B", -a],
          ["x", round((a + 1) * Math.exp(2) - a)],
        ],
        "Raise e to each side. Split the exponent sum into a product and then isolate x.",
      ),
      bridge: q(
        `Simplify ln(e^${a + 1}) and e^(ln(${2 * a})).`,
        [
          ["First expression", a + 1],
          ["Second expression", 2 * a],
        ],
        "The natural logarithm and the exponential with base e undo each other.",
      ),
    };
  },
  "step-by-step-solver:continuous-growth-decay": (i) => {
    const a = 100 * (i + 1),
      p = [5, -8, 12][i],
      ratio = p < 0 ? 0.5 : 2;
    return {
      task: q(
        `A model starts at ${a} units. The continuous rate of ${p < 0 ? "decay" : "growth"} is ${Math.abs(p)}% per year. Write Q(t) = Ae^(kt). Find the time to reach ${a * ratio} units. Round only the time to two decimal places.`,
        [
          ["Initial amount A", a],
          ["Signed decimal rate k", p / 100],
          ["Time in years", round(Math.log(ratio) / (p / 100))],
        ],
        "Use a negative rate for decay. Take the natural logarithm of the target divided by the initial amount. Divide that result by k.",
      ),
      bridge: q(
        `An amount changes from ${a} to ${a + 2 * p}. Find the signed change and divide it by the original amount. Use an exact fraction if needed.`,
        [
          ["Change", 2 * p],
          ["Change as a fraction of the original", (2 * p) / a],
        ],
        "Subtract the initial amount from the final amount. Use the initial amount as the denominator.",
      ),
    };
  },
  "step-by-step-solver:compare-exponential-logarithmic": (i) => {
    const a = 3 + i;
    return {
      task: q(
        `A signal starts at ${a} units and doubles each hour. Write S(t) = A × 2^t and the inverse time model T(s) = log₂(s/B). Evaluate both models.`,
        [
          ["A", a],
          ["B", a],
          ["Signal after 3 hours", 8 * a],
          [`Hours to reach ${a * 2 ** (a + 1)} units`, a + 1],
        ],
        "The exponential model gives an amount. To recover the time, divide that amount by the starting amount before you take the logarithm.",
      ),
      bridge: q(
        `For 2^u = ${2 ** a}, find u. Then find the exponent for twice that output.`,
        [
          ["u", a],
          ["Next exponent", a + 1],
        ],
        "Count factors of 2. Each extra factor increases the exponent by 1.",
      ),
    };
  },
  "comprehension-quiz:logarithmic-vocabulary": (i) => {
    const b = 2 + i,
      n = b ** 2;
    return {
      task: q(
        `The logarithm of ${n} to base ${b} is 2. Identify the argument and the base. Name the role of 2 in the equivalent power equation.`,
        [
          ["Argument", n],
          ["Base", b],
          choice("Role of the superscript 2 in b² = N", "Exponent", "Coefficient", "Radicand"),
        ],
        "The logarithm is the power to which the base must be raised to give the argument.",
      ),
      bridge: q(
        `For ${b + 3}³, identify the repeated factor and count how many times it appears in the product.`,
        [
          ["Repeated factor", b + 3],
          ["Number of factors", 3],
        ],
        "The base is the repeated factor. The exponent counts the copies.",
      ),
    };
  },
};
