import { q, choice, round, samples, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Point = [number, number];
type Unit = "deg" | "rad";

/** A choice field from one shared list of options. */
const pick = (label: string, options: string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));

const show = (n: number) => String(n).replace("-", "−");
const pair = ([x, y]: Point) => `(${show(x)}, ${show(y)})`;
/** The factor before a function name: 1 prints nothing and −1 prints only the sign. */
const lead = (a: number) => (a === 1 ? "" : a === -1 ? "−" : show(a) + " ");
/** A constant after a term: " + 3", " − 3" or nothing. */
const plus = (k: number) => (k === 0 ? "" : k > 0 ? ` + ${k}` : ` − ${-k}`);
/** (n/d) times a symbol: 3θ, θ/2, 2π/3. */
const times = (n: number, d: number, symbol: string) =>
  `${n < 0 ? "−" : ""}${Math.abs(n) === 1 ? "" : Math.abs(n)}${symbol}${d === 1 ? "" : `/${d}`}`;

// Every angle below is a number of half turns. One half turn is 180° or π radians.
const inUnit = (halfTurns: number, unit: Unit) => (unit === "deg" ? halfTurns * 180 : halfTurns);
const angle = (label: string, halfTurns: number, unit: Unit): Field => [
  `${label} (${unit === "deg" ? "degrees" : "multiple of π"})`,
  inUnit(halfTurns, unit),
];
const variable = (unit: Unit) => (unit === "deg" ? "θ" : "x");
const unitNote = (unit: Unit) =>
  unit === "deg"
    ? "Use degrees."
    : "Use radians. Enter each angle as a multiple of π. For example, for 5π/7 enter 5/7.";
const angleText = ([n, d]: Point, unit: Unit) =>
  unit === "deg" ? `${show(n)}°` : n === 0 ? "0" : times(n, d, "π");
const halfTurnsOf = ([n, d]: Point, unit: Unit) => (unit === "deg" ? n / 180 : n / d);

/** The quarter-cycle points of mid + amp cos(2π(x − peak)/period) from start to stop. */
function landmarks(
  mid: number,
  amp: number,
  period: number,
  peak: number,
  start: number,
  stop: number,
): Point[] {
  const quarter = period / 4;
  const first = Math.ceil((start - peak) / quarter - 1e-9);
  const last = Math.floor((stop - peak) / quarter + 1e-9);
  return Array.from({ length: last - first + 1 }, (_, j) => {
    const n = first + j;
    return [round(peak + n * quarter, 5), mid + amp * [1, 0, -1, 0][((n % 4) + 4) % 4]];
  });
}
const waveChart = (...args: Parameters<typeof landmarks>): Chart => {
  const [mid, amp, period, peak, start, stop] = args;
  return {
    kind: "curve",
    points: samples(
      start,
      stop,
      12 * (stop - start),
      (x) => mid + amp * Math.cos((2 * Math.PI * (x - peak)) / period),
    ),
    description: `A smooth wave. It goes through these points in order: ${landmarks(...args)
      .map(pair)
      .join(", ")}.`,
  };
};

const quadrants = ["I", "II", "III", "IV"];
const circleValues = ["−√3/2", "−√2/2", "−1/2", "1/2", "√2/2", "√3/2"];
const tangentValues = ["−√3", "−1", "−√3/3", "√3/3", "1", "√3"];

const starts = [
  "y = a cos(bt) + d",
  "y = −a cos(bt) + d",
  "y = a sin(bt) + d",
  "y = −a sin(bt) + d",
];
const graphRules = ["y = a sin(bx)", "y = −a sin(bx)", "y = a cos(bx)", "y = −a cos(bx)"];

const principal = {
  arcsin: "−90° ≤ θ ≤ 90°",
  arccos: "0° ≤ θ ≤ 180°",
  arctan: "−90° < θ < 90°",
};
const principalRanges = [...Object.values(principal), "0° ≤ θ < 360°"];

const span = ([a, b]: Point) => `x = ${show(a)} to x = ${show(b)}`;
const concavities = ["Concave up", "Concave down", "Neither, the graph is a line"];
const rateTrends = ["They increase", "They decrease", "They stay the same"];

export const set09: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.find-values-of-trigonometric-functions-by-using-reference-an",
    make: (form) => {
      const rows: [string, Point, Unit, Point, number, Point, string][] = [
        ["sin", [-150, 1], "deg", [210, 1], 3, [30, 1], "−1/2"],
        ["cos", [17, 6], "rad", [5, 6], 2, [1, 6], "−√3/2"],
        ["tan", [660, 1], "deg", [300, 1], 4, [60, 1], "−√3"],
        ["sin", [-7, 4], "rad", [1, 4], 1, [1, 4], "√2/2"],
        ["cos", [495, 1], "deg", [135, 1], 2, [45, 1], "−√2/2"],
        ["tan", [-2, 3], "rad", [4, 3], 3, [1, 3], "√3"],
        ["cos", [-420, 1], "deg", [300, 1], 4, [60, 1], "1/2"],
        ["sin", [-17, 3], "rad", [1, 3], 1, [1, 3], "√3/2"],
        ["tan", [930, 1], "deg", [210, 1], 3, [30, 1], "√3/3"],
        ["sin", [-13, 3], "rad", [5, 3], 4, [1, 3], "−√3/2"],
        ["cos", [-330, 1], "deg", [30, 1], 1, [30, 1], "√3/2"],
        ["tan", [11, 4], "rad", [3, 4], 2, [1, 4], "−1"],
      ];
      const [fn, given, unit, coterminal, quadrant, reference, value] = rows[form];
      const text = angleText(given, unit);
      return q(
        `Use a reference angle to find the exact value of ${fn}(${text}). ${unitNote(unit)}`,
        [
          angle(
            `Coterminal angle from 0 up to, but not including, ${unit === "deg" ? "360°" : "2π"}`,
            halfTurnsOf(coterminal, unit),
            unit,
          ),
          pick("Quadrant of the terminal side", quadrants, quadrants[quadrant - 1]),
          angle("Reference angle", halfTurnsOf(reference, unit), unit),
          pick(`Exact value of ${fn}(${text})`, fn === "tan" ? tangentValues : circleValues, value),
        ],
        "Add or subtract full turns first. The reference angle is the acute angle to the x-axis. The quadrant gives the sign.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-values-of-trigonometric-functions-of-general-angles",
    make: (form) => {
      const hint =
        "Find r with r² = x² + y². Then use sin θ = y/r, cos θ = x/r and tan θ = y/x. The values of csc θ, sec θ and cot θ are the reciprocals of these. Keep the signs of x and y.";
      const ask = (x: number, y: number, fields: Field[]) =>
        q(
          `The terminal side of θ in standard position goes through ${pair([x, y])}. Let r be the distance from the origin to this point. Find r and the exact trigonometric values.`,
          fields,
          hint,
        );
      const triple = (x: number, y: number, r: number, extra: "csc" | "sec" | "cot") =>
        ask(x, y, [
          ["r", r],
          ["sin θ", y / r],
          ["cos θ", x / r],
          ["tan θ", y / x],
          [`${extra} θ`, { csc: r / y, sec: r / x, cot: x / y }[extra]],
        ]);
      const undefinedPairs = [
        "tan θ and sec θ",
        "csc θ and cot θ",
        "sin θ and csc θ",
        "No function is undefined",
      ];
      return [
        () => triple(-3, 4, 5, "sec"),
        () => triple(8, -15, 17, "csc"),
        () => triple(-20, -21, 29, "cot"),
        () =>
          ask(0, -7, [
            ["r", 7],
            ["sin θ", -1],
            ["cos θ", 0],
            pick("Undefined functions", undefinedPairs, undefinedPairs[0]),
          ]),
        () => triple(12, 35, 37, "sec"),
        () => triple(-9, 40, 41, "csc"),
        () =>
          ask(6, -6, [
            ["r = k√2. Value of k", 6],
            choice("sin θ", "−√2/2", "√2/2", "−√2", "−1/2"),
            choice("sec θ", "√2", "−√2", "√2/2", "2"),
            ["tan θ", -1],
          ]),
        () => triple(7, -24, 25, "cot"),
        () =>
          ask(-5, 0, [
            ["r", 5],
            ["sin θ", 0],
            ["sec θ", -1],
            pick("Undefined functions", undefinedPairs, undefinedPairs[1]),
          ]),
        () => triple(-11, -60, 61, "sec"),
        () =>
          ask(-4, -8, [
            ["r = k√5. Value of k", 4],
            choice("sin θ", "−2√5/5", "2√5/5", "−√5/5", "−√5/2"),
            choice("cos θ", "−√5/5", "√5/5", "−2√5/5", "−√5"),
            ["tan θ", 2],
          ]),
        () => triple(24, 10, 26, "csc"),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.find-values-of-trigonometric-functions-that-model-periodic-e",
    make: (form) => {
      const rule = (
        story: string,
        time: number,
        timeUnit: string,
        period: number,
        within: number,
        result: Field,
      ) =>
        q(
          `${story} The angle is in radians. Find the value of the model at t = ${time}. First replace the angle at t = ${time} with its coterminal angle from 0 up to, but not including, 2π.`,
          [
            [`Period in ${timeUnit}`, period],
            ["Coterminal angle (multiple of π, for 5π/7 enter 5/7)", within],
            result,
          ],
          "Divide 2π by the multiplier of t to find the period. Remove full turns of 2π from the angle. Then evaluate the function.",
        );
      const turn = (story: string, item: string, time: number, values: number[], unit: string) =>
        q(
          `${story} Find the ${item} ${time} seconds after the start.`,
          [
            ["Period in seconds", values[0]],
            [`Greatest ${item} (${unit})`, values[1]],
            [`Midline of the ${item} (${unit})`, values[2]],
            [`The ${item} at ${time} seconds (${unit})`, values[3]],
          ],
          "Find the time for one turn. Remove the full turns from the given time. Then use the cosine of the remaining angle.",
        );
      return [
        () =>
          rule(
            "A marker on a machine has height h(t) = 50 + 10 sin(πt/6) cm after t seconds.",
            31,
            "seconds",
            12,
            7 / 6,
            ["Height at 31 seconds (cm)", 45],
          ),
        () =>
          rule(
            "A seat on a ride has height h(t) = 15 − 12 cos(πt/15) m after t seconds.",
            40,
            "seconds",
            30,
            2 / 3,
            ["Height at 40 seconds (m)", 21],
          ),
        () =>
          turn(
            "A wheel makes 4 turns each minute at a constant speed. Its diameter is 18 m. A seat starts at its lowest point, 1 m above the ground.",
            "height",
            25,
            [15, 19, 10, 14.5],
            "m",
          ),
        () =>
          rule(
            "The water depth in a harbor is d(t) = 6 + 2.5 cos(πt/6) m after t hours.",
            20,
            "hours",
            12,
            4 / 3,
            ["Depth at 20 hours (m)", 4.75],
          ),
        () =>
          rule(
            "The temperature in a greenhouse is T(t) = 18 + 6 sin(π(t − 8)/12) °C, t hours after midnight on Monday.",
            38,
            "hours",
            24,
            1 / 2,
            ["Temperature at t = 38 (°C)", 24],
          ),
        () =>
          rule(
            "A mass on a spring has displacement y(t) = −8 cos(πt/4) cm after t seconds.",
            27,
            "seconds",
            8,
            3 / 4,
            ["The exact displacement is k√2 cm. Value of k", 4],
          ),
        () =>
          turn(
            "A wheel makes 5 turns every 2 minutes at a constant speed. Its diameter is 20 m. A seat starts at its highest point. The lowest point is 3 m above the ground.",
            "height",
            100,
            [24, 23, 13, 18],
            "m",
          ),
        () =>
          rule(
            "The length of daylight in a town is D(t) = 12 + 3 sin(πt/6) hours, t months after March 21.",
            22,
            "months",
            12,
            5 / 3,
            [
              "Length of daylight at 22 months (hours, to the nearest tenth)",
              round(12 - (3 * Math.sqrt(3)) / 2, 1),
            ],
          ),
        () =>
          rule(
            "The tip of a pendulum has horizontal position x(t) = 9 cos(2πt/3) cm after t seconds.",
            7,
            "seconds",
            3,
            2 / 3,
            ["Position at 7 seconds (cm)", -4.5],
          ),
        () =>
          rule(
            "A point on a belt has height h(t) = 30 − 14 sin(πt/9) cm after t seconds.",
            39,
            "seconds",
            18,
            1 / 3,
            ["Height at 39 seconds (cm, to the nearest tenth)", round(30 - 7 * Math.sqrt(3), 1)],
          ),
        () =>
          turn(
            "A gear makes 10 turns each minute at a constant speed. Its diameter is 14 inches. A tooth on the rim starts at its closest point to a wall, 3 inches from the wall.",
            "distance from the wall",
            44,
            [6, 17, 10, 13.5],
            "inches",
          ),
        () =>
          rule(
            "A cork on the water has height h(t) = 20 + 16 cos(πt/10) cm above the bottom of a tank after t seconds.",
            65,
            "seconds",
            20,
            1 / 2,
            ["Height at 65 seconds (cm)", 20],
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.model-periodic-real-world-situations-with-sine-and-cosine-fu",
    make: (form) => {
      const rows: [string, number, number, number, number, string, number][] = [
        [
          "A wheel has a diameter of 30 m and makes 3 turns each minute. A mark on the rim starts at the bottom. Model its signed height y above the axle in meters, with t in minutes.",
          15,
          6,
          0,
          1,
          "4 minutes",
          12,
        ],
        [
          "The water depth at a pier is greatest, 9 m, at t = 0. The least depth is 5 m. The next greatest depth occurs 12 hours after the first. Model the depth y in meters, with t in hours.",
          2,
          1 / 6,
          7,
          0,
          "3 days",
          6,
        ],
        [
          "A mass on a spring moves up and down. The distance from its lowest point to its highest point is 14 cm. It makes 5 cycles in 10 seconds. At t = 0 it goes up through its middle position, y = 0. Model its displacement y in centimeters, with t in seconds.",
          7,
          1,
          0,
          2,
          "45 seconds",
          22.5,
        ],
        [
          "The temperature of a room changes between 17°C and 23°C. It takes 4 minutes to go from the lowest value to the next highest value. At t = 0 the temperature is 20°C and it falls. Model the temperature y in °C, with t in minutes.",
          3,
          1 / 4,
          20,
          3,
          "60 minutes",
          7.5,
        ],
        [
          "A pendulum starts at its minimum height, 0.5 m, at t = 0. It gets to its next maximum height, 0.9 m, after 1.5 seconds. Model its height y in meters, with t in seconds.",
          0.2,
          2 / 3,
          0.7,
          1,
          "24 seconds",
          8,
        ],
        [
          "A ride has a wheel with a diameter of 50 m. The center is 28 m above the ground. One turn takes 40 seconds. At t = 0 a seat is level with the center and it moves up. Model the height y of the seat above the ground in meters, with t in seconds.",
          25,
          1 / 20,
          28,
          2,
          "5 minutes",
          7.5,
        ],
        [
          "A buoy moves up and down through 8 complete cycles in 32 seconds. The distance between its highest and lowest points is 6 feet. Its middle position is y = 0. It starts at the highest point. Model its position y in feet, with t in seconds.",
          3,
          1 / 2,
          0,
          0,
          "2 minutes",
          30,
        ],
        [
          "The center of a clock is 150 cm above the floor. The minute hand is 10 cm long. Model the height y of its tip above the floor in centimeters, with t in minutes after noon.",
          10,
          1 / 30,
          150,
          0,
          "3 hours",
          3,
        ],
        [
          "The distance from a piston to a plate changes between 4 cm and 16 cm. The piston makes 300 cycles each minute. At t = 0 the distance is 10 cm and it decreases. Model the distance y in centimeters, with t in seconds.",
          6,
          10,
          10,
          3,
          "12 seconds",
          60,
        ],
        [
          "Waves pass a post. The mean water level is 2.4 m and the lowest level is 1.8 m. The time from one highest level to the next is 5 seconds. At t = 0 the water is at the mean level and it falls. Model the water level y in meters, with t in seconds.",
          0.6,
          2 / 5,
          2.4,
          3,
          "1 minute",
          12,
        ],
        [
          "A gear has a diameter of 16 inches and makes 24 turns each minute. At t = 0 a point on the rim is at its closest position to a wall, 3 inches away. Model its distance y from the wall in inches, with t in seconds.",
          8,
          4 / 5,
          11,
          1,
          "20 seconds",
          8,
        ],
        [
          "The blood pressure of a patient changes between 80 and 120 mmHg. The heart beats 75 times each minute, and each beat is one cycle. At t = 0 the pressure is 100 mmHg and it rises. Model the pressure y in mmHg, with t in seconds.",
          20,
          5 / 2,
          100,
          2,
          "20 seconds",
          25,
        ],
      ];
      const [story, a, k, d, start, time, cycles] = rows[form];
      return q(
        `${story} Use a > 0 and b > 0. Assume that the motion is sinusoidal and use radians.`,
        [
          pick("Rule that agrees with the start", starts, starts[start]),
          ["a", a],
          ["b = kπ. Value of k", k],
          ["d", d],
          [`Number of cycles in ${time}`, cycles],
        ],
        "Find the middle value and the distance from it to a maximum. Find the time for one cycle. Then check the position and the direction at t = 0.",
      );
    },
  },
  {
    id: "math.us-hs.skill.read-a-period-from-consecutive-peaks-or-troughs",
    make: (form) => {
      const ask = (
        prompt: string,
        kind: "maximum" | "minimum",
        first: number,
        second: number,
        period: number,
        note: string,
        chart?: Chart,
      ) =>
        q(
          `${prompt} Give the inputs of the first two ${kind} points from left to right. Then find the period.`,
          [
            [`Input of the first ${kind}${note}`, first],
            [`Input of the second ${kind}${note}`, second],
            [`Period${note}`, period],
          ],
          "Find two neighboring points with the same extreme height. Subtract their inputs, not their heights.",
          chart,
        );
      const graph = "Read the sinusoidal graph.";
      const listed = (name: string, points: Point[]) =>
        `${name} goes through these quarter-cycle points in order: ${points.map(pair).join(", ")}.`;
      return [
        () =>
          ask(
            `${graph} The horizontal axis shows the time in seconds.`,
            "maximum",
            1,
            5,
            4,
            " (seconds)",
            waveChart(2, 3, 4, 1, 0, 10),
          ),
        () =>
          ask(
            `${graph} The horizontal axis shows the time in hours.`,
            "minimum",
            2,
            8,
            6,
            " (hours)",
            waveChart(1, 2, 6, 5, 0, 12),
          ),
        () => ask(listed("A sine curve", landmarks(4, 3, 12, 3, 0, 18)), "maximum", 3, 15, 12, ""),
        () =>
          ask(
            `${listed("A cosine curve", landmarks(-1, 2, 180, 0, 0, 270))} The first coordinate is an angle in degrees.`,
            "minimum",
            90,
            270,
            180,
            " (degrees)",
          ),
        () =>
          ask(
            `${graph} The horizontal axis shows the distance in meters.`,
            "maximum",
            6,
            14,
            8,
            " (meters)",
            waveChart(-1, 3, 8, 6, 0, 20),
          ),
        () =>
          ask(
            `${graph} The horizontal axis shows the time in days.`,
            "minimum",
            9,
            24,
            15,
            " (days)",
            waveChart(4, 3, 15, 1.5, 0, 30),
          ),
        () =>
          ask(
            "A sinusoidal curve goes through these quarter-cycle points in order: (0, 0), (π/4, −5), (π/2, 0), (3π/4, 5), (π, 0), (5π/4, −5), (3π/2, 0). Enter each input as a multiple of π. For example, for 5π/7 enter 5/7.",
            "minimum",
            1 / 4,
            5 / 4,
            1,
            " (multiple of π)",
          ),
        () =>
          ask(
            `${listed("The graph of a signal", landmarks(4, 2, 0.8, 0.3, 0.1, 1.3))} The first coordinate is the time in seconds.`,
            "maximum",
            0.3,
            1.1,
            0.8,
            " (seconds)",
          ),
        () => ask(graph, "maximum", -3, 4, 7, "", waveChart(1, 4, 7, 4, -5, 5)),
        () =>
          ask(
            `${graph} The horizontal axis shows the time in minutes.`,
            "minimum",
            1,
            4,
            3,
            " (minutes)",
            waveChart(-1, 2, 3, 2.5, 0, 9),
          ),
        () =>
          ask(
            `${graph} The horizontal axis shows the time in seconds.`,
            "maximum",
            8,
            28,
            20,
            " (seconds)",
            waveChart(0, 5, 20, 8, 0, 40),
          ),
        () =>
          ask(
            `${listed("The height graph of a buoy", landmarks(2, 3, 10, 3.5, 1, 18.5))} The first coordinate is the time in seconds.`,
            "minimum",
            8.5,
            18.5,
            10,
            " (seconds)",
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.find-amplitude-and-period-from-a-sinusoidal-rule",
    make: (form) => {
      const rows: [string, "deg" | "rad" | "time", number, number][] = [
        ["y = −4 sin(5θ)", "deg", 4, 72],
        ["y = (2/3) cos(x/2)", "rad", 2 / 3, 4],
        ["y = 7 sin(πt/4) + 1", "time", 7, 8],
        ["y = −1.5 cos(4x)", "rad", 1.5, 1 / 2],
        ["y = cos(2θ/3)", "deg", 1, 540],
        ["y = 6 − 9 sin(8θ)", "deg", 9, 45],
        ["y = −(1/4) cos(3πt)", "time", 1 / 4, 2 / 3],
        ["y = 10 sin(−6θ)", "deg", 10, 60],
        ["y = 3 + 12 cos(5x)", "rad", 12, 2 / 5],
        ["y = −8 cos(θ/4)", "deg", 8, 1440],
        ["y = 0.5 sin(2πt/5) − 3", "time", 0.5, 5],
        ["y = −11 sin(3x/4)", "rad", 11, 8 / 3],
      ];
      const [rule, unit, amplitude, period] = rows[form];
      const note = {
        deg: "The angle θ is in degrees.",
        rad: "The angle x is in radians. Enter the period as a multiple of π. For example, for 5π/7 enter 5/7.",
        time: "The time t is in seconds and the angle is in radians.",
      }[unit];
      const label = { deg: "degrees", rad: "multiple of π", time: "seconds" }[unit];
      return q(
        `Find the amplitude and the period of ${rule}. ${note}`,
        [
          ["Amplitude", amplitude],
          [`Period (${label})`, period],
        ],
        "The amplitude is the absolute value of the vertical factor. Divide a full turn by the absolute value of the input multiplier.",
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-and-analyze-sine-and-cosine-functions",
    make: (form) => {
      const rule = (a: number, fn: "sin" | "cos", n: number, d: number, unit: Unit) => {
        const v = variable(unit);
        const quarter = d / (2 * n);
        const top = fn === "sin" ? (a > 0 ? 1 : 3) : a > 0 ? 0 : 2;
        return q(
          `Analyze y = ${lead(a)}${fn}(${times(n, d, v)}) to draw one cycle. The cycle starts at ${v} = 0 and ends just before the next cycle starts. ${unitNote(unit)}`,
          [
            ["Amplitude", Math.abs(a)],
            angle("Period", 4 * quarter, unit),
            angle(`${v} at the maximum in this cycle`, top * quarter, unit),
            angle(`${v} at the minimum in this cycle`, ((top + 2) % 4) * quarter, unit),
            angle(`Smallest positive ${v} with y = 0`, (fn === "sin" ? 2 : 1) * quarter, unit),
          ],
          "Find the period and divide it into four equal parts. Find the output at each quarter-cycle point.",
        );
      };
      const read = (amp: number, kind: number, period: number, stop: number) =>
        q(
          "The graph shows a sine or cosine function that starts at x = 0. Analyze the graph and find its rule. Use a > 0 and b > 0. The angle bx is in radians.",
          [
            ["Amplitude a", amp],
            ["Period", period],
            pick("Rule", graphRules, graphRules[kind]),
            ["b = kπ. Value of k", 2 / period],
          ],
          "Look at the output at x = 0 and the direction just after it. Measure one complete cycle on the horizontal axis.",
          waveChart(0, amp, period, [period / 4, (3 * period) / 4, 0, period / 2][kind], 0, stop),
        );
      return [
        () => rule(3, "cos", 2, 1, "deg"),
        () => rule(-2, "sin", 3, 1, "deg"),
        () => read(3, 1, 8, 10),
        () => rule(4, "sin", 1, 2, "deg"),
        () => rule(-5, "cos", 4, 1, "rad"),
        () => read(2, 2, 6, 9),
        () => rule(0.5, "sin", 5, 1, "rad"),
        () => rule(-1.5, "cos", 1, 3, "deg"),
        () => read(4, 0, 4, 10),
        () => rule(6, "cos", 3, 2, "rad"),
        () => rule(-7, "sin", 2, 3, "deg"),
        () => read(5, 3, 10, 10),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.interpret-sinusoidal-frequency-period-and-domain",
    make: (form) => {
      type Row = {
        story: string;
        /** The multiplier of t. With pi: true it is a multiple of π. */
        speed: number;
        pi: boolean;
        period: number;
        frequency: number;
        limits: Field;
        value: string;
        meaning: 0 | 1 | 2 | 3;
        time?: string;
      };
      const domain = (end: number | null, amp: number, period: string) => {
        const correct = end === null ? "t ≥ 0" : `0 ≤ t ≤ ${end}`;
        const others = [
          "All real numbers",
          `−${amp} ≤ t ≤ ${amp}`,
          end === null ? `0 ≤ t ≤ ${period}` : "t ≥ 0",
        ];
        return choice("Domain of the model in this situation", correct, ...others);
      };
      const rows: Row[] = [
        {
          story:
            "A child releases a swing at t = 0. Its angular displacement is y = (π/9) cos(4t) radians, t in seconds. The model applies at all times after the release.",
          speed: 4,
          pi: false,
          period: 1 / 2,
          frequency: round(4 / (2 * Math.PI)),
          limits: domain(null, 4, "π/2"),
          value: "4",
          meaning: 2,
        },
        {
          story:
            "A pump runs for 40 seconds from t = 0. The displacement of its rod is y = 3 sin(πt/5) cm, t in seconds.",
          speed: 1 / 5,
          pi: true,
          period: 10,
          frequency: 1 / 10,
          limits: domain(40, 3, "10"),
          value: "10",
          meaning: 0,
        },
        {
          story:
            "A speaker makes one note for 3 seconds from t = 0. The displacement of its cone is y = 0.2 sin(880πt) mm, t in seconds.",
          speed: 880,
          pi: true,
          period: 1 / 440,
          frequency: 440,
          limits: domain(3, 0.2, "1/440"),
          value: "440",
          meaning: 1,
        },
        {
          story:
            "A platform moves for 90 seconds from t = 0. Its height is y = 6 + 2 cos(πt/3) m, t in seconds.",
          speed: 1 / 3,
          pi: true,
          period: 6,
          frequency: 1 / 6,
          limits: domain(90, 2, "6"),
          value: "1/6",
          meaning: 1,
        },
        {
          story:
            "A student watches a buoy for 35 seconds from t = 0. Its displacement is y = 1.5 cos(2πt/7) feet, t in seconds.",
          speed: 2 / 7,
          pi: true,
          period: 7,
          frequency: 1 / 7,
          limits: domain(35, 1.5, "7"),
          value: "7",
          meaning: 0,
        },
        {
          story:
            "A pendulum starts to move at t = 0. The displacement of its tip is y = 12 sin(3t) cm, t in seconds. The model applies at all times after the start.",
          speed: 3,
          pi: false,
          period: 2 / 3,
          frequency: round(3 / (2 * Math.PI)),
          limits: domain(null, 12, "2π/3"),
          value: "3",
          meaning: 2,
        },
        {
          story:
            "A breathing machine runs for 60 seconds from t = 0. The volume of air in it is y = 0.5 + 0.25 sin(2πt/5) liters, t in seconds.",
          speed: 2 / 5,
          pi: true,
          period: 5,
          frequency: 1 / 5,
          limits: domain(60, 0.25, "5"),
          value: "1/5",
          meaning: 1,
        },
        {
          story:
            "A motor runs for 10 seconds from t = 0. The displacement of its shaft is y = 4 cos(50πt) mm, t in seconds.",
          speed: 50,
          pi: true,
          period: 1 / 25,
          frequency: 25,
          limits: domain(10, 4, "1/25"),
          value: "1/25",
          meaning: 0,
        },
        {
          story:
            "A sensor records the tide for 24 hours from t = 0. The water level relative to the mean level is y = 2.4 cos(πt/6) m, t in hours.",
          speed: 1 / 6,
          pi: true,
          period: 12,
          frequency: 1 / 12,
          limits: domain(24, 2.4, "12"),
          value: "2.4",
          meaning: 3,
          time: "hour",
        },
        {
          story:
            "A mass on a spring is released at t = 0. Its displacement is y = −8 cos(6t) cm, t in seconds. The model applies at all times after the release.",
          speed: 6,
          pi: false,
          period: 1 / 3,
          frequency: round(6 / (2 * Math.PI)),
          limits: domain(null, 8, "π/3"),
          value: "8",
          meaning: 3,
        },
        {
          story:
            "A ride on a wheel takes 120 seconds from t = 0. The height of a seat is y = 10 − 9 cos(πt/20) m, t in seconds.",
          speed: 1 / 20,
          pi: true,
          period: 40,
          frequency: 1 / 40,
          limits: domain(120, 9, "40"),
          value: "1/40",
          meaning: 1,
        },
        {
          story:
            "A bridge starts to move in the wind at t = 0. Its displacement is y = 0.3 sin(2.5t) m, t in seconds. The model applies at all times after the start.",
          speed: 2.5,
          pi: false,
          period: 4 / 5,
          frequency: round(2.5 / (2 * Math.PI)),
          limits: domain(null, 0.3, "4π/5"),
          value: "2.5",
          meaning: 2,
        },
      ];
      const { story, speed, pi, period, frequency, limits, value, meaning, time } = rows[form];
      const one = time ?? "second";
      const meanings = [
        `Number of ${one}s for one full cycle`,
        `Number of full cycles in one ${one}`,
        `Change of the angle in the function in one ${one}, in radians`,
        "Greatest distance from the middle position",
      ];
      return q(
        `${story} The angle in the function is in radians. Interpret the model.`,
        [
          [`Angular frequency in radians per ${one}${pi ? " (multiple of π)" : ""}`, speed],
          [`Period in ${one}s${pi ? "" : " (multiple of π)"}`, period],
          [`Frequency in cycles per ${one}${pi ? "" : " (to the nearest hundredth)"}`, frequency],
          limits,
          pick(`Meaning of the number ${value} in this situation`, meanings, meanings[meaning]),
        ],
        "The multiplier of t gives the radians per unit of time. One cycle is 2π radians. The frequency is the reciprocal of the period. The domain contains only the times that the story gives.",
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-and-analyze-reciprocal-trigonometric-functions",
    make: (form) => {
      // Each row: factor, function, multiplier n/d, unit, an input on the branch, then the
      // left asymptote, the period and the output that the last field asks for.
      const rows: [number, string, Point, Unit, Point, number, number, number, string?][] = [
        [2, "csc", [1, 1], "deg", [50, 1], 0, 2, 2],
        [3, "sec", [2, 1], "deg", [100, 1], 1 / 4, 1, -3],
        [1, "cot", [3, 1], "deg", [20, 1], 0, 1 / 3, 1, "left"],
        [-4, "csc", [1, 2], "rad", [5, 2], 2, 4, 4],
        [-1, "sec", [1, 1], "rad", [1, 6], -1 / 2, 2, -1],
        [-2, "cot", [1, 2], "rad", [5, 2], 2, 2, 2, "right"],
        [0.5, "csc", [4, 1], "deg", [80, 1], 1 / 4, 1 / 2, -0.5],
        [5, "sec", [1, 3], "deg", [100, 1], -3 / 2, 6, 5],
        [3, "cot", [1, 4], "deg", [-200, 1], -4, 4, -3, "right"],
        [-6, "csc", [3, 1], "rad", [1, 5], 0, 2 / 3, -6],
        [-1.5, "sec", [4, 1], "rad", [1, 5], 1 / 8, 1 / 2, 1.5],
        [-5, "cot", [2, 1], "rad", [2, 3], 1 / 2, 1 / 2, -5, "left"],
      ];
      const [a, fn, [n, d], unit, inside, left, period, output, side] = rows[form];
      const v = variable(unit);
      const width = fn === "cot" ? period : period / 2;
      const at = `${v} = ${angleText(inside, unit)}`;
      return q(
        `Analyze the graph of y = ${lead(a)}${fn}${n === 1 && d === 1 ? ` ${v}` : `(${times(n, d, v)})`}. Then find the key parts of the branch that contains ${at}. ${unitNote(unit)}`,
        [
          angle("Period", period, unit),
          angle("Asymptote on the left of this branch", left, unit),
          angle("Asymptote on the right of this branch", left + width, unit),
          angle(
            fn === "cot"
              ? `${v} where this branch crosses the midline`
              : `${v} at the turning point of this branch`,
            left + width / 2,
            unit,
          ),
          [
            fn === "cot"
              ? `y at the ${v}-value halfway between the midline crossing and the ${side} asymptote`
              : "y at the turning point",
            output,
          ],
        ],
        {
          csc: "Use csc u = 1/sin u. The asymptotes are at the zeros of the sine function. The turning points are where sine is 1 or −1.",
          sec: "Use sec u = 1/cos u. The asymptotes are at the zeros of the cosine function. The turning points are where cosine is 1 or −1.",
          cot: "Use cot u = cos u/sin u. The asymptotes are at the zeros of the sine function. The parent period is a half turn.",
        }[fn]!,
      );
    },
  },
  {
    id: "math.us-hs.skill.graph-and-analyze-tangent-functions",
    make: (form) => {
      const rule = (
        a: number,
        [n, d]: Point,
        unit: Unit,
        inside: Point,
        zero: number,
        side: "left" | "right",
      ) => {
        const v = variable(unit);
        const period = d / n;
        return q(
          `Analyze the graph of y = ${lead(a)}tan${n === 1 && d === 1 ? ` ${v}` : `(${times(n, d, v)})`}. Then find the key parts of the branch that contains ${v} = ${angleText(inside, unit)}. ${unitNote(unit)}`,
          [
            angle("Period", period, unit),
            angle("Asymptote on the left of this branch", zero - period / 2, unit),
            angle("Asymptote on the right of this branch", zero + period / 2, unit),
            angle(`${v}-intercept of this branch`, zero, unit),
            [
              `y at the ${v}-value halfway between the ${v}-intercept and the ${side} asymptote`,
              side === "right" ? a : -a,
            ],
          ],
          "Divide 180° or π by the input multiplier to find the period. An asymptote is half of a period from each intercept.",
        );
      };
      const read = (a: number, period: number) => {
        const edge = (Math.atan(5 / Math.abs(a)) * period) / Math.PI;
        const fn = (x: number) => a * Math.tan((Math.PI * x) / period);
        const quarter = period / 4;
        const marks = [0, period].map((zero) =>
          [
            [zero - quarter, -a],
            [zero, 0],
            [zero + quarter, a],
          ]
            .map(([x, y]) => pair([x, y]))
            .join(", "),
        );
        return q(
          "The graph shows two neighboring branches of y = a tan(bx) with b > 0. The angle bx is in radians. The asymptotes are not drawn. Analyze the graph.",
          [
            ["Period", period],
            ["Smallest positive x with a vertical asymptote", period / 2],
            ["a", a],
            ["b = kπ. Value of k", 1 / period],
          ],
          "Measure from one x-intercept to the next. The asymptote is halfway between them. Read y halfway from an intercept to an asymptote.",
          {
            kind: "curve",
            points: [
              ...samples(-edge, edge, 60, fn),
              ...samples(period - edge, period + edge, 60, fn),
            ],
            split: 61,
            description: `Two branches of a tangent graph. The left branch goes through ${marks[0]}. The right branch goes through ${marks[1]}.`,
          },
        );
      };
      return [
        () => rule(2, [3, 1], "deg", [10, 1], 0, "right"),
        () => rule(-1, [1, 2], "deg", [200, 1], 2, "left"),
        () => read(2, 4),
        () => rule(0.5, [4, 1], "rad", [1, 5], 1 / 4, "right"),
        () => rule(-5, [1, 1], "rad", [1, 7], 0, "right"),
        () => rule(4, [1, 5], "deg", [-100, 1], 0, "left"),
        () => read(-3, 8),
        () => rule(-2, [2, 1], "deg", [100, 1], 1 / 2, "left"),
        () => rule(6, [1, 3], "rad", [2, 1], 3, "right"),
        () => rule(-0.75, [6, 1], "deg", [-25, 1], -1 / 6, "right"),
        () => read(4, 12),
        () => rule(7, [2, 3], "rad", [-2, 1], -3 / 2, "left"),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.graph-horizontal-translations-of-trigonometric-functions",
    make: (form) => {
      const wave = (
        rule: string,
        a: number,
        fn: "sin" | "cos",
        b: number,
        shift: number,
        unit: Unit,
      ) => {
        const v = variable(unit);
        const quarter = 1 / (2 * b);
        const top = fn === "sin" ? (a > 0 ? 1 : 3) : a > 0 ? 0 : 2;
        return q(
          `Analyze y = ${rule} to draw one cycle. Start the cycle at the phase shift and stop just before the next cycle starts. ${unitNote(unit)}`,
          [
            ["Amplitude", Math.abs(a)],
            angle("Period", 4 * quarter, unit),
            angle("Phase shift, negative for a shift to the left", shift, unit),
            angle(`${v} at the maximum in this cycle`, shift + top * quarter, unit),
            angle(`${v} at the minimum in this cycle`, shift + ((top + 2) % 4) * quarter, unit),
          ],
          "Set the expression inside the function equal to zero to find the shift. Then move one quarter of the period at a time.",
        );
      };
      const tangent = (rule: string, a: number, b: number, shift: number, unit: Unit) =>
        q(
          `Analyze y = ${rule} to draw one branch. Use the branch that crosses the midline at the phase shift. ${unitNote(unit)}`,
          [
            angle("Period", 1 / b, unit),
            angle("Phase shift, negative for a shift to the left", shift, unit),
            angle("Asymptote on the left of this branch", shift - 1 / (2 * b), unit),
            angle("Asymptote on the right of this branch", shift + 1 / (2 * b), unit),
            [
              `y at the ${variable(unit)}-value halfway between the crossing and the right asymptote`,
              a,
            ],
          ],
          "Set the expression inside the function equal to zero to find the shift. The asymptotes are half of a period from this point.",
        );
      return [
        () => wave("4 cos(θ − 60°)", 4, "cos", 1, 1 / 3, "deg"),
        () => wave("5 sin(θ + 40°)", 5, "sin", 1, -2 / 9, "deg"),
        () => wave("2 sin(2(θ − 15°))", 2, "sin", 2, 1 / 12, "deg"),
        () => wave("−3 cos(x + π/4)", -3, "cos", 1, -1 / 4, "rad"),
        () => wave("cos(3θ + 90°)", 1, "cos", 3, -1 / 6, "deg"),
        () => wave("−6 sin(x − π/3)", -6, "sin", 1, 1 / 3, "rad"),
        () => tangent("2 tan(θ − 20°)", 2, 1, 1 / 9, "deg"),
        () => wave("0.5 cos((θ − 50°)/2)", 0.5, "cos", 1 / 2, 5 / 18, "deg"),
        () => wave("8 sin(4x + π)", 8, "sin", 4, -1 / 4, "rad"),
        () => wave("−7 cos(θ − 120°)", -7, "cos", 1, 2 / 3, "deg"),
        () => tangent("−3 tan(2x + π/2)", -3, 2, -1 / 4, "rad"),
        () => wave("1.5 sin(3(θ − 70°))", 1.5, "sin", 3, 7 / 18, "deg"),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.graph-vertical-translations-of-trigonometric-functions",
    make: (form) => {
      const wave = (a: number, fn: "sin" | "cos", [n, d]: Point, k: number, unit: Unit) => {
        const v = variable(unit);
        const quarter = d / (2 * n);
        const top = fn === "sin" ? (a > 0 ? 1 : 3) : a > 0 ? 0 : 2;
        const inside = n === 1 && d === 1 ? ` ${v}` : `(${times(n, d, v)})`;
        return q(
          `Analyze y = ${lead(a)}${fn}${inside}${plus(k)} to draw one cycle. The cycle starts at ${v} = 0 and ends just before the next cycle starts. ${unitNote(unit)}`,
          [
            ["Vertical shift, negative for a shift down", k],
            ["Least y in the range", k - Math.abs(a)],
            ["Greatest y in the range", k + Math.abs(a)],
            angle(`${v} at the maximum in this cycle`, top * quarter, unit),
            angle(`${v} at the minimum in this cycle`, ((top + 2) % 4) * quarter, unit),
          ],
          "The constant after the function moves the midline. The graph goes one amplitude above and one amplitude below the midline.",
        );
      };
      const tangent = (a: number, k: number, unit: Unit) => {
        const v = variable(unit);
        const eighth = unit === "deg" ? "45°" : "π/4";
        const size = Math.abs(a);
        return q(
          `Analyze y = ${lead(a)}tan ${v}${plus(k)}. Use the branch that contains ${v} = 0. The angle is in ${unit === "deg" ? "degrees" : "radians"}.`,
          [
            ["Vertical shift, negative for a shift down", k],
            [`y at ${v} = −${eighth}`, k - a],
            [`y at ${v} = ${eighth}`, k + a],
            choice(
              "Range",
              "All real numbers",
              `${show(k - size)} ≤ y ≤ ${show(k + size)}`,
              `y ≥ ${show(k)}`,
              `y ≤ ${show(k)}`,
            ),
          ],
          "Find each output of the function without the constant. Then add the constant.",
        );
      };
      const fromRange = (
        fn: "sin" | "cos",
        [low, high]: Point,
        sign: string,
        a: number,
        k: number,
        [at, value]: Point,
      ) =>
        q(
          `The function y = a ${fn} θ + k has the range ${show(low)} ≤ y ≤ ${show(high)}, and ${sign}. The angle θ is in degrees. Find a and k. Then find one more point on the graph.`,
          [
            ["a", a],
            ["k", k],
            [`y at θ = ${at}°`, value],
          ],
          "The midline is halfway between the least and greatest outputs. The sign of a tells you which way the graph starts.",
        );
      const read = (a: number, k: number, fn: "sin" | "cos", period: number, stop: number) => {
        const amp = Math.abs(a);
        const top = fn === "sin" ? (a > 0 ? 1 : 3) : a > 0 ? 0 : 2;
        return q(
          `The graph shows y = a ${fn}(bx) + k with b > 0. Analyze the graph. The value of a can be negative.`,
          [
            ["k, the vertical shift", k],
            ["a", a],
            ["Period", period],
          ],
          "Find the midline between the highest and lowest outputs. Then look at the direction of the graph just after x = 0.",
          waveChart(k, amp, period, (top * period) / 4, 0, stop),
        );
      };
      return [
        () => wave(3, "sin", [1, 1], -4, "deg"),
        () => wave(2, "cos", [1, 1], 5, "deg"),
        () => wave(-4, "cos", [2, 1], 1, "deg"),
        () => tangent(2, -3, "deg"),
        () => fromRange("cos", [-9, 3], "a > 0", 6, -3, [60, 0]),
        () => wave(-7, "sin", [1, 1], 10, "rad"),
        () => read(3, 2, "sin", 8, 10),
        () => wave(0.5, "cos", [3, 1], -1, "deg"),
        () => tangent(-2, 4, "rad"),
        () => fromRange("sin", [4, 10], "a < 0", -3, 7, [30, 5.5]),
        () => read(-2, -3, "cos", 6, 9),
        () => wave(4, "sin", [1, 2], -6, "deg"),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.find-all-solutions-of-a-basic-trigonometric-equation-on-an-interval",
    make: (form) => {
      // Solutions are in the unit of the row: degrees, or multiples of π.
      const rows: [string, string, Unit, number[]][] = [
        ["sin θ = 1/2", "0° ≤ θ < 720°", "deg", [30, 150, 390, 510]],
        ["cos θ = −√2/2", "−π ≤ θ < 3π", "rad", [-3 / 4, 3 / 4, 5 / 4, 11 / 4]],
        ["tan θ = 1", "−180° ≤ θ ≤ 360°", "deg", [-135, 45, 225]],
        ["sin θ = 0", "−π < θ ≤ 2π", "rad", [0, 1, 2]],
        ["cos θ = 1", "−360° ≤ θ < 720°", "deg", [-360, 0, 360]],
        ["tan θ = −√3", "0 ≤ θ < 3π", "rad", [2 / 3, 5 / 3, 8 / 3]],
        ["sin θ = −√3/2", "−360° ≤ θ ≤ 0°", "deg", [-120, -60]],
        ["sin θ = 1", "−2π ≤ θ ≤ 3π", "rad", [-3 / 2, 1 / 2, 5 / 2]],
        ["cos θ = 0", "−90° < θ < 450°", "deg", [90, 270]],
        ["tan θ = √3/3", "−2π ≤ θ < 0", "rad", [-11 / 6, -5 / 6]],
        ["cos θ = −1/2", "0° ≤ θ ≤ 900°", "deg", [120, 240, 480, 600, 840]],
        ["sin θ = −1", "−π/2 ≤ θ < 7π/2", "rad", [-1 / 2, 3 / 2]],
      ];
      const [equation, interval, unit, found] = rows[form];
      const note = unit === "deg" ? " (degrees)" : " (multiple of π)";
      // One form adds an equation with no solution.
      const none = form === 7;
      return q(
        `Find every solution of ${equation}${none ? ", and separately of cos θ = 1.2," : ""} for ${interval}. ${unitNote(unit)}`,
        [
          [`Number of solutions of ${equation}`, found.length],
          [`Smallest solution${none ? " of sin θ = 1" : ""}${note}`, found[0]],
          ...(found.length > 2 && !none
            ? [[`Second smallest solution${note}`, found[1]] as Field]
            : []),
          [`Largest solution${none ? " of sin θ = 1" : ""}${note}`, found[found.length - 1]],
          ...(none ? [["Number of solutions of cos θ = 1.2", 0] as Field] : []),
        ],
        "Find the solutions in one turn. Add and subtract the period of the function. Then check each endpoint of the interval.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-values-of-angle-measures-by-using-inverse-trigonometric",
    make: (form) => {
      const exact = (fn: keyof typeof principal, value: string, degrees: number) =>
        q(
          `Find the exact angle ${fn}(${value}). Give it in degrees and in radians. Enter the radian measure as a multiple of π. For example, for 5π/7 enter 5/7.`,
          [
            ["Angle (degrees)", degrees],
            ["Angle (radians, multiple of π)", degrees / 180],
            pick("Interval that decides which angle you use", principalRanges, principal[fn]),
          ],
          "Find the reference angle first. Then use the principal range of the inverse function to choose one angle.",
        );
      const toDegrees = 180 / Math.PI;
      return [
        () => exact("arcsin", "−√3/2", -60),
        () => exact("arccos", "−1/2", 120),
        () => exact("arctan", "−1", -45),
        () =>
          q(
            "Use a calculator to find arcsin(−0.42) and arccos(−0.42). Give each principal value in degrees, to the nearest tenth.",
            [
              [
                "arcsin(−0.42) (degrees, to the nearest tenth)",
                round(Math.asin(-0.42) * toDegrees, 1),
              ],
              [
                "arccos(−0.42) (degrees, to the nearest tenth)",
                round(Math.acos(-0.42) * toDegrees, 1),
              ],
            ],
            "Set the calculator to degrees. Check that each angle is in the principal range of its function.",
          ),
        () => exact("arccos", "√3/2", 30),
        () => exact("arcsin", "1", 90),
        () => exact("arccos", "−√2/2", 135),
        () => exact("arctan", "√3", 60),
        () =>
          q(
            "A hiker goes 3 miles east and then 5 miles south. Find the direction of the straight path from the start to the end. Measure the acute angle from south, to the nearest tenth of a degree.",
            [
              choice(
                "Expression for the angle from south",
                "arctan(3/5)",
                "arctan(5/3)",
                "arcsin(3/5)",
                "arccos(3/5)",
              ),
              [
                "Angle from south (degrees, to the nearest tenth)",
                round(Math.atan(3 / 5) * toDegrees, 1),
              ],
            ],
            "Draw a right triangle. Decide which leg is opposite the angle and which leg is adjacent to it.",
          ),
        () =>
          q(
            "Find the exact principal values of arcsin(sin 240°) and arccos(cos 240°) in degrees.",
            [
              ["arcsin(sin 240°) (degrees)", -60],
              ["arccos(cos 240°) (degrees)", 120],
            ],
            "Find the sine and the cosine of 240° first. Then find the angle in the principal range of each inverse function.",
          ),
        () => exact("arctan", "−√3/3", -30),
        () =>
          q(
            "Let θ = arcsin(−0.6). Find θ in degrees and find the exact value of cos θ.",
            [
              ["θ (degrees, to the nearest tenth)", round(Math.asin(-0.6) * toDegrees, 1)],
              ["Exact value of cos θ", 0.8],
            ],
            "Use the principal range of arcsine to find the quadrant. The quadrant gives the sign of cosine.",
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.identify-intervals-of-increase-decrease-from-graphs",
    make: (form) => {
      // The last behavior in each row is the choice field.
      type Behavior = "increasing" | "decreasing" | "constant";
      const rows: { points: Point[]; smooth?: boolean; last: Behavior }[] = [
        {
          points: [
            [-4, -2],
            [-2, 3],
            [1, 3],
            [3, -1],
            [5, 4],
          ],
          last: "increasing",
        },
        {
          points: [
            [-5, 4],
            [-2, -1],
            [0, 2],
            [3, 2],
            [5, -3],
          ],
          last: "decreasing",
        },
        {
          points: [
            [0, 1],
            [1, 3],
            [2, 4],
            [4, 2],
            [5, 2],
            [6, 5],
          ],
          last: "increasing",
        },
        {
          points: [
            [-6, 2],
            [-4, 2],
            [-1, 5],
            [2, -3],
            [4, -3],
          ],
          last: "constant",
        },
        {
          points: [
            [-3, -4],
            [-1, 3],
            [2, -2],
            [4, 5],
          ],
          smooth: true,
          last: "increasing",
        },
        {
          points: [
            [-4, 0],
            [-3, -3],
            [-1, -4],
            [2, -4],
            [4, 1],
            [6, -2],
          ],
          last: "decreasing",
        },
        {
          points: [
            [-4, 5],
            [-1, -3],
            [3, 4],
            [5, 1],
          ],
          smooth: true,
          last: "decreasing",
        },
        {
          points: [
            [-3, 4],
            [0, 4],
            [2, 1],
            [3, -3],
            [5, -3],
            [6, 2],
          ],
          last: "constant",
        },
        {
          points: [
            [-2, 5],
            [1, -1],
            [4, -1],
            [7, 3],
          ],
          last: "increasing",
        },
        {
          points: [
            [-5, -3],
            [-4, 0],
            [-2, 0],
            [0, -2],
            [3, 4],
          ],
          last: "increasing",
        },
        {
          points: [
            [-6, 3],
            [-3, -2],
            [0, 4],
            [4, -4],
          ],
          smooth: true,
          last: "decreasing",
        },
        {
          points: [
            [-4, 1],
            [-2, 1],
            [0, -4],
            [2, 0],
            [4, 3],
            [6, 3],
          ],
          last: "constant",
        },
      ];
      const { points, smooth, last } = rows[form];
      const kinds: Behavior[] = ["increasing", "decreasing", "constant"];
      // Join neighboring pieces with the same behavior. Keep the outputs for a wrong option.
      const runs: { kind: Behavior; xs: Point; ys: Point }[] = [];
      points.slice(1).forEach(([x1, y1], j) => {
        const [x0, y0] = points[j];
        const kind = y1 > y0 ? "increasing" : y1 < y0 ? "decreasing" : "constant";
        const before = runs[runs.length - 1];
        if (before?.kind === kind) {
          before.xs = [before.xs[0], x1];
          before.ys = [before.ys[0], y1];
        } else runs.push({ kind, xs: [x0, x1], ys: [y0, y1] });
      });
      const of = (kind: Behavior) => runs.filter((run) => run.kind === kind);
      const text = (spans: Point[]) => spans.map(span).join(", and ");
      const correct = text(of(last).map((run) => run.xs));
      const others = kinds.filter((kind) => kind !== last);
      const wrong = [
        last === "constant"
          ? text(others.flatMap((kind) => of(kind).map((run) => run.xs)))
          : text(of(last).map(({ ys }): Point => [Math.min(...ys), Math.max(...ys)])),
        text([of(last)[0].xs]),
        ...others.map((kind) => text(of(kind).map((run) => run.xs))),
      ].filter((option) => option && option !== correct);
      const listed = points.map(pair).join(", ");
      const curve = points.slice(1).flatMap(([x1, y1], j) => {
        const [x0, y0] = points[j];
        const part = samples(
          x0,
          x1,
          24,
          (x) => y0 + ((y1 - y0) * (1 - Math.cos((Math.PI * (x - x0)) / (x1 - x0)))) / 2,
        );
        return j === 0 ? part : part.slice(1);
      });
      return q(
        `The graph shows the full function f for ${show(points[0][0])} ≤ x ≤ ${show(points[points.length - 1][0])}. Read the full intervals of x where f is increasing, decreasing or constant.`,
        [
          ...kinds
            .filter((kind) => kind !== last)
            .flatMap((kind): Field[] => {
              const [run] = of(kind);
              if (!run) return [[`Number of intervals where f is ${kind}`, 0]];
              return [
                [`f is ${kind} from x =`, run.xs[0]],
                [`f is ${kind} to x =`, run.xs[1]],
              ];
            }),
          choice(`Every interval where f is ${last}`, correct, ...[...new Set(wrong)].slice(0, 3)),
        ],
        "Read the graph from left to right. Name each interval with x-values, not with y-values.",
        {
          kind: "curve",
          points: smooth ? curve : points,
          description: smooth
            ? `A smooth curve. Its two ends and its turning points are, from left to right: ${listed}.`
            : `Straight segments join these points in order: ${listed}.`,
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.compute-and-interpret-average-rate-of-change",
    make: (form) => {
      const rule = (text: string, [x0, y0]: Point, [x1, y1]: Point) => {
        const meanings = [
          "f(x) increases on average for each increase of 1 in x",
          "f(x) decreases on average for each increase of 1 in x",
          "f(x) has no net change on the interval",
          "f(x) changes at this exact rate at every x in the interval",
        ];
        return q(
          `Find the average rate of change of f(x) = ${text} on the interval [${show(x0)}, ${show(x1)}]. Interpret the result.`,
          [
            [`f(${show(x0)})`, y0],
            [`f(${show(x1)})`, y1],
            ["Average rate of change", (y1 - y0) / (x1 - x0)],
            pick("Meaning of the result", meanings, meanings[y1 > y0 ? 0 : y1 < y0 ? 1 : 2]),
          ],
          "Find the output at each endpoint. Divide the change in output by the change in input.",
        );
      };
      const context = (
        story: string,
        change: number,
        rate: number,
        units: string[],
        meanings: string[],
      ) =>
        q(
          `${story} Find the average rate of change on this interval. Interpret the result.`,
          [
            ["Change in output", change],
            ["Average rate of change", rate],
            choice("Unit of the average rate", units[0], ...units.slice(1)),
            choice("Meaning of the average rate", meanings[0], ...meanings.slice(1)),
          ],
          "Subtract the first output from the last output. Divide by the change in input. Keep the sign.",
        );
      return [
        () => rule("x² + 3x", [1, 4], [4, 28]),
        () =>
          context(
            "The distance of a car from home is d(t) miles after t hours. d(2) = 170 and d(5) = 20.",
            -150,
            -50,
            ["Miles per hour", "Hours per mile", "Miles"],
            [
              "On average, the car gets closer to home each hour",
              "On average, the car gets farther from home each hour",
              "The car gets closer to home at the same speed at every moment",
            ],
          ),
        () => rule("−x² + 5x", [2, 6], [6, -6]),
        () =>
          context(
            "A tank contains V(t) liters of water after t minutes. V(4) = 18 and V(10) = 42.",
            24,
            4,
            ["Liters per minute", "Minutes per liter", "Liters"],
            [
              "On average, the volume increases each minute",
              "On average, the volume decreases each minute",
              "The volume increases by the same amount in every minute",
            ],
          ),
        () => rule("x³ − 4x", [-1, 3], [3, 15]),
        () =>
          context(
            "The temperature outside is T(t) °C, t hours after noon. T(2) = 7 and T(10) = −5.",
            -12,
            -1.5,
            ["°C per hour", "Hours per °C", "Hours"],
            [
              "On average, the temperature falls each hour",
              "On average, the temperature rises each hour",
              "The temperature is below zero for the full interval",
            ],
          ),
        () => rule("12/x", [2, 6], [6, 2]),
        () =>
          context(
            "The cost to make n shirts is C(n) dollars. C(20) = 350 and C(50) = 440.",
            90,
            3,
            ["Dollars per shirt", "Shirts per dollar", "Dollars"],
            [
              "On average, each added shirt increases the cost",
              "On average, each added shirt decreases the cost",
              "The total cost divided by the number of shirts",
            ],
          ),
        () => rule("x² − 6x + 1", [1, -4], [5, -4]),
        () => rule("2ˣ", [0, 1], [4, 16]),
        () =>
          context(
            "The population of a village is P(t) people, t years after 2010. P(3) = 2600 and P(8) = 1800.",
            -800,
            -160,
            ["People per year", "Years per person", "People"],
            [
              "On average, the population decreases each year",
              "On average, the population increases each year",
              "The population decreases by the same number in every year",
            ],
          ),
        () =>
          context(
            "The height of a ball is h(t) = −5t² + 20t + 2 meters after t seconds. Use the interval from t = 0 to t = 3.",
            15,
            5,
            ["Meters per second", "Seconds per meter", "Meters"],
            [
              "The net change in height is upward, on average, for each second",
              "The net change in height is downward, on average, for each second",
              "The ball rises for the full interval",
            ],
          ),
      ][form]();
    },
  },
  {
    id: "math.us-hs.skill.determine-concavity-from-rate-of-change",
    make: (form) => {
      const verdict = (first: number, next: number): Field[] => {
        const j = next > first ? 0 : next < first ? 1 : 2;
        return [
          pick("Average rates from left to right", rateTrends, rateTrends[j]),
          pick("Shape of the graph", concavities, concavities[j]),
        ];
      };
      const table = (points: Point[]) => {
        const rates = points.slice(1).map(([x, y], j) => (y - points[j][1]) / (x - points[j][0]));
        return q(
          `A linear or quadratic function h has these values: ${points.map(([x, y]) => `h(${show(x)}) = ${show(y)}`).join(", ")}. Use average rates of change to find the shape of its graph.`,
          [
            ...rates.map((rate, j): Field => [
              `Average rate from x = ${show(points[j][0])} to x = ${show(points[j + 1][0])}`,
              rate,
            ]),
            ...verdict(rates[0], rates[1]),
          ],
          "Divide each change in output by its change in input. The input steps can be different. Then compare the rates in order.",
        );
      };
      const next = (start: number, width: number, rates: number[], change: number) => {
        const at = (j: number) => `[${start + j * width}, ${start + (j + 1) * width}]`;
        return q(
          `A quadratic function h has these average rates of change: ${rates.map((rate, j) => `${show(rate)} on ${at(j)}`).join(", ")}. Find the shape of its graph.`,
          [
            ["Change from each rate to the next rate", change],
            [`Average rate on ${at(3)}`, rates[2] + change],
            ...verdict(rates[0], rates[1]),
          ],
          "Subtract each rate from the rate after it. For a quadratic function and equal input steps, this change is constant.",
        );
      };
      return [
        () =>
          table([
            [0, 20],
            [2, 10],
            [4, 4],
            [6, 2],
          ]),
        () =>
          table([
            [1, 8],
            [2, 14],
            [3, 18],
            [4, 20],
          ]),
        () =>
          table([
            [0, 5],
            [1, 4],
            [3, 8],
            [6, 29],
          ]),
        () =>
          table([
            [1, 4],
            [2, 7],
            [5, 16],
            [9, 28],
          ]),
        () =>
          table([
            [-2, 10],
            [0, 10],
            [2, 6],
            [4, -2],
          ]),
        () => next(0, 2, [-7, -4, -1], 3),
        () =>
          table([
            [0, 3],
            [4, 27],
            [6, 27],
            [7, 24],
          ]),
        () =>
          table([
            [10, 9],
            [20, 24],
            [30, 49],
            [40, 84],
          ]),
        () => next(1, 3, [12, 7.5, 3], -4.5),
        () =>
          table([
            [-3, 11],
            [0, 5],
            [2, 1],
            [6, -7],
          ]),
        () =>
          table([
            [-4, 48],
            [-3, 33],
            [-1, 9],
            [2, -12],
          ]),
        () =>
          table([
            [0, -2],
            [3, 11.5],
            [4, 14],
            [8, 14],
          ]),
      ][form]();
    },
  },
];
