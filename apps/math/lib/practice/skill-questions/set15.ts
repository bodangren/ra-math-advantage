import { q, choice, round, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

const show = (n: number | string) => String(n).replace("-", "−");
/** A choice field from one shared list of options. */
const pick = (label: string, options: string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));

/** Left areas of the standard normal distribution, to four decimal places. */
const area: Record<string, number> = {
  "-2.41": 0.008,
  "-2.3": 0.0107,
  "-2.07": 0.0192,
  "-2": 0.0228,
  "-1.92": 0.0274,
  "-1.87": 0.0307,
  "-1.85": 0.0322,
  "-1.8": 0.0359,
  "-1.76": 0.0392,
  "-1.75": 0.0401,
  "-1.73": 0.0418,
  "-1.7": 0.0446,
  "-1.65": 0.0495,
  "-1.6": 0.0548,
  "-1.5": 0.0668,
  "-1.48": 0.0694,
  "-1.34": 0.0901,
  "-1.25": 0.1056,
  "-1.2": 0.1151,
  "-1.15": 0.1251,
  "-1.1": 0.1357,
  "-1.06": 0.1446,
  "-1.05": 0.1469,
  "-0.95": 0.1711,
  "-0.85": 0.1977,
  "-0.83": 0.2033,
  "-0.67": 0.2514,
  "-0.8": 0.2119,
  "-0.6": 0.2743,
  "-0.52": 0.3015,
  "-0.5": 0.3085,
  "-0.4": 0.3446,
  "-0.45": 0.3264,
  "-0.28": 0.3897,
  "0": 0.5,
  "0.4": 0.6554,
  "0.24": 0.5948,
  "0.31": 0.6217,
  "0.45": 0.6736,
  "0.5": 0.6915,
  "0.52": 0.6985,
  "0.58": 0.719,
  "0.6": 0.7257,
  "0.83": 0.7967,
  "0.85": 0.8023,
  "1.05": 0.8531,
  "1.1": 0.8643,
  "1.15": 0.8749,
  "1.2": 0.8849,
  "1.22": 0.8888,
  "1.25": 0.8944,
  "1.48": 0.9306,
  "1.5": 0.9332,
  "1.6": 0.9452,
  "1.7": 0.9554,
  "1.73": 0.9582,
  "1.75": 0.9599,
  "1.76": 0.9608,
  "1.8": 0.9641,
  "1.85": 0.9678,
  "1.92": 0.9726,
  "2": 0.9772,
  "2.07": 0.9808,
  "2.3": 0.9893,
  "2.55": 0.9946,
};
const table = (zs: number[]) =>
  zs.map((z) => `z = ${show(z.toFixed(2))}: ${area[z].toFixed(4)}`).join("; ");
type Region = "between" | "left" | "right" | "outside";
/** Area for one z-score or two z-scores, from the table. */
const areaOf = (region: Region, a: number, b = a) =>
  round(
    region === "left"
      ? area[a]
      : region === "right"
        ? 1 - area[a]
        : region === "between"
          ? area[b] - area[a]
          : 1 - area[b] + area[a],
    4,
  );

const critical: Record<number, number> = { 90: 1.645, 95: 1.96, 99: 2.576 };

const methods = [
  "Yes",
  "No. The sample is not random",
  "No. The sample is small and the population is not known to be normal",
];
const countResults = [
  "Both checks pass",
  "Only the whole-number check passes",
  "Only the large-count check passes",
  "Both checks fail",
];
const claims = ["Inside the interval", "Above the interval", "Below the interval"];
const possible = [
  "Whole numbers only",
  "Separate values, and some are not whole numbers",
  "Every value in an interval",
];
const bars = [
  "Bars that touch, one for each interval",
  "Bars with spaces, one for each possible value",
  "One dot for each interval",
];
const quadrants = ["Quadrant I", "Quadrant II", "Quadrant III", "Quadrant IV", "On an axis"];

const halves = ["1/2", "−1/2", "√2/2", "−√2/2", "√3/2", "−√3/2"];
const tangents = ["1", "−1", "√3", "−√3", "√3/3", "−√3/3"];
const reciprocals = ["2", "−2", "√2", "−√2", "2√3/3", "−2√3/3"];
const axisValues = ["0", "1", "−1", "Undefined"];

const domains = ["0° < x < 90°", "0° < x ≤ 90°", "0° ≤ x < 90°", "−90° < x < 90°", "0° < x < 180°"];

const levels = "Use z = 1.645 for 90%, z = 1.960 for 95% or z = 2.576 for 99% confidence.";

export const set15: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.analyze-normally-distributed-variables-by-using-the-empirica",
    make: (form) => {
      const items: [string, Field[]][] = [
        [
          "The heights of the students in a school are normally distributed. The mean is 170 cm and the standard deviation is 8 cm.",
          [
            ["Lower bound of the middle 95% (cm)", 154],
            ["Upper bound of the middle 95% (cm)", 186],
            ["Percent of heights greater than 178 cm", 16],
          ],
        ],
        [
          "The masses of the bags from a machine are normally distributed. The mean is 500 g and the standard deviation is 12 g.",
          [
            ["Mass at which the upper 2.5% starts (g)", 524],
            ["Percent of masses between 488 g and 500 g", 34],
          ],
        ],
        [
          "Test scores are normally distributed. The middle 68% of the scores are between 62 and 78.",
          [
            ["Mean score", 70],
            ["Standard deviation", 8],
            ["Percent of scores less than 54", 2.5],
          ],
        ],
        [
          "The times to finish a task are normally distributed. The mean is 45.5 minutes and the standard deviation is 6.2 minutes.",
          [
            ["Lower bound of the middle 99.7% (min)", 26.9],
            ["Upper bound of the middle 99.7% (min)", 64.1],
            ["Percent of times between 51.7 and 57.9 minutes", 13.5],
          ],
        ],
        [
          "The lifetimes of light bulbs are normally distributed. The mean is 1200 hours and the standard deviation is 150 hours. A store has 2000 of these bulbs.",
          [
            ["The lowest 16% of the lifetimes are less than this value (hours)", 1050],
            ["Expected number of the 2000 bulbs that last more than 1500 hours", 50],
          ],
        ],
        [
          "The pulse rates of a group of adults are normally distributed. The mean is 72.5 beats per minute and the standard deviation is 9.4 beats per minute.",
          [
            ["Lower bound of the middle 68% (beats per minute)", 63.1],
            ["Upper bound of the middle 68% (beats per minute)", 81.9],
            ["Percent of rates less than 91.3 beats per minute", 97.5],
          ],
        ],
        [
          "The lengths of the parts from a machine are normally distributed. The mean is 80 mm. Exactly 2.5% of the lengths are greater than 96 mm.",
          [
            ["Standard deviation (mm)", 8],
            ["Lower bound of the middle 99.7% (mm)", 56],
            ["Upper bound of the middle 99.7% (mm)", 104],
          ],
        ],
        [
          "The January night temperatures in a town are normally distributed. The mean is −4 °C and the standard deviation is 3 °C.",
          [
            ["Lower bound of the middle 95% (°C)", -10],
            ["Upper bound of the middle 95% (°C)", 2],
            ["Percent of temperatures greater than −7 °C", 84],
          ],
        ],
        [
          "The scores of 400 students are normally distributed. The mean is 75 and the standard deviation is 15.",
          [
            ["Expected number of students with scores between 60 and 90", 272],
            ["Score at which the upper 0.15% starts", 120],
          ],
        ],
        [
          "The daily rainfall amounts in a rainy season are normally distributed. The mean is 32 mm and the standard deviation is 5 mm.",
          [
            ["Percent of amounts between 27 mm and 42 mm", 81.5],
            ["The lowest 2.5% of the amounts are less than this value (mm)", 22],
          ],
        ],
        [
          "The lengths of a species of fish are normally distributed. The middle 95% of the lengths are between 12.2 cm and 19.8 cm.",
          [
            ["Mean length (cm)", 16],
            ["Standard deviation (cm)", 1.9],
            ["Percent of lengths less than 17.9 cm", 84],
          ],
        ],
        [
          "The reaction times in a test are normally distributed. The mean is 260 ms and the standard deviation is 24 ms.",
          [
            ["Percent of times greater than 332 ms", 0.15],
            ["Percent of times greater than 212 ms", 97.5],
            ["The lowest 16% of the times are less than this value (ms)", 236],
          ],
        ],
      ];
      const [text, fields] = items[form];
      return q(
        `${text} Use the Empirical Rule. Enter a percent as a number without the % sign.`,
        fields,
        "Sketch the curve. Mark the mean and 1, 2 and 3 standard deviations on each side. The curve is symmetric.",
      );
    },
  },
  {
    id: "math.us-hs.skill.analyze-standardized-data-and-distributions-by-using-z-value",
    make: (form) => {
      const items: [string, string, number, number, string, Region, number[], number[]][] = [
        ["Masses", "kg", 72, 5, "between 70 kg and 80 kg", "between", [70, 80], [-1.6, 0.6]],
        [
          "Test scores",
          "points",
          100,
          12.5,
          "greater than 115 points",
          "right",
          [115],
          [-1.2, 1.5],
        ],
        ["Travel times", "minutes", 40, 8, "less than 30 minutes", "left", [30], [-0.8, 1.25]],
        ["Prices", "dollars", 500, 80, "between $540 and $660", "between", [540, 660], [-2, -0.5]],
        ["Drink volumes", "mL", 355, 4, "greater than 349 mL", "right", [349], [-0.6, 1.6]],
        ["Heights", "cm", 165, 10, "between 148 cm and 159 cm", "between", [148, 159], [0.6, 1.7]],
        ["Battery lives", "hours", 20, 2.5, "less than 24.5 hours", "left", [24.5], [-1.8, 0.45]],
        [
          "Speeds",
          "km/h",
          64,
          20,
          "between 45 km/h and 81 km/h",
          "between",
          [45, 81],
          [-0.85, 1.7],
        ],
        ["Apple masses", "g", 150, 20, "greater than 187 g", "right", [187], [-1.85, 1.75]],
        ["Loaf masses", "g", 320, 40, "greater than 278 g", "right", [278], [-0.95, 1.05]],
        [
          "Wait times",
          "seconds",
          250,
          30,
          "between 283 and 319 seconds",
          "between",
          [283, 319],
          [-2.3, -1.1],
        ],
        ["Exam scores", "points", 75, 12, "less than 54 points", "left", [54], [-1.25, 1.75]],
      ];
      const [name, unit, mean, sd, words, region, xs, extra] = items[form];
      // The table lists other z-values, so that it does not show the answer.
      const zs = xs.map((x) => round((x - mean) / sd, 2));
      const rows = table([...zs, ...extra].sort((a, b) => a - b));
      return q(
        `${name} are normally distributed. The mean is ${mean} ${unit} and the standard deviation is ${sd} ${unit}. Find the probability of a value ${words}. The table gives the area to the left of each z-value. ${rows}. Use these areas. Do not round the probability.`,
        [
          ...zs.map((z, j): Field => [`z-value for ${xs[j]}`, z]),
          ["Probability (decimal)", areaOf(region, zs[0], zs[1])],
        ],
        "Find each z-value first. Shade the area that you need. Then decide if you must subtract.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-a-signed-z-score",
    make: (form) => {
      const [text, x, mean, sd] = (
        [
          ["X = 42.8, μ = 61.2 and σ = 11.6.", 42.8, 61.2, 11.6],
          ["X = 91.5, μ = 68.3 and σ = 9.8.", 91.5, 68.3, 9.8],
          [
            "A runner finishes in 27.4 minutes. The mean time is 31.9 minutes and the standard deviation is 5.2 minutes.",
            27.4,
            31.9,
            5.2,
          ],
          [
            "A house costs $412,000. The prices are skewed to the right. The mean price is $350,000 and the standard deviation is $80,000.",
            412,
            350,
            80,
          ],
          [
            "One night the temperature is −9 °C. The mean temperature is −3.5 °C and the standard deviation is 2.4 °C.",
            -9,
            -3.5,
            2.4,
          ],
          ["X = 0.86, μ = 0.79 and σ = 0.03.", 0.86, 0.79, 0.03],
          [
            "A package has a mass of 5.8 kg. The mean mass is 5.8 kg and the standard deviation is 0.7 kg.",
            5.8,
            5.8,
            0.7,
          ],
          ["X = 118, μ = 145 and σ = 17.", 118, 145, 17],
          [
            "A student spends 14 hours on a project. The mean time is 11.3 hours and the standard deviation is 3.1 hours.",
            14,
            11.3,
            3.1,
          ],
          [
            "One day the temperature is 2.5 °C. The mean temperature is −1.8 °C and the standard deviation is 3.4 °C.",
            2.5,
            -1.8,
            3.4,
          ],
          [
            "A plant has 23 leaves. The numbers of leaves are not normally distributed. The mean is 38.6 leaves and the standard deviation is 6.5 leaves.",
            23,
            38.6,
            6.5,
          ],
          ["X = 703.2, μ = 640 and σ = 25.", 703.2, 640, 25],
        ] as [string, number, number, number][]
      )[form];
      const z = round((x - mean) / sd, 3);
      return q(
        `${text} Find the z-value to the nearest thousandth. Then describe the position of the observation.`,
        [
          ["z-value", z],
          pick(
            "Position of the observation",
            ["Above the mean", "Below the mean", "At the mean"],
            z > 0 ? "Above the mean" : z < 0 ? "Below the mean" : "At the mean",
          ),
          pick(
            "Distance from the mean",
            [
              "Less than 1 standard deviation",
              "Between 1 and 2 standard deviations",
              "More than 2 standard deviations",
            ],
            Math.abs(z) < 1
              ? "Less than 1 standard deviation"
              : Math.abs(z) < 2
                ? "Between 1 and 2 standard deviations"
                : "More than 2 standard deviations",
          ),
        ],
        "Subtract the mean from the observation. Then divide by the standard deviation. Keep the sign.",
      );
    },
  },
  {
    id: "math.us-hs.skill.classify-a-random-variable",
    make: (form) => {
      // Text, random variable, two wrong variables, index in `possible`, then the other quantities.
      const items: [string, string, [string, string], number, string, [string, string]][] = [
        [
          "A gardener has 40 plants. The gardener measures the exact height of each plant 30 days after planting.",
          "Height of a plant (cm)",
          ["Number of days after planting", "Number of plants in the group"],
          2,
          "Number of leaves on a plant",
          ["Mass of a plant (g)", "Water that a plant uses in a day (mL)"],
        ],
        [
          "A company records how many calls each of its 200 customers makes in a 7-day week.",
          "Number of calls that a customer makes in the week",
          ["Number of customers", "Number of days in the week"],
          0,
          "Exact length of a call (min)",
          ["Number of missed calls", "Number of contacts in a phone"],
        ],
        [
          "Five judges watch one dive. Each judge gives a score from 0 to 10 in steps of 0.5.",
          "Score that a judge gives",
          ["Number of judges", "Number of dives"],
          1,
          "Exact time that the diver is in the air (s)",
          ["Number of turns in the dive", "Number of people who watch the dive"],
        ],
        [
          "A nurse measures the exact body temperature of 25 patients at 8:00.",
          "Temperature of a patient (°C)",
          ["Number of patients", "Time of the measurement"],
          2,
          "Number of visitors that a patient has",
          ["Mass of a patient (kg)", "Exact time that a patient sleeps (h)"],
        ],
        [
          "A teacher tosses 10 coins together. The teacher repeats this 50 times and counts the heads each time.",
          "Number of heads in a toss of the 10 coins",
          ["Number of coins", "Number of repetitions"],
          0,
          "Exact distance that a coin rolls (cm)",
          ["Number of tails in a toss", "Number of coins that fall off the table"],
        ],
        [
          "A swim team has 12 swimmers. A coach measures the exact time of each swimmer in a 200-meter race.",
          "Time of a swimmer (s)",
          ["Number of swimmers", "Length of the race (m)"],
          2,
          "Number of strokes that a swimmer uses",
          ["Speed of a swimmer (m/s)", "Depth of a swimmer's dive (m)"],
        ],
        [
          "A bus route has 18 stops. A driver counts the passengers on each of 30 trips.",
          "Number of passengers on a trip",
          ["Number of stops on the route", "Number of trips"],
          0,
          "Exact fuel use on a trip (L)",
          ["Number of red lights on a trip", "Number of empty seats on a trip"],
        ],
        [
          "A technician pumps 60 basketballs for 20 seconds each. Then the technician measures the exact air pressure in each ball.",
          "Air pressure in a ball (kPa)",
          ["Number of basketballs", "Pump time for a ball (s)"],
          2,
          "Number of bounces before a ball stops",
          ["Diameter of a ball (cm)", "Mass of a ball (g)"],
        ],
        [
          "A game has 500 tokens. A player draws one token at random. Each token pays $0, $0.25, $1.50 or $20.",
          "Prize for the token (dollars)",
          ["Number of tokens in the game", "Number of tokens that the player draws"],
          1,
          "Exact time that a player needs to draw a token (s)",
          ["Number of players in the line", "Number of tokens that pay $20"],
        ],
        [
          "A shop fills 80 bottles from one tank. Each label says 500 mL. An inspector measures the exact volume of water in each bottle.",
          "Volume of water in a bottle (mL)",
          ["Number of bottles", "Volume on the label (mL)"],
          2,
          "Number of bottles with a damaged label",
          ["Exact temperature of the water (°C)", "Exact time to fill a bottle (s)"],
        ],
        [
          "A website has 6 pages. The owner counts the pages that each of 1000 visitors opens.",
          "Number of pages that a visitor opens",
          ["Number of pages on the website", "Number of visitors"],
          0,
          "Exact time that a visitor stays on the website (s)",
          ["Number of links that a visitor clicks", "Number of visitors in an hour"],
        ],
        [
          "A truck makes 45 deliveries from one warehouse. The company records the exact distance to each customer.",
          "Distance to a customer (km)",
          ["Number of deliveries", "Number of warehouses"],
          2,
          "Number of boxes in a delivery",
          ["Exact travel time for a delivery (min)", "Exact mass of a delivery (kg)"],
        ],
      ];
      const [text, variable, wrong, values, other, wrongOther] = items[form];
      const continuous = values === 2;
      return q(
        `${text} Identify and classify the random variable.`,
        [
          choice("Random variable", variable, ...wrong),
          pick("Type", ["Discrete", "Continuous"], continuous ? "Continuous" : "Discrete"),
          pick("Possible values", possible, possible[values]),
          choice(
            `In the same situation, which quantity is ${continuous ? "discrete" : "continuous"}?`,
            other,
            ...wrongOther,
          ),
        ],
        "Find the quantity that changes from one result to the next. Then ask if you count it or measure it.",
      );
    },
  },
  {
    id: "math.us-hs.skill.classify-variables-and-analyze-probability-distributions-to",
    make: (form) => {
      type Discrete = {
        text: string;
        /** Pairs of value and frequency. */
        data: [number, number][];
        /** Index of the frequency that the table does not show. */
        missing?: number;
        ask: [number, number];
        tail: ["≥" | "≤", number];
        mean: string;
        /** Ask for the graph in place of the second probability. */
        graph?: true;
      };
      type Grouped = { text: string; data: [number, number][]; width: number; from: number };
      const items: (Discrete | Grouped)[] = [
        {
          text: "X is the number of stops on a delivery trip. The data come from 25 past trips.",
          data: [
            [1, 4],
            [2, 11],
            [3, 7],
            [4, 3],
          ],
          ask: [1, 2],
          tail: ["≥", 3],
          mean: "Mean number of stops",
        },
        {
          text: "X is the exact wait time in minutes. The data come from 40 patients.",
          data: [
            [0, 14],
            [10, 18],
            [20, 8],
          ],
          width: 10,
          from: 10,
        },
        {
          text: "A bag has 200 tokens. You draw one token at random. X is the prize in dollars. The list shows the number of tokens for each prize.",
          data: [
            [0, 150],
            [2, 30],
            [5, 16],
            [25, 4],
          ],
          ask: [0, 5],
          tail: ["≥", 5],
          mean: "Expected prize (dollars)",
        },
        {
          text: "X is the number of errors on a page. The data come from 50 pages. One frequency is missing.",
          data: [
            [0, 21],
            [1, 16],
            [2, 9],
            [3, 4],
          ],
          missing: 1,
          ask: [1, 0],
          tail: ["≤", 1],
          mean: "Mean number of errors",
        },
        {
          text: "X is the number of goals that a team scores in a game. The data come from 20 games.",
          data: [
            [0, 5],
            [1, 8],
            [2, 4],
            [4, 3],
          ],
          ask: [1, 4],
          tail: ["≤", 2],
          mean: "Mean number of goals",
          graph: true,
        },
        {
          text: "X is the exact mass of an apple in grams. The data come from 50 apples.",
          data: [
            [100, 6],
            [120, 19],
            [140, 18],
            [160, 7],
          ],
          width: 20,
          from: 140,
        },
        {
          text: "X is the number of snow days in a school week. The data come from 40 weeks.",
          data: [
            [0, 22],
            [1, 10],
            [2, 6],
            [5, 2],
          ],
          ask: [2, 5],
          tail: ["≥", 1],
          mean: "Mean number of snow days",
        },
        {
          text: "X is the number of children in a family. The data come from 100 families. One frequency is missing.",
          data: [
            [0, 18],
            [1, 27],
            [2, 34],
            [3, 14],
            [4, 7],
          ],
          missing: 3,
          ask: [3, 1],
          tail: ["≥", 2],
          mean: "Mean number of children",
        },
        {
          text: "X is the number of points for one throw in a game. A bad throw loses points. The data come from 40 throws.",
          data: [
            [-5, 16],
            [0, 10],
            [10, 14],
          ],
          ask: [-5, 10],
          tail: ["≤", 0],
          mean: "Mean number of points",
          graph: true,
        },
        {
          text: "X is the exact travel distance to school in kilometers. The data come from 125 students.",
          data: [
            [0, 40],
            [2, 45],
            [4, 25],
            [6, 15],
          ],
          width: 2,
          from: 2,
        },
        {
          text: "A box has 500 tickets. You draw one ticket at random. X is the prize in dollars. The list shows the number of tickets for each prize.",
          data: [
            [0, 380],
            [1, 75],
            [10, 40],
            [50, 5],
          ],
          ask: [1, 10],
          tail: ["≤", 1],
          mean: "Expected prize (dollars)",
          graph: true,
        },
        {
          text: "X is the number on a spinner. The data come from 80 spins. One frequency is missing.",
          data: [
            [1, 28],
            [2, 24],
            [3, 12],
            [4, 16],
          ],
          missing: 0,
          ask: [1, 3],
          tail: ["≥", 3],
          mean: "Mean result",
        },
      ];
      const item = items[form];
      const total = item.data.reduce((sum, [, f]) => sum + f, 0);
      const types = ["Discrete", "Continuous"];
      if ("width" in item) {
        const { width, from } = item;
        const name = (v: number) => `${v} ≤ X < ${v + width}`;
        const last = item.data.length - 1;
        return q(
          `${item.text} Frequencies: ${item.data.map(([v, f]) => `${name(v)}: ${f} times`).join("; ")}. Classify X and make its probability distribution. Use the relative frequencies. Give each probability as a decimal or a fraction.`,
          [
            pick("Type of X", types, "Continuous"),
            pick("Correct graph for the data", bars, bars[0]),
            [`P(${name(item.data[1][0])})`, item.data[1][1] / total],
            [`P(${name(item.data[last][0])})`, item.data[last][1] / total],
            [
              `P(X < ${from + width})`,
              item.data.reduce((sum, [v, f]) => sum + (v <= from ? f : 0), 0) / total,
            ],
          ],
          "Ask if X is a count or a measurement. Then divide each frequency by the total.",
        );
      }
      const { data, missing, ask, tail, mean, graph } = item;
      const p = (v: number): Field => [
        `P(X = ${show(v)})`,
        data.find(([value]) => value === v)![1] / total,
      ];
      const [symbol, limit] = tail;
      return q(
        `${item.text} Frequencies: ${data.map(([v, f], j) => `X = ${show(v)}: ${j === missing ? "?" : f} times`).join("; ")}. Classify X and make its probability distribution. Use the relative frequencies. Give each probability as a decimal or a fraction.`,
        [
          pick("Type of X", types, "Discrete"),
          p(ask[0]),
          graph ? pick("Correct graph for the data", bars, bars[1]) : p(ask[1]),
          [
            `P(X ${symbol} ${limit})`,
            data.reduce(
              (sum, [v, f]) => sum + ((symbol === "≥" ? v >= limit : v <= limit) ? f : 0),
              0,
            ) / total,
          ],
          [`${mean}, exact`, data.reduce((sum, [v, f]) => sum + v * f, 0) / total],
        ],
        "Divide each frequency by the total. To find the mean, multiply each value by its probability and add.",
      );
    },
  },
  {
    id: "math.us-hs.skill.read-areas-from-a-cumulative-normal-table",
    make: (form) => {
      const items: [number[], [Region, number, number?][]][] = [
        [
          [-2.07, -1.34, 0.45, 2.07],
          [
            ["between", -1.34, 2.07],
            ["right", 2.07],
          ],
        ],
        [
          [-0.83, -0.28, 0, 0.83],
          [
            ["right", -0.83],
            ["between", -0.83, 0],
          ],
        ],
        [
          [-1.92, -0.45, 0.45, 1.92],
          [
            ["between", 0.45, 1.92],
            ["right", 0.45],
          ],
        ],
        [
          [0.5, 1.15, 1.25, 1.6],
          [
            ["left", -1.15],
            ["outside", -1.15, 1.15],
          ],
        ],
        [
          [-2.41, -1.6, -0.67, 1.1],
          [
            ["between", -2.41, -0.67],
            ["right", -0.67],
          ],
        ],
        [
          [0.58, 0.85, 1.48, 1.85],
          [
            ["right", 1.48],
            ["between", -1.48, 1.48],
          ],
        ],
        [
          [-1.73, -1.06, 1.05, 1.73],
          [
            ["outside", -1.06, 1.73],
            ["right", 1.73],
          ],
        ],
        [
          [-1.2, -0.52, 0.52, 1.2],
          [
            ["between", -0.52, 0.52],
            ["right", -0.52],
          ],
        ],
        [
          [-2.3, 0, 1.76, 2.55],
          [
            ["right", 2.55],
            ["between", 0, 2.55],
          ],
        ],
        [
          [-1.87, -0.6, 0.24, 1.75],
          [
            ["between", -1.87, 0.24],
            ["right", -1.87],
          ],
        ],
        [
          [-1.25, 0.31, 1.22, 2],
          [
            ["outside", 0.31, 1.22],
            ["between", 0.31, 1.22],
          ],
        ],
        [
          [-1.65, -0.95, -0.28, 0.6],
          [
            ["outside", -1.65, -0.28],
            ["between", -1.65, -0.28],
          ],
        ],
      ];
      const [rows, asks] = items[form];
      const at = (z: number) => `z = ${show(z === 0 ? 0 : z.toFixed(2))}`;
      return q(
        `A standard normal table gives the area to the left of each z-value. ${table(rows)}. Use only these areas to find the areas below. Do not round.`,
        asks.map(([region, a, b]): Field => [
          region === "between"
            ? `Area between ${at(a)} and ${at(b!)}`
            : region === "outside"
              ? `Total area to the left of ${at(a)} and to the right of ${at(b!)}`
              : `Area to the ${region} of ${at(a)}`,
          areaOf(region, a, b),
        ]),
        "Sketch the curve and shade the area. The total area is 1. The curve is symmetric about z = 0.",
      );
    },
  },
  {
    id: "math.us-hs.skill.calculate-the-margin-of-error-for-a-population-mean",
    make: (form) => {
      // Sample size, population standard deviation, confidence level, text, unit, index in `methods`.
      const items: [number, number, number, string, string, number][] = [
        [
          400,
          2.4,
          95,
          "A random sample has 400 athletes. It measures weekly practice time.",
          "hours",
          0,
        ],
        [
          64,
          12,
          90,
          "A radio station asks its listeners to call and report their ages. 64 listeners call.",
          "years",
          1,
        ],
        [
          225,
          1.5,
          99,
          "A random sample has 225 students. It measures nightly homework time.",
          "hours",
          0,
        ],
        [
          16,
          5,
          95,
          "A random sample has 16 house fires. It measures the response time. The shape of the population is unknown.",
          "minutes",
          2,
        ],
        [
          25,
          8,
          90,
          "A random sample has 25 bolts. It measures the strength. The population is normal.",
          "newtons",
          0,
        ],
        [
          100,
          45,
          95,
          "A store puts a survey on its counter. 100 customers choose to report their monthly spending.",
          "dollars",
          1,
        ],
        [625, 30, 90, "A random sample has 625 light bulbs. It measures the lifetime.", "hours", 0],
        [
          9,
          0.6,
          99,
          "A random sample has 9 rainfall records. The population is strongly skewed.",
          "centimeters",
          2,
        ],
        [
          900,
          21,
          99,
          "A random sample has 900 drivers. It measures the travel distance in a day.",
          "kilometers",
          0,
        ],
        [
          36,
          15,
          95,
          "A coach measures the pulse rate of the 36 fastest runners in a school. The coach wants the mean for all students.",
          "beats per minute",
          1,
        ],
        [
          2500,
          85,
          95,
          "A random sample has 2500 households. It measures the monthly cost of electricity.",
          "dollars",
          0,
        ],
        [
          4,
          7,
          90,
          "A random sample has 4 bags of cement. It measures the mass of each bag. The shape of the population is unknown.",
          "grams",
          2,
        ],
      ];
      const [n, sd, level, text, unit, method] = items[form];
      const root = Math.sqrt(n);
      return q(
        `${text} The observations are independent. The population standard deviation is ${sd} ${unit}. First, calculate the margin of error for a population mean at ${level}% confidence. ${levels} Then check the method. It needs a random sample. It also needs a normal population or a sample of at least 30.`,
        [
          [`Standard error (${unit}), to the nearest thousandth`, round(sd / root, 3)],
          [
            `Margin of error from the formula (${unit}), to the nearest hundredth`,
            round((critical[level] * sd) / root, 2),
          ],
          pick("Does the method apply to this sample?", methods, methods[method]),
        ],
        "Divide the standard deviation by the square root of the sample size. Multiply the result by the critical value.",
      );
    },
  },
  {
    id: "math.us-hs.skill.check-the-counts-behind-a-proportion-interval",
    make: (form) => {
      // Lower percent, upper percent, sample size, subject.
      const [low, high, n, subject] = (
        [
          [40, 48, 50, "voters who support a plan"],
          [88, 94, 30, "customers who are satisfied"],
          [2, 8, 60, "parts that are damaged"],
          [30, 40, 90, "students who walk to school"],
          [62, 70, 150, "families that recycle"],
          [80, 100, 20, "seeds that grow"],
          [55, 64, 70, "patients who feel better"],
          [5, 12, 50, "orders that arrive late"],
          [90, 98, 50, "flights that arrive on time"],
          [20, 26, 125, "drivers who use a toll road"],
          [15, 25, 40, "employees who work at night"],
          [80, 92, 25, "teachers who use a tablet"],
        ] as [number, number, number, string][]
      )[form];
      const sum = low + high,
        yesCount = (n * sum) / 200,
        noCount = (n * (200 - sum)) / 200;
      const whole = Number.isInteger(yesCount),
        large = Math.min(yesCount, noCount) >= 5;
      return q(
        `A report gives a confidence interval for the proportion of ${subject}. The interval is from ${low}% to ${high}%. The sample size is ${n}. The bounds are exact and the interval is symmetric about the sample proportion. Find the counts that the report implies. Then do two checks. Whole-number check: the two counts are whole numbers. Large-count check: each count is at least 5.`,
        [
          ["Sample proportion (decimal)", sum / 200],
          ["Margin of error (decimal)", (high - low) / 200],
          ["Implied number in the group (exact)", yesCount],
          ["Implied number not in the group (exact)", noCount],
          pick(
            "Result of the two checks",
            countResults,
            countResults[whole ? (large ? 0 : 1) : large ? 2 : 3],
          ),
        ],
        "The sample proportion is the midpoint of the interval. Multiply it by the sample size.",
      );
    },
  },
  {
    id: "math.us-hs.skill.use-sample-data-to-infer-a-population-mean-by-using-confiden",
    make: (form) => {
      // Text, unit, sample size, mean, standard deviation, confidence level, claimed mean.
      const items: [string, string, number, number, number, number, number][] = [
        ["640 passengers rate a flight", "points", 640, 6.2, 1.8, 99, 6.5],
        ["200 packages are weighed", "pounds", 200, 5.4, 2.1, 90, 5.3],
        ["50 students report their weekly screen time", "hours", 50, 8.25, 2.4, 95, 7.5],
        ["120 adults report their nightly sleep time", "hours", 120, 7.1, 1.3, 95, 8],
        ["400 workers report their travel time", "minutes", 400, 26.8, 9.5, 90, 27.5],
        ["80 batteries are tested until they are empty", "hours", 80, 14.6, 1.7, 99, 14],
        ["90 oranges are weighed", "grams", 90, 152, 11, 95, 150],
        ["300 students report their weekly reading time", "hours", 300, 3.45, 1.6, 99, 3],
        ["60 winter nights have temperature records", "°C", 60, -4.2, 3.1, 90, -3],
        ["500 people report the water that they drink in a day", "liters", 500, 2.35, 0.8, 95, 2.4],
        ["75 drivers take a reaction test", "milliseconds", 75, 284, 36, 90, 300],
        ["150 students take a test", "points", 150, 71.5, 12.4, 99, 68],
      ];
      const [text, unit, n, mean, sd, level, claim] = items[form];
      const error = round((critical[level] * sd) / Math.sqrt(n), 2);
      const low = round(mean - error, 2),
        high = round(mean + error, 2);
      return q(
        `In a random sample, ${text}. The sample mean is ${show(mean)} ${unit} and the standard deviation is ${sd} ${unit}. Estimate the population mean with ${level}% confidence. Use the normal approximation. Round the maximum error and the bounds to the nearest hundredth. A report claims that the population mean is ${show(claim)} ${unit}. Compare this claim with your interval.`,
        [
          ["Positive z-value, to three decimal places", critical[level]],
          [`Maximum error of the estimate (${unit})`, error],
          [`Lower bound (${unit})`, low],
          [`Upper bound (${unit})`, high],
          pick(
            "Position of the claimed mean",
            claims,
            claims[claim > high ? 1 : claim < low ? 2 : 0],
          ),
        ],
        "Find the z-value for the confidence level. Multiply it by the standard deviation divided by √n.",
      );
    },
  },
  {
    id: "math.us-hs.skill.use-sample-data-to-infer-a-population-proportion-by-using-co",
    make: (form) => {
      // Subject, confidence level, then one sample or three samples as [count, size].
      const items: [string, number, [number, number][]][] = [
        ["students who ride a bicycle to school", 95, [[93, 250]]],
        [
          "voters who support a new park",
          90,
          [
            [4, 90],
            [48, 200],
            [61, 64],
          ],
        ],
        ["shoppers who bring a bag", 90, [[72, 160]]],
        [
          "phones that pass a test",
          95,
          [
            [96, 150],
            [3, 70],
            [118, 120],
          ],
        ],
        ["passengers who are satisfied", 99, [[338, 400]]],
        [
          "seeds that grow",
          95,
          [
            [77, 80],
            [2, 110],
            [215, 250],
          ],
        ],
        ["adults who play an instrument", 90, [[31, 125]]],
        [
          "parts that are damaged",
          99,
          [
            [3, 45],
            [27, 300],
            [52, 55],
          ],
        ],
        ["residents who own a pet", 95, [[262, 500]]],
        [
          "workers who walk to work",
          90,
          [
            [58, 61],
            [4, 200],
            [140, 400],
          ],
        ],
        ["students who have a job", 99, [[14, 80]]],
        [
          "visitors who buy a ticket online",
          99,
          [
            [47, 50],
            [1, 95],
            [91, 125],
          ],
        ],
      ];
      const [subject, level, samples] = items[form];
      const good = samples.findIndex(([x, n]) => x >= 5 && n - x >= 5);
      const [x, n] = samples[good];
      const p = x / n,
        error = round(critical[level] * Math.sqrt((p * (1 - p)) / n), 3);
      const names = ["Sample A", "Sample B", "Sample C"];
      const data =
        samples.length === 1
          ? `A random sample of ${n} has ${x} ${subject}. The large-count condition needs at least 5 successes and at least 5 failures.`
          : `Three random samples count the ${subject}. ${samples.map(([count, size], j) => `${names[j]}: ${count} of ${size}`).join(". ")}. The large-count condition needs at least 5 successes and at least 5 failures. Only one sample meets it. Use that sample.`;
      return q(
        `${data} Estimate the population proportion with ${level}% confidence. Use E = z√(p̂q̂/n). ${levels} Use decimals. Round the maximum error and the bounds to the nearest thousandth.`,
        [
          samples.length === 1
            ? ["Number of failures, n × q̂", n - x]
            : pick("Sample that meets the condition", names, names[good]),
          ["Sample proportion p̂ (exact)", p],
          ["Maximum error E", error],
          ["Lower bound", round(p - error, 3)],
          ["Upper bound", round(p + error, 3)],
        ],
        "A failure is a person or an item that is not in the group. Find p̂ and q̂ = 1 − p̂ before you use the formula.",
      );
    },
  },
  {
    id: "math.us-hs.skill.draw-angles-in-standard-position-and-identify-coterminal-ang",
    make: (form) => {
      // Angle, then the lower end of the interval for the coterminal angle.
      const [a, from] = [
        [460, -360],
        [-500, 0],
        [795, -360],
        [-250, 0],
        [1130, 360],
        [-400, 0],
        [630, -360],
        [-965, -360],
        [310, 360],
        [-810, 0],
        [1015, -360],
        [-1190, -720],
      ][form];
      const r = ((a % 360) + 360) % 360;
      return q(
        `Draw ${show(a)}° in standard position. Enter the direction, the complete turns and the partial turn. The drawing follows your entries. Then find the terminal side and a coterminal angle.`,
        [
          pick(
            "Direction of the rotation",
            ["Clockwise", "Counterclockwise"],
            a > 0 ? "Counterclockwise" : "Clockwise",
          ),
          ["Number of complete turns", Math.floor(Math.abs(a) / 360)],
          ["Partial turn after the complete turns, in degrees (positive)", Math.abs(a) % 360],
          pick(
            "Location of the terminal side",
            quadrants,
            r % 90 === 0 ? "On an axis" : quadrants[Math.floor(r / 90)],
          ),
          [
            `Coterminal angle between ${show(from)}° and ${show(from + 360)}°, in degrees`,
            r + from,
          ],
        ],
        "A positive angle turns counterclockwise. A complete turn is 360°. Add or subtract complete turns to find a coterminal angle.",
        {
          kind: "angle",
          points: [],
          description: "Directed rotation from the positive x-axis.",
        },
      );
    },
  },
  {
    id: "math.us-hs.skill.find-values-of-trigonometric-functions-for-acute-angles",
    make: (form) => {
      const root =
        "Write the missing side as a√b in simplest form. The other answers use the same b.";
      const items: [string, Field[]][] = [
        [
          "tan A = 5/12. The leg adjacent to angle A is 24 units.",
          [
            ["Hypotenuse (units)", 26],
            ["sin A", 5 / 13],
            ["cos A", 12 / 13],
            ["csc A", 13 / 5],
            ["cot A", 12 / 5],
          ],
        ],
        [
          `The hypotenuse is 9 units. The leg opposite angle A is 3 units. ${root}`,
          [
            ["Adjacent leg, a", 6],
            ["Adjacent leg, b", 2],
            ["csc A", 3],
            ["cos A = k√b. Value of k", 2 / 3],
            ["tan A = m√b. Value of m", 1 / 4],
          ],
        ],
        [
          "cos A = 20/29. The hypotenuse is 58 units.",
          [
            ["Leg opposite angle A (units)", 42],
            ["sin A", 21 / 29],
            ["tan A", 21 / 20],
            ["sec A", 29 / 20],
            ["cot A", 20 / 21],
          ],
        ],
        [
          "csc A = 17/8. The leg opposite angle A is 24 units.",
          [
            ["Hypotenuse (units)", 51],
            ["cos A", 15 / 17],
            ["tan A", 8 / 15],
            ["sec A", 17 / 15],
            ["cot A", 15 / 8],
          ],
        ],
        [
          `The leg opposite angle A is 4 units. The leg adjacent to angle A is 8 units. ${root}`,
          [
            ["Hypotenuse, a", 4],
            ["Hypotenuse, b", 5],
            ["cot A", 2],
            ["sin A = k√b. Value of k", 1 / 5],
            ["cos A = m√b. Value of m", 2 / 5],
          ],
        ],
        [
          "sec A = 25/7. The leg adjacent to angle A is 21 units.",
          [
            ["Hypotenuse (units)", 75],
            ["sin A", 24 / 25],
            ["tan A", 24 / 7],
            ["csc A", 25 / 24],
            ["cot A", 7 / 24],
          ],
        ],
        [
          "The leg opposite angle A is 35 units. The hypotenuse is 37 units.",
          [
            ["Leg adjacent to angle A (units)", 12],
            ["cos A", 12 / 37],
            ["tan A", 35 / 12],
            ["sec A", 37 / 12],
            ["cot A", 12 / 35],
          ],
        ],
        [
          "cot A = 40/9. The leg opposite angle A is 18 units.",
          [
            ["Hypotenuse (units)", 82],
            ["sin A", 9 / 41],
            ["cos A", 40 / 41],
            ["csc A", 41 / 9],
            ["sec A", 41 / 40],
          ],
        ],
        [
          `The leg adjacent to angle A is 6 units. The hypotenuse is 14 units. ${root}`,
          [
            ["Opposite leg, a", 4],
            ["Opposite leg, b", 10],
            ["sec A", 7 / 3],
            ["sin A = k√b. Value of k", 2 / 7],
            ["tan A = m√b. Value of m", 2 / 3],
          ],
        ],
        [
          "sin A = 33/65. The leg opposite angle A is 66 units.",
          [
            ["Leg adjacent to angle A (units)", 112],
            ["cos A", 56 / 65],
            ["tan A", 33 / 56],
            ["sec A", 65 / 56],
            ["cot A", 56 / 33],
          ],
        ],
        [
          "The leg opposite angle A is 48 units. The leg adjacent to angle A is 55 units.",
          [
            ["Hypotenuse (units)", 73],
            ["sin A", 48 / 73],
            ["cos A", 55 / 73],
            ["csc A", 73 / 48],
            ["sec A", 73 / 55],
          ],
        ],
        [
          `The leg opposite angle A is 10 units. The leg adjacent to angle A is 2 units. ${root}`,
          [
            ["Hypotenuse, a", 2],
            ["Hypotenuse, b", 26],
            ["tan A", 5],
            ["sin A = k√b. Value of k", 5 / 26],
            ["cos A = m√b. Value of m", 1 / 26],
          ],
        ],
      ];
      const [text, fields] = items[form];
      return q(
        `Angle A is an acute angle of a right triangle. ${text} Find the missing side and the trigonometric values. Give exact values. You can enter a fraction, such as 3/4.`,
        fields,
        "Sketch and label the triangle. Use the Pythagorean Theorem to find the missing side. Then write each ratio.",
      );
    },
  },
  {
    id: "math.us-hs.skill.find-values-of-trigonometric-functions-given-a-point-on-a-un",
    make: (form) => {
      type Point = { x: number; y: number; r: number; ask: string[] };
      type Special = { angle: string; cos: string; sin: string; ask: [string, string][] };
      const items: (Point | Special)[] = [
        { x: -3, y: 4, r: 5, ask: ["sin", "tan", "csc", "sec", "cot"] },
        {
          angle: "2π/3",
          cos: "−1/2",
          sin: "√3/2",
          ask: [
            ["tan θ", "−√3"],
            ["sec θ", "−2"],
            ["csc θ", "2√3/3"],
          ],
        },
        {
          angle: "225°",
          cos: "−√2/2",
          sin: "−√2/2",
          ask: [
            ["tan θ", "1"],
            ["sec θ", "−√2"],
            ["cot θ", "1"],
          ],
        },
        { x: 8, y: -15, r: 17, ask: ["cos", "tan", "csc", "sec", "cot"] },
        {
          angle: "11π/6",
          cos: "√3/2",
          sin: "−1/2",
          ask: [
            ["cot θ", "−√3"],
            ["csc θ", "−2"],
            ["sec θ", "2√3/3"],
          ],
        },
        { x: -7, y: -24, r: 25, ask: ["sin", "cos", "tan", "sec", "cot"] },
        {
          angle: "4π/3",
          cos: "−1/2",
          sin: "−√3/2",
          ask: [
            ["tan θ", "√3"],
            ["csc θ", "−2√3/3"],
            ["cot θ", "√3/3"],
          ],
        },
        {
          angle: "−π/4",
          cos: "√2/2",
          sin: "−√2/2",
          ask: [
            ["tan θ", "−1"],
            ["sec θ", "√2"],
            ["csc θ", "−√2"],
          ],
        },
        { x: 20, y: 21, r: 29, ask: ["sin", "cos", "tan", "csc", "sec"] },
        {
          angle: "3π/2",
          cos: "0",
          sin: "−1",
          ask: [
            ["tan θ", "Undefined"],
            ["csc θ", "−1"],
            ["cot θ", "0"],
          ],
        },
        {
          angle: "−330°",
          cos: "√3/2",
          sin: "1/2",
          ask: [
            ["tan θ", "√3/3"],
            ["csc θ", "2"],
            ["cot θ", "√3"],
          ],
        },
        { x: -12, y: 5, r: 13, ask: ["cos", "tan", "csc", "sec", "cot"] },
      ];
      const item = items[form];
      if ("r" in item) {
        const { x, y, r, ask } = item;
        const value: Record<string, number> = {
          sin: y / r,
          cos: x / r,
          tan: y / x,
          csc: r / y,
          sec: r / x,
          cot: x / y,
        };
        return q(
          `The terminal side of θ in standard position meets the unit circle at P(${show(x)}/${r}, ${show(y)}/${r}). Find the exact values. You can enter a fraction, such as 3/4.`,
          ask.map((name): Field => [`${name} θ`, value[name]]),
          "On the unit circle, x = cos θ and y = sin θ. Write each other function with x and y.",
        );
      }
      const axis = item.cos === "0" || item.sin === "0";
      const options = (label: string) =>
        axis ? axisValues : /tan|cot/.test(label) ? tangents : reciprocals;
      return q(
        `Let θ = ${show(item.angle)} in standard position. Its terminal side meets the unit circle at P(x, y). Find P and the exact trigonometric values.`,
        [
          pick("x-coordinate of P", axis ? axisValues : halves, item.cos),
          pick("y-coordinate of P", axis ? axisValues : halves, item.sin),
          ...item.ask.map(([label, value]) => pick(label, options(label), value)),
        ],
        "Find the location of the terminal side and the reference angle. Use the signs of x and y there.",
      );
    },
  },
  {
    id: "math.us-hs.skill.model-distance-with-a-reciprocal-trigonometric-function",
    make: (form) => {
      const smallest = ["none", "zero", "side"] as const;
      // Text, known length, unit, function, index in `domains`, smallest distance, angle to use.
      const items: [string, number, string, "csc" | "sec" | "cot", number, number, number][] = [
        [
          "A drone flies at a constant height of 80 m toward a sensor on level ground. It stops when it is directly above the sensor. Let x be the angle of elevation from the sensor to the drone. Let d be the straight distance from the sensor to the drone.",
          80,
          "m",
          "csc",
          1,
          2,
          35,
        ],
        [
          "A searchlight is 40 m from the nearest point N of a long straight wall. The light turns in both directions from N. Let x be the signed angle between the beam and the line from the light to N. Let d be the length of the beam from the light to the wall.",
          40,
          "m",
          "sec",
          3,
          2,
          50,
        ],
        [
          "A straight ramp must rise 3 ft from level ground. The ramp cannot be vertical. Let x be the angle between the ramp and the ground. Let d be the length of the ramp.",
          3,
          "ft",
          "csc",
          0,
          0,
          12,
        ],
        [
          "A tower is 90 m tall and stands on level ground. The Sun rises until it is directly overhead. Let x be the angle of elevation of the Sun. Let d be the length of the shadow on the ground.",
          90,
          "m",
          "cot",
          1,
          1,
          40,
        ],
        [
          "A balloon starts directly above an observer. It moves away horizontally in one direction at a constant height of 120 m. Let x be the angle between the vertical line above the observer and the line of sight to the balloon. Let d be the straight distance from the observer to the balloon.",
          120,
          "m",
          "sec",
          2,
          2,
          25,
        ],
        [
          "The foot of a ladder is on level ground, 5 ft from a vertical wall. The top of the ladder touches the wall above the ground. Let x be the angle between the ladder and the ground. Let d be the length of the ladder.",
          5,
          "ft",
          "sec",
          0,
          0,
          70,
        ],
        [
          "A helicopter flies at a constant height of 250 m toward a landing mark on level ground. It stops when it is directly above the mark. Let x be the angle of depression from the helicopter to the mark. Let d be the straight distance from the helicopter to the mark.",
          250,
          "m",
          "csc",
          1,
          2,
          28,
        ],
        [
          "A lamp is 16 m above the sea at the top of a vertical cliff. A boat moves toward the cliff, but it never reaches the point P directly below the lamp. Let x be the angle of depression from the lamp to the boat. Let d be the horizontal distance from the boat to P.",
          16,
          "m",
          "cot",
          0,
          0,
          55,
        ],
        [
          "A camera is 12 m from the nearest point S of a straight track. A runner starts at S and runs in one direction. Let x be the angle at the camera between the line to S and the line to the runner. Let d be the straight distance from the camera to the runner.",
          12,
          "m",
          "sec",
          2,
          2,
          65,
        ],
        [
          "A straight cable goes from the top of a 24 m vertical pole to level ground. The cable cannot be vertical. Let x be the angle between the cable and the ground. Let d be the length of the cable.",
          24,
          "m",
          "csc",
          0,
          0,
          52,
        ],
        [
          "A plane flies in a straight line at a constant height of 6 km. It approaches a radar station from the east, passes directly above it and continues west. Let x be the angle at the station from the level ground in the east up to the line of sight to the plane. Let d be the straight distance from the station to the plane.",
          6,
          "km",
          "csc",
          4,
          2,
          50,
        ],
        [
          "A bird flies at a constant height of 30 m toward a point directly above a person on level ground. It stops at that point. Let x be the angle of elevation from the person to the bird. Let d be the horizontal distance from the person to the bird.",
          30,
          "m",
          "cot",
          1,
          1,
          22,
        ],
      ];
      const [text, side, unit, fn, domain, least, angle] = items[form];
      const t = (angle * Math.PI) / 180;
      const factor = { csc: 1 / Math.sin(t), sec: 1 / Math.cos(t), cot: 1 / Math.tan(t) }[fn];
      const smallestText = {
        none: "There is no smallest distance",
        zero: `0 ${unit}`,
        side: `${side} ${unit}`,
      };
      return q(
        `${text} Write a model for d. There is no upper limit for d. Use the interval of all angles that are possible.`,
        [
          pick(
            "Model",
            ["csc", "sec", "cot", "sin"].map((name) => `d = ${side} ${name} x`),
            `d = ${side} ${fn} x`,
          ),
          pick("Domain", domains, domains[domain]),
          pick(
            "Smallest distance in this situation",
            Object.values(smallestText),
            smallestText[smallest[least]],
          ),
          [
            `Distance d when x = ${angle}° (${unit}), to the nearest tenth`,
            round(side * factor, 1),
          ],
        ],
        "Sketch the right triangle. Decide if the known side is opposite or adjacent to x. Then examine each end of the motion.",
      );
    },
  },
];
