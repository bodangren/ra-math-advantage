import { choice, q, round, type Chart, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;
type Draw = (low: number, high: number) => number;
type Five = [least: number, q1: number, median: number, q3: number, greatest: number];

const at = <T>(list: readonly T[], i: number): T => list[i % list.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Whole numbers that depend only on the seed. */
function numbers(seed: number): Draw {
  let s = (seed + 1) * 0x9e3779b1;
  return (low, high) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return low + (((t ^ (t >>> 14)) >>> 0) % (high - low + 1));
  };
}
/** Draws numbers until they fit the conditions of the question. */
function search<T>(seed: number, draw: (r: Draw) => T | undefined): T {
  const r = numbers(seed);
  for (;;) {
    const found = draw(r);
    if (found !== undefined) return found;
  }
}
const mixUp = <T>(list: readonly T[], r: Draw) => {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = r(0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};
const pick = (label: string, options: readonly string[], correct: string) =>
  choice(label, correct, ...options.filter((option) => option !== correct));
const num = (x: number) => String(x).replace("-", "−");
const list = (data: readonly number[]) => data.map(num).join(", ");
const total = (data: readonly number[]) => data.reduce((a, b) => a + b, 0);
const range = (n: number, start = 1) => Array.from({ length: n }, (_, i) => start + i);
const sorted = (data: readonly number[]) => [...data].sort((a, b) => a - b);
/** The rounded value does not depend on a small error before the last step. */
const clear = (x: number, places: number) =>
  Math.abs((Math.abs(x * 10 ** places) % 1) - 0.5) > 0.02;
/** The number has no more than the given number of decimal places. */
const exact = (x: number, places: number) => Math.abs(x - round(x, places)) < 1e-9;
const mean = (data: readonly number[]) => total(data) / data.length;
const deviation = (data: readonly number[]) =>
  Math.sqrt(mean(data.map((x) => (x - mean(data)) ** 2)));
const middle = (s: number[]) =>
  (s[Math.floor((s.length - 1) / 2)] + s[Math.floor(s.length / 2)]) / 2;
/** The five-number summary. The median is not in the two halves. */
function summary(data: readonly number[]): Five {
  const s = sorted(data);
  const half = Math.floor(s.length / 2);
  return [s[0], middle(s.slice(0, half)), middle(s), middle(s.slice(-half)), s[s.length - 1]];
}
const iqr = (five: Five) => five[3] - five[1];
/** All values that have the greatest frequency. */
const modes = (data: readonly number[]) => {
  const count = (x: number) => data.filter((y) => y === x).length;
  const most = Math.max(...data.map(count));
  return sorted([...new Set(data)].filter((x) => count(x) === most));
};
const halves = (n: number) =>
  n % 2
    ? "Use the median of each half for the quartiles. Do not include the median of the data in the halves."
    : "Use the median of each half for the quartiles.";
const DIVIDE = "For the standard deviation, divide by the number of values.";
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** [measure, things, unit] */
const CONTEXTS = [
  ["times", "bus trips", "minutes"],
  ["heights", "plants", "centimeters"],
  ["scores", "tests", "points"],
  ["masses", "parcels", "kilograms"],
  ["lengths", "fish", "centimeters"],
  ["distances", "bike rides", "miles"],
  ["ages", "visitors", "years"],
  ["prices", "books", "dollars"],
  ["wait times", "calls", "seconds"],
  ["volumes", "bottles", "ounces"],
  ["speeds", "cars", "miles per hour"],
] as const;

// ---------- data with a clear shape: 0 symmetric, 1 left tail, 2 right tail ----------

/** Offsets from 0. The gaps between the ordered values grow toward the tail. */
function shaped(r: Draw, kind: number, n: number): number[] {
  if (kind === 0) {
    const steps = sorted(range(Math.floor(n / 2)).map(() => r(1, 14)));
    const far = steps[steps.length - 1];
    return [
      ...steps.map((d) => far - d).reverse(),
      ...(n % 2 ? [far] : []),
      ...steps.map((d) => far + d),
    ];
  }
  const gaps = sorted(range(n - 1).map((j) => r(j < 3 ? 0 : 1, 2 + j)));
  gaps[n - 2] = r(12, 26);
  const values = gaps.reduce((out, g) => [...out, out[out.length - 1] + g], [0]);
  const far = values[n - 1];
  return kind === 2 ? values : values.map((x) => far - x).reverse();
}
/** Five frequencies with one peak. The two ends of a tail have low bars. */
const barsFor = (r: Draw, kind: number, most: number) => {
  for (;;) {
    if (kind === 0) {
      const [a, b, c] = [r(1, most - 3), r(2, most - 1), r(5, most)];
      if (a + 1 < b && b + 1 < c) return [a, b, c, b, a];
      continue;
    }
    const peak = r(5, most);
    const b = r(3, peak - 2);
    const c = r(2, b);
    const d = r(1, c);
    const tail = [peak, b, c, d, r(1, d)];
    if (tail[4] <= 2 && tail[3] < b) return kind === 2 ? tail : tail.reverse();
  }
};
const interval = (low: number, high: number) => `${num(low)} ≤ x < ${num(high)}`;
const histogramText = (counts: number[], start: number, width: number) =>
  counts.map((c, j) => `${interval(start + j * width, start + (j + 1) * width)}: ${c}`).join("; ");
/** One raw value for each count, inside its interval. */
const fill = (r: Draw, counts: number[], start: number, width: number) =>
  counts.flatMap((c, j) => range(c).map(() => start + j * width + r(0, width - 1)));
const barStart = (i: number) => {
  const width = [10, 5, 4, 20, 8][i % 5];
  return { width, start: width * ((i * 3) % 7) };
};

// ---------- box plots ----------

const marks = ([a, b, c, d, e]: Five) =>
  `minimum ${num(a)}, first quartile ${num(b)}, median ${num(c)}, third quartile ${num(d)}, maximum ${num(e)}`;
/** One box plot as a single line at height y. */
const box = ([a, b, c, d, e]: Five, y: number): [number, number][] => [
  [a, y - 0.2],
  [a, y + 0.2],
  [a, y],
  [b, y],
  [b, y + 0.4],
  [c, y + 0.4],
  [c, y - 0.4],
  [c, y + 0.4],
  [d, y + 0.4],
  [d, y],
  [e, y],
  [e, y + 0.2],
  [e, y - 0.2],
  [e, y],
  [d, y],
  [d, y - 0.4],
  [b, y - 0.4],
  [b, y],
];
const SCALE = "Each mark of the plot is on a grid line. The vertical scale has no meaning.";
/** The description counts grid lines, so that it does not give the values. */
const gridText = (five: Five, step: number) => {
  const [a, b, c, d, e] = five.map((x) => x / step);
  return `The left whisker starts at grid line ${a}. The box has vertical lines at grid lines ${b}, ${c} and ${d}. The right whisker ends at grid line ${e}.`;
};
const spacing = (step: number, unit: string) =>
  `Grid line 0 is at 0. The distance between two grid lines is ${step} ${unit}.`;
const boxChart = (five: Five, step: number, unit: string): Chart => ({
  kind: "curve",
  points: box(five, 1),
  description: `A box plot. ${spacing(step, unit)} ${gridText(five, step)}`,
});
const twoBoxes = (a: Five, b: Five, step: number, unit: string): Chart => ({
  kind: "curve",
  points: [...box(a, 3), ...box(b, 1)],
  split: 18,
  description: `Two box plots on one scale. ${spacing(step, unit)} Upper plot, A: ${gridText(a, step)} Lower plot, B: ${gridText(b, step)}`,
});
const STEPS = [2, 5, 4, 10, 3, 6, 8];
/** Five different grid lines from 0. The last one is given. */
const gridFive = (r: Draw, last = 10): Five => {
  const inner = mixUp(range(last), r)
    .slice(0, 4)
    .map((x) => x - 1);
  return [...sorted(inner), last] as Five;
};
const scaled = (five: Five, k: number) => five.map((x) => x * k) as Five;

// ---------- 373: mean and standard deviation for symmetric data ----------

const SUIT = [
  "Yes: the two sides match, so the mean is in the middle of the data",
  "No: the left tail pulls the mean down, away from most of the values",
  "No: the right tail pulls the mean up, away from most of the values",
];
const REASONS: [question: string, reason: string][] = [
  [
    "Why does the mean describe the center of these data well?",
    "The values below the mean balance the values above the mean",
  ],
  [
    "Why can one standard deviation describe the spread on each side of the mean?",
    "The typical distance from the mean is the same below the mean and above it",
  ],
  [
    "The greatest value then changes to a much greater value. Why does the mean no longer describe a typical value well?",
    "A long tail on one side pulls the mean away from most of the values",
  ],
  [
    "A student uses the range and not the standard deviation. What does the range not show?",
    "The distances of the values between the two ends from the mean",
  ],
];
const WHICH = ["Only P", "Only Q", "Both P and Q", "Neither P nor Q"];

const symmetricMeasures = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i);
    const kind = i % 3;
    const data = search(3000 + i, (r) => {
      const start = r(2, 40);
      const d = shaped(r, kind, 7 + (i % 3)).map((x) => start + x);
      const m = mean(d);
      const gap = Math.abs(m - summary(d)[2]);
      return exact(m, 1) && (kind ? gap >= 2 : new Set(d).size > 5) ? mixUp(d, r) : undefined;
    });
    const m = mean(data);
    return q(
      `The ${measure} of ${data.length} ${things}, in ${unit}, are ${list(data)}. Find the mean and the median. Compare the two sides of the ordered data. Then decide if the mean and the standard deviation are suitable to describe the center and the spread.`,
      [
        [`Mean (${unit})`, round(m, 1)],
        [`Median (${unit})`, summary(data)[2]],
        [
          "Number of values that are greater than the mean",
          data.filter((x) => x > m + 1e-9).length,
        ],
        pick("Are the mean and the standard deviation suitable?", SUIT, SUIT[kind]),
      ],
      "Put the values in order. Look at the distances from the median on each side. Then see where the mean is.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 4);
    const r = numbers(3040 + i);
    const [question, reason] = at(REASONS, i);
    const far = r(12, 30);
    const center = far + r(4, 45);
    const near = r(3, far - 3);
    const s = round(far / 2 + r(-20, 20) / 10, 1);
    return q(
      `The ${measure} of a group of ${things} have a symmetric distribution. The least value is ${center - far} ${unit} and the greatest value is ${center + far} ${unit}. The standard deviation is ${s} ${unit}. One value is ${center - near} ${unit}. Use the symmetry to find the numbers. Then answer this question: ${question}`,
      [
        [`Mean (${unit})`, center],
        [
          `Value at the same distance on the other side of the mean from ${center - near} (${unit})`,
          center + near,
        ],
        [`Value that is 1 standard deviation above the mean (${unit})`, round(center + s, 1)],
        pick(
          "Answer to the question",
          REASONS.map((x) => x[1]),
          reason,
        ),
      ],
      "In a symmetric distribution, the center is halfway between two matching values. Start with the least and the greatest value.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 7);
    const kind = (i * 3 + 1) % 4;
    const { width, start } = barStart(i);
    const r = numbers(3080 + i);
    const skew = () => r(1, 2);
    const p = barsFor(r, kind === 0 || kind === 2 ? 0 : skew(), 16);
    const s = barsFor(r, kind === 1 || kind === 2 ? 0 : skew(), 16);
    return q(
      `Histograms P and Q show the ${measure} of two groups of ${things}, in ${unit}. Each histogram has five intervals of width ${width} that start at ${start}. From low to high, the frequencies of P are ${list(p)}. The frequencies of Q are ${list(s)}. For which groups are the mean and the standard deviation a suitable description of the center and the spread?`,
      [
        [
          "P: values in the two lowest intervals minus values in the two highest intervals",
          p[0] + p[1] - p[3] - p[4],
        ],
        [
          "Q: values in the two lowest intervals minus values in the two highest intervals",
          s[0] + s[1] - s[3] - s[4],
        ],
        ["Total number of values in P", total(p)],
        pick("Groups with a suitable mean and standard deviation", WHICH, WHICH[kind]),
      ],
      "Sketch the bars of each histogram. Compare the two sides of the middle interval. A difference can be 0 or negative.",
    );
  },
);

// ---------- 374: median and quartiles for skewed data ----------

const CENTERS = [
  "The mean or the median: they are equal because the sides match",
  "The median: the left tail pulls the mean down",
  "The median: the right tail pulls the mean up",
];
const SIDES = [
  "The two sides of the median extend equally far",
  "The left side of the median extends farther than the right side",
  "The right side of the median extends farther than the left side",
];
const MOVES = ["The mean", "The median", "The two changes are equal"];

const skewedMeasures = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 3);
    const kind = (i + 2) % 3;
    const data = search(3200 + i, (r) => {
      const start = r(2, 40);
      const d = shaped(r, kind, 7 + (i % 3)).map((x) => start + x);
      const gap = Math.abs(mean(d) - summary(d)[2]);
      return exact(mean(d), 1) && (kind ? gap >= 2 : new Set(d).size > 5) ? mixUp(d, r) : undefined;
    });
    const m = mean(data);
    const [, b, c, d] = summary(data);
    return q(
      `The ${measure} of ${data.length} ${things}, in ${unit}, are ${list(data)}. ${halves(data.length)} Find the statistics. Then decide which center describes a typical value and why.`,
      [
        [`Mean (${unit})`, round(m, 1)],
        [`Median (${unit})`, c],
        [`Third quartile minus first quartile (${unit})`, d - b],
        [
          `Number of the ${data.length} values that are less than the mean`,
          data.filter((x) => x < m - 1e-9).length,
        ],
        pick("Center for a typical value", CENTERS, CENTERS[kind]),
      ],
      "Put the values in order. Compare the mean with the middle value. Then look for a tail on one side.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 6);
    const kind = (i + 1) % 3;
    const { data, old, next, after } = search(3240 + i, (r) => {
      const n = [5, 8, 10][r(0, 2)];
      const d = sorted(mixUp(range(38, 6), r).slice(0, n));
      // Kind 0: the value at the end of a tail changes. The other kinds change any value.
      const from = kind === 0 ? n - 1 : r(0, n - 1);
      const to = kind === 0 ? d[from] + r(12, 45) : r(1, 70);
      const c = d.map((x, j) => (j === from ? to : x));
      const [g, h] = [mean(c) - mean(d), summary(c)[2] - summary(d)[2]].map((x) => round(x, 6));
      const fits = [h === 0, Math.abs(h) > Math.abs(g), g === h][kind];
      return fits && g !== 0 && !d.includes(to) && exact(g, 1)
        ? { data: d, old: d[from], next: to, after: c }
        : undefined;
    });
    const [before, now] = [summary(data), summary(after)];
    return q(
      `The ${measure} of ${data.length} ${things}, in ${unit}, are ${list(data)}. The value ${old} is wrong. The correct value is ${next}. ${halves(data.length)} Find the statistics after the correction. Compare them with the statistics before the correction.`,
      [
        [`Change in the mean (${unit})`, round(mean(after) - mean(data), 6)],
        [`Median after the correction (${unit})`, now[2]],
        [
          "How many numbers of the five-number summary change?",
          now.filter((x, j) => x !== before[j]).length,
        ],
        pick("Center with the greater change", MOVES, MOVES[kind]),
      ],
      "Put the corrected values in order. The mean uses the sum of all the values. The five-number summary uses the positions of the values.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 9);
    const kind = i % 3;
    const { five, m, s } = search(3280 + i, (r) => {
      const start = r(8, 40);
      const d = shaped(r, kind, 9 + (i % 4)).map((x) => start + x);
      const f = summary(d);
      const [a, b] = [round(mean(d), 1), round(deviation(d), 1)];
      // The interval of 2 standard deviations goes past the end on the side without a tail.
      const past = kind === 2 ? a - 2 * b < f[0] - 1 : kind === 1 ? a + 2 * b > f[4] + 1 : true;
      const [left, right] = [f[2] - f[0], f[4] - f[2]];
      const clearSides =
        kind === 2 ? right > 2 * left : kind === 1 ? left > 2 * right : left === right;
      return past && clearSides && f[1] < f[2] && f[2] < f[3] && a - 2 * b > 0
        ? { five: f, m: a, s: b }
        : undefined;
    });
    return q(
      `The ${measure} of some ${things}, in ${unit}, have this five-number summary: ${marks(five)}. The mean is ${m} and the standard deviation is ${s}. Compare the two descriptions of the spread. The standard deviation gives the same distance on both sides of the mean. What does the five-number summary show?`,
      [
        [`Value that is 2 standard deviations below the mean (${unit})`, round(m - 2 * s, 1)],
        [`Value that is 2 standard deviations above the mean (${unit})`, round(m + 2 * s, 1)],
        [`Distance from the minimum to the median (${unit})`, five[2] - five[0]],
        [`Distance from the median to the maximum (${unit})`, five[4] - five[2]],
        pick("Fact that the five-number summary shows", SIDES, SIDES[kind]),
      ],
      "Go 2 equal steps below and above the mean. Compare the results with the minimum and the maximum. Then find the two distances from the median.",
    );
  },
);

// ---------- 376: histograms and box plots of the same data ----------

/** The box plot can belong to the histogram. A quartile can be the mean of values from two intervals. */
function belongs(five: Five, counts: number[], start: number, width: number) {
  const places = counts.flatMap((c, j) => range(c).map(() => j));
  const n = places.length;
  const half = Math.floor(n / 2);
  const pair = (from: number, size: number) => [
    places[from + Math.floor((size - 1) / 2)],
    places[from + Math.floor(size / 2)],
  ];
  return [
    [places[0], places[0]],
    pair(0, half),
    pair(0, n),
    pair(n - half, half),
    [places[n - 1], places[n - 1]],
  ].every(([low, high], j) => {
    const least = start + ((low + high) / 2) * width;
    return five[j] >= least && five[j] < least + width;
  });
}
const TEMPLATES = [
  [
    [7, 6, 4, 2, 1],
    [8, 5, 4, 2, 1],
    [6, 7, 4, 2, 1],
    [9, 5, 3, 2, 1],
  ],
  [
    [1, 2, 4, 6, 7],
    [1, 2, 4, 5, 8],
    [1, 2, 4, 7, 6],
    [1, 2, 3, 5, 9],
  ],
  [
    [1, 4, 10, 4, 1],
    [1, 5, 8, 5, 1],
    [2, 3, 10, 3, 2],
    [1, 3, 12, 3, 1],
  ],
  [
    [7, 2, 2, 2, 7],
    [8, 1, 2, 1, 8],
    [6, 3, 2, 3, 6],
    [7, 3, 0, 3, 7],
  ],
];
/** The median of the raw values is inside one interval, with both middle values. */
const medianBar = (counts: number[]) => {
  const n = total(counts);
  const bar = (k: number) => counts.findIndex((_, j) => total(counts.slice(0, j + 1)) >= k);
  return bar(Math.floor((n + 1) / 2)) === bar(Math.floor(n / 2) + 1)
    ? bar(Math.floor(n / 2) + 1)
    : -1;
};
const matchDisplays = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i);
    const { width, start } = barStart(i);
    const names = ["i", "ii", "iii"];
    const { hists, fives, order, asked } = search(3400 + i, (r) => {
      const h = mixUp(TEMPLATES, r)
        .slice(0, 3)
        .map((t) => t[r(0, 3)]);
      const f = h.map((c) => summary(fill(r, c, start, width)));
      const unique = h.every((c, j) =>
        f.every((five, k) => belongs(five, c, start, width) === (j === k)),
      );
      const which = i % 3;
      return unique && medianBar(h[which]) >= 0 && new Set(f.map(String)).size === 3
        ? { hists: h, fives: f, order: mixUp([0, 1, 2], r), asked: which }
        : undefined;
    });
    const letters = ["A", "B", "C"];
    return q(
      `Three histograms show the ${measure} of three groups of ${things}, in ${unit}. The five intervals have a width of ${width}. The first interval is ${interval(start, start + width)}. From low to high, the frequencies are ${letters.map((l, j) => `${l}: ${list(hists[j])}`).join("; ")}. Three box plots show the same groups. ${order.map((g, k) => `Plot ${names[k]}: ${marks(fives[g])}.`).join(" ")} Match each histogram with its box plot.`,
      [
        [
          `Lower end of the interval that contains the median of ${letters[asked]} (${unit})`,
          start + medianBar(hists[asked]) * width,
        ],
        ...letters.map((l, j): Field => [
          `Box plot for histogram ${l}`,
          names[order.indexOf(j)],
          names,
        ]),
      ],
      "Find the side with the tail in each histogram. In a box plot, the tail is on the side with the longer whisker. If two shapes are symmetric, compare the widths of the boxes.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 4);
    const { width, start } = barStart(i + 1);
    const { counts, five, wrong } = search(3440 + i, (r) => {
      const kinds = mixUp([0, 1, 2, 3], r);
      const first = i % 4;
      const h = [first, ...kinds.filter((k) => k !== first)].map((k) => TEMPLATES[k][r(0, 3)]);
      const f = h.map((c) => summary(fill(r, c, start, width)));
      return h[0].every((c) => c <= 10) &&
        medianBar(h[0]) >= 0 &&
        f.every((x, k) => belongs(x, h[0], start, width) === (k === 0))
        ? { counts: h[0], five: f[0], wrong: f.slice(1) }
        : undefined;
    });
    return q(
      `The histogram shows the ${measure} of some ${things}, in ${unit}. Bar 1 is for ${interval(start, start + width)}. The other bars continue with the same width. The height of each bar is its frequency. Which box plot shows the same data? Each option gives the minimum, the first quartile, the median, the third quartile and the maximum.`,
      [
        ["Number of data values", total(counts)],
        [
          `Lower end of the interval that contains the median (${unit})`,
          start + medianBar(counts) * width,
        ],
        choice("Box plot of the same data", list(five), ...wrong.map(list)),
      ],
      "Add the frequencies from the left until you reach half of the values. Do the same for one quarter and three quarters.",
      {
        kind: "histogram",
        points: counts.map((c, j) => [j + 1, c]),
        description: `A histogram with bars 1 to 5. The heights of the bars, from left to right, are ${list(counts)}.`,
      },
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 8);
    const step = at([2, 5, 4, 3, 6, 8], i);
    const n = 16 + 4 * (i % 3);
    const { five, counts, wrong } = search(3480 + i, (r) => {
      const f = gridFive(r, 9);
      if (f[0] > 1) return undefined;
      const draw = () => {
        const c = range(5).map(() => r(1, 9));
        return total(c) === n ? c : undefined;
      };
      const found: number[][] = [];
      for (let tries = 0; tries < 4000 && found.length < 6; tries++) {
        const c = draw();
        if (c) found.push(c);
      }
      const good = found.find((c) => belongs(f, c, 0, 2) && medianBar(c) >= 0);
      if (!good) return undefined;
      const others = [[...good].reverse(), ...found].filter(
        (c, j, all) => !belongs(f, c, 0, 2) && all.findIndex((x) => String(x) === String(c)) === j,
      );
      return others.length > 2
        ? { five: scaled(f, step), counts: good, wrong: others.slice(0, 3) }
        : undefined;
    });
    return q(
      `The box plot shows the ${measure} of ${n} ${things}, in ${unit}. ${SCALE} A histogram of the same data has five intervals of width ${2 * step} that start at 0. Which list gives the frequencies of the histogram from low to high?`,
      [
        [`Median (${unit})`, five[2]],
        [
          `Lower end of the histogram interval that contains the median (${unit})`,
          Math.floor(five[2] / (2 * step)) * 2 * step,
        ],
        [`Number of the ${n} values that are in each quarter of the box plot`, n / 4],
        choice("Frequencies of the histogram", list(counts), ...wrong.map(list)),
      ],
      "Each quarter of the box plot has the same number of values. Find the interval of each quartile. Then count from the left in each list.",
      boxChart(five, step, unit),
    );
  },
);

// ---------- 377: selection of a measure of spread ----------

const SPREADS = [
  "Standard deviation: the data are symmetric and have no extreme value",
  "Interquartile range: the data have a tail on the left",
  "Interquartile range: the data have a tail on the right",
];
const SPREAD_NAMES = ["Range", "Interquartile range", "Standard deviation"];
const PURPOSES = [
  [
    "You must know the full distance that the values cover.",
    "You make a scale that must show each value. You want its smallest possible length.",
    "You want the greatest difference between two of the values.",
    "A rule limits the difference between the least and the greatest value.",
  ],
  [
    "The least and the greatest value are possibly wrong. You want a measure that does not use them.",
    "You want the width of the middle 50% of the values.",
    "A few values are very far from the others. You want a measure that resists their effect.",
    "The maximum will change to a much greater value. You want a measure that stays the same.",
  ],
  [
    "The data are symmetric and have no extreme value. You want a measure that uses each value.",
    "The data are symmetric. You want the typical distance of the values from their mean.",
    "The data are symmetric, and you use the mean for the center. You want the spread that goes with it.",
    "The data have the shape of a bell. You want a typical distance from the mean.",
  ],
];
const selectSpread = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 1);
    const kind = (i + 1) % 3;
    const data = search(3600 + i, (r) => {
      const start = r(2, 40);
      const d = shaped(r, kind, 7 + (i % 3)).map((x) => start + x);
      const s = deviation(d);
      return clear(s, 1) && Math.abs(s - iqr(summary(d))) > 0.5 && new Set(d).size > 4
        ? mixUp(d, r)
        : undefined;
    });
    const five = summary(data);
    return q(
      `The ${measure} of ${data.length} ${things}, in ${unit}, are ${list(data)}. Select the standard deviation or the interquartile range to describe the spread. Give the reason. Then calculate the measure that you select. ${DIVIDE} ${halves(data.length)}`,
      [
        pick("Measure and reason", SPREADS, SPREADS[kind]),
        [
          `Value of the selected measure, to the nearest tenth (${unit})`,
          kind ? iqr(five) : round(deviation(data), 1),
        ],
        [`Median (${unit})`, five[2]],
      ],
      "Put the values in order. Look at the distances from the median to each end. A value that is far from the others has a strong effect on one of the two measures.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 5);
    const kind = i % 3;
    const { width, start } = barStart(i + 2);
    const { counts, data } = search(3640 + i, (r) => {
      const c = barsFor(r, kind, 10);
      const d = fill(r, c, start, width);
      return new Set([iqr(summary(d)), round(deviation(d), 1), summary(d)[4] - summary(d)[0]])
        .size === 3
        ? { counts: c, data: d }
        : undefined;
    });
    const five = summary(data);
    return q(
      `The histogram shows the ${measure} of some ${things}, in ${unit}. Bar 1 is for ${interval(start, start + width)}. The other bars continue with the same width. The height of each bar is its frequency. The statistics of the data are: range ${five[4] - five[0]}, interquartile range ${iqr(five)}, standard deviation ${round(deviation(data), 1)}. Select the standard deviation or the interquartile range to describe the spread. Give the reason.`,
      [
        ["Number of values in the two lowest intervals", counts[0] + counts[1]],
        ["Number of values in the two highest intervals", counts[3] + counts[4]],
        pick("Measure and reason", SPREADS, SPREADS[kind]),
        [`Value of the selected measure (${unit})`, kind ? iqr(five) : round(deviation(data), 1)],
      ],
      "Compare the bars on the two sides. Find out if extreme values are on one side. Then think about which measure uses each value.",
      {
        kind: "histogram",
        points: counts.map((c, j) => [j + 1, c]),
        description: `A histogram with bars 1 to 5. The heights of the bars, from left to right, are ${list(counts)}.`,
      },
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 8);
    const kind = (i + 2) % 3;
    const step = at(STEPS, i);
    const { five, s } = search(3680 + i, (r) => {
      const b = r(1, 4);
      const f = kind === 2 ? ([0, b, 5, 10 - b, 10] as Five) : gridFive(r);
      const uneven = Math.abs(f[4] - 2 * f[2] + f[0]) > 1;
      return kind === 2 || uneven
        ? { five: scaled(f, step), s: round((step * r(21, 34)) / 10, 1) }
        : undefined;
    });
    return q(
      `The box plot shows the ${measure} of some ${things}, in ${unit}. ${SCALE} The standard deviation is ${s} ${unit}. ${at(PURPOSES[kind], Math.floor(i / 3))} Select one measure of spread for this purpose.`,
      [
        [`Range (${unit})`, five[4] - five[0]],
        [`Interquartile range (${unit})`, iqr(five)],
        pick("Measure for this purpose", SPREAD_NAMES, SPREAD_NAMES[kind]),
      ],
      "Read the ends of the whiskers and the sides of the box. Then think about which values each measure uses.",
      boxChart(five, step, unit),
    );
  },
);

// ---------- 378: information in histograms and box plots ----------

const DISPLAYS = ["Only the histogram", "Only the box plot", "Both displays", "Neither display"];
const FACTS = [
  [
    "The number of values in one interval",
    "The number of peaks",
    "The total number of values",
    "The interval with the greatest frequency",
    "An interval that has no values",
  ],
  [
    "The exact median",
    "The exact first quartile",
    "The exact greatest value",
    "The exact interquartile range",
    "The exact range",
  ],
  [
    "The side that has the longer tail",
    "The approximate position of the center",
    "The approximate width of all the data",
  ],
  [
    "The exact mean",
    "The exact value of each data point",
    "The exact standard deviation",
    "The exact sum of all the values",
  ],
];
const FREQUENCY = "The vertical axis of the histogram shows the frequency.";
const MEDIANS = [
  "P has the greater median",
  "Q has the greater median",
  "The two displays do not give enough information",
];
const compareDisplays = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 2);
    const kind = i % 4;
    const other = (i * 2 + 1 + Math.floor(i / 4)) % 4;
    const second = other === kind ? (other + 1) % 4 : other;
    const { width, start } = barStart(i + 3);
    const r = numbers(3800 + i);
    const counts = barsFor(r, i % 3, 12);
    const five = summary(fill(r, counts, start, width));
    const from = i % 4;
    return q(
      `Two displays show the ${measure} of the same ${things}, in ${unit}. The histogram has these frequencies. ${histogramText(counts, start, width)}. The box plot has these marks: ${marks(five)}. ${FREQUENCY} The box plot shows no other numbers. Find each number from the suitable display. Then decide which displays give each fact.`,
      [
        [
          `Number of values from ${start + from * width} to less than ${start + (from + 2) * width} ${unit}`,
          counts[from] + counts[from + 1],
        ],
        i % 2
          ? [`Width of the middle half of the data (${unit})`, iqr(five)]
          : [
              `Distance from the median to the ${i % 4 ? "minimum" : "maximum"} (${unit})`,
              i % 4 ? five[2] - five[0] : five[4] - five[2],
            ],
        pick(at(FACTS[kind], Math.floor(i / 4) + kind), DISPLAYS, DISPLAYS[kind]),
        pick(at(FACTS[second], Math.floor(i / 4) + i + 2), DISPLAYS, DISPLAYS[second]),
      ],
      "One display groups the values into intervals and counts them. The other display shows five exact positions in the ordered data.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 6);
    const { width, start: first } = barStart(i);
    const start = first + 3 * width;
    const kind = (i + Math.floor(i / 3)) % 3;
    const { counts, low, five } = search(3840 + i, (r) => {
      const c = barsFor(r, (i + 1) % 3, 14);
      if (medianBar(c) < 0) return undefined;
      const l = start + medianBar(c) * width;
      const parts = range(4).map(() => r(3, 18));
      const f = parts.reduce<number[]>(
        (out, x) => [...out, out[out.length - 1] + x],
        [r(1, l + 2 * width)],
      ) as Five;
      const fits = [f[2] < l, f[2] > l + width - 1, f[2] > l && f[2] < l + width - 1][kind];
      return fits && Math.abs(f[2] - l) < 3 * width ? { counts: c, low: l, five: f } : undefined;
    });
    return q(
      `The displays show the ${measure} of two groups of ${things}, in ${unit}. The values are whole numbers. For group P there is only a histogram with these frequencies. ${histogramText(counts, start, width)}. For group Q there is only a box plot with these marks: ${marks(five)}. Compare the medians of the two groups. Then a student also makes a box plot of group P. Which new fact about group P does this box plot give?`,
      [
        [`Least possible median of P (${unit})`, low],
        [`Greatest possible median of P (${unit})`, low + width - 1],
        pick("Comparison of the medians", MEDIANS, MEDIANS[kind]),
        choice(
          "New fact from the box plot of P",
          at(FACTS[1], i),
          at(FACTS[0], i),
          at(FACTS[3], i),
          at(FACTS[3], i + 1 + (i % 3)),
        ),
      ],
      "Count from the left to find the interval with the middle value of P. The histogram does not show where the values are in this interval.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 9);
    const step = at(STEPS, i + 1);
    const n = 4 * (6 + ((i * 5) % 17));
    const five = scaled(gridFive(numbers(3880 + i)), step);
    const [from, to, quarters] = at(
      [
        [0, 1, 1],
        [1, 3, 2],
        [1, 4, 3],
        [2, 4, 2],
        [0, 3, 3],
        [2, 3, 1],
      ],
      i,
    );
    const part = ["minimum", "first quartile", "median", "third quartile", "maximum"];
    return q(
      `A student has only this box plot of the ${measure} of ${n} ${things}, in ${unit}. ${SCALE} All the values are different, and no value is equal to a quartile or to the median. Find the information in the box plot. Then the student also makes a histogram of the data. Which new fact does the histogram give?`,
      [
        [`Number of the ${n} values from the ${part[from]} to the ${part[to]}`, (n * quarters) / 4],
        [`Distance from the ${part[from]} to the ${part[to]} (${unit})`, five[to] - five[from]],
        choice(
          "New fact from the histogram",
          at([FACTS[0][0], FACTS[0][1], FACTS[0][3], FACTS[0][4]], i),
          at(FACTS[1], i),
          at(FACTS[3], i),
          at(FACTS[3], i + 1 + (i % 3)),
        ),
      ],
      "Each of the four parts of the box plot has the same number of values. The box plot does not show how the values are arranged inside a part.",
      boxChart(five, step, unit),
    );
  },
);

// ---------- 379: table with a specified mean ----------

const money = (x: number) => `$${x.toFixed(2)}`;
const GOODS = [
  "phone cases",
  "notebooks",
  "cables",
  "lamps",
  "backpacks",
  "speakers",
  "hats",
  "mugs",
];
const SIGNED = "Give a negative number for a decrease.";
const meanTable = rotate(
  (i) => {
    const goods = at(GOODS, i);
    const { data, change } = search(4000 + i, (r) => {
      const n = 5 + (i % 4);
      const d = range(n).map(() => (100 * r(6, 34) + [0, 25, 49, 50, 75, 99][r(0, 5)]) / 100);
      const c = (r(0, 1) ? 1 : -1) * (r(20, 400) / 100);
      return exact(mean(d), 2) && new Set(d).size === n ? { data: d, change: c } : undefined;
    });
    const m = round(mean(data), 2);
    return q(
      `A store sells ${data.length} types of ${goods}. The prices are ${data.map(money).join(", ")}. A rival store has a mean price of ${money(m + change)}. Make a table of new prices that has the same mean as the rival store. Change each price by the same amount. ${SIGNED}`,
      [
        ["Present mean price (dollars)", m],
        ["Change in each price (dollars)", round(change, 2)],
        ["First new price in the table (dollars)", round(data[0] + change, 2)],
        ["Last new price in the table (dollars)", round(data[data.length - 1] + change, 2)],
      ],
      "Find the present mean first. Think about what happens to the mean if each price changes by the same amount.",
    );
  },
  (i) => {
    const goods = at(GOODS, i + 3);
    const { n, m, target, k, each } = search(4040 + i, (r) => {
      const count = r(10, 20);
      const few = r(3, 8);
      const c = (r(0, 1) ? 1 : -1) * r(4, 60) * 0.05;
      const change = (few * c) / count;
      const old = r(800, 2900) / 100;
      return exact(change, 2) && Math.abs(change) >= 0.1
        ? { n: count, m: old, target: round(old + change, 2), k: few, each: round(c, 2) }
        : undefined;
    });
    return q(
      `The ${n} prices of ${goods} in a store have a mean of ${money(m)}. The owner wants a table of prices with a mean of ${money(target)}. She changes only ${k} of the ${n} prices. She changes each of these ${k} prices by the same amount. The other prices stay the same. ${SIGNED}`,
      [
        [`Necessary sum of the ${n} new prices (dollars)`, round(n * target, 2)],
        ["Change in the sum of the prices (dollars)", round(k * each, 2)],
        [`Change in each of the ${k} prices (dollars)`, each],
      ],
      "Multiply each mean by the number of prices to find the two sums. Then share the difference between the prices that change.",
    );
  },
  (i) => {
    const goods = at(GOODS, i + 5);
    const { data, k } = search(4080 + i, (r) => {
      const n = 5 + (i % 4);
      const d = range(n).map(() => r(12, 68) / 2);
      const times = [0.5, 0.8, 0.9, 1.1, 1.2, 1.25, 1.5, 2][r(0, 7)];
      const fits = [mean(d), mean(d) * times, d[0] * times, d[n - 1] * times];
      return fits.every((x) => exact(x, 2)) && new Set(d).size === n
        ? { data: d, k: times }
        : undefined;
    });
    const m = round(mean(data), 2);
    return q(
      `A store sells ${data.length} types of ${goods}. The prices are ${data.map(money).join(", ")}. The owner wants a table of new prices with a mean of ${money(m * k)}. She multiplies each price by the same number. Find this number and the new prices.`,
      [
        ["Present mean price (dollars)", m],
        ["Number that multiplies each price (decimal or fraction)", k],
        ["First new price in the table (dollars)", round(data[0] * k, 2)],
        ["Last new price in the table (dollars)", round(data[data.length - 1] * k, 2)],
      ],
      "Find the present mean first. Think about what happens to the mean if each price is multiplied by the same number.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 5);
    const { data, target, blanks, x } = search(4120 + i, (r) => {
      const b = 2 + (i % 3);
      const d = range(r(4, 6)).map(() => r(5, 60));
      const v = r(5, 60);
      const t = (total(d) + b * v) / (d.length + b);
      return exact(t, 1) ? { data: d, target: round(t, 1), blanks: b, x: v } : undefined;
    });
    const n = data.length + blanks;
    const word = ["two", "three", "four"][blanks - 2];
    return q(
      `Make a table of the ${measure} of ${n} ${things}, in ${unit}. The mean must be ${target}. The table already has the values ${list(data)}. The other ${word} values must be equal to each other. Find them.`,
      [
        [`Sum of the values that are already in the table (${unit})`, total(data)],
        [`Necessary sum of the ${word} other values (${unit})`, blanks * x],
        [`Each of the ${word} other values (${unit})`, x],
      ],
      "First find the sum that all the values must have. Then subtract the sum of the known values.",
    );
  },
);

// ---------- 380: displays and statistics to compare two sets ----------

const COMPARED = [
  "A has the greater center and the greater spread",
  "A has the greater center, but B has the greater spread",
  "B has the greater center, but A has the greater spread",
  "B has the greater center and the greater spread",
];
const SUITABLE = [
  "Mean and standard deviation: both distributions are symmetric",
  "Five-number summary: only A is skewed",
  "Five-number summary: only B is skewed",
  "Five-number summary: both distributions are skewed",
];
const PAIR_SHAPES = ["symmetric", "skewed left", "skewed right"];
const compareSets = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i);
    const kind = i % 4;
    const n = 9 + (i % 3);
    const [a, b] = search(4200 + i, (r) => {
      const one = range(n).map(() => r(10, 60));
      const two = range(n).map(() => r(10, 60));
      const g = summary(one)[2] - summary(two)[2];
      const h = iqr(summary(one)) - iqr(summary(two));
      return Math.abs(g) >= 3 &&
        Math.abs(h) >= 3 &&
        (g > 0 ? (h > 0 ? 0 : 1) : h > 0 ? 2 : 3) === kind
        ? [one, two]
        : undefined;
    });
    const [f, g] = [summary(a), summary(b)];
    return q(
      `The ${measure} of ${things} in two groups, in ${unit}, are as follows. Group A: ${list(a)}. Group B: ${list(b)}. Draw the two box plots on one scale. ${halves(n)} Use the median and the interquartile range to compare the groups.`,
      [
        [`Median of A (${unit})`, f[2]],
        [`Median of B (${unit})`, g[2]],
        [`Width of the box for A (${unit})`, iqr(f)],
        [`Width of the box for B (${unit})`, iqr(g)],
        pick("Comparison", COMPARED, COMPARED[kind]),
      ],
      "Put the values of each group in order. Find the five-number summary of each group before you draw the box plots.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 4);
    const kind = (i + 1) % 4;
    const width = [5, 10, 4, 6][i % 4];
    const { a, b, ca, cb, start } = search(4240 + i, (r) => {
      const low = width * r(0, 5);
      const make = (skewed: boolean) => {
        const shape = skewed ? r(1, 2) : 0;
        const c = at(
          [
            [
              [1, 2, 4, 2, 1],
              [1, 3, 4, 3, 1],
              [1, 2, 5, 2, 1],
            ],
            [
              [1, 1, 2, 3, 5],
              [1, 1, 2, 4, 4],
              [1, 1, 2, 3, 4],
            ],
            [
              [5, 3, 2, 1, 1],
              [4, 4, 2, 1, 1],
              [4, 3, 2, 1, 1],
            ],
          ][shape],
          r(0, 2),
        );
        let d = fill(r, c, low, width);
        if (!shape) {
          const end = 2 * low + 5 * width;
          const half = Math.floor(d.length / 2);
          const lower = d.slice(0, half);
          d = [...lower, ...(d.length % 2 ? [end / 2] : []), ...lower.map((x) => end - x)];
        }
        const inside = c.map(
          (_, j) => d.filter((x) => x >= low + j * width && x < low + (j + 1) * width).length,
        );
        const gap = mean(d) - summary(d)[2];
        const fits = shape ? (shape === 2 ? gap : -gap) > width / 5 : true;
        return String(inside) === String(c) && d.every(Number.isInteger) && fits
          ? { c, d }
          : undefined;
      };
      const one = make(kind === 1 || kind === 3);
      const two = make(kind === 2 || kind === 3);
      return one && two && String(one.d) !== String(two.d)
        ? { a: mixUp(one.d, r), b: mixUp(two.d, r), ca: one.c, cb: two.c, start: low }
        : undefined;
    });
    const bar = i % 5;
    const text = interval(start + bar * width, start + (bar + 1) * width);
    return q(
      `The ${measure} of ${things} in two groups, in ${unit}, are as follows. Group A: ${list(a)}. Group B: ${list(b)}. Draw a histogram for each group. Use five intervals of width ${width}. The first interval is ${interval(start, start + width)}. Describe each shape. Then select statistics that are suitable to compare the two groups.`,
      [
        [`Frequency of ${text} in A`, ca[bar]],
        [`Frequency of ${text} in B`, cb[bar]],
        [`Median of A (${unit})`, summary(a)[2]],
        [`Median of B (${unit})`, summary(b)[2]],
        pick("Statistics for the comparison", SUITABLE, SUITABLE[kind]),
      ],
      "Count the values in each interval. Compare the left bars with the right bars of each histogram. The mean and the standard deviation are suitable only for symmetric shapes.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 8);
    const n = 9 + (i % 2) * 2;
    const both = [
      [2, 0],
      [0, 1],
      [1, 2],
      [0, 0],
      [2, 1],
      [1, 0],
      [2, 2],
      [0, 2],
      [1, 1],
    ];
    const [one, two] = both[(i * 4) % 9];
    const [a, b] = search(4280 + i, (r) => {
      const make = (shape: number) => {
        const start = r(5, 30);
        const d = shaped(r, shape, n).map((x) => start + x);
        const [p, u, v, w, z] = summary(d);
        const [outer, inner] = [z - w - (u - p), w - v - (v - u)];
        const fits =
          shape === 2
            ? outer > 3 && inner > 0
            : shape === 1
              ? outer < -3 && inner < 0
              : u > p && v > u;
        return fits ? d : undefined;
      };
      const [x, y] = [make(one), make(two)];
      return x && y ? [mixUp(x, r), mixUp(y, r)] : undefined;
    });
    const [f, g] = [summary(a), summary(b)];
    const say = (x: number, y: number) => `A is ${PAIR_SHAPES[x]}, and B is ${PAIR_SHAPES[y]}`;
    const others = both
      .filter(([x, y]) => (x === one) !== (y === two) || (x === two && y === one && x !== y))
      .slice(0, 3);
    return q(
      `The ${measure} of ${things} in two groups, in ${unit}, are as follows. Group A: ${list(a)}. Group B: ${list(b)}. Draw a box plot for each group. ${halves(n)} The whiskers go to the least and the greatest value. Compare the shapes of the two distributions.`,
      [
        [`Length of the left whisker of A (${unit})`, f[1] - f[0]],
        [`Length of the right whisker of A (${unit})`, f[4] - f[3]],
        [`Length of the left whisker of B (${unit})`, g[1] - g[0]],
        [`Length of the right whisker of B (${unit})`, g[4] - g[3]],
        choice("Shapes", say(one, two), ...others.map(([x, y]) => say(x, y))),
      ],
      "Find the five-number summary of each group. Compare the two whiskers of each box plot. The skew has the name of the side with the longer tail.",
    );
  },
);

// ---------- 381: effect of a change on five statistics ----------

/** x becomes times · x + plus. first tells if the number is added before the multiplication. */
type Change = { times: number; add: number; first?: boolean };
const changeText = ({ times, add, first }: Change) => {
  const added = add > 0 ? `add ${add}` : `subtract ${-add}`;
  const multiplied = `multiply by ${num(times)}`;
  if (times === 1) return `${cap(added)} ${add > 0 ? "to" : "from"} each value.`;
  if (!add) return `Multiply each value by ${num(times)}.`;
  return first
    ? `${cap(added)} ${add > 0 ? "to" : "from"} each value. Then ${multiplied}.`
    : `Multiply each value by ${num(times)}. Then ${added}.`;
};
const moved = ({ times, add, first }: Change, x: number) =>
  round(first ? times * (x + add) : times * x + add, 6);
const stretched = ({ times }: Change, x: number) => round(Math.abs(times) * x, 6);
type Stats = { mean: number; median: number; mode: number; range: number; deviation: number };
const statsFor = (r: Draw): Stats => {
  const base = r(20, 70);
  const wide = r(12, 40);
  return {
    mean: base + r(-9, 9) / 10,
    median: base + r(1, 4),
    mode: base - r(1, 5),
    range: wide,
    deviation: round((wide * r(23, 34)) / 100, 1),
  };
};
const statsText = (s: Stats) =>
  `mean ${round(s.mean, 1)}, median ${s.median}, mode ${s.mode}, range ${s.range}, standard deviation ${s.deviation}`;
const RULES = [
  "A number was added or subtracted",
  "Each value was multiplied",
  "Each value was multiplied, and then a number was added",
];
const CHANGED = [
  "Only the mean, the median and the mode",
  "Only the range and the standard deviation",
  "All five statistics",
  "None of the five statistics",
];
const SCALES = [2, 3, 0.5, 5, 10, 1.5, 4, 0.2];
const describeChange = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i);
    const r = numbers(4400 + i);
    const s = statsFor(r);
    const add = (i % 8 < 4 ? 1 : -1) * r(3, 15);
    const times = i % 8 === 5 ? -2 : at(SCALES, i * 3 + 1);
    const change = [
      { times: 1, add },
      { times, add: 0 },
      { times: Math.abs(times), add, first: true },
      { times: Math.abs(times), add },
    ][i % 4];
    return q(
      `The ${measure} of a set of ${things}, in ${unit}, have these statistics: ${statsText(s)}. ${changeText(change)} Find the statistics of the new values.`,
      [
        ["New mean", moved(change, s.mean)],
        ["New median", moved(change, s.median)],
        ["New mode", moved(change, s.mode)],
        ["New range", stretched(change, s.range)],
        ["New standard deviation", stretched(change, s.deviation)],
      ],
      "Think about one value and its distance from the mean. Decide how the change affects the value. Then decide how it affects the distance.",
    );
  },
  (i) => {
    const kind = (i + 1) % 3;
    const r = numbers(4440 + i);
    const s = statsFor(r);
    const add = (r(0, 1) ? 1 : -1) * r(3, 15);
    const times = at([2, 3, 4, 5, 1.5, 0.5, 10], i);
    const change = [
      { times: 1, add },
      { times, add: 0 },
      { times, add: Math.abs(add) },
    ][kind];
    return q(
      `Each value in a data set changed by the same rule. Before the change, the mean was ${round(s.mean, 1)}, the median was ${s.median}, the range was ${s.range} and the mode was ${s.mode}. After the change, the mean is ${num(moved(change, s.mean))}, the median is ${num(moved(change, s.median))} and the range is ${stretched(change, s.range)}. Find the rule.`,
      [
        pick("Type of rule", RULES, RULES[kind]),
        ["Number that multiplies each value (enter 1 for no multiplication)", change.times],
        [
          "Number that is added at the end (negative for a subtraction, 0 for no addition)",
          change.add,
        ],
        ["New mode", moved(change, s.mode)],
      ],
      "Compare the two ranges first. Only one type of change affects the range. Then use the means.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 6);
    const kind = (i * 3 + 2) % 4;
    const r = numbers(4480 + i);
    const c = r(12, 40);
    const wide = r(10, 24);
    const s = round((wide * r(24, 33)) / 100, 1);
    const k = r(2, 5);
    const add = r(4, 19);
    const plain = i % 8 < 4;
    const [text, center, times] = (
      [
        [
          plain
            ? `The number ${add} is added to each value.`
            : `The number ${add} is subtracted from each value.`,
          plain ? c + add : c - add,
          1,
        ],
        [
          `Each value is multiplied by ${k}. Then ${c * (k - 1)} is subtracted from each result.`,
          c,
          k,
        ],
        [`Each value is multiplied by ${k}. Then ${add} is added to each result.`, k * c + add, k],
        [
          plain
            ? `Each value is multiplied by ${k}. Then each result is divided by ${k}.`
            : `The number ${add} is subtracted from each value. Then ${add} is added to each result.`,
          c,
          1,
        ],
      ] as [string, number, number][]
    )[kind];
    return q(
      `The ${measure} of some ${things}, in ${unit}, have a mean, a median and a mode of ${c}. The range is ${wide} and the standard deviation is ${s}. ${text} Which of the five statistics change?`,
      [
        ["New mean", center],
        ["New range", times * wide],
        ["New standard deviation", round(times * s, 6)],
        pick("Statistics that change", CHANGED, CHANGED[kind]),
      ],
      "Apply the change to the value at the center. Then find what happens to the distance between two values.",
    );
  },
);

// ---------- 382 and 384: center after one change; 383: after two changes ----------

/** Raw values with one mode and an exact mean, also after the multiplication. */
const rawData = (seed: number, n: number, low: number, high: number, peaks = 1) =>
  search(seed, (r) => {
    const d = range(n).map(() => r(low, high));
    const m = modes(d);
    const repeat = d.filter((x) => x === m[0]).length;
    return exact(mean(d), 1) &&
      m.length === peaks &&
      repeat > 1 &&
      repeat < 4 &&
      m[0] !== summary(d)[2]
      ? d
      : undefined;
  });
const centerFields = (data: number[], change: Change): Field[] => {
  const m = modes(data).map((x) => moved(change, x));
  return [
    ["New mean", moved(change, mean(data))],
    ["New median", moved(change, summary(data)[2])],
    ...(m.length === 1
      ? [["New mode", m[0]] as Field]
      : [
          ["Smaller new mode", Math.min(...m)] as Field,
          ["Larger new mode", Math.max(...m)] as Field,
        ]),
  ];
};
/** A frequency table with four or five values. */
const frequencyTable = (seed: number) =>
  search(seed, (r) => {
    const step = r(1, 5);
    const start = r(2, 20);
    const values = range(4 + r(0, 1), 0).map((j) => start + j * step);
    const counts = values.map(() => r(1, 6));
    const data = values.flatMap((x, j) => range(counts[j]).map(() => x));
    return exact(mean(data), 1) && modes(data).length === 1 && modes(data)[0] !== summary(data)[2]
      ? { data, text: values.map((x, j) => `value ${x}, frequency ${counts[j]}`).join("; ") }
      : undefined;
  });
const CENTER_HINT =
  "Find the statistic of the original values. Then think about how the change moves each value.";
const DECIMALS = [0.5, 2.5, 1.5, 0.2, 0.8, 1.6, 6.5, 0.4, 1.2, 3.5];

const centerAfterAdding = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i);
    const data = rawData(4600 + i, 8 + (i % 3), 40, 65);
    const add = 3 + ((i * 7) % 24);
    return q(
      `The ${measure} of ${data.length} ${things}, in ${unit}, are ${list(data)}. Add ${add} to each value. Find the mean, the median and the mode of the new values.`,
      centerFields(data, { times: 1, add }),
      CENTER_HINT,
    );
  },
  (i) => {
    const data = rawData(4640 + i, 8 + ((i + 1) % 3), 18, 42, 1 + (i % 2));
    const add = -(2 + ((i * 5) % 31)) - (i % 3 === 1 ? 0.5 : 0);
    const text = [
      `The temperatures at noon on ${data.length} days, in degrees Celsius, are ${list(data)}. The thermometer shows each temperature ${-add} degrees too high. Correct each value.`,
      `The values in a data set are ${list(data)}. The number ${num(add)} is added to each value.`,
      `The scores in a game are ${list(data)}. Each player loses ${-add} points.`,
    ][Math.floor(i / 2) % 3];
    return q(
      `${text} Find the mean, the median and ${i % 2 ? "the two modes" : "the mode"} of the new values.`,
      centerFields(data, { times: 1, add }),
      `${CENTER_HINT} The new value can be negative.`,
    );
  },
  (i) => {
    const { data, text } = frequencyTable(4680 + i);
    const sign = i % 2 ? -1 : 1;
    const add = sign * (4 + ((i * 3) % 17));
    return q(
      `A frequency table shows a data set: ${text}. ${changeText({ times: 1, add })} The frequencies stay the same. Find the mean, the median and the mode of the new data set.`,
      centerFields(data, { times: 1, add }),
      "The frequency tells how many times each value occurs. Use all the values to find the center. Then use the change.",
    );
  },
);

const centerAfterMultiplying = rotate(
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 3);
    const data = rawData(4800 + i, 8 + (i % 3), 2, 18);
    const times = 2 + ((i * 3) % 8);
    return q(
      `The ${measure} of ${data.length} ${things}, in ${unit}, are ${list(data)}. Multiply each value by ${times}. Find the mean, the median and the mode of the new values.`,
      centerFields(data, { times, add: 0 }),
      CENTER_HINT,
    );
  },
  (i) => {
    const data = rawData(4840 + i, 8 + ((i + 2) % 3), 24, 68, 1 + (i % 2));
    const times = at(DECIMALS, i);
    return q(
      `The values in a data set are ${list(data)}. Multiply each value by ${times}. Find the exact mean, median and ${i % 2 ? "two modes" : "mode"} of the new values.`,
      centerFields(data, { times, add: 0 }),
      CENTER_HINT,
    );
  },
  (i) => {
    const times = -(2 + (i % 5));
    const wide = i % 2 === 0;
    const { data, text } = wide
      ? { data: rawData(4880 + i, 8 + (i % 3), 1, 16), text: "" }
      : frequencyTable(4880 + i);
    return q(
      `${wide ? `The values in a data set are ${list(data)}.` : `A frequency table shows a data set: ${text}. The frequencies stay the same.`} Multiply each value by ${num(times)}. Find the mean, the median and the mode of the new values.`,
      centerFields(data, { times, add: 0 }),
      `${CENTER_HINT} Keep the sign of the multiplier.`,
    );
  },
);

const centerAfterTwo = rotate(
  (i) => {
    const data = rawData(5000 + i, 8 + (i % 3), 30, 58);
    const change = {
      times: at([2, 3, 0.5, 4, 5, 1.5, 0.2], i),
      add: (i % 2 ? 1 : -1) * (3 + ((i * 5) % 12)),
      first: true,
    };
    return q(
      `The values in a data set are ${list(data)}. Make two changes in this order. ${changeText(change)} Find the mean, the median and the mode of the new values.`,
      centerFields(data, change),
      "Find the statistic of the original values. Then make the two changes to it in the same order.",
    );
  },
  (i) => {
    const data = rawData(5040 + i, 8 + ((i + 1) % 3), 20, 60);
    const change = {
      times: at([3, 2, 4, 0.5, 2.5, 10, 0.2, -2], i),
      add: (i % 2 ? -1 : 1) * (2 + ((i * 7) % 15)),
    };
    return q(
      `The values in a data set are ${list(data)}. Make two changes in this order. ${changeText(change)} Find the mean, the median and the mode of the new values.`,
      centerFields(data, change),
      "Find the statistic of the original values. Then make the two changes to it in the same order.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(CONTEXTS, i + 5);
    const r = numbers(5080 + i);
    const m = r(120, 480) / 10;
    const d = Math.floor(m) + r(2, 5);
    const times = at([2, 3, 4, 5, 10, 0.5], i);
    const add = r(3, 14) * (i % 3 === 2 ? -1 : 1);
    const word = add > 0 ? `add ${add}` : `subtract ${-add}`;
    return q(
      `The ${measure} of some ${things}, in ${unit}, have a mean of ${m} and a median of ${d}. Student 1 changes each value in this order: ${word}, then multiply by ${times}. Student 2 uses this order: multiply by ${times}, then ${word}. Find the center of each new data set.`,
      [
        ["New mean of student 1", moved({ times, add, first: true }, m)],
        ["New mean of student 2", moved({ times, add }, m)],
        ["New median of student 1", moved({ times, add, first: true }, d)],
        ["New median of student 2", moved({ times, add }, d)],
      ],
      "Each statistic of the center changes in the same way as one value. Follow the order of each student.",
    );
  },
);

// ---------- 385 and 386: spread after one change ----------

const spreadData = (seed: number, n: number, low: number, high: number, scale = 1) =>
  search(seed, (r) => {
    const d = range(n).map(() => r(low, high));
    const s = deviation(d) * Math.abs(scale);
    return clear(s, 1) && s > 0.5 && new Set(d).size > n - 3 && iqr(summary(d)) > 1 ? d : undefined;
  });
const spreadCases = (seed: number, changeFor: (form: number, i: number) => Change, hint: string) =>
  rotate(
    (i) => {
      const [measure, things, unit] = at(CONTEXTS, i);
      const change = changeFor(0, i);
      const data = spreadData(seed + i, 6 + (i % 3), 3, 30, change.times);
      const five = summary(data);
      return q(
        `The ${measure} of ${data.length} ${things}, in ${unit}, are ${list(data)}. ${changeText(change)} Find the range and the standard deviation of the new values. ${DIVIDE}`,
        [
          ["New range", stretched(change, five[4] - five[0])],
          [
            "New standard deviation, to the nearest tenth",
            round(stretched(change, deviation(data)), 1),
          ],
        ],
        hint,
      );
    },
    (i) => {
      const change = changeFor(1, i);
      const data = spreadData(seed + 40 + i, 8 + (i % 4), 5, 48);
      const five = summary(data);
      return q(
        `The values in a data set are ${list(data)}. ${changeText(change)} ${halves(data.length)} Find the greatest new value, the range and the interquartile range of the new values.`,
        [
          ["Greatest new value", Math.max(...data.map((x) => moved(change, x)))],
          ["New range", stretched(change, five[4] - five[0])],
          ["New interquartile range", stretched(change, iqr(five))],
        ],
        hint,
      );
    },
    (i) => {
      const [measure, things, unit] = at(CONTEXTS, i + 7);
      const change = changeFor(2, i);
      const { five, s } = search(seed + 80 + i, (r) => {
        const parts = range(4).map(() => r(2, 14));
        const f = parts.reduce<number[]>(
          (out, p) => [...out, out[out.length - 1] + p],
          [r(16, 30)],
        ) as Five;
        return { five: f, s: round((total(parts) * r(24, 33)) / 100, 1) };
      });
      return q(
        `The five-number summary of the ${measure} of some ${things}, in ${unit}, is ${list(five)}. The standard deviation is ${s}. ${changeText(change)} Find the quartiles and the spread of the new values.`,
        [
          ["New first quartile", moved(change, five[1])],
          ["New third quartile", moved(change, five[3])],
          ["New interquartile range", stretched(change, iqr(five))],
          ["New range", stretched(change, five[4] - five[0])],
          ["New standard deviation", stretched(change, s)],
        ],
        hint,
      );
    },
  );
const spreadAfterAdding = spreadCases(
  5200,
  (form, i) => ({ times: 1, add: ((i + form) % 2 ? -1 : 1) * (2 + ((i * 5 + form) % 14)) }),
  "Choose two values. Make the same change to both of them. See what happens to the distance between them.",
);
const spreadAfterMultiplying = spreadCases(
  5400,
  (form, i) => ({
    times:
      form < 2 && i % 4 === 3
        ? -(2 + (Math.floor(i / 4) % 4))
        : at(
            [
              [4, 6.5, 3, 0, 2, 0.5, 5, 0],
              [0.5, 3, 1.5, 0, 0.2, 2, 4, 0],
              [2, 1.5, 3, 0.5, 10, 4, 2.5],
            ][form],
            i,
          ),
    add: 0,
  }),
  "Choose two values. Make the same change to both of them. See what happens to the distance between them. A distance is not negative.",
);

// ---------- 387: representative sample ----------

const SAMPLES = [
  ["shell diameters", "snails", "millimeters"],
  ["heights", "oak trees", "feet"],
  ["wing lengths", "bees", "millimeters"],
  ["masses", "apples", "grams"],
  ["lengths", "leaves", "centimeters"],
  ["battery times", "phones", "hours"],
  ["body lengths", "trout", "centimeters"],
] as const;
const AB = ["Sample A", "Sample B"];
const representative = rotate(
  (i) => {
    const [measure, things, unit] = at(SAMPLES, i);
    const kind = (i + Math.floor(i / 3)) % 2;
    const n = 9 + (i % 3);
    const [a, b] = search(5600 + i, (r) => {
      const c = r(28, 45);
      const make = (spread: number) => range(n).map(() => c + r(-spread, spread));
      const [x, y] = kind ? [make(13), make(9)] : [make(9), make(13)];
      const gap = iqr(summary(x)) - iqr(summary(y));
      return Math.abs(gap) >= 5 && gap > 0 === (kind === 1) && summary(x)[2] !== summary(y)[2]
        ? [x, y]
        : undefined;
    });
    const [f, g] = [summary(a), summary(b)];
    return q(
      `Two random samples show the ${measure} of the same type of ${things}, in ${unit}. Sample A: ${list(a)}. Sample B: ${list(b)}. The samples have the same size. You have no other data. Use this rule: the sample with its middle half closer together appears more representative. ${halves(n)} Compare the samples.`,
      [
        [`Median of A (${unit})`, f[2]],
        [`Median of B (${unit})`, g[2]],
        [`Interquartile range of A (${unit})`, iqr(f)],
        [`Interquartile range of B (${unit})`, iqr(g)],
        pick("Sample that appears more representative", AB, AB[kind]),
      ],
      "Put the values of each sample in order. Find the median and the quartiles. Then compare the spreads around the two medians.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(SAMPLES, i + 2);
    const kind = (i + 1 + Math.floor(i / 4)) % 2;
    const n = 8 + (i % 4);
    const { a, b, m, w } = search(5640 + i, (r) => {
      const center = r(30, 50);
      const width = r(6, 16);
      const x = range(n).map(() => center + r(-16, 16));
      const y = range(n).map(() => center + r(-16, 16));
      const off = (d: number[]) => [
        Math.abs(summary(d)[2] - center),
        Math.abs(iqr(summary(d)) - width),
      ];
      const [p, s] = [off(x), off(y)];
      const [good, poor] = kind ? [s, p] : [p, s];
      return good[0] + 2 <= poor[0] && good[1] + 2 <= poor[1] && poor[0] < 13
        ? { a: x, b: y, m: center, w: width }
        : undefined;
    });
    const [f, g] = [summary(a), summary(b)];
    return q(
      `A study measured the ${measure} of all the ${things} in one area. The median is ${m} ${unit} and the interquartile range is ${w} ${unit}. Two students take samples from the same area. Sample A: ${list(a)}. Sample B: ${list(b)}. ${halves(n)} Which sample appears more representative of all the ${things}?`,
      [
        [`Positive difference between the median of A and ${m} (${unit})`, Math.abs(f[2] - m)],
        [`Positive difference between the median of B and ${m} (${unit})`, Math.abs(g[2] - m)],
        [`Interquartile range of A (${unit})`, iqr(f)],
        [`Interquartile range of B (${unit})`, iqr(g)],
        pick("Sample that appears more representative", AB, AB[kind]),
      ],
      "A representative sample has about the same center and spread as the full population. Find these statistics for each sample.",
    );
  },
  (i) => {
    const [measure, things, unit] = at(SAMPLES, i + 5);
    const kind = (i + Math.floor(i / 5)) % 2;
    const n = 10 + 2 * (i % 3);
    const { a, b, low, high, ca, cb } = search(5680 + i, (r) => {
      const l = r(22, 38);
      const h = l + r(6, 13);
      const mid = Math.round((l + h) / 2);
      const x = range(n).map(() => mid + r(-14, 14));
      const y = range(n).map(() => mid + r(-14, 14));
      const inside = (d: number[]) => d.filter((v) => v >= l && v <= h).length;
      const [p, s] = [inside(x), inside(y)];
      const [good, poor] = (kind ? [s, p] : [p, s]).map((c) => Math.abs(c - n / 2));
      // Too many values in the middle are also not representative.
      const side = i % 3 === 0 ? (kind ? p : s) > n / 2 : true;
      return good <= 1 && poor >= 3 && side
        ? { a: x, b: y, low: l, high: h, ca: p, cb: s }
        : undefined;
    });
    return q(
      `A large study of the ${measure} of ${things} found that the middle half of all the values is from ${low} to ${high} ${unit}. Two students each take a sample of ${n}. Sample A: ${list(a)}. Sample B: ${list(b)}. Count the values from ${low} to ${high}. Include the two ends. Which sample appears more representative?`,
      [
        ["Number of values that you expect in this interval for a representative sample", n / 2],
        ["Number of values of A in this interval", ca],
        ["Number of values of B in this interval", cb],
        pick("Sample that appears more representative", AB, AB[kind]),
      ],
      "Think about the part of all the values that is in the middle half. Compare each count with the count that you expect.",
    );
  },
);

// ---------- 388: choice from two distributions ----------

/** [names, what the values are, unit, a lower value is better, typical goal, steady goal] */
const DECISIONS = [
  [
    "City",
    "numbers of rainy days in the same two weeks of each year",
    "days",
    true,
    "Francisca wants few rainy days in a typical year.",
    "Francisca wants the number of rainy days that is the easiest to predict.",
  ],
  [
    "Route",
    "travel times of a bus",
    "minutes",
    true,
    "Omar wants a short time on a typical day.",
    "Omar wants travel times that change as little as possible.",
  ],
  [
    "Battery",
    "operating times",
    "hours",
    false,
    "Lin wants a long time from a typical battery.",
    "Lin wants batteries with times that are close to each other.",
  ],
  [
    "Seed type",
    "heights of the plants after one month",
    "centimeters",
    false,
    "Ana wants tall plants in a typical case.",
    "Ana wants plants with almost the same height.",
  ],
  [
    "Player",
    "points in each game",
    "points",
    false,
    "The coach wants many points in a typical game.",
    "The coach wants the player with the most consistent points.",
  ],
  [
    "Clinic",
    "wait times",
    "minutes",
    true,
    "Noah wants a short wait on a typical visit.",
    "Noah wants a wait time that is the easiest to predict.",
  ],
  [
    "Machine",
    "numbers of defects for each batch",
    "defects",
    true,
    "The owner wants few defects in a typical batch.",
    "The owner wants the machine with the most consistent number of defects.",
  ],
] as const;
const decide = (name: string, low: boolean, a: Five, b: Five, steady: boolean) => {
  const word = low ? "less" : "greater";
  const options = [
    `${name} A, because its median is ${word}`,
    `${name} B, because its median is ${word}`,
    `${name} A, because its interquartile range is less`,
    `${name} B, because its interquartile range is less`,
  ];
  const best = steady ? (iqr(a) < iqr(b) ? 2 : 3) : a[2] < b[2] === low ? 0 : 1;
  return pick("Best choice for this goal", options, options[best]);
};
/** The unit is not written if the name of the values already gives it. */
const inUnit = (unit: string) =>
  ["days", "points", "defects"].includes(unit) ? "" : `, in ${unit}`;
const contextChoice = rotate(
  (i) => {
    const [name, values, unit, low, typical, steadyGoal] = at(DECISIONS, i);
    const kind = (i * 3 + Math.floor(i / 4)) % 4;
    const steady = kind > 1;
    const n = 8 + 2 * (i % 2);
    const top = [14, 45, 30, 40, 28, 45, 20][i % 7];
    const [a, b] = search(5800 + i, (r) => {
      const [x, y] = [0, 1].map(() => {
        const [p, s] = [r(0, Math.floor(top / 2)), r(Math.floor(top / 3), top)];
        return range(n).map(() => r(p, Math.min(top, p + s)));
      });
      const [f, g] = [summary(x), summary(y)];
      if (f[2] === g[2] || Math.abs(iqr(f) - iqr(g)) < 1.5) return undefined;
      const best = steady ? (iqr(f) < iqr(g) ? 2 : 3) : f[2] < g[2] === low ? 0 : 1;
      return best === kind ? [x, y] : undefined;
    });
    const [f, g] = [summary(a), summary(b)];
    return q(
      `These are the ${values}${inUnit(unit)}. ${name} A: ${list(a)}. ${name} B: ${list(b)}. ${steady ? steadyGoal : typical} ${halves(n)} Compare the two distributions with the median and the interquartile range. Then make the choice for this goal.`,
      [
        [`Median of A (${unit})`, f[2]],
        [`Median of B (${unit})`, g[2]],
        [`Interquartile range of A (${unit})`, iqr(f)],
        [`Interquartile range of B (${unit})`, iqr(g)],
        decide(name, low, f, g, steady),
      ],
      "First decide if the goal is about the center or about the spread. Then compare this statistic for A and B.",
    );
  },
  (i) => {
    const [name, values, unit, low, typical, steadyGoal] = at(DECISIONS, i + 3);
    const kind = (i + 1 + Math.floor(i / 4)) % 4;
    const steady = kind > 1;
    const step = unit === "days" ? 1 : at([2, 4, 3, 5], i);
    const [a, b] = search(5840 + i, (r) => {
      const [f, g] = [gridFive(r), gridFive(r, r(7, 10))];
      if (f[2] === g[2] || iqr(f) === iqr(g)) return undefined;
      const best = steady ? (iqr(f) < iqr(g) ? 2 : 3) : f[2] < g[2] === low ? 0 : 1;
      return best === kind ? [scaled(f, step), scaled(g, step)] : undefined;
    });
    return q(
      `Two box plots show the ${values} for ${name.toLowerCase()} A and ${name.toLowerCase()} B${inUnit(unit)}. Plot A is above plot B. ${SCALE} ${steady ? steadyGoal : typical} Compare the two distributions. Then make the choice for this goal.`,
      [
        [`Positive difference between the medians (${unit})`, Math.abs(a[2] - b[2])],
        [`Interquartile range of A (${unit})`, iqr(a)],
        [`Interquartile range of B (${unit})`, iqr(b)],
        decide(name, low, a, b, steady),
      ],
      "The line inside each box shows the median. The width of each box shows the interquartile range. Decide which one agrees with the goal.",
      twoBoxes(a, b, step, unit),
    );
  },
  (i) => {
    const [name, thing, unit, low] = at(
      [
        ["Route", "travel times to the airport", "minutes", true],
        ["Battery", "operating times", "hours", false],
        ["Clinic", "wait times", "minutes", true],
        ["Rope", "breaking loads", "kilograms", false],
        ["Shop", "delivery times", "hours", true],
      ] as const,
      i,
    );
    const kind = (i + Math.floor(i / 5)) % 2;
    // In half of the questions, the better median does not give the better count.
    const conflict = i % 4 < 2;
    const n = 9 + (i % 3);
    const { a, b, limit } = search(5880 + i, (r) => {
      const [x, y] = [0, 1].map(() => {
        const p = r(15, 40);
        const s = r(6, 34);
        return range(n).map(() => r(p, p + s));
      });
      const t = r(28, 55);
      const good = (d: number[]) => d.filter((v) => (low ? v <= t : v >= t)).length;
      const gap = good(x) - good(y);
      const [f, g] = [summary(x)[2], summary(y)[2]];
      if (Math.abs(gap) < 2 || gap > 0 !== (kind === 0) || f === g) return undefined;
      return ((f < g === low) !== (kind === 0)) === conflict ? { a: x, b: y, limit: t } : undefined;
    });
    const good = (d: number[]) => d.filter((v) => (low ? v <= limit : v >= limit)).length;
    const names = [`${name} A`, `${name} B`];
    return q(
      `These are ${thing}, in ${unit}. ${name} A: ${list(a)}. ${name} B: ${list(b)}. You need a value of ${limit} ${unit} or ${low ? "less" : "more"}. You want the choice that agreed with this limit most often. Compare the medians. Then use the data to make the choice.`,
      [
        [`Median of A (${unit})`, summary(a)[2]],
        [`Median of B (${unit})`, summary(b)[2]],
        ["Number of values of A that agree with the limit", good(a)],
        ["Number of values of B that agree with the limit", good(b)],
        pick("Best choice for this goal", names, names[kind]),
      ],
      "The goal is about one limit, not about a typical value. Count the values on the correct side of the limit. Include the limit.",
    );
  },
);

// ---------- 389: overall mean after a change to a subgroup ----------

/** [first group, second group, all, statistic, prefix, unit] */
const GROUPS = [
  ["SUVs", "luxury cars", "vehicles", "price", "dollars", 100],
  ["laptops", "tablets", "devices", "price", "dollars", 5],
  ["adult tickets", "student tickets", "tickets", "price", "dollars", 0.5],
  ["morning workers", "evening workers", "workers", "weekly pay", "dollars", 10],
  ["essays", "quizzes", "assignments", "score", "points", 1],
  ["large boxes", "small boxes", "boxes", "mass", "kilograms", 0.5],
] as const;
const amount = (x: number) => x.toLocaleString("en-US");
const BASES = [30000, 400, 20, 700, 70, 12];
const groupSet = (seed: number, i: number, sign: number) =>
  search(seed, (r) => {
    const g = i % 6;
    const size = GROUPS[g][5];
    const [n, k] = [5 * r(1, 6), 5 * r(1, 6)];
    const m = round(BASES[g] + size * r(1, 40), 2);
    const c = round(sign * size * r(2, 20), 2);
    const change = (n * c) / (n + k);
    return n !== k && exact(change, 2) && m + c > 0
      ? { n, k, m, c, change: round(change, 2) }
      : undefined;
  });
const way = (c: number) => (c < 0 ? "decreases" : "increases");
const subgroupMean = rotate(
  (i) => {
    const [first, second, all, stat, unit] = at(GROUPS, i);
    const { n, k, m, c, change } = groupSet(6000 + i, i, i % 3 === 1 ? 1 : -1);
    return q(
      `A group has ${n} ${first} and ${k} ${second}. The mean ${stat} of all the ${all} is ${amount(m)} ${unit}. The ${stat} of each of the ${n} ${first} ${way(c)} by ${amount(Math.abs(c))} ${unit}. The ${second} do not change. Find the new mean ${stat} of all the ${all}. ${SIGNED}`,
      [
        [`Change in the total for all the ${all} (${unit})`, round(n * c, 2)],
        [`New mean ${stat} of all the ${all} (${unit})`, round(m + change, 2)],
      ],
      "Find how much the total changes. Then divide this change among all the members of the group.",
    );
  },
  (i) => {
    const [first, second, all, stat, unit] = at(GROUPS, i + 1);
    const { n, k, m, c, d, change } = search(6040 + i, (r) => {
      const s = groupSet(r(1, 1e6), i + 1, i % 2 ? -1 : 1);
      const e = round(GROUPS[(i + 1) % 6][5] * r(1, 12) * (i % 4 < 2 ? -1 : 1), 2);
      const total2 = s.n * s.c + s.k * e;
      return exact(total2 / (s.n + s.k), 2) && total2 !== 0 && s.m + e > 0 && e !== s.c
        ? { ...s, d: e, change: round(total2 / (s.n + s.k), 2) }
        : undefined;
    });
    return q(
      `A group has ${n} ${first} and ${k} ${second}. The mean ${stat} of all the ${all} is ${amount(m)} ${unit}. The ${stat} of each of the ${first} ${way(c)} by ${amount(Math.abs(c))} ${unit}. The ${stat} of each of the ${second} ${way(d)} by ${amount(Math.abs(d))} ${unit}. Find the new mean ${stat} of all the ${all}. ${SIGNED}`,
      [
        [`Change in the total from the ${first} (${unit})`, round(n * c, 2)],
        [`Change in the total from the ${second} (${unit})`, round(k * d, 2)],
        [`New mean ${stat} of all the ${all} (${unit})`, round(m + change, 2)],
      ],
      "Find the change in the total from each part. Add the two changes. Use the total number of members to find the change in the mean.",
    );
  },
  (i) => {
    const [first, second, all, stat, unit] = at(GROUPS, i + 3);
    const { n, k, m, c, change } = groupSet(6080 + i, i + 3, i % 2 ? 1 : -1);
    return q(
      `A group has ${n} ${first} and ${k} ${second}. The mean ${stat} of all the ${all} is ${amount(m)} ${unit}. The new mean must be ${amount(round(m + change, 2))} ${unit}. Only the ${n} ${first} change. Each of them changes by the same amount. ${SIGNED}`,
      [
        [`Necessary change in the total for all the ${all} (${unit})`, round(n * c, 2)],
        [`Change in the ${stat} of each of the ${first} (${unit})`, c],
      ],
      "Find the change in the mean first. Multiply it by the number of all the members. Then share the result among the members that change.",
    );
  },
  (i) => {
    const r = numbers(6120 + i);
    const n = 5 * r(4, 16);
    const k = r(1, 4) * (n / 5);
    const m = r(610, 840) / 10;
    const c = r(2, 9) * (i % 3 === 2 ? -1 : 1);
    return q(
      `A class set has ${n} test scores with a mean of ${m} points. The teacher ${c > 0 ? "adds" : "subtracts"} ${Math.abs(c)} points ${c > 0 ? "to" : "from"} each of ${k} scores. A student says that the new mean is ${round(m + c, 1)} points. Find the correct new mean.`,
      [
        ["Original sum of the scores (points)", round(n * m, 1)],
        ["New sum of the scores (points)", round(n * m + k * c, 1)],
        ["Correct new mean (points)", round(m + (k * c) / n, 2)],
      ],
      "The student used the change of one score for all the scores. Find the sum of all the scores before and after the change.",
    );
  },
);

// ---------- 390: association in a two-way table ----------

/** [first group, second group, outcome, other outcome, outcome with the verb] */
const SURVEYS = [
  ["grade 9 students", "grade 10 students", "soup", "salad", "who choose soup"],
  ["large mugs", "small mugs", "lid", "no lid", "with a lid"],
  ["plants in the sun", "plants in the shade", "flowers", "no flowers", "with flowers"],
  ["city families", "farm families", "dog", "no dog", "with a dog"],
  ["morning flights", "evening flights", "on time", "late", "that are on time"],
  ["new phones", "old phones", "cracked", "not cracked", "that are cracked"],
  ["adult visitors", "child visitors", "museum", "zoo", "who prefer the museum"],
] as const;
const RULE =
  "Use this rule: a difference of 10 percentage points or more suggests an association. A smaller difference does not.";
const verdicts = (a: string, b: string) => [
  `Yes: the percent is greater for the ${a}`,
  `Yes: the percent is greater for the ${b}`,
  "No: the two percents are about equal",
];
/** Two groups of different sizes. The larger count is not always the larger percent. */
const twoGroups = (seed: number, kind: number, low = 20, high = 150) =>
  search(seed, (r) => {
    const [n, k] = [r(low, high), r(low, high)];
    const [x, y] = [r(4, n - 4), r(4, k - 4)];
    const [p, s] = [(100 * x) / n, (100 * y) / k];
    const gap = p - s;
    const fits = [gap >= 14 && gap < 45, gap <= -14 && gap > -45, Math.abs(gap) <= 4 && n !== k][
      kind
    ];
    const trap = kind === 2 ? Math.abs(x - y) > 8 : x > y !== gap > 0;
    return fits && trap && clear(p, 1) && clear(s, 1) ? { n, k, x, y, p, s } : undefined;
  });
const association = rotate(
  (i) => {
    const [a, b, yes, no, phrase] = at(SURVEYS, i);
    const kind = i % 3;
    const { n, k, x, y, p, s } = twoGroups(6300 + i, kind);
    return q(
      `A two-way table has a row for each group. ${cap(a)}: ${yes} ${x}, ${no} ${n - x}. ${cap(b)}: ${yes} ${y}, ${no} ${k - y}. Compare the conditional relative frequencies of the two groups. ${RULE} Give each percent to the nearest tenth.`,
      [
        [`Total number of ${a}`, n],
        [`Percent of ${a} ${phrase}`, round(p, 1)],
        [`Percent of ${b} ${phrase}`, round(s, 1)],
        pick("Is there an association?", verdicts(a, b), verdicts(a, b)[kind]),
      ],
      "Each group is its own whole. Divide the count in each row by the total of the same row. Do not compare the counts directly.",
    );
  },
  (i) => {
    const kind = (i + 1) % 3;
    const [topic, g1, g2, rows] = at(
      [
        [
          "Gas price and distance of a vacation",
          "low price",
          "high price",
          ["less than 250 miles", "more than 250 miles", "no vacation"],
        ],
        ["Age and favorite sport", "teenagers", "adults", ["soccer", "tennis", "swimming"]],
        ["Season and type of trip", "summer", "winter", ["beach", "mountains", "city"]],
        ["Grade and way to school", "grade 6", "grade 12", ["bus", "car", "walk"]],
        ["Store and type of payment", "store 1", "store 2", ["cash", "card", "phone"]],
      ] as const,
      i,
    );
    const row = i % 3;
    const { n, k, x, y, p, s, u, v } = search(6340 + i, (r) => {
      const t = twoGroups(r(1, 1e6), kind, 80, 480);
      const [c, d] = [r(5, t.n - t.x - 1), r(5, t.k - t.y - 1)];
      return t.n - t.x - c > 3 && t.k - t.y - d > 3 ? { ...t, u: c, v: d } : undefined;
    });
    const place = (one: number, two: number, three: number) => {
      const out = [two, three];
      out.splice(row, 0, one);
      return out;
    };
    const left = place(x, u, n - x - u);
    const right = place(y, v, k - y - v);
    const options = verdicts(`group “${g1}”`, `group “${g2}”`);
    return q(
      `${topic}: a two-way table shows the results of a survey. Column “${g1}”: ${rows.map((t, j) => `${t} ${left[j]}`).join(", ")}, total ${n}. Column “${g2}”: ${rows.map((t, j) => `${t} ${right[j]}`).join(", ")}, total ${k}. Compare the conditional relative frequencies for “${rows[row]}”. ${RULE} Give each percent to the nearest tenth.`,
      [
        [`Percent of the column “${g1}” with “${rows[row]}”`, round(p, 1)],
        [`Percent of the column “${g2}” with “${rows[row]}”`, round(s, 1)],
        pick("Is there an association for this answer?", options, options[kind]),
      ],
      "The two columns have different totals. Divide each count by the total of its own column. Then compare the two percents.",
    );
  },
  (i) => {
    const [a, b, yes, no, phrase] = at(SURVEYS, i + 3);
    const kind = (i + 2) % 3;
    const { n, k, x, y, percent } = search(6380 + i, (r) => {
      const p = 5 * r(3, 17);
      const [s, t] = [20 * r(2, 12), 20 * r(2, 12)];
      const expected = (t * p) / 100;
      const real =
        expected +
        [-1, 1, 0][kind] * r(Math.ceil(t * 0.14), Math.ceil(t * 0.35)) +
        (kind === 2 ? r(-2, 2) : 0);
      return s !== t &&
        real > 4 &&
        real < t - 4 &&
        Math.abs(real - expected) !== 0 &&
        (kind < 2 || Math.abs(real - expected) / t < 0.05)
        ? { n: s, k: t, x: (s * p) / 100, y: real, percent: p }
        : undefined;
    });
    return q(
      `A two-way table has a row for each group. ${cap(a)}: ${yes} ${x}, ${no} ${n - x}. ${cap(b)}: ${yes} ${y}, ${no} ${k - y}. With no association, the two groups have the same percent for “${yes}”. Find this percent for the ${a}. Then find how many ${b} you expect with the same percent. ${RULE}`,
      [
        [`Percent of ${a} ${phrase}`, percent],
        [`Number of ${b} ${phrase} that you expect with the same percent`, (k * percent) / 100],
        [`Actual percent of ${b} ${phrase}, to the nearest tenth`, round((100 * y) / k, 1)],
        pick("Is there an association?", verdicts(a, b), verdicts(a, b)[kind]),
      ],
      "Find the total of each row. The percent of the first row is a part of its own total. Use this percent with the total of the second row.",
    );
  },
);

// ---------- 391: difference between named frequencies ----------

/** Each name has a text for the table and a text for a sentence. */
type Names = readonly (readonly [string, string])[];
const TABLES: readonly (readonly [string, Names, Names])[] = [
  [
    "visits to a veterinarian",
    [
      ["Dog", "by dogs"],
      ["Cat", "by cats"],
      ["Rabbit", "by rabbits"],
    ],
    [
      ["exam", "for an exam"],
      ["shots", "for shots"],
      ["grooming", "for grooming"],
    ],
  ],
  [
    "students",
    [
      ["Grade 9", "in grade 9"],
      ["Grade 10", "in grade 10"],
      ["Grade 11", "in grade 11"],
    ],
    [
      ["walk", "who walk"],
      ["bus", "who ride the bus"],
      ["bike", "who ride a bike"],
    ],
  ],
  [
    "snow cones",
    [
      ["Small", "that are small"],
      ["Medium", "that are medium"],
      ["Large", "that are large"],
    ],
    [
      ["cherry", "with cherry"],
      ["grape", "with grape"],
      ["watermelon", "with watermelon"],
    ],
  ],
  [
    "birds",
    [
      ["Tree swallow", "that are tree swallows"],
      ["Cardinal", "that are cardinals"],
      ["Goldfinch", "that are goldfinches"],
    ],
    [
      ["male", "that are male"],
      ["female", "that are female"],
      ["not known", "of unknown sex"],
    ],
  ],
  [
    "vehicles",
    [
      ["Hatchback", "that are hatchbacks"],
      ["Sedan", "that are sedans"],
      ["SUV", "that are SUVs"],
    ],
    [
      ["red", "that are red"],
      ["white", "that are white"],
      ["black", "that are black"],
    ],
  ],
];
const tableFor = (seed: number, i: number) => {
  const [thing, rows, cols] = at(TABLES, i);
  const wide = 2 + (i % 2);
  // All the frequencies of the same type are different, so that no difference is 0.
  const cells = search(seed, (r) => {
    const c = rows.map(() => range(wide).map(() => r(3, 60)));
    const sums = range(wide, 0).map((j) => total(c.map((x) => x[j])));
    return [c.flat(), c.map(total), sums].every((x) => new Set(x).size === x.length)
      ? c
      : undefined;
  });
  return { thing, rows, cols: cols.slice(0, wide), cells };
};
const rowText = (t: ReturnType<typeof tableFor>, totals: boolean) =>
  t.rows
    .map(
      ([name], j) =>
        `${name}: ${t.cols.map(([c], m) => `${c} ${t.cells[j][m]}`).join(", ")}${totals ? `, total ${total(t.cells[j])}` : ""}.`,
    )
    .join(" ");
const columnTotal = (t: ReturnType<typeof tableFor>, c: number) => total(t.cells.map((x) => x[c]));
const difference = (
  table: string,
  thing: string,
  one: [string, number],
  two: [string, number],
  fewer: boolean,
  hint: string,
) => {
  const [more, less] = one[1] >= two[1] ? [one, two] : [two, one];
  const [x, y] = fewer ? [less, more] : [more, less];
  return q(
    `${table} How many ${fewer ? "fewer" : "more"} ${thing} ${x[0]} than ${thing} ${y[0]} are there?`,
    [
      [`Number of ${thing} ${x[0]}`, x[1]],
      [`Number of ${thing} ${y[0]}`, y[1]],
      ["Difference", Math.abs(one[1] - two[1])],
    ],
    hint,
  );
};
const PAIRS = [
  [0, 1],
  [1, 2],
  [0, 2],
];
const frequencyDifference = rotate(
  (i) => {
    const t = tableFor(6600 + i, i);
    const byRow = i % 4 < 2;
    const [a, b] = byRow ? at(PAIRS, i) : [0, 1 + (i % 2 ? Math.floor(i / 4) % 2 : 0)];
    const sums = t.cols.map((_, c) => columnTotal(t, c));
    const [names, values] = byRow ? [t.rows, t.cells.map(total)] : [t.cols, sums];
    return difference(
      `A two-way table shows the numbers of ${t.thing}. ${rowText(t, true)} Total: ${t.cols.map(([c], m) => `${c} ${sums[m]}`).join(", ")}, total ${total(sums)}.`,
      t.thing,
      [names[a][1], values[a]],
      [names[b][1], values[b]],
      i % 3 === 2,
      "Decide if the question is about one cell or about a full row or column. Find the two numbers in the table. Then subtract.",
    );
  },
  (i) => {
    const t = tableFor(6640 + i, i + 1);
    const wide = t.cols.length;
    const [a, b] = at(PAIRS, i + 1);
    const [c, d] = [i % wide, (i + (i % 3 ? 1 : 0)) % wide];
    const cell = (row: number, col: number): [string, number] => [
      `${t.rows[row][1]} ${t.cols[col][1].startsWith("that") && t.rows[row][1].startsWith("that") ? `and ${t.cols[col][1]}` : t.cols[col][1]}`,
      t.cells[row][col],
    ];
    return difference(
      `A two-way table shows the numbers of ${t.thing}. ${rowText(t, true)}`,
      t.thing,
      cell(a, c),
      cell(b, d),
      i % 3 === 1,
      "Each number is in one row and one column at the same time. Find the two cells. Then subtract.",
    );
  },
  (i) => {
    const t = tableFor(6680 + i, i + 3);
    const byRow = i % 4 > 1;
    const [a, b] = byRow ? at(PAIRS, i + 2) : [0, 1];
    const [names, values] = byRow
      ? [t.rows, t.cells.map(total)]
      : [t.cols, t.cols.map((_, c) => columnTotal(t, c))];
    return difference(
      `A two-way table shows the numbers of ${t.thing}. The totals are missing. ${rowText(t, false)}`,
      t.thing,
      [names[a][1], values[a]],
      [names[b][1], values[b]],
      i % 3 === 0,
      "The question is about full rows or full columns. Add the cells to find each total. Then subtract the totals.",
    );
  },
);

export const b36: SkillQuestions[] = [
  {
    id: "math.us-hs.skill.explain-when-mean-and-standard-deviation-suit-a-symmetrical-distribution",
    make: symmetricMeasures,
  },
  {
    id: "math.us-hs.skill.explain-why-median-and-quartiles-help-describe-a-skewed-distribution",
    make: skewedMeasures,
  },
  {
    id: "math.us-hs.skill.match-histograms-and-box-plots-by-distribution-features",
    make: matchDisplays,
  },
  {
    id: "math.us-hs.skill.select-a-measure-of-spread-and-justify-the-selection",
    make: selectSpread,
  },
  {
    id: "math.us-hs.skill.compare-the-information-shown-by-histograms-and-box-plots",
    make: compareDisplays,
  },
  { id: "math.us-hs.skill.construct-a-data-table-with-a-specified-mean", make: meanTable },
  {
    id: "math.us-hs.skill.construct-and-interpret-box-plots-and-histograms-to-compare",
    make: compareSets,
  },
  {
    id: "math.us-hs.skill.describe-how-adding-or-multiplying-every-value-in-a-data-set",
    make: describeChange,
  },
  {
    id: "math.us-hs.skill.determine-a-named-center-statistic-after-adding-a-constant",
    make: centerAfterAdding,
  },
  {
    id: "math.us-hs.skill.determine-a-named-center-statistic-after-an-ordered-affine-transformation",
    make: centerAfterTwo,
  },
  {
    id: "math.us-hs.skill.determine-a-named-center-statistic-after-multiplying-by-a-constant",
    make: centerAfterMultiplying,
  },
  {
    id: "math.us-hs.skill.determine-a-named-spread-statistic-after-adding-a-constant",
    make: spreadAfterAdding,
  },
  {
    id: "math.us-hs.skill.determine-a-named-spread-statistic-after-multiplying-by-a-constant",
    make: spreadAfterMultiplying,
  },
  {
    id: "math.us-hs.skill.evaluate-which-sample-appears-more-representative-using-sample-evidence",
    make: representative,
  },
  {
    id: "math.us-hs.skill.make-a-contextual-choice-from-compared-distributions",
    make: contextChoice,
  },
  {
    id: "math.us-hs.skill.update-an-overall-mean-after-equal-changes-to-a-subgroup",
    make: subgroupMean,
  },
  {
    id: "math.us-hs.skill.assess-association-from-conditional-relative-frequencies",
    make: association,
  },
  {
    id: "math.us-hs.skill.calculate-a-difference-between-named-frequencies",
    make: frequencyDifference,
  },
];
