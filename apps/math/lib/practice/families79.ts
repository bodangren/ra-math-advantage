import { q, choice, yes, graphInputs, type Field, type Family } from "./im3-questions";

function table(xs: number[], ys: number[], variable = "x"): Field[] {
  return xs.map((x, j) => [`Output for ${variable} = ${x}`, ys[j]]);
}

export const families79: Record<string, Family> = {
  "step-by-step-solver:simplify-rational-expressions": (i) => {
    const a = [2, 3, 5][i],
      b = a + 1;
    return {
      task: q(
        `Simplify (x² − ${a * a})/(x − ${a}) to x + c. Keep the original domain. Then evaluate the expression at x = −1.`,
        [
          ["c", a],
          ["Excluded x", a],
          ["Value at −1", a - 1],
        ],
        "Factor the difference of squares. Record the zero of the denominator before you cancel.",
      ),
      bridge: q(
        `Expand (x − ${b})(x + ${b}). Find the constant term.`,
        [["Constant term", -b * b]],
        "Multiply the two constant terms. Keep the sign of the product.",
      ),
    };
  },
  "step-by-step-solver:multiply-divide-rational": (i) => {
    const a = i + 2,
      b = a + 1;
    return {
      task: q(
        `Simplify [${2 * b}x/(x + ${a})] × [(x² − ${a * a})/x] ÷ 2 to mx + c. Record both excluded inputs.`,
        [
          ["m", b],
          ["c", -b * a],
          ["Smaller excluded x", -a],
          ["Larger excluded x", 0],
        ],
        "Mark the zeros of both original denominators. Factor the difference of squares. Multiply by the reciprocal of 2.",
      ),
      bridge: q(
        `Compute (${3 * (b + 1)}/2) ÷ (3/2).`,
        [["Quotient", b + 1]],
        "Turn the divisor upside down. Multiply the fractions and cancel common factors.",
      ),
    };
  },
  "step-by-step-solver:add-subtract-rational": (i) => {
    const a = 4 + i,
      b = i === 1 ? 2 : -2;
    return {
      task: q(
        `Write ${a}/x ${b > 0 ? "+" : "−"} 2/(x + 3) as (mx + c)/[x(x + 3)]. Then evaluate it at x = 2.`,
        [
          ["m", a + b],
          ["c", 3 * a],
          ["Value at 2", a / 2 + b / 5],
        ],
        "Multiply the first numerator by x + 3 and the second by x. Keep the sign between them.",
      ),
      bridge: q(
        `Write 1/x with denominator x(x + ${a + 3}). Find the new numerator at x = −2.`,
        [["Numerator", a + 1]],
        "Multiply the top and bottom by the missing factor. Then substitute −2.",
      ),
    };
  },
  "step-by-step-solver:complex-fractions": (i) => {
    const a = 2 * i + 3;
    return {
      task: q(
        `Simplify (1/x + 1/${a}) ÷ (1/x − 1/${a}). Multiply both parts by ${a}x before you substitute x = 1. The original expression excludes zero.`,
        [
          ["New numerator at 1", a + 1],
          ["New denominator at 1", a - 1],
          ["Quotient at 1", (a + 1) / (a - 1)],
          ["Other excluded x", a],
        ],
        "Distribute the common denominator over each sum and difference. The lower difference must be nonzero.",
      ),
      bridge: q(
        `For nonzero t, simplify (${a + 2}t)(1/t).`,
        [["Product", a + 2]],
        "Divide the coefficient times t by t. The variable factors cancel.",
      ),
    };
  },
  "graphing-explorer:reciprocal-functions": (i) => {
    const h = i + 1,
      k = [-1, 2, 1][i],
      a = [2, -4, 6][i];
    const xs = [h - 2, h - 1, h + 1, h + 2],
      ys = xs.map((x) => a / (x - h) + k);
    return {
      task: q(
        `Plot four points for f(x) = ${a}/(x − ${h}) ${k < 0 ? "−" : "+"} ${Math.abs(k)}. Identify both asymptotes.`,
        [...table(xs, ys), ["Vertical asymptote x =", h], ["Horizontal asymptote y =", k]],
        "Subtract the horizontal shift before you divide. For large inputs, the fraction approaches zero.",
        graphInputs(xs, ys, "Your points on the two branches of the reciprocal graph."),
      ),
      bridge: q(
        `Which input gives a zero denominator in 1/(x − ${h + 1})?`,
        [["Input", h + 1]],
        "Set the denominator equal to zero.",
      ),
    };
  },
  "graphing-explorer:rational-functions": (i) => {
    const h = i + 1,
      xs = [h - 1, h + 1],
      ys = xs.map((x) => (x * x + 1) / (x - h));
    return {
      task: q(
        `Plot one point on each side of the vertical asymptote of y = (x² + 1)/(x − ${h}). Find the slant asymptote y = mx + b.`,
        [
          ...table(xs, ys),
          ["Vertical asymptote x =", h],
          ["m", 1],
          ["b", h],
          yes("Is there a horizontal asymptote?", false),
        ],
        "Divide the numerator by the denominator. The quotient gives the slant line. The remainder term approaches zero far from the vertical asymptote.",
        graphInputs(xs, ys, "Your points on opposite branches of the rational graph."),
      ),
      bridge: q(
        `Expand (x − ${h + 1})(x + ${h + 1}) as x² − c.`,
        [["c", (h + 1) ** 2]],
        "The middle terms cancel. Write the positive square after the minus sign.",
      ),
    };
  },
  "step-by-step-solver:direct-joint-variation": (i) => {
    const k = 2 + i;
    return {
      task: q(
        `The mass of a sheet varies jointly with its length and width. A 2 m by 3 m sheet has a mass of ${6 * k} kg. Use the same material and thickness.`,
        [
          ["Mass per square meter (kg)", k],
          ["Mass of a 4 m by 2 m sheet (kg)", 8 * k],
          ["Mass if only the 4 m length doubles (kg)", 16 * k],
        ],
        "Divide the given mass by the area. With fixed width, mass varies directly with length.",
      ),
      bridge: q(
        `A rectangle is ${k + 2} m long and 3 m wide. Find its area.`,
        [["Area (m²)", 3 * (k + 2)]],
        "Multiply length by width.",
      ),
    };
  },
  "step-by-step-solver:inverse-combined-variation": (i) => {
    const k = 4 * (i + 1);
    return {
      task: q(
        `Time t varies directly with the number of boxes b and inversely with the number of workers w. Four workers pack six boxes in ${k * 1.5} minutes. Use t = kb/w.`,
        [
          ["k", k],
          ["Minutes for 5 boxes with 2 workers", (k * 5) / 2],
          ["Minutes for 5 boxes with 4 workers", (k * 5) / 4],
        ],
        "Multiply the known time by the worker count. Divide by the box count. More workers reduce the time for a fixed job.",
      ),
      bridge: q(
        `The product xy is ${18 + 6 * i}. Find y when x = 3.`,
        [["y", 6 + 2 * i]],
        "Divide the fixed product by the given value of x.",
      ),
    };
  },
  "step-by-step-solver:solve-rational-equations": (i) => {
    const a = 2 + 2 * i;
    return {
      task: q(
        `Solve (x² − ${a * a})/(x − ${a}) = ${2 * a + 1}. First find both roots after clearing the denominator. Check them in the original equation.`,
        [
          ["Smaller candidate", a],
          ["Larger candidate", a + 1],
          ["Valid solution", a + 1],
        ],
        "Factor the numerator. After you clear the denominator, move both terms to one side and factor. Reject inputs that cause division by zero.",
      ),
      bridge: q(
        `Which value of x is outside the domain of (x + ${a + 2})/(x + ${a + 2})?`,
        [["x", -a - 2]],
        "Check the denominator before canceling.",
      ),
    };
  },
  "comprehension-quiz:rational-functions-vocabulary": (i) => {
    const h = i + 2,
      a = 2 * i + 3;
    return {
      task: q(
        `Consider y = (x − ${h})/[(x − ${h})(x − ${a})]. Classify the missing inputs and give the asymptotes.`,
        [
          choice(`Feature at x = ${h}`, "Hole", "Vertical asymptote", "Zero"),
          choice(`Feature at x = ${a}`, "Vertical asymptote", "Hole", "Zero"),
          ["Vertical asymptote x =", a],
          ["Horizontal asymptote y =", 0],
        ],
        "A canceled factor can leave a missing point. A remaining denominator zero can give a vertical asymptote. Check the limit for large inputs.",
      ),
      bridge: q(
        `Find the zero of the factor x + ${h}.`,
        [["Zero", -h]],
        "Set the factor equal to zero. Subtract the constant from both sides.",
      ),
    };
  },
  "comprehension-quiz:sampling-methods": (i) => {
    const method = ["Convenience", "Stratified random", "Voluntary response"];
    const bias = ["Undercoverage", "None described", "Self-selection"];
    const plan = [
      "The council asks the first 30 students in the library at lunch. Students with other lunch times cannot take part.",
      "The council randomly selects 10% of each grade from complete lists. Every selected student answers.",
      "The council posts a survey link for all students. Anyone who wants to answer can use it.",
    ][i];
    return {
      task: q(
        `A council wants to estimate support for a new timetable among all students. ${plan} The question uses neutral wording.`,
        [
          choice("Sampling method", method[i], ...method.filter((x) => x !== method[i])),
          choice("Main source of bias in the plan", bias[i], ...bias.filter((x) => x !== bias[i])),
          yes("Does the plan support generalization to the school?", i === 1),
        ],
        "Check who can take part. Identify who selects the respondents. Look for a random draw within each group.",
      ),
      bridge: q(
        `A survey samples ${10 + i * 2} of ${100 + i * 20} students in one grade. The claim concerns the entire grade.`,
        [["Population size", 100 + i * 20]],
        "The population includes everyone the claim describes.",
      ),
    };
  },
  "comprehension-quiz:probability-simulations": (i) => {
    const n = [2, 4, 7][i],
      wins = [5, 6, 14][i];
    return {
      task: q(
        `A simulation generates independent uniform digits from 0 through 9. Digits 0 through ${n - 1} count as wins. There are ${wins} wins in 20 trials. Use probabilities from 0 to 1.`,
        [
          ["Theoretical probability", n / 10],
          ["Experimental probability", wins / 20],
          ["Absolute difference", Math.abs(wins - 2 * n) / 20],
          choice(
            "Experimental result relative to theory",
            i === 0 ? "Above" : i === 1 ? "Below" : "Equal",
            ...(i === 0 ? ["Below", "Equal"] : i === 1 ? ["Above", "Equal"] : ["Above", "Below"]),
          ),
        ],
        "Count the winning digits, including zero. Divide wins by trials for the experimental value. Compare before taking the absolute difference.",
      ),
      bridge: q(
        `How many whole numbers are in the interval from 0 through ${n}, including both endpoints?`,
        [["Count", n + 1]],
        "Include zero as one of the possible outcomes.",
      ),
    };
  },
  "comprehension-quiz:data-distributions": (i) => {
    const m = 8 + 2 * i,
      a = 2 + i,
      b = [3, 2, 4][i];
    return {
      task: q(
        `Population A has values ${m - a}, ${m - a}, ${m + a}, ${m + a}. Population B has values ${m - b}, ${m - b}, ${m + b}, ${m + b}. Compare their spreads.`,
        [
          ["Common mean", m],
          ["Population standard deviation of A", a],
          ["Population standard deviation of B", b],
          choice(
            "Greater standard deviation",
            a > b ? "A" : a < b ? "B" : "Equal",
            ...(a > b ? ["B", "Equal"] : a < b ? ["A", "Equal"] : ["A", "B"]),
          ),
        ],
        "Find the mean. Square each distance from the mean. Divide the sum by the population size and take the square root.",
      ),
      bridge: q(
        `Find the mean of ${m - 4} and ${m}.`,
        [["Mean", m - 2]],
        "Add the values and divide by two.",
      ),
    };
  },
  "comprehension-quiz:two-variable-data": (i) => {
    const d = [2, -1, 3][i];
    return {
      task: q(
        `A scatter plot contains (1, ${5 + d}), (2, ${5 + 2 * d}) and (3, ${5 + 3 * d}). Extend the linear pattern by one step.`,
        [
          ["Change in y per unit increase in x", d],
          ["Predicted y at x = 4", 5 + 4 * d],
          choice(
            "Direction of association",
            d > 0 ? "Positive" : "Negative",
            d > 0 ? "Negative" : "Positive",
            "Neither",
          ),
        ],
        "Read the pairs in increasing order of x. Subtract consecutive y-values. Add that change once more.",
      ),
      bridge: q(
        `A reading goes from 6 to ${6 + [3, -2, 4][i]}. What is the signed change?`,
        [["Change", [3, -2, 4][i]]],
        "Subtract the first value from the last.",
      ),
    };
  },
  "comprehension-quiz:normal-distribution": (i) => {
    const m = 60 + 10 * i,
      z = [1, -2, 3][i],
      pct = [68, 95, 99.7][i];
    return {
      task: q(
        `A normal distribution has mean ${m} and standard deviation 5. Find the z-score of ${m + 5 * z}. Use the 68–95–99.7 rule for the symmetric interval centered at the mean with this observation as one endpoint.`,
        [
          ["z-score", z],
          ["Percent inside this interval", pct],
          ["Percent above the upper endpoint", [16, 2.5, 0.15][i]],
        ],
        "Subtract the mean and divide by the standard deviation. Use the absolute z-score for the interval. Split the remaining percent equally between the tails.",
      ),
      bridge: q(
        `A value is ${[2, 3, 4][i]} standard deviations ${i === 1 ? "below" : "above"} its mean. The standard deviation is 5.`,
        [["Value minus mean", [10, -15, 20][i]]],
        "Multiply the distance in standard deviations by 5. Values below the mean have a negative deviation.",
      ),
    };
  },
  "comprehension-quiz:confidence-intervals": (i) => {
    const m = [76, 48, 35][i],
      e = 3 + i;
    const data =
      i === 1
        ? "A sample mean travel time is 48 minutes. The margin of error is 4 minutes."
        : "A random sample shows " +
          m +
          "% support. The margin of error is " +
          e +
          " percentage points.";
    return {
      task: q(
        `${data} Construct the confidence interval in ${i === 1 ? "minutes" : "percent"}. Check whether it contains ${[80, 50, 37][i]}${i === 1 ? " minutes" : "%"}.`,
        [
          ["Lower endpoint", m - e],
          ["Upper endpoint", m + e],
          yes("Is the comparison value inside?", i !== 0),
        ],
        "Subtract the margin from the estimate for the lower endpoint. Add it for the upper endpoint. Compare the proposed value with both limits.",
      ),
      bridge: q(
        `Find half the width of the interval from 10 to ${18 + 2 * i}.`,
        [["Half-width", 4 + i]],
        "Subtract the smaller endpoint from the larger one. Divide by two.",
      ),
    };
  },
  "graphing-explorer:statistical-graphs": (i) => {
    const xs = [1, 2, 3],
      ys = [
        [1, 5, 6],
        [8, 6, 2],
        [7, 2, 7],
      ][i];
    const directions = ["Positive", "Negative", "Neither"];
    return {
      task: q(
        `Plot the data pairs (3, ${ys[2]}), (1, ${ys[0]}) and (2, ${ys[1]}). Identify the direction of the linear association.`,
        [
          ...table(xs, ys),
          choice(
            "Linear association",
            directions[i],
            ...directions.filter((d) => d !== directions[i]),
          ),
        ],
        "Match each first coordinate with its own second coordinate. Compare the trend from left to right. A symmetric dip has no linear trend.",
        graphInputs(xs, ys, "Your scatter plot shows three paired measurements."),
      ),
      bridge: q(
        `Which coordinate gives the height of the point (2, ${4 + i})? Enter its value.`,
        [["Height", 4 + i]],
        "Read the second coordinate for vertical position.",
      ),
    };
  },
  "step-by-step-solver:unit-circle-values": (i) => {
    const r = ["π/6", "π/2", "5π/6"][i],
      cs = ["√3/2", "0", "−√3/2"];
    return {
      task: q(
        `The angle θ = ${r} radians starts on the positive x-axis. Give its degree measure and the coordinates of its point on the unit circle.`,
        [
          ["Angle in degrees", 30 + 60 * i],
          ["Vertical coordinate sin θ", i === 1 ? 1 : 0.5],
          choice(
            "Horizontal coordinate cos θ",
            cs[i],
            ...cs.filter((c) => c !== cs[i]),
            "1/2",
            "−1/2",
          ),
        ],
        "Multiply radians by 180/π. Locate the angle. Use the special triangle or the axis point. Check both coordinate signs.",
      ),
      bridge: q(
        `Convert ${["π/3", "π/4", "π"][i]} radians to degrees.`,
        [["Degrees", [60, 45, 180][i]]],
        "A half turn measures π radians or 180 degrees.",
      ),
    };
  },
  "step-by-step-solver:reference-angles": (i) => {
    const angle = [120, 210, 315][i],
      fn = ["cos", "sin", "tan"][i];
    return {
      task: q(
        `Use a reference angle to find ${fn}(${angle}°). Also determine the sign of sin(${angle}°).`,
        [
          ["Reference angle in degrees", [60, 30, 45][i]],
          [`${fn}(${angle}°)`, i === 2 ? -1 : -0.5],
          choice(
            "Sign of sine",
            i === 0 ? "Positive" : "Negative",
            i === 0 ? "Negative" : "Positive",
            "Zero",
          ),
        ],
        "Measure the acute angle to the nearest horizontal ray. Use its special-angle value. Use the quadrant to find each sign.",
      ),
      bridge: q(
        `How many degrees separate ${[110, 215, 310][i]}° from the nearest multiple of 180°?`,
        [["Distance in degrees", [70, 35, 50][i]]],
        "Find the nearest horizontal direction. Take the absolute difference in degrees.",
      ),
    };
  },
  "step-by-step-solver:periodic-modeling": (i) => {
    const p = 8 + 4 * i,
      a = 3 + i,
      m = a + 4;
    return {
      task: q(
        `A rotating light reaches its highest point of ${m + a} m at time 0. It reaches its lowest point of 4 m after ${p / 2} seconds. Use a cosine model with constant rotation speed. These are consecutive extrema.`,
        [
          ["Period (s)", p],
          ["Amplitude (m)", a],
          [`Height at ${p / 4} s (m)`, m],
          [`Height at ${p + p / 2} s (m)`, m - a],
        ],
        "The trip from highest to lowest takes half a cycle. A quarter turn reaches the midline. Heights repeat after one full cycle.",
      ),
      bridge: q(
        `A wheel turns once in ${8 + 4 * i} s at constant speed. How long does a quarter turn take?`,
        [["Seconds", 2 + i]],
        "Divide the full rotation time by four.",
      ),
    };
  },
  "graphing-explorer:sine-cosine-graphs": (i) => {
    const a = 2 + i,
      step = i + 1,
      xs = [0, 1, 2, 3, 4].map((j) => 1 + j * step);
    const ys = i === 1 ? [a, 0, -a, 0, a] : [0, a, 0, -a, 0];
    return {
      task: q(
        `Plot one cycle of y = ${a} ${i === 1 ? "cos" : "sin"}(π(x − 1)/${2 * step}). Use radians. Identify the amplitude and period.`,
        [...table(xs, ys), ["Amplitude", a], ["Period", 4 * step]],
        "Start at x = 1. Each quarter cycle increases the angle by π/2. Multiply each basic sine or cosine value by the amplitude.",
        graphInputs(xs, ys, "Your five points mark quarter cycles from the shifted start.", "wave"),
      ),
      bridge: q(
        `Find the amplitude of y = −${a + 1} sin x.`,
        [["Amplitude", a + 1]],
        "Take the absolute value of the number outside the sine function.",
      ),
    };
  },
  "graphing-explorer:tangent-reciprocal-graphs": (i) => {
    const fn = ["tan", "sec", "cot"][i];
    const xs = [
        [-1, 0, 1],
        [-4, 0, 4],
        [1, 2, 3],
      ][i],
      ys = [
        [-1, 0, 1],
        [-1, 1, -1],
        [1, 0, -1],
      ][i];
    const lower = ["cos", "cos", "sin"][i];
    return {
      task: q(
        `Plot y = ${fn}(θ) at the given inputs. One horizontal unit equals π/4 radians, so θ = nπ/4. Find the first vertical asymptote strictly to the right of n = 0. Give the least positive period in horizontal units. Compare the vertical asymptotes with those of cosecant.`,
        [
          ...table(xs, ys, "n"),
          ["Asymptote at n =", i === 2 ? 4 : 2],
          ["Period in units of π/4", i === 1 ? 8 : 4],
          yes("Does cosecant have the same vertical asymptotes?", i === 2),
        ],
        "Use tan θ = sin θ / cos θ, sec θ = 1 / cos θ, cot θ = cos θ / sin θ and csc θ = 1 / sin θ. Locate zeros of the denominator. A half turn reverses both coordinates.",
        graphInputs(xs, ys, "Your points use horizontal units of π/4 radians."),
      ),
      bridge: q(
        `Write ${fn}(θ) as a fraction using sine or cosine. Use the standard ratio.`,
        [
          choice(
            "Numerator",
            ["sin", "1", "cos"][i],
            ...["sin", "1", "cos"].filter((_, j) => j !== i),
          ),
          choice("Denominator", lower, lower === "cos" ? "sin" : "cos"),
        ],
        "Tangent divides the vertical coordinate by the horizontal coordinate. Cotangent reverses that ratio. Secant is the reciprocal of the horizontal coordinate.",
      ),
    };
  },
  "graphing-explorer:trig-transformations": (i) => {
    const h = 1 + i,
      k = [3, -2, 1][i],
      xs = [0, 1, 2, 3, 4].map((j) => j + h),
      ys = [k, k + 2, k, k - 2, k];
    return {
      task: q(
        `Translate y = 2 sin(πx/2) to y = 2 sin(π(x − ${h})/2) ${k < 0 ? "−" : "+"} ${Math.abs(k)}. Plot one cycle. Give the right shift from the displayed formula and the new midline.`,
        [...table(xs, ys), ["Shift to the right", h], ["Midline y =", k]],
        "Find the input that makes the new angle zero. Move right in unit steps. Add the outside constant to each output.",
        graphInputs(xs, ys, "Your points show the translated sine wave.", "wave"),
      ),
      bridge: q(
        `For which x does π(x − ${h + 1})/2 equal zero?`,
        [["x", h + 1]],
        "Set the expression inside the parentheses equal to zero.",
      ),
    };
  },
  "step-by-step-solver:inverse-trig": (i) => {
    const a = ["1/2", "−1/2", "√2/2"][i],
      b = ["1/2", "−1/2", "−√2/2"][i];
    return {
      task: q(
        `Evaluate arcsin(${a}) and arccos(${b}). Give the principal values in degrees.`,
        [
          ["Inverse sine in degrees", [30, -30, 45][i]],
          ["Inverse cosine in degrees", [60, 120, 135][i]],
        ],
        "Choose a sine angle from −90° to 90°. Choose a cosine angle from 0° to 180°. Check the signs on the unit circle.",
      ),
      bridge: q(
        `Start on the positive x-axis. Turn counterclockwise through ${["one quarter", "one half", "three quarters"][i]} of a full circle.`,
        [["Angle in degrees", 90 * (i + 1)]],
        "Multiply the fraction of a turn by 360°.",
      ),
    };
  },
  "step-by-step-solver:symmetry-periodicity": (i) => {
    const x = [0.6, -0.8, -0.6][i],
      y = [0.8, 0.6, -0.8][i];
    return {
      task: q(
        `The point (${x}, ${y}) represents θ on the unit circle. Use reflection across the x-axis and full turns to find the following values.`,
        [
          ["cos(−θ)", x],
          ["sin(−θ)", -y],
          ["sin(θ + 4π)", y],
        ],
        "Reflection across the horizontal axis changes only the vertical coordinate. Each complete turn returns to the original point.",
      ),
      bridge: q(
        `Find the angle from 0° to less than 360° that ends on the same ray as ${[390, 800, 510][i]}°.`,
        [["Degrees", [30, 80, 150][i]]],
        "Subtract full turns of 360° until the angle lies in the given interval.",
      ),
    };
  },
  "comprehension-quiz:trigonometric-vocabulary": (i) => {
    const a = 2 + i,
      m = 5 + i,
      p = 6 + 2 * i,
      terms = ["Period", "Amplitude", "Midline"];
    return {
      task: q(
        `A sinusoid has consecutive peaks at (1, ${m + a}) and (${1 + p}, ${m + a}). Its minimum is ${m - a}. Identify its features.`,
        [
          ["Amplitude", a],
          ["Midline y =", m],
          ["Period", p],
          choice(
            [
              "Term for the horizontal length of one cycle",
              "Term for the distance from a peak to the center line",
              "Term for the horizontal line halfway between the extremes",
            ][i],
            terms[i],
            ...terms.filter((t) => t !== terms[i]),
          ),
        ],
        "Use half the vertical range for amplitude. Average the extremes to locate the midline. Measure one cycle along the horizontal axis.",
      ),
      bridge: q(
        `Two points have x-coordinates 3 and ${11 + 4 * i}. Find their horizontal separation.`,
        [["Distance", 8 + 4 * i]],
        "Subtract the smaller horizontal coordinate from the larger one.",
      ),
    };
  },
};
