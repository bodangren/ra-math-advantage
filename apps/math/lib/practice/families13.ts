import {
  q,
  yes,
  choice,
  samples,
  graphInputs,
  parabola,
  type Field,
  type Family,
} from "./im3-questions";

function outputs(xs: number[], ys: number[]): Field[] {
  return xs.map((x, j) => [`f(${x})`, ys[j]]);
}

export const families13: Record<string, Family> = {
  "step-by-step-solver:graphing-quadratics-from-equation": (i) => {
    const h = i + 1,
      xs = [h - 2, h - 1, h, h + 1, h + 2],
      ys = xs.map((x) => x * x - 2 * h * x + 1);
    return {
      task: q(
        `Plot five points for f(x) = x² − ${2 * h}x + 1. Enter each output to place its point. Find the line of symmetry.`,
        [...outputs(xs, ys), ["Axis of symmetry, x =", h]],
        "Square each input before you subtract the linear term. Find the midpoint of two inputs with equal outputs.",
        graphInputs(xs, ys, "Your five table points for the parabola."),
      ),
      bridge: q(
        `Evaluate (−${h + 1})².`,
        [["Value", (h + 1) ** 2]],
        "Multiply the negative number by itself. Two negative factors give a positive product.",
      ),
    };
  },
  "graphing-explorer:quadratic-vertex-form": (i) => {
    const a = [2, -1, 0.5][i],
      h = i + 1,
      k = i + 4,
      xs = [h - 1, h, h + 1],
      ys = [k + a, k, k + a];
    return {
      task: q(
        `Plot three points for f(x) = ${["2", "−", "0.5"][i]}(x − ${h})² + ${k}. Compare the middle point with the others.`,
        [...outputs(xs, ys), yes("Is the vertex a minimum?", a > 0)],
        "Start where the expression in parentheses is zero. Move one unit to each side. Use the sign of the squared term.",
        graphInputs(xs, ys, "Your three points around the vertex."),
      ),
      bridge: q(
        `Which input makes x − ${h + 4} equal to zero?`,
        [["x", h + 4]],
        "Add the subtracted number to both sides of the equation.",
      ),
    };
  },
  "graphing-explorer:quadratic-standard-form": (i) => {
    const a = [1, -2, 2][i],
      b = [2, 4, -4][i],
      xs = [-1, 0, 1],
      ys = xs.map((x) => a * x * x + b * x + 3);
    return {
      task: q(
        `Plot points for f(x) = ${["x² + 2x", "−2x² + 4x", "2x² − 4x"][i]} + 3. Find its axis and opening direction.`,
        [
          ...outputs(xs, ys),
          ["Axis of symmetry, x =", -b / (2 * a)],
          yes("Does the parabola open upward?", a > 0),
        ],
        "For ax² + bx + c, the axis is x = −b/(2a). A negative a makes the graph open downward.",
        graphInputs(xs, ys, "Your plotted outputs at −1, 0 and 1."),
      ),
      bridge: q(
        `Find the vertical intercept of y = 2x² − x + ${5 + i}.`,
        [["y at x = 0", 5 + i]],
        "Substitute zero for x. Only the constant remains.",
      ),
    };
  },
  "graphing-explorer:quadratic-rate-of-change": (i) => ({
    task: q(
      `Read the graph of f on [0, 2]. Estimate the sign of the average rate. Then use the endpoint values to calculate it. The peak occurs at x = ${i}.`,
      [
        choice(
          "Sign of the average rate",
          ["Negative", "Zero", "Positive"][i],
          ...["Negative", "Zero", "Positive"].filter((_, j) => j !== i),
        ),
        ["f(0)", 4 - i * i],
        ["f(2)", 4 - (2 - i) ** 2],
        ["Average rate", 2 * i - 2],
      ],
      "Compare the endpoint heights. Divide the final height minus the initial height by the horizontal distance.",
      {
        ...parabola(i, 4),
        description: `The graph is a parabola with equation y = 4 − (x − ${i})².`,
      },
    ),
    bridge: q(
      `A line passes through (0, 1) and (2, ${7 + 2 * i}). Find its slope.`,
      [["Slope", 3 + i]],
      "Divide the change in y by the change in x. Use the same order for both differences.",
    ),
  }),
  "step-by-step-solver:solve-quadratic-by-graphing": (i) => {
    const h = i - 1;
    return {
      task: q(
        `Find both solutions of f(x) = 0 from the graph. The minimum occurs at x = ${h}.`,
        [
          ["Smaller solution", h - 2],
          ["Larger solution", h + 2],
        ],
        "Read the horizontal coordinate where the curve crosses the horizontal axis on each side of the vertex.",
        {
          ...parabola(h, -4, 1),
          description: `Upward parabola with minimum (${h}, −4). The graph has the same shape as y = x².`,
        },
      ),
      bridge: q(
        `Find the x-intercept of y = x + ${i + 2}.`,
        [["x-coordinate", -i - 2]],
        "Set y equal to zero. Subtract the constant from both sides.",
      ),
    };
  },
  "step-by-step-solver:average-rate-of-change": (i) => ({
    task: q(
      `Find the average rate of change of f(x) = x² + ${i === 0 ? "" : i + 1}x from x = −1 to x = 3.`,
      [
        ["f(−1)", 0 - i],
        ["f(3)", 12 + 3 * i],
        ["Change in x", 4],
        ["Average rate", 3 + i],
      ],
      "Evaluate the two outputs. Divide their difference by 3 − (−1).",
    ),
    bridge: q(
      `Find the change in x from −2 to ${i + 4}.`,
      [["Change in x", i + 6]],
      "Subtract the first input from the last. Subtracting a negative number increases the result.",
    ),
  }),
  "step-by-step-solver:complex-number-operations": (i) => {
    const n = i + 2;
    return {
      task: q(
        `Let z = ${n} + i and w = 1 − i. Write each result as a + bi. Enter a and b separately.`,
        [
          ["a for z + w", n + 1],
          ["b for z + w", 0],
          ["a for z − w", n - 1],
          ["b for z − w", 2],
          ["a for zw", n + 1],
          ["b for zw", 1 - n],
          ["a for z/w", (n - 1) / 2],
          ["b for z/w", (n + 1) / 2],
        ],
        "Combine real and imaginary terms separately. Replace i² with −1. For division, multiply the numerator and denominator by 1 + i.",
      ),
      bridge: q(
        `Simplify ${4 + i}i² to a real number.`,
        [["Value", -4 - i]],
        "Use i² = −1 before you multiply by the coefficient.",
      ),
    };
  },
  "step-by-step-solver:solve-quadratic-complex-solutions": (i) => ({
    task: q(
      `Solve (x − ${i + 2})² = −${(3 + i) ** 2}. Write both roots as a + bi.`,
      [
        ["Common real part a", i + 2],
        ["Positive value of b", 3 + i],
        ["Negative value of b", -3 - i],
      ],
      "Take both square roots. Use i for the square root of −1. Undo the horizontal shift.",
    ),
    bridge: q(
      `Write the principal square root of −${(i + 6) ** 2} as bi.`,
      [["b", 6 + i]],
      "Take the positive square root of the absolute value. Multiply it by i.",
    ),
  }),
  "comprehension-quiz:quadratic-vocabulary": (i) => {
    const terms = ["Vertex", "Axis of symmetry", "Vertical intercept"];
    return {
      task: q(
        `Consider y = x² − ${2 * (i + 1)}x + ${7 + i}. Name ${["the turning point", "the line that divides the curve into mirror images", "the point where the curve crosses the y-axis"][i]}. Find ${["its y-coordinate", "the constant x-coordinate of this line", "its y-coordinate"][i]}.`,
        [
          choice("Term", terms[i], ...terms.filter((_, j) => j !== i)),
          [i === 1 ? "x-coordinate" : "y-coordinate", [6, 2, 9][i]],
        ],
        "The vertex lies on x = −b/(2a). The vertical intercept occurs at x = 0.",
      ),
      bridge: q(
        `Which coordinate gives the height of (−2, ${3 + i})? Enter the value.`,
        [["Height", i + 3]],
        "The second coordinate measures vertical position.",
      ),
    };
  },
  "step-by-step-solver:polynomial-arithmetic": (i) => {
    const n = i + 2;
    return {
      task: q(
        `Use A = 2x + ${n} and B = x − 3. Find the constant terms of A + B and A − B. Expand AB as ax² + bx + c.`,
        [
          ["Constant in A + B", n - 3],
          ["Constant in A − B", n + 3],
          ["a", 2],
          ["b", n - 6],
          ["c", -3 * n],
        ],
        "Distribute the minus sign to both terms of B. Multiply each term of A by both terms of B. Combine the two linear terms.",
      ),
      bridge: q(
        `Expand −${n}(x − 2). Find its constant term.`,
        [["Constant", 2 * n]],
        "Multiply the outside factor by each inside term. The constant comes from the two negative factors.",
      ),
    };
  },
  "step-by-step-solver:binomial-expansion": (i) => {
    const n = i + 2;
    return {
      task: q(
        `Expand (x − ${n})³ as x³ + ax² + bx + c.`,
        [
          ["a", -3 * n],
          ["b", 3 * n * n],
          ["c", -(n ** 3)],
        ],
        "Use the coefficients 1, 3, 3, 1. Raise the negative constant to powers 0 through 3.",
      ),
      bridge: q(
        `Expand (x + ${n})². Find the coefficient of x.`,
        [["Coefficient of x", 2 * n]],
        "Write two identical factors. Add the two products with one x.",
      ),
    };
  },
  "graphing-explorer:graph-polynomial": (i) => {
    const n = i + 1,
      xs = [-2, -1, 0, 1, 2],
      ys = xs.map((x) => x ** 3 - n * x);
    return {
      task: q(
        `Enter outputs to plot f(x) = x³ − ${n === 1 ? "" : n}x. Factor f to count all real zeros. Include zeros between plotted points.`,
        [...outputs(xs, ys), ["Distinct real zeros", 3]],
        "Factor out x. Set each factor equal to zero. A positive square has two real square roots.",
        graphInputs(xs, ys, "Your five points on the cubic."),
      ),
      bridge: q(
        `Find (−${n + 1})³.`,
        [["Value", -((n + 1) ** 3)]],
        "Use three negative factors. Their product is negative.",
      ),
    };
  },
  "graphing-explorer:polynomial-end-behavior": (i) => {
    const d = 3 + i,
      a = i === 0 ? 1 : -1;
    return {
      task: q(
        `Study the graph of f(x) = ${["x³", "−x⁴", "−x⁵"][i]}. Predict the direction of each end as x moves away from zero.`,
        [
          choice("Left end as x tends to −∞", i === 2 ? "Up" : "Down", i === 2 ? "Down" : "Up"),
          choice("Right end as x tends to +∞", i === 0 ? "Up" : "Down", i === 0 ? "Down" : "Up"),
        ],
        "An even power has the same sign on both sides of zero. An odd power changes sign. A negative leading coefficient reverses both directions.",
        {
          kind: "curve",
          points: samples(-1.5, 1.5, 60, (x) => a * x ** d),
          description: `Graph of a power function of degree ${d} with leading coefficient ${a}.`,
        },
      ),
      bridge: q(
        `Evaluate (−2)${["³", "⁴", "⁵"][i]}.`,
        [["Value", (-2) ** d]],
        "Pair negative factors. Each pair gives a positive product. Check for an unpaired factor.",
      ),
    };
  },
  "graphing-explorer:polynomial-turning-points": (i) => {
    const h = i - 1;
    return {
      task: q(
        `Read the cubic graph. Its center is (${h}, 0). Find both turning points by their x-coordinates. Count the distinct real zeros.`,
        [
          ["x at the local maximum", h - 1],
          ["x at the local minimum", h + 1],
          ["Distinct real zeros", 3],
        ],
        "Follow the curve from left to right. A change from rising to falling gives a maximum. Count each crossing of the horizontal axis.",
        {
          kind: "curve",
          points: samples(h - 2, h + 2, 80, (x) => (x - h) ** 3 - 3 * (x - h)),
          description: `The cubic passes through (${h - 2}, −2), (${h - 1}, 2), (${h}, 0), (${h + 1}, −2) and (${h + 2}, 2). It changes direction twice.`,
        },
      ),
      bridge: q(
        `A graph rises from x = 0 to x = ${i + 2}. It then falls to x = 8. Where does the graph turn?`,
        [["x-coordinate", i + 2]],
        "Find the boundary between the rising and falling intervals.",
      ),
    };
  },
  "step-by-step-solver:remainder-theorem": (i) => {
    const n = i + 1;
    return {
      task: q(
        `Divide P(x) = x³ + 2x − 5 by x − ${n} with synthetic division. Write the quotient as x² + ax + b. Use the remainder theorem to find P(${n}).`,
        [
          ["a", n],
          ["b", n * n + 2],
          [`P(${n})`, n ** 3 + 2 * n - 5],
        ],
        "Start with coefficients 1, 0, 2, −5. Multiply and add in each column. The last result is the remainder.",
      ),
      bridge: q(
        `Which number goes outside the synthetic division table for x − ${i + 3}?`,
        [["Number", i + 3]],
        "Set the divisor equal to zero. Solve for x.",
      ),
    };
  },
  "step-by-step-solver:factor-theorem": (i) => {
    const n = 4 + 2 * i;
    return {
      task: q(
        `Use the factor theorem to check whether x − 2 divides P(x) = x³ − x − ${n} exactly.`,
        [["P(2)", 6 - n], yes("Is x − 2 a factor?", n === 6)],
        "Evaluate P at the zero of the proposed factor. Only a zero remainder confirms the factor.",
      ),
      bridge: q(
        `Find the zero of x + ${n}.`,
        [["x", -n]],
        "Set the expression equal to zero. Subtract the constant from both sides.",
      ),
    };
  },
  "step-by-step-solver:polynomial-division": (i) => {
    const n = 1 + i,
      c = n * (1 + n) - 5;
    return {
      task: q(
        `Divide x³ + x² − 5x + 3 by x − ${n}. Write the quotient as ax² + bx + c and the remainder as r.`,
        [
          ["a", 1],
          ["b", n + 1],
          ["c", c],
          ["r", n * c + 3],
        ],
        "Use the coefficients 1, 1, −5, 3. Divide the leading terms first. Multiply, subtract and bring down the next term.",
      ),
      bridge: q(
        `Divide ${4 + i}x³ by x for x ≠ 0. Find the coefficient of x² in the quotient.`,
        [["Coefficient", 4 + i]],
        "Divide the coefficients. Subtract the exponents of x.",
      ),
    };
  },
  "comprehension-quiz:polynomial-vocabulary": (i) => {
    const terms = ["Degree", "Leading coefficient", "Constant term"];
    return {
      task: q(
        `For P(x) = −${i + 4}x${["³", "⁴", "⁵"][i]} + 2x + ${6 + i}, name ${["the greatest exponent of x", "the coefficient of the highest power", "the term without a variable"][i]}. Give its value.`,
        [choice("Term", terms[i], ...terms.filter((_, j) => j !== i)), ["Value", [3, -5, 8][i]]],
        "Look at the highest power first. Separate the exponent from the signed coefficient. Look for a term with no variable.",
      ),
      bridge: q(
        `How many factors of x form x${["³", "⁴", "⁵"][i]}?`,
        [["Number of factors", 3 + i]],
        "The exponent gives the number of identical factors.",
      ),
    };
  },
  "step-by-step-solver:solve-polynomial-equations": (i) => {
    const n = i + 2;
    return {
      task: q(
        `Solve x⁴ − ${n * n + 1}x² + ${n * n} = 0. List all real roots in increasing order.`,
        [
          ["First root", -n],
          ["Second root", -1],
          ["Third root", 1],
          ["Fourth root", n],
        ],
        "Let u = x². Factor the quadratic in u. For each positive value of u, take both square roots.",
      ),
      bridge: q(
        `Find the positive solution of x² = ${(n + 3) ** 2}.`,
        [["Positive solution", n + 3]],
        "Find the positive number whose square equals the given value.",
      ),
    };
  },
  "graphing-explorer:solve-polynomial-by-graphing": (i) => {
    const h = i - 1;
    return {
      task: q(
        `Solve P(x) = 0 from the graph of the cubic. The graph has a point of symmetry at (${h}, 0). List the solutions in increasing order.`,
        [
          ["First solution", h - 2],
          ["Second solution", h],
          ["Third solution", h + 2],
        ],
        "Read the x-coordinate of every crossing of the horizontal axis. Check that you have three different roots.",
        {
          kind: "curve",
          points: samples(h - 2.5, h + 2.5, 100, (x) => (x - h) ** 3 - 4 * (x - h)),
          description: `The graph shows a cubic with P(x) = u³ − 4u, where u = x − (${h}).`,
        },
      ),
      bridge: q(
        `A line passes through (${3 + i}, 0) and (0, −1). Which x-value solves y = 0?`,
        [["x-coordinate", i + 3]],
        "Find the point whose second coordinate is zero. Read its first coordinate.",
      ),
    };
  },
  "step-by-step-solver:prove-polynomial-identities": (i) => {
    const n = i + 2;
    return {
      task: q(
        `Prove or disprove (x + ${n})² − (x − ${n})² = ${i === 1 ? 6 : 4 * n}x. Expand the left side as ax² + bx + c. Compare the coefficients on both sides.`,
        [["a", 0], ["b", 4 * n], ["c", 0], yes("Is this equality true for every real x?", i !== 1)],
        "Expand both squares. Subtract every term of the second expansion. An identity requires equal coefficients for each power of x.",
      ),
      bridge: q(
        `Expand 2(x + ${n}). Find the constant term.`,
        [["Constant", 2 * n]],
        "Distribute the outside factor to both terms of the sum.",
      ),
    };
  },
  "step-by-step-solver:numerical-relationships": (i) => {
    const m = [50, 100, 200][i],
      d = 2 + i;
    return {
      task: q(
        `Use a difference of squares to evaluate ${m - d} × ${m + d}. Let m be the mean of the two factors. Let d be their distance from the mean.`,
        [
          ["m²", m * m],
          ["d²", d * d],
          ["Product", m * m - d * d],
        ],
        "Write the product as (m − d)(m + d). The two middle terms cancel.",
      ),
      bridge: q(
        `Find the mean of ${m - 5} and ${m + 5}.`,
        [["Mean", m]],
        "Add the two values. Divide their sum by two.",
      ),
    };
  },
  "step-by-step-solver:synthetic-substitution": (i) => {
    const t = -1 - i,
      a = 2 * t - 1,
      b = a * t + 3;
    return {
      task: q(
        `Use synthetic substitution for P(x) = 2x³ − x² + 3x − 1 at x = ${t}. Bring down 2. Enter the next three bottom-row values in order.`,
        [
          ["Second value", a],
          ["Third value", b],
          [`Final value P(${t})`, b * t - 1],
        ],
        "Multiply the current bottom-row value by the negative input. Add the next coefficient. Repeat through the constant term.",
      ),
      bridge: q(
        `Evaluate 4(−${i + 1}).`,
        [["Product", 4 * t]],
        "Multiply the absolute values. Use a negative sign because the factors have opposite signs.",
      ),
    };
  },
  "step-by-step-solver:find-zeros-polynomials": (i) => {
    const n = 3 + i;
    return {
      task: q(
        `Find all zeros of P(x) = x³ − ${n}x² − 4x + ${4 * n}. List them in increasing order.`,
        [
          ["First zero", -2],
          ["Second zero", 2],
          ["Third zero", n],
        ],
        "Factor x² from the first two terms and −4 from the last two. Extract the shared binomial. Factor the difference of squares.",
      ),
      bridge: q(
        `Complete x² − ${(n + 1) ** 2} = (x − a)(x + a) with a > 0.`,
        [["a", n + 1]],
        "The product on the right is x² − a². Take the positive square root of the constant that you subtract.",
      ),
    };
  },
  "step-by-step-solver:linear-quadratic-systems": (i) => {
    const n = i + 1;
    return {
      task: q(
        `Solve y = x² and y = ${n === 1 ? "" : n}x + ${n + 1} by substitution. Enter the point with the smaller x-coordinate first.`,
        [
          ["First x", -1],
          ["First y", 1],
          ["Second x", n + 1],
          ["Second y", (n + 1) ** 2],
        ],
        "Set the expressions for y equal. Factor the resulting quadratic. Substitute each x-value into the first equation.",
      ),
      bridge: q(
        `Substitute x = 2 in y = ${n === 1 ? "" : n}x + ${3 - i}.`,
        [["y", 5 + i]],
        "Multiply the input by its coefficient. Add the constant to get the output.",
      ),
    };
  },
  "graphing-explorer:linear-quadratic-systems": (i) => {
    const h = i + 2;
    return {
      task: q(
        `Solve the system from the graph of y = (x − ${h})² and the dashed line y = 1. Enter the left intersection first.`,
        [
          ["Left x", h - 1],
          ["Left y", 1],
          ["Right x", h + 1],
          ["Right y", 1],
        ],
        "Find the two points shared by both graphs. Read the horizontal coordinate first and the vertical coordinate second.",
        {
          kind: "curve",
          points: samples(h - 2, h + 2, 80, (x) => (x - h) ** 2),
          comparison: [
            [h - 2, 1],
            [h + 2, 1],
          ],
          description: `A horizontal line at height 1 crosses an upward parabola with vertex (${h}, 0) and leading coefficient 1.`,
        },
      ),
      bridge: q(
        `Find the y-coordinate of any point on the horizontal line y = ${i + 3}.`,
        [["y-coordinate", i + 3]],
        "A horizontal line has a constant height. The input does not affect it.",
      ),
    };
  },
  "step-by-step-solver:fundamental-theorem-algebra": (i) => {
    const n = i + 2;
    return {
      task: q(
        `Use the fundamental theorem of algebra for P(x) = (x − ${n + 3})${["²", "³", "⁴"][i]}(x² + 9). Include repeated roots in the total. Write the nonreal roots as ±bi with b > 0.`,
        [
          ["Total roots with multiplicity", n + 2],
          ["Real root", n + 3],
          ["Multiplicity of the real root", n],
          ["b", 3],
        ],
        "Add the degrees of the factors. Each linear factor contributes its exponent to the count. Solve x² = −9 using i² = −1.",
      ),
      bridge: q(
        `Find the real value of (${4 + i}i)².`,
        [["Value", -((4 + i) ** 2)]],
        "Square both factors. Replace i² with −1.",
      ),
    };
  },
  "comprehension-quiz:polynomial-equations-vocabulary": (i) => {
    const terms = ["Zero", "Multiplicity", "Factor"],
      n = i + 2;
    return {
      task: q(
        `Consider P(x) = (x − ${i === 1 ? 5 : n})${["⁴", "³", "²"][i]}(x + 1). Name ${["the term for an input where P vanishes", "the term for the number of times a root occurs", "the term for an expression that divides P exactly"][i]}. ${["Find the positive root.", "Find the number of times the positive root occurs.", "Find a > 0 so that x − a divides P exactly."][i]}`,
        [
          choice("Term", terms[i], ...terms.filter((_, j) => j !== i)),
          [["Positive root", "Number of occurrences", "a"][i], n],
        ],
        "An input that gives zero corresponds to a linear factor. The exponent of that factor tells how often the root occurs.",
      ),
      bridge: q(`Solve x + ${n} = 0.`, [["x", -n]], "Subtract the constant from both sides."),
    };
  },
};
