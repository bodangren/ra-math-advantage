import { q, round, type Field } from "../im3-questions";
import type { SkillQuestions } from "./types";

type Question = ReturnType<typeof q>;

const at = <T>(items: readonly T[], i: number): T => items[i % items.length];
/** Consecutive seeds go through the cases. Each case gets 0, 1, 2 and so on. */
const rotate =
  (...cases: ((i: number) => Question)[]) =>
  (seed: number) =>
    cases[seed % cases.length](Math.floor(seed / cases.length));
/** Shows a number with a real minus sign and commas for thousands. */
const show = (x: number) =>
  x.toLocaleString("en-US", { maximumFractionDigits: 4 }).replace("-", "−");
const list = (xs: readonly number[]) => xs.map(show).join(", ");
const total = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);
const sorted = (xs: readonly number[]) => [...xs].sort((a, b) => a - b);
const pick = (label: string, options: readonly string[], correct: string): Field => [
  label,
  correct,
  [...options].sort(),
];

/** Repeatable number source for one question. */
const source = (key: number) => {
  let state = (key + 1) * 2654435761;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (low: number, high: number) => low + Math.floor(next() * (high - low + 1));
  const mix = <T>(items: readonly T[]) => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  return { int, mix };
};
type Source = ReturnType<typeof source>;
/** Makes values until they satisfy the condition. */
const until = <T>(key: number, make: (s: Source) => T, good: (value: T) => boolean): T => {
  const s = source(key);
  for (let tries = 0; tries < 50000; tries++) {
    const value = make(s);
    if (good(value)) return value;
  }
  throw new Error(`No question data for ${key}`);
};

const mean = (xs: readonly number[]) => round(total(xs) / xs.length, 6);
const median = (xs: readonly number[]) => {
  const s = sorted(xs);
  const h = Math.floor(s.length / 2);
  return round(s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2, 4);
};
const range = (xs: readonly number[]) => round(Math.max(...xs) - Math.min(...xs), 4);
const quartiles = (xs: readonly number[]) => {
  const s = sorted(xs);
  const h = Math.floor(s.length / 2);
  return [median(s.slice(0, h)), median(s.slice(-h))];
};
const iqr = (xs: readonly number[]) => round(quartiles(xs)[1] - quartiles(xs)[0], 4);
const squares = (xs: readonly number[]) => {
  const m = total(xs) / xs.length;
  return round(total(xs.map((x) => (x - m) ** 2)), 6);
};
const rawSd = (xs: readonly number[]) => Math.sqrt(squares(xs) / xs.length);
const sd = (xs: readonly number[]) => round(rawSd(xs), 2);
/** True when the value is not near the middle between two hundredths. */
const clear = (x: number) => Math.abs((Math.abs(x * 100) % 1) - 0.5) > 0.03;
const safeSd = (xs: readonly number[]) => clear(rawSd(xs));
/** True when the mean has at most one decimal place. */
const shortMean = (xs: readonly number[]) => {
  const m = (total(xs) / xs.length) * 10;
  return Math.abs(m - Math.round(m)) < 1e-6;
};
const near = (xs: readonly number[]) =>
  sorted(xs).every((x, j, all) => j === 0 || x - all[j - 1] <= 4);
const remove = (xs: readonly number[], value: number) => {
  const j = xs.indexOf(value);
  return xs.filter((_, k) => k !== j);
};

const HALVES =
  "For the quartiles, use the median of each half of the ordered data. If the number of values is odd, do not include the median of the data in the two halves.";
const POPULATION = "The values are the entire population. Divide by the number of values.";
const SD_HINT =
  "Find the mean. Square the difference between each value and the mean. Add the squares. Divide by the number of values. Then take the square root.";
const HUNDREDTH = "to the nearest hundredth";

/** Names and units for values between 5 and 130. */
const CONTEXTS: [string, string][] = [
  ["waiting times", "minutes"],
  ["prices of the shoes", "dollars"],
  ["weights of the suitcases", "pounds"],
  ["quiz totals", "points"],
  ["heights of the plants", "centimeters"],
  ["masses of the boxes", "kilograms"],
  ["travel times", "minutes"],
  ["numbers of visitors each day", "people"],
  ["distances of the bicycle rides", "kilometers"],
  ["lengths of the fish", "centimeters"],
  ["repair costs", "dollars"],
  ["numbers of pages in the booklets", "pages"],
  ["battery lives", "hours"],
];

// ---------- 340 and 344: interests behind survey bias ----------

type Topic = {
  thing: string;
  praise: string;
  blame: string;
  /** The same subject with a word of praise and with a word of blame. */
  loaded: [string, string];
  /** The group that gains from support, and the group that gains from opposition. */
  groups: [string, string];
};
const TOPICS: Topic[] = [
  {
    thing: "music education in schools",
    praise: "Music education enriches student learning.",
    blame: "Music education takes time away from reading.",
    loaded: ["valuable music education in schools", "costly music education in schools"],
    groups: [
      "A company that rents instruments to schools",
      "A group that wants the money for reading classes",
    ],
  },
  {
    thing: "a new stadium in the city",
    praise: "A new stadium brings jobs and pride to a city.",
    blame: "A new stadium takes money away from roads.",
    loaded: ["an exciting new stadium in the city", "a wasteful new stadium in the city"],
    groups: ["The owners of the football team", "A group that wants the money for roads"],
  },
  {
    thing: "a tax on sugary drinks",
    praise: "A tax on sugary drinks protects the health of children.",
    blame: "A tax on sugary drinks takes money from families.",
    loaded: ["a sensible tax on sugary drinks", "an unfair tax on sugary drinks"],
    groups: ["A dentist group that asked for the tax", "A company that makes sugary drinks"],
  },
  {
    thing: "self-service checkouts in stores",
    praise: "Self-service checkouts save time for every shopper.",
    blame: "Self-service checkouts take jobs away from workers.",
    loaded: [
      "fast and easy self-service checkouts in stores",
      "annoying self-service checkouts in stores",
    ],
    groups: ["A company that makes checkout machines", "An organization of store cashiers"],
  },
  {
    thing: "electric buses for the city",
    praise: "Electric buses keep our air clean.",
    blame: "Electric buses cost too much and stop in cold weather.",
    loaded: ["clean electric buses for the city", "unreliable electric buses for the city"],
    groups: [
      "A company that builds electric buses",
      "A company that sells diesel fuel to the city",
    ],
  },
  {
    thing: "school uniforms",
    praise: "School uniforms help students to concentrate.",
    blame: "School uniforms take away the freedom of students.",
    loaded: ["smart and practical school uniforms", "boring school uniforms"],
    groups: ["A company that sews uniforms", "A store that sells fashion clothes for teenagers"],
  },
  {
    thing: "a second runway at the airport",
    praise: "A second runway gives travelers more flights and lower prices.",
    blame: "A second runway brings noise day and night.",
    loaded: ["a much-needed second runway at the airport", "a noisy second runway at the airport"],
    groups: ["An airline that wants more flights", "People who live next to the airport"],
  },
  {
    thing: "tablets in place of paper textbooks",
    praise: "Tablets make lessons interesting and modern.",
    blame: "Tablets harm the eyes and the attention of students.",
    loaded: [
      "modern tablets in place of paper textbooks",
      "distracting tablets in place of paper textbooks",
    ],
    groups: ["A company that sells tablets", "A company that prints textbooks"],
  },
  {
    thing: "a ban on plastic bags",
    praise: "A ban on plastic bags saves the lives of sea animals.",
    blame: "A ban on plastic bags makes shopping difficult.",
    loaded: ["a responsible ban on plastic bags", "a pointless ban on plastic bags"],
    groups: ["A company that sells cloth bags", "A company that makes plastic bags"],
  },
  {
    thing: "a shopping center beside the river",
    praise: "A shopping center brings new life to the river.",
    blame: "A shopping center destroys the quiet river bank.",
    loaded: [
      "a beautiful shopping center beside the river",
      "an ugly shopping center beside the river",
    ],
    groups: ["A builder who owns land at the river", "Owners of small shops in the old town"],
  },
  {
    thing: "bicycle lanes on Main Street",
    praise: "Bicycle lanes make our streets safe for families.",
    blame: "Bicycle lanes cause traffic jams.",
    loaded: ["safe bicycle lanes on Main Street", "useless bicycle lanes on Main Street"],
    groups: ["A store that sells bicycles", "Drivers who park on Main Street"],
  },
  {
    thing: "a wind farm on the hills",
    praise: "A wind farm gives clean energy to our children.",
    blame: "A wind farm spoils the view from the hills.",
    loaded: ["a clean wind farm on the hills", "a hideous wind farm on the hills"],
    groups: [
      "A company that builds wind turbines",
      "A hotel that advertises its view of the hills",
    ],
  },
  {
    thing: "a higher minimum wage",
    praise: "A higher minimum wage lets workers feed their families.",
    blame: "A higher minimum wage forces small companies to close.",
    loaded: ["a fair, higher minimum wage", "a harmful, higher minimum wage"],
    groups: [
      "Restaurant workers with the lowest pay",
      "Restaurant owners who pay the lowest wages",
    ],
  },
  {
    thing: "video cameras in the parks",
    praise: "Video cameras keep our children safe in the parks.",
    blame: "Video cameras spy on innocent people.",
    loaded: ["protective video cameras in the parks", "creepy video cameras in the parks"],
    groups: ["A company that sells security cameras", "A group that works for more privacy"],
  },
  {
    thing: "snack machines in schools",
    praise: "Snack machines give students energy when they need it.",
    blame: "Snack machines fill students with sugar.",
    loaded: ["convenient snack machines in schools", "unhealthy snack machines in schools"],
    groups: ["A company that fills snack machines", "The company that runs the school cafeterias"],
  },
  {
    thing: "a limit on home rentals for tourists",
    praise: "A limit on home rentals keeps homes for local families.",
    blame: "A limit on home rentals takes income from local people.",
    loaded: [
      "a reasonable limit on home rentals for tourists",
      "an extreme limit on home rentals for tourists",
    ],
    groups: ["Hotels that compete with home rentals", "Owners who rent their homes to tourists"],
  },
  {
    thing: "homework on weekends",
    praise: "Homework on weekends builds strong study habits.",
    blame: "Homework on weekends steals family time.",
    loaded: ["useful homework on weekends", "stressful homework on weekends"],
    groups: ["A company that sells homework booklets", "A sports league that plays on weekends"],
  },
  {
    thing: "a dog park in the town center",
    praise: "A dog park makes a town friendly and active.",
    blame: "A dog park brings noise and dirt.",
    loaded: ["a wonderful dog park in the town center", "a dirty dog park in the town center"],
    groups: [
      "Dog owners who live in the town center",
      "A company that wants the same land for a parking garage",
    ],
  },
  {
    thing: "a bridge in place of the ferry",
    praise: "A bridge ends the long wait at the river.",
    blame: "A bridge ruins the old harbor.",
    loaded: [
      "a fast, modern bridge in place of the ferry",
      "an expensive bridge in place of the ferry",
    ],
    groups: [
      "Truck companies that cross the river each day",
      "The company that operates the ferry",
    ],
  },
  {
    thing: "online classes on Fridays",
    praise: "Online classes give students freedom and save travel time.",
    blame: "Online classes leave students alone in front of a screen.",
    loaded: ["flexible online classes on Fridays", "lonely online classes on Fridays"],
    groups: [
      "A company that sells video lesson software",
      "The company that drives the school buses",
    ],
  },
];
const NOBODY = "No group. The survey is neutral";
const ONLOOKERS = [
  "The students who count the answers",
  "The company that prints the answer sheets",
  "The office that stores the results",
];
const QUIET = [
  "This survey has one question.",
  "Please read the question and select an answer.",
  "The survey closes on Friday.",
  "Your answer stays private.",
];
/** side 0 favors support, side 1 favors opposition, side 2 is neutral. */
const groupField = (label: string, t: Topic, side: number, i: number) =>
  pick(label, [...t.groups, at(ONLOOKERS, i), NOBODY], side === 2 ? NOBODY : t.groups[side]);
const ANSWERS = ["Yes", "No", "Neither answer"];
/** A person who opposes the subject says No to "Do you support" and Yes to "Do you oppose". */
const pushed = (side: number, oppose: boolean) =>
  ANSWERS[side === 2 ? 2 : (side === 1) === oppose ? 0 : 1];

const OFFICES = [
  "mayor",
  "class president",
  "member of the city council",
  "head of the club",
  "governor",
];
const CANDIDATES = [
  ["Rivera", "Chen", "Adams"],
  ["Okafor", "Silva", "Brown"],
  ["Haddad", "Novak", "Price"],
  ["Tran", "Walker", "Gomez"],
];
const GOOD_WORK = ["kept every promise", "works hard for everybody", "listens to all people"];
const BAD_WORK = ["broke every promise", "wastes our money", "never listens to people"];

const whoBenefits = rotate(
  (i) => {
    const t = at(TOPICS, i);
    const side = (i + 1) % 3;
    // "Do you oppose" alone is not neutral, so a neutral survey asks "Do you support".
    const oppose = side < 2 && Math.floor(i / 3) % 2 === 1;
    const inside = i % 2 === 1 && side < 2;
    const subject = inside ? t.loaded[side] : t.thing;
    const start = inside || side === 2 ? at(QUIET, i) : side ? t.blame : t.praise;
    return q(
      `A pop-up survey says: "${start} Do you ${oppose ? "oppose" : "support"} ${subject}?" Decide which answer the text pushes people to give. Then decide who gains if many people give this answer.`,
      [
        pick("Answer that the text favors", ANSWERS, pushed(side, oppose)),
        groupField("Group whose interests the survey may serve", t, side, i),
      ],
      "Look for words that praise or blame the subject. Ask what each group wants people to think.",
    );
  },
  (i) => {
    const names = at(CANDIDATES, i);
    const named = i % 3;
    const against = Math.floor(i / 2) % 2 === 1;
    const { plain, shown } = until(
      34000 + i,
      (s) => {
        const a = s.int(45, 85);
        const b = s.int(45, 85);
        const start = [a, b, 200 - a - b];
        const [large, small] = [s.int(9, 24), s.int(2, 8)];
        const change = [0, 0, 0];
        const others = s.mix([0, 1, 2].filter((k) => k !== named));
        // The piece moves readers to the named person or away from this person.
        change[named] = against ? -(large + small) : large + small;
        change[others[0]] = against ? large : -large;
        change[others[1]] = against ? small : -small;
        return { plain: start, shown: start.map((x, k) => x + change[k]) };
      },
      (v) => new Set([...v.plain, ...v.shown]).size === 6 && Math.min(...v.shown) > 20,
    );
    const gains = shown.map((x, k) => x - plain[k]);
    const best = gains.indexOf(Math.max(...gains));
    return q(
      `A newspaper asks its readers: "Who should be the next ${at(OFFICES, i)}?" It shows the poll to 200 readers on an empty page. The votes are ${names.map((n, k) => `${n} ${plain[k]}`).join(", ")}. It shows the same poll to 200 other readers next to an opinion piece. The piece says that ${names[named]} ${at(against ? BAD_WORK : GOOD_WORK, i)}. The votes are ${names.map((n, k) => `${n} ${shown[k]}`).join(", ")}. Find whose interests the page with the opinion piece serves most.`,
      [
        pick("Candidate who gains the most votes from the opinion piece", names, names[best]),
        ["Number of votes that this candidate gains", gains[best]],
      ],
      "Compare the two results for each candidate. A piece against one person can help another person.",
    );
  },
  (i) => {
    const t = at(TOPICS, i * 3 + 7);
    const order = [
      [0, 1, 2],
      [2, 0, 1],
      [1, 2, 0],
      [0, 2, 1],
      [2, 1, 0],
      [1, 0, 2],
    ][i % 6];
    const text = (side: number) =>
      side === 2
        ? `Do you support or oppose ${t.thing}?`
        : (i + side) % 2
          ? `${side ? t.blame : t.praise} Do you support or oppose ${t.thing}?`
          : `Do you support or oppose ${t.loaded[side]}?`;
    const names = ["Version 1", "Version 2", "Version 3"];
    return q(
      `Three versions of a survey question are ready. ${order.map((side, k) => `${names[k]}: "${text(side)}"`).join(" ")} Match each version with the interests that it may serve.`,
      [
        pick(`Version that serves this group: ${t.groups[0]}`, names, names[order.indexOf(0)]),
        pick(`Version that serves this group: ${t.groups[1]}`, names, names[order.indexOf(1)]),
        pick("Version that serves no group", names, names[order.indexOf(2)]),
        pick(
          `Source of the bias in the version that serves this group: ${t.groups[0]}`,
          SOURCES.slice(0, 3),
          SOURCES[i % 2 ? 0 : 1],
        ),
      ],
      "For each group, decide if it gains from support or from opposition. Then find the words that push people in this direction.",
    );
  },
);

const SOURCES = [
  "The sentence before the question",
  "The words in the question itself",
  "The material next to the question",
  "There is no bias",
];
const MATERIAL = ["an opinion piece", "an advertisement", "a poster", "a short video"];
const CALM = ["the weather report", "a calendar of school holidays", "a map of the bus lines"];
/** One survey. place is an index of SOURCES. */
const surveyText = (t: Topic, side: number, place: number, i: number) => {
  const claim = side ? t.blame : t.praise;
  const beside = place === 2 ? `${at(MATERIAL, i)} with the text "${claim}"` : at(CALM, i + place);
  const start = place === 0 ? claim : at(QUIET, i + place);
  const subject = place === 1 ? t.loaded[side] : t.thing;
  return `Next to the survey is ${beside}${place === 2 ? "" : "."} The survey says: "${start} Do you support or oppose ${subject}?"`;
};

const biasAndInterests = rotate(
  (i) => {
    const t = at(TOPICS, i * 3 + 1);
    const place = (i * 3 + 1) % 4;
    const side = place === 3 ? 2 : Math.floor(i / 2) % 2;
    return q(
      `A website shows a survey. ${surveyText(t, side === 2 ? 0 : side, place, i)} Find the source of the bias, if there is one. Then find whose interests it may serve.`,
      [
        pick("Source of the bias", SOURCES, SOURCES[place]),
        groupField("Group whose interests the survey may serve", t, side, i),
      ],
      "Examine three parts: the material near the survey, the first sentence, and the words in the question. A neutral part does not praise or blame.",
    );
  },
  (i) => {
    const t = at(TOPICS, i * 7 + 4);
    const side = i % 2;
    const oppose = Math.floor(i / 2) % 2 === 1;
    const verb = oppose ? "oppose" : "support";
    const asked =
      i % 3
        ? `Do you ${verb} ${t.loaded[side]}?`
        : `${side ? t.blame : t.praise} Do you ${verb} ${t.thing}?`;
    const neutral = `Do you support or oppose ${t.thing}?`;
    return q(
      `A survey asks: "${asked}" Examine the bias and find a better question.`,
      [
        pick("Answer that the survey favors", ANSWERS, pushed(side, oppose)),
        groupField("Group whose interests the survey may serve", t, side, i + 1),
        pick(
          "Question without bias",
          [
            neutral,
            `Do you support or oppose ${t.loaded[1 - side]}?`,
            `Why do you ${side ? "oppose" : "support"} ${t.thing}?`,
          ],
          neutral,
        ),
      ],
      "Find the words that praise or blame. A better question names the subject only, and it does not assume an opinion.",
    );
  },
  (i) => {
    const s = source(34400 + i);
    const topics = [0, 1, 2, 3].map((k) => at(TOPICS, i + k * 5 + 2));
    const biased = 1 + ((i * 2) % 4);
    // -1 is a neutral question. The other numbers show the side that the question favors.
    const sides = s.mix([0, 1, 2, 3].map((k) => (k < biased ? s.int(0, 1) : -1)));
    const asked = sides.findIndex(
      (x, k) => x >= 0 && (k >= i % 4 || sides.slice(k + 1).every((y) => y < 0)),
    );
    const t = topics[asked];
    return q(
      `A survey has four questions. ${topics
        .map((x, k) => {
          const text =
            sides[k] < 0
              ? `Do you support or oppose ${x.thing}?`
              : (i + k) % 2
                ? `Do you support or oppose ${x.loaded[sides[k]]}?`
                : `${sides[k] ? x.blame : x.praise} Do you support or oppose ${x.thing}?`;
          return `(${k + 1}) "${text}"`;
        })
        .join(" ")} Examine the wording of each question.`,
      [
        ["Number of questions with biased wording", biased],
        pick(
          `Group whose interests question ${asked + 1} may serve`,
          [...t.groups, at(ONLOOKERS, i), NOBODY],
          t.groups[sides[asked]],
        ),
      ],
      "Read one question at a time. Look for a claim or for a word that gives a good or bad feeling. Neutral wording allows the two opinions equally.",
    );
  },
  (i) => {
    const t = at(TOPICS, i * 11 + 3);
    const [sideA, sideB] = [
      [0, 1],
      [1, 2],
      [2, 0],
      [0, 0],
      [1, 0],
      [2, 1],
      [1, 1],
    ][i % 7];
    const placeA = sideA === 2 ? 3 : i % 3;
    const placeB = sideB === 2 ? 3 : (i + 1 + (Math.floor(i / 3) % 2)) % 3;
    return q(
      `Two websites ask people about ${t.thing}. Website A: ${surveyText(t, sideA % 2, placeA, i)} Website B: ${surveyText(t, sideB % 2, placeB, i + 1)} Compare the two surveys.`,
      [
        groupField("Group whose interests website A may serve", t, sideA, i),
        groupField("Group whose interests website B may serve", t, sideB, i),
        pick("Source of the bias on website B", SOURCES, SOURCES[placeB]),
      ],
      "Examine each website alone. Look at the material near the survey, the first sentence and the words in the question.",
    );
  },
);

// ---------- 341 and 345: selection of a measure of center ----------

const MEAN_FITS = "The mean. No value is far from the others";
const HIGH_PULL = "The median. One or more very high values pull the mean up";
const LOW_PULL = "The median. One or more very low values pull the mean down";
const REASONS = [
  MEAN_FITS,
  HIGH_PULL,
  LOW_PULL,
  "The mean. A very high or very low value makes the mean more typical",
];
/** Values near each other, with a mean and a median that are near but not equal. */
const usual = (s: Source, n: number) => {
  const span = s.int(6, 10);
  const base = s.int(42, 62);
  return Array.from({ length: n }, () => base + s.int(0, span));
};
const fits = (xs: readonly number[]) =>
  near(xs) && Math.abs(mean(xs) - median(xs)) <= 1 && new Set(xs).size > 3;
const far = (s: Source, high: boolean) => (high ? s.int(105, 128) : s.int(6, 16));
/** kind 0: no extreme value, 1: high extreme values, 2: low extreme values. */
const centerData = (key: number, n: number, kind: number, extremes = 1) =>
  until(
    key,
    (s) => {
      const core = usual(s, kind ? n - extremes : n);
      const ends = Array.from({ length: kind ? extremes : 0 }, () => far(s, kind === 1));
      return { core, data: s.mix([...core, ...ends]) };
    },
    ({ core, data }) =>
      fits(core) &&
      shortMean(data) &&
      mean(data) !== median(data) &&
      new Set(data.slice(-extremes)).size === extremes,
  ).data;

const outlierAndMeasure = rotate(
  (i) => {
    const [name, unit] = at(CONTEXTS, i);
    const kind = (i + 1) % 3;
    const { core, extra } = until(
      34100 + i,
      (s) => {
        const xs = usual(s, 5 + (i % 4));
        return {
          core: xs,
          extra: kind ? far(s, kind === 1) : s.int(Math.min(...xs), Math.max(...xs)),
        };
      },
      (v) => fits(v.core) && (kind > 0 || fits([...v.core, v.extra])),
    );
    return q(
      `The ${name} (${unit}) are ${list(core)}. Then you add the value ${extra}. Do not calculate the mean. Predict the measure of center that best describes a typical value after the change. Also find the new median.`,
      [
        [`Median after the change (${unit})`, median([...core, extra])],
        pick("Better measure after the change", REASONS, REASONS[kind]),
      ],
      "Compare the new value with the other values. The mean uses the size of each value. The median uses only the order.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 5);
    const kind = i % 4;
    const high = Math.floor(i / 4) % 2 === 0;
    const CHANGES = [
      "The mean is better first. The median is better after the change",
      "The median is better first. The mean is better after the change",
      "The mean is better before and after the change",
      "The median is better before and after the change",
    ];
    const { before, from, to } = until(
      34150 + i,
      (s) => {
        const core = usual(s, 6 + (i % 3));
        const end = far(s, high);
        const extremeFirst = kind === 1 || kind === 3;
        const first = extremeFirst ? s.mix([...core, end]) : core;
        const old = kind === 1 ? end : at(core, s.int(0, 5));
        const next = kind === 0 ? end : s.int(Math.min(...core), Math.max(...core));
        return { core, before: first, from: old, to: next };
      },
      (v) => {
        const after = [...remove(v.before, v.from), v.to];
        const last = kind === 0 || kind === 3 ? after.filter((x) => x > 30 && x < 90) : after;
        return (
          v.from !== v.to &&
          fits(v.core) &&
          fits(last) &&
          v.before.filter((x) => x === v.from).length === 1 &&
          median(v.before) !== median(after)
        );
      },
    );
    const after = [...remove(before, from), to];
    return q(
      `The ${name} (${unit}) are ${list(before)}. The value ${from} is an error. The correct value is ${to}. Do not calculate the mean. Predict how the correction affects the choice between the mean and the median as a typical value.`,
      [
        [`Median before the correction (${unit})`, median(before)],
        [`Median after the correction (${unit})`, median(after)],
        pick("Better measure for a typical value", CHANGES, CHANGES[kind]),
      ],
      "Look for values that are far from the others, first in the old data and then in the correct data. The mean is a good choice when there are none.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 9);
    const high = Math.floor(i / 2) % 2 === 0;
    const { core, options, extra } = until(
      34200 + i,
      (s) => {
        const xs = usual(s, 6 + (i % 3));
        const end = far(s, high);
        const inside = () => s.int(Math.min(...xs) - 2, Math.max(...xs) + 2);
        return { core: xs, extra: end, options: s.mix([end, inside(), inside()]) };
      },
      (v) =>
        fits(v.core) &&
        new Set(v.options).size === 3 &&
        median([...v.core, v.extra]) !== median(v.core),
    );
    const places = ["Greater than the median", "Less than the median", "Equal to the median"];
    return q(
      `The ${name} (${unit}) are ${list(core)}. The next value will be ${options[0]}, ${options[1]} or ${options[2]}. Only one of these three values makes the median a better typical value than the mean. Find this value without a calculation of the mean. Then predict its effect.`,
      [
        ["Value that makes the median the better measure", extra],
        [`Median after you add this value (${unit})`, median([...core, extra])],
        pick("The mean after you add this value", places, places[high ? 0 : 1]),
      ],
      "Compare each possible value with the group of present values. Which one is far away? Then think about the direction in which it pulls the mean.",
    );
  },
);

const selectCenter = rotate(
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 2);
    const kind = i % 3;
    const data = centerData(34500 + i, 5 + (i % 4), kind, i % 4 > 1 ? 2 : 1);
    return q(
      `The ${name} (${unit}) are ${list(data)}. Select the measure of center that best describes a typical value. Give the reason and calculate this measure.`,
      [
        pick("Better measure and reason", REASONS, REASONS[kind]),
        [`Value of the better measure (${unit})`, kind ? median(data) : mean(data)],
      ],
      "Put the values in order. Look for values that are far from the others. The mean uses all values, but extreme values pull it.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 7);
    const kind = (i + 1) % 3;
    const data = centerData(34550 + i, 7 + (i % 3), kind, 1 + (i % 2));
    return q(
      `The ${name} (${unit}) are ${list(data)}. Calculate the mean and the median. Count the values that are less than the mean. Then select the measure that best describes a typical value.`,
      [
        [`Mean (${unit})`, mean(data)],
        [`Median (${unit})`, median(data)],
        ["Number of values that are less than the mean", data.filter((x) => x < mean(data)).length],
        pick("Better measure and reason", REASONS, REASONS[kind]),
      ],
      "Compare the mean with the group where most of the values are. A good typical value is near most of the data.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 11);
    const [a, b] = [i % 3, (i + 1 + (Math.floor(i / 3) % 2)) % 3];
    const first = centerData(34600 + i, 5 + (i % 3), a);
    const second = centerData(34640 + i, 6 + (i % 2), b);
    return q(
      `Two groups have these ${name} (${unit}). Group A: ${list(first)}. Group B: ${list(second)}. Select the better measure of center for each group. A typical value must be near most of the values. Then calculate the selected measure for each group.`,
      [
        pick("Group A: better measure and reason", REASONS, REASONS[a]),
        [`Group A: value of the better measure (${unit})`, a ? median(first) : mean(first)],
        pick("Group B: better measure and reason", REASONS, REASONS[b]),
        [`Group B: value of the better measure (${unit})`, b ? median(second) : mean(second)],
      ],
      "The two groups can need different measures. Look for very high and very low values in each group.",
    );
  },
);

// ---------- 342 and 343: the same change to all values ----------

const SHIFTS: [name: string, unit: string, up: string, down: string][] = [
  ["test scores", "points", "The teacher adds", "The teacher subtracts"],
  [
    "prices of the lamps",
    "dollars",
    "The store increases each price by",
    "The store decreases each price by",
  ],
  [
    "starting temperatures of the rooms",
    "°F",
    "A heater increases each temperature by",
    "A fan decreases each temperature by",
  ],
  [
    "heights of the shelves",
    "centimeters",
    "A worker raises each shelf by",
    "A worker lowers each shelf by",
  ],
  ["times of the runners", "seconds", "A late start adds", "A clock correction subtracts"],
  ["masses of the boxes", "kilograms", "New packing adds", "Lighter packing removes"],
  ["hourly wages", "dollars", "A raise increases each wage by", "A cut decreases each wage by"],
];
/** A sentence for a change of c in each value. */
const shift = (i: number, c: number, unit: string) => {
  const [, , up, down] = at(SHIFTS, i);
  const text = c > 0 ? up : down;
  const end = text.includes(" each ") ? "" : c > 0 ? " to each value" : " from each value";
  return `${text} ${show(Math.abs(c))} ${unit}${end}.`;
};
const constant = (s: Source, i: number) => {
  const size = i % 3 === 2 ? s.int(5, 45) / 10 : s.int(2, 15);
  return i % 5 === 1 || i % 5 === 3 ? -size : size;
};
const CHANGE_NOTE = "Enter a negative number for a decrease";
const shiftData = (key: number, i: number, n: number) =>
  until(
    key,
    (s) => ({ data: Array.from({ length: n }, () => s.int(21, 70)), c: constant(s, i) }),
    (v) =>
      shortMean(v.data) && new Set(v.data).size === n && sorted(v.data).join() !== v.data.join(),
  );
/** Questions that go backward or have two changes. They are for the mean or for the median. */
const shiftBack = (key: number, name: "mean" | "median") => (i: number) => {
  const j = i + (name === "mean" ? 2 : 4);
  const [things, unit] = at(SHIFTS, j);
  const s = source(key + i);
  const first = s.int(220, 760) / 10;
  const c = constant(s, i);
  const after = round(first + c, 1);
  if (i % 3 === 0)
    return q(
      `${shift(j, c, unit)} After this change, the ${name} of the ${things} is ${show(after)} ${unit}. Find the ${name} before the change.`,
      [
        [`${name === "mean" ? "Mean" : "Median"} before the change (${unit})`, first],
        [`Change in the ${name} (${unit}). ${CHANGE_NOTE}`, c],
      ],
      `First decide how the same change to all values affects the ${name}. Then go backward.`,
    );
  if (i % 3 === 1)
    return q(
      `Each of the ${s.int(8, 40)} ${things} changes by the same amount. The ${name} changes from ${show(first)} ${unit} to ${show(after)} ${unit}. One of the values was ${show(round(first + 6, 1))} ${unit} before the change. Find the change in each value and the new value.`,
      [
        [`Change in each value (${unit}). ${CHANGE_NOTE}`, c],
        [`New value (${unit})`, round(first + 6 + c, 1)],
      ],
      `Compare the two ${name === "mean" ? "means" : "medians"}. The same change happens to each value.`,
    );
  const d = -Math.sign(c) * s.int(2, 9);
  const step = (x: number) =>
    `${show(Math.abs(x))} is ${x > 0 ? "added to" : "subtracted from"} each value`;
  return q(
    `The ${name} of the ${things} is ${show(first)} ${unit}. First, ${step(c)}. Then ${step(d)}. Predict the ${name} after each step.`,
    [
      [`${name === "mean" ? "Mean" : "Median"} after the first step (${unit})`, after],
      [
        `${name === "mean" ? "Mean" : "Median"} after the second step (${unit})`,
        round(after + d, 1),
      ],
    ],
    `Decide how the same change to all values affects the ${name}. Do the two steps in order.`,
  );
};

const shiftMean = rotate(
  (i) => {
    const [name, unit] = at(SHIFTS, i);
    const { data, c } = shiftData(34700 + i, i, 5 + (i % 4));
    return q(
      `The ${name} (${unit}) are ${list(data)}. ${shift(i, c, unit)} Find the mean before the change. Then predict the mean after the change.`,
      [
        [`Mean before the change (${unit})`, mean(data)],
        [`Mean after the change (${unit})`, round(mean(data) + c, 2)],
      ],
      "Calculate the first mean. Then think: if each value moves by the same amount, how does the balance point move?",
    );
  },
  (i) => {
    const [name, unit] = at(SHIFTS, i + 3);
    const s = source(34720 + i);
    const n = s.int(4, 24);
    const c = constant(s, i + 1);
    const m = s.int(180, 850) / 10;
    return q(
      `The mean of the ${name} is ${show(m)} ${unit}. There are ${n} values. ${shift(i + 3, c, unit)} The separate values are not known. Predict the effect on the sum and on the mean.`,
      [
        [`Change in the sum of the values (${unit}). ${CHANGE_NOTE}`, round(n * c, 1)],
        [`Mean after the change (${unit})`, round(m + c, 1)],
      ],
      "The change happens one time for each value. To get the mean, divide the sum by the number of values.",
    );
  },
  shiftBack(34740, "mean"),
  (i) => {
    const [name, unit] = at(SHIFTS, i + 5);
    const s = source(34760 + i);
    const c = constant(s, i + 2);
    const m = s.int(250, 600) / 10;
    const above = s.int(41, 190) / 10;
    const greatest = i % 2 === 0;
    const end = round(greatest ? m + above : m - above, 1);
    return q(
      `The mean of the ${name} is ${show(m)} ${unit}. The ${greatest ? "greatest" : "least"} value is ${show(end)} ${unit}. ${shift(i + 5, c, unit)} Predict the new mean. Then find the distance between the new mean and the new ${greatest ? "greatest" : "least"} value.`,
      [
        [`Mean after the change (${unit})`, round(m + c, 1)],
        [
          `Distance between the new mean and the new ${greatest ? "greatest" : "least"} value (${unit})`,
          above,
        ],
      ],
      "Imagine all the values on a number line. Each point moves by the same distance and in the same direction.",
    );
  },
);

const shiftMedian = rotate(
  (i) => {
    const [name, unit] = at(SHIFTS, i + 1);
    const { data, c } = shiftData(34800 + i, i + 1, 5 + (i % 4));
    return q(
      `The ${name} (${unit}) are ${list(data)}. ${shift(i + 1, c, unit)} Find the median before the change. Then predict the median after the change.`,
      [
        [`Median before the change (${unit})`, median(data)],
        [`Median after the change (${unit})`, round(median(data) + c, 2)],
      ],
      "Put the values in order first. The same change to each value does not change the order.",
    );
  },
  (i) => {
    const [name, unit] = at(SHIFTS, i + 2);
    const s = source(34820 + i);
    const n = 2 * s.int(3, 12);
    const c = constant(s, i + 1);
    const a = s.int(24, 60);
    const b = a + s.int(1, 9);
    return q(
      `There are ${n} ${name}. In order from least to greatest, value number ${n / 2} is ${a} ${unit} and value number ${n / 2 + 1} is ${b} ${unit}. ${shift(i + 2, c, unit)} Find the two middle values and the median after the change.`,
      [
        [`Smaller middle value after the change (${unit})`, round(a + c, 1)],
        [`Larger middle value after the change (${unit})`, round(b + c, 1)],
        [`Median after the change (${unit})`, round((a + b) / 2 + c, 2)],
      ],
      "The order of the values stays the same. For an even number of values, the median is halfway between the two middle values.",
    );
  },
  shiftBack(34840, "median"),
  (i) => {
    const [name, unit] = at(SHIFTS, i + 6);
    const s = source(34860 + i);
    const n = 2 * s.int(4, 20) + 1;
    const c = constant(s, i + 2);
    const m = s.int(250, 700) / 10;
    return q(
      `The ${n} ${name} are all different. The median is ${show(m)} ${unit}. ${shift(i + 6, c, unit)} Predict the new median and find how many of the new values are less than the new median.`,
      [
        [`Median after the change (${unit})`, round(m + c, 1)],
        ["Number of new values that are less than the new median", (n - 1) / 2],
      ],
      "Imagine the ordered list. Each value moves by the same amount, so think about the position of the middle value.",
    );
  },
);

// ---------- 348: range, interquartile range and standard deviation ----------

const spreadSet = (key: number, n: number, decimal = false) =>
  until(
    key,
    (s) => {
      const base = s.int(3, 60);
      const width = s.int(12, 28);
      return Array.from({ length: n }, () =>
        decimal ? round((base * 2 + s.int(0, width * 2)) / 10, 1) : base + s.int(0, width),
      );
    },
    (xs) => safeSd(xs) && iqr(xs) > 0 && iqr(xs) !== range(xs) && new Set(xs).size > n - 2,
  );
const allSpread = rotate(
  (i) => {
    const [name, unit] = at(CONTEXTS, i);
    const data = spreadSet(34900 + i, 6 + (i % 4));
    return q(
      `The ${name} (${unit}) are ${list(data)}. Find the range, the interquartile range and the standard deviation. ${HALVES} ${POPULATION}`,
      [
        [`Range (${unit})`, range(data)],
        [`Interquartile range (${unit})`, iqr(data)],
        [`Standard deviation (${unit}), ${HUNDREDTH}`, sd(data)],
      ],
      `Put the values in order for the range and the quartiles. For the standard deviation: ${SD_HINT}`,
    );
  },
  (i) => {
    const [name, unit] = at(
      [
        ["prices of a gallon of fuel", "dollars"],
        ["lengths of the leaves", "centimeters"],
        ["amounts of rain", "inches"],
        ["masses of the melons", "kilograms"],
        ["times of the swimmers", "minutes"],
      ],
      i,
    );
    const data = spreadSet(34930 + i, 5 + (i % 4), true);
    return q(
      `The ${name} (${unit}) are ${list(data)}. Find Q1, Q3, the interquartile range, the range and the standard deviation. ${HALVES} ${POPULATION}`,
      [
        ["First quartile Q1", quartiles(data)[0]],
        ["Third quartile Q3", quartiles(data)[1]],
        [`Interquartile range (${unit})`, iqr(data)],
        [`Range (${unit})`, range(data)],
        [`Standard deviation (${unit}), ${HUNDREDTH}`, sd(data)],
      ],
      `Put the values in order for the range and the quartiles. For the standard deviation: ${SD_HINT}`,
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 6);
    const n = 6 + (i % 3);
    const [a, b] = until(
      34960 + i,
      (s) => [spreadSet(s.int(0, 1e6), n), spreadSet(s.int(0, 1e6), n)],
      ([x, y]) => range(x) !== range(y) && iqr(x) !== iqr(y) && Math.abs(sd(x) - sd(y)) > 0.1,
    );
    const names = ["Range", "Interquartile range", "Standard deviation"];
    const larger = names.filter(
      (_, k) => [range(a) > range(b), iqr(a) > iqr(b), sd(a) > sd(b)][k],
    ).length;
    return q(
      `Two groups have these ${name} (${unit}). Group A: ${list(a)}. Group B: ${list(b)}. Find the interquartile range and the standard deviation of each group. Then compare the three measures of spread: range, interquartile range and standard deviation. ${HALVES} In each group, the values are the entire population. Divide by the number of values.`,
      [
        [`Interquartile range of group A (${unit})`, iqr(a)],
        [`Interquartile range of group B (${unit})`, iqr(b)],
        [`Standard deviation of group A, ${HUNDREDTH}`, sd(a)],
        [`Standard deviation of group B, ${HUNDREDTH}`, sd(b)],
        ["How many of the three measures are greater for group A than for group B?", larger],
      ],
      `Work with one group at a time. ${SD_HINT}`,
    );
  },
);

// ---------- 353, 354 and 355: changes in the standard deviation ----------

const EFFECTS = [
  "The standard deviation decreases",
  "The standard deviation increases",
  "The standard deviation stays the same",
];
const effect = (before: number, after: number) =>
  EFFECTS[Math.abs(before - after) < 1e-9 ? 2 : after < before ? 0 : 1];
const PEOPLE = [
  ["Ana", "Ben", "Cara"],
  ["Dev", "Ella", "Finn"],
  ["Gina", "Hugo", "Ines"],
  ["Jon", "Kira", "Leo"],
];
/** Whole-number data with a whole-number mean. */
const centered = (s: Source, n: number, width = 14) => {
  const base = s.int(8, 60);
  return Array.from({ length: n }, () => base + s.int(0, width));
};
const wholeMean = (xs: readonly number[]) => Number.isInteger(mean(xs));

const addMeans = rotate(
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 1);
    const k = 1 + (i % 4);
    const data = until(
      35000 + i,
      (s) => centered(s, 4 + (i % 3)),
      (xs) =>
        wholeMean(xs) &&
        safeSd(xs) &&
        safeSd([...xs, ...Array<number>(k).fill(mean(xs))]) &&
        new Set(xs).size > 3,
    );
    const names = at(PEOPLE, i);
    const claims = [
      "the standard deviation decreases, because the same squared deviations are divided by more values",
      "the standard deviation stays the same, because the mean stays the same",
      "the standard deviation increases, because there are more values",
    ];
    const speaker = (j: number) => names[(j + i) % 3];
    return q(
      `The ${name} (${unit}) are ${list(data)}. You add ${k === 1 ? "one value that is" : `${k} values that are`} equal to the mean. ${[
        0, 1, 2,
      ]
        .map((j) => ({ who: speaker(j), claim: claims[j] }))
        .sort((x, y) => x.who.localeCompare(y.who))
        .map(({ who, claim }) => `${who} says that ${claim}.`)
        .join(
          " ",
        )} Test the claims. In each step, the values are the entire population. Divide by the number of values.`,
      [
        [`Mean of the first data (${unit})`, mean(data)],
        [`Standard deviation of the first data, ${HUNDREDTH}`, sd(data)],
        [
          `Standard deviation after you add the values, ${HUNDREDTH}`,
          sd([...data, ...Array<number>(k).fill(mean(data))]),
        ],
        pick("Person with the correct claim", names, speaker(0)),
      ],
      "Find the deviation of each new value from the mean. Then think about the sum of the squares and about the divisor.",
    );
  },
  (i) => {
    const { n, m, ss, k } = until(
      35030 + i,
      (s) => ({ n: s.int(5, 20), m: s.int(12, 90), ss: s.int(60, 900), k: s.int(2, 15) }),
      (v) => clear(Math.sqrt(v.ss / v.n)) && clear(Math.sqrt(v.ss / (v.n + v.k))),
    );
    const [name, unit] = at(CONTEXTS, i + 4);
    return q(
      `There are ${n} ${name} (${unit}). The mean is ${m}. The sum of the squared deviations from the mean is ${ss}. Megan adds ${k} values that are equal to ${m}. She wants a smaller standard deviation. Calculate the effect. In each step, the values are the entire population. Divide by the number of values.`,
      [
        ["Sum of the squared deviations after the change", ss],
        [
          `Standard deviation before the change (${unit}), ${HUNDREDTH}`,
          round(Math.sqrt(ss / n), 2),
        ],
        [
          `Standard deviation after the change (${unit}), ${HUNDREDTH}`,
          round(Math.sqrt(ss / (n + k)), 2),
        ],
      ],
      "How far is each new value from the mean? Square this distance. Then divide the sum by the new number of values.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 8);
    const kind = i % 5;
    const { data, extra } = until(
      35060 + i,
      (s) => {
        const same = kind === 4;
        const xs = same ? Array<number>(s.int(4, 7)).fill(s.int(12, 70)) : centered(s, 4 + (i % 4));
        const m = mean(xs);
        const spread = rawSd(xs);
        const d =
          kind === 1
            ? s.int(1, Math.max(1, Math.floor(spread) - 1))
            : kind === 2
              ? Math.ceil(spread) + s.int(1, 6)
              : kind === 3
                ? spread
                : 0;
        return { data: xs, extra: d ? [m - d, m + d] : Array<number>(2 + (i % 2)).fill(m) };
      },
      (v) =>
        wholeMean(v.data) &&
        v.extra.every((x) => Number.isInteger(x) && x > 0) &&
        safeSd(v.data) &&
        safeSd([...v.data, ...v.extra]) &&
        (kind === 4 || new Set(v.data).size > 2) &&
        (kind !== 1 || rawSd(v.data) - (v.extra[1] - v.extra[0]) / 2 > 1),
    );
    const after = [...data, ...extra];
    return q(
      `The ${name} (${unit}) are ${list(data)}. A student wants to decrease the standard deviation. The student adds the values ${list(extra)}. The mean stays the same. Decide if this plan works. In each step, the values are the entire population. Divide by the number of values.`,
      [
        ["Sum of the squared deviations from the mean, before the change", squares(data)],
        ["Sum of the squared deviations from the mean, after the change", squares(after)],
        [`Standard deviation after the change (${unit}), ${HUNDREDTH}`, sd(after)],
        pick("Effect of the plan", EFFECTS, effect(rawSd(data), rawSd(after))),
      ],
      "Find how far each new value is from the mean. Compare this distance with the present standard deviation. Then calculate.",
    );
  },
);

/** Data with one value far from the others. */
const withOutlier = (
  key: number,
  n: number,
  high: boolean,
  good: (xs: number[], x: number) => boolean,
) =>
  until(
    key,
    (s) => {
      const core = usual(s, n - 1);
      const end = far(s, high);
      return { data: s.mix([...core, end]), core, end };
    },
    (v) => near(v.core) && new Set(v.core).size > 3 && good(v.data, v.end),
  );

const removeOutlier = rotate(
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 3);
    const { data, end } = withOutlier(
      35100 + i,
      5 + (i % 4),
      i % 2 === 0,
      (xs, x) => safeSd(xs) && safeSd(remove(xs, x)) && shortMean(xs) && shortMean(remove(xs, x)),
    );
    const after = remove(data, end);
    return q(
      `The ${name} (${unit}) are ${list(data)}. Jennifer says that you can decrease the standard deviation if you remove the outlier. Test her idea with these data. Find the outlier first. In each step, the values are the entire population. Divide by the number of values.`,
      [
        [`Outlier (${unit})`, end],
        [`Mean without the outlier (${unit})`, mean(after)],
        [`Standard deviation of all the data, ${HUNDREDTH}`, sd(data)],
        [`Standard deviation without the outlier, ${HUNDREDTH}`, sd(after)],
      ],
      `${SD_HINT} The mean changes when you remove a value, so calculate a new mean.`,
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 10);
    const [first, second] = at(PEOPLE, i);
    const kind = i % 4;
    const { data, one, two } = until(
      35130 + i,
      (s) => {
        const core = usual(s, 5 + (i % 3));
        const end = far(s, i % 8 < 4);
        const xs = s.mix([...core, end]);
        const m = mean(xs);
        const byCenter = [...xs].sort((a, b) => Math.abs(a - m) - Math.abs(b - m));
        // The two values nearest the mean raise the standard deviation when they go.
        const middle = kind === 3 ? byCenter.slice(0, 2) : [byCenter[0], byCenter[0]];
        if (kind === 2) {
          const ends = [far(s, true), far(s, false)];
          return { data: s.mix([...core, ...ends]), one: ends[0], two: ends[1] };
        }
        return {
          data: xs,
          one: kind === 0 ? end : middle[0],
          two: kind === 1 ? end : middle[1],
        };
      },
      (v) =>
        v.one !== v.two &&
        [v.data, remove(v.data, v.one), remove(v.data, v.two)].every(safeSd) &&
        Math.abs(sd(v.data) - sd(remove(v.data, v.one))) > 0.2 &&
        Math.abs(sd(v.data) - sd(remove(v.data, v.two))) > 0.2,
    );
    const now = sd(data);
    const works = [one, two].map((x) => sd(remove(data, x)) < now);
    const verdicts = [`Only ${first}`, `Only ${second}`, "The two students", "Neither student"];
    const verdict = works[0] ? (works[1] ? 2 : 0) : works[1] ? 1 : 3;
    return q(
      `The ${name} (${unit}) are ${list(data)}. Two students want to decrease the standard deviation. ${first} removes only the value ${one}. ${second} removes only the value ${two}. Test each plan. In each step, the values are the entire population. Divide by the number of values.`,
      [
        [`Standard deviation of all the data, ${HUNDREDTH}`, now],
        [`Standard deviation after the plan of ${first}, ${HUNDREDTH}`, sd(remove(data, one))],
        [`Standard deviation after the plan of ${second}, ${HUNDREDTH}`, sd(remove(data, two))],
        pick("Who decreases the standard deviation?", verdicts, verdicts[verdict]),
      ],
      "Compare each removed value with the mean. A removed value far from the mean had a large squared deviation. Calculate a new mean for each plan.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 6);
    const outer = i % 2 === 0;
    const { m, gaps } = until(
      35160 + i,
      (s) => ({ m: s.int(45, 65), gaps: [s.int(1, 3), s.int(4, 7), s.int(28, 38)] }),
      (v) =>
        [v.gaps, v.gaps.slice(1), v.gaps.slice(0, 2)].every((g) =>
          clear(Math.sqrt(total(g.map((x) => x * x)) / (g.length + (i % 3 === 0 ? 0.5 : 0)))),
        ),
    );
    const pair = outer ? gaps[2] : gaps[0];
    const sides = (g: number[]) => [
      ...g.flatMap((d) => [m - d, m + d]),
      ...(i % 3 === 0 ? [m] : []),
    ];
    const data = source(35190 + i).mix(sides(gaps));
    const after = sides(gaps.filter((d) => d !== pair));
    return q(
      `The ${name} (${unit}) are ${list(data)}. A student removes the two values ${m - pair} and ${m + pair}. Find the effect on the mean and on the standard deviation. In each step, the values are the entire population. Divide by the number of values.`,
      [
        [`Mean after the change (${unit})`, mean(after)],
        [`Standard deviation before the change, ${HUNDREDTH}`, sd(data)],
        [`Standard deviation after the change, ${HUNDREDTH}`, sd(after)],
        pick("Effect of the change", EFFECTS, effect(rawSd(data), rawSd(after))),
      ],
      "Find the distance of the two removed values from the mean. Are they the extreme values or the values near the center?",
    );
  },
);

/** All samples of the given size. A person cannot be in a sample two times. */
const samplesOf = (xs: readonly number[], size: number): number[][] =>
  size === 0
    ? [[]]
    : xs.flatMap((x, j) => samplesOf(xs.slice(j + 1), size - 1).map((rest) => [x, ...rest]));
const OFTEN = ["Always true", "Sometimes true", "Never true"];
const judge = (results: boolean[]) =>
  OFTEN[results.every(Boolean) ? 0 : results.some(Boolean) ? 1 : 2];
const allPairs = <T>(xs: readonly T[], test: (a: T, b: T) => boolean) =>
  xs.flatMap((a) => xs.map((b) => test(a, b)));
const PAIRS = [
  "The means are equal and the standard deviations are equal",
  "The means are equal and the standard deviations are different",
  "The means are different and the standard deviations are equal",
  "The means are different and the standard deviations are different",
];

/** Correct answers of the three statements, as indexes of OFTEN. */
const FREQUENCIES = [
  [1, 0, 1],
  [2, 2, 1],
  [0, 1, 2],
  [1, 2, 0],
  [2, 1, 0],
  [0, 1, 1],
];
const sampleVariation = rotate(
  (i) => {
    const [name, unit] = at(CONTEXTS, i);
    const kind = i % 4;
    const n = 4 + (i % 2);
    const [a, b] = until(
      35200 + i,
      (s) => {
        const x = centered(s, n);
        const m = mean(x);
        if (kind === 0) return [x, s.mix(x.map((v) => 2 * m - v))];
        if (kind === 2) return [x, s.mix(x.map((v) => v + 3 + (i % 5)))];
        return [x, centered(s, n).map((v) => (kind === 1 ? v : v + 1))];
      },
      ([x, y]) =>
        wholeMean(x) &&
        wholeMean(y) &&
        safeSd(x) &&
        safeSd(y) &&
        Math.min(...y) > 2 &&
        sorted(x).join() !== sorted(y).join() &&
        (mean(x) === mean(y)) === kind < 2 &&
        (kind % 2 === 0 ? squares(x) === squares(y) : Math.abs(sd(x) - sd(y)) > 0.2),
    );
    return q(
      `A school takes two random samples of ${n} from the same large population. The ${name} (${unit}) are ${list(a)} in sample 1 and ${list(b)} in sample 2. A student says: "Two random samples from one population always have the same mean and the same standard deviation." Test this statement with the two samples. For each standard deviation, divide by the number of values, ${n}.`,
      [
        [`Mean of sample 1 (${unit})`, mean(a)],
        [`Mean of sample 2 (${unit})`, mean(b)],
        [`Standard deviation of sample 1, ${HUNDREDTH}`, sd(a)],
        [`Standard deviation of sample 2, ${HUNDREDTH}`, sd(b)],
        pick("Result for these two samples", PAIRS, PAIRS[kind]),
      ],
      `${SD_HINT} Do this for each sample.`,
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 5);
    const { data, chosen } = until(
      35240 + i,
      (s) => {
        const base = s.int(2, 20) * 2;
        const xs =
          i % 5 === 4
            ? Array<number>(5).fill(base)
            : sorted(Array.from({ length: 5 }, () => base + 2 * s.int(0, 8)));
        const groups = samplesOf(xs, 2);
        const m = mean(xs);
        const low = (xs[0] + xs[1]) / 2;
        const high = (xs[3] + xs[4]) / 2;
        const middle = xs[2];
        const claims: [string, string][] = [
          [
            "The two samples have the same mean.",
            judge(allPairs(groups, (a, b) => mean(a) === mean(b))),
          ],
          [
            "The two samples have the same standard deviation.",
            judge(allPairs(groups, (a, b) => range(a) === range(b))),
          ],
          [
            "The two samples have different means.",
            judge(allPairs(groups, (a, b) => mean(a) !== mean(b))),
          ],
          [
            `The mean of sample 1 is equal to the population mean, ${show(m)}.`,
            judge(groups.map((a) => Math.abs(mean(a) - m) < 1e-9)),
          ],
          [
            `The mean of sample 1 is greater than ${show(high)}.`,
            judge(groups.map((a) => mean(a) > high)),
          ],
          [
            `The mean of sample 1 is at least ${show(low)}.`,
            judge(groups.map((a) => mean(a) >= low)),
          ],
          [
            `The mean of sample 1 is at most ${show(high)}.`,
            judge(groups.map((a) => mean(a) <= high)),
          ],
          [
            `The mean of sample 1 is less than ${show(low)}.`,
            judge(groups.map((a) => mean(a) < low)),
          ],
          [
            `The mean of sample 1 is at least ${show(middle)}.`,
            judge(groups.map((a) => mean(a) >= middle)),
          ],
          [
            `The mean of sample 1 is at most ${show(middle)}.`,
            judge(groups.map((a) => mean(a) <= middle)),
          ],
          [
            `The mean of sample 1 is less than ${show(middle)}.`,
            judge(groups.map((a) => mean(a) < middle)),
          ],
          ["The standard deviation of sample 1 is 0.", judge(groups.map((a) => range(a) === 0))],
        ];
        return { data: xs, chosen: s.mix(claims).slice(0, 3) };
      },
      (v) =>
        (i % 5 === 4 || new Set(v.data).size > 3) &&
        (i % 5 === 4
          ? new Set(v.chosen.map(([, key]) => key)).size > 1
          : v.chosen.every(([, key], k) => key === OFTEN[at(FREQUENCIES, i)[k]])) &&
        v.chosen.some(([text]) => text.startsWith("The two samples")),
    );
    return q(
      `A small population has five ${name} (${unit}): ${list(data)}. A computer takes a random sample of two of the five values. It puts them back and takes a second random sample of two. Decide how often each statement is true. ${chosen.map(([text], k) => `(${k + 1}) ${text}`).join(" ")}`,
      chosen.map(([, key], k) => pick(`Statement ${k + 1}`, OFTEN, key)),
      "List some of the possible samples of two values and find their means. Find one sample that makes the statement true. Then try to find one that makes it false.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 9);
    const size = 4 + (i % 3);
    const { m, means, raw } = until(
      35280 + i,
      (s) => {
        const center = s.int(300, 700) / 10;
        const x = centered(s, size, 12);
        const move = Math.round(center - mean(x)) + s.int(-4, 4);
        return {
          m: center,
          means: [0, 1, 2].map(() => round(center + s.int(-60, 60) / 10, 1)),
          raw: x.map((v) => v + move),
        };
      },
      (v) => {
        const all = [...v.means, mean(v.raw)];
        const gaps = sorted(all.map((x) => Math.abs(x - v.m)));
        return (
          shortMean(v.raw) &&
          new Set(all).size === 4 &&
          gaps[1] - gaps[0] > 0.35 &&
          safeSd(v.raw) &&
          (range(all) !== range(v.means)) === (i % 2 === 0) &&
          all.map((x) => Math.abs(x - v.m)).indexOf(gaps[0]) === (i * 3 + 1) % 4
        );
      },
    );
    const all = [...means, mean(raw)];
    const gaps = all.map((x) => Math.abs(x - m));
    return q(
      `The population mean of the ${name} is ${show(m)} ${unit}. Four students each take a random sample of ${size} from this population. The means of samples 1, 2 and 3 are ${list(means)}. The values in sample 4 are ${list(raw)}. Show how the statistics change from sample to sample. For the standard deviation, divide by the number of values, ${size}.`,
      [
        [`Mean of sample 4 (${unit})`, mean(raw)],
        [`Standard deviation of sample 4, ${HUNDREDTH}`, sd(raw)],
        ["Greatest difference between two of the four sample means", range(all)],
        [
          "Number of the sample with the mean closest to the population mean (1, 2, 3 or 4)",
          gaps.indexOf(Math.min(...gaps)) + 1,
        ],
      ],
      "Calculate the mean of sample 4 first. Then compare the four sample means with each other and with the population mean.",
    );
  },
);

// ---------- 358 and 362: distribution shapes ----------

const SHAPES = ["Approximately symmetric", "Skewed left", "Skewed right"];
/** Five frequencies. kind is an index of SHAPES. kind 3 has two peaks at the ends. */
const bars = (s: Source, kind: number): number[] => {
  if (kind === 0 || kind === 3) {
    const a = s.int(1, 4);
    const b = a + s.int(2, 5);
    const c = b + s.int(3, 8);
    return kind ? [c, b, a, b, c] : [a, b, c, b, a];
  }
  const e = s.int(1, 2);
  const d = e + s.int(0, 2);
  const c = d + s.int(1, 3);
  const b = c + s.int(3, 6);
  const right = s.int(0, 1) ? [b + s.int(3, 9), b, c, d, e] : [c + 1, b + 3, c, d, e];
  return kind === 2 ? right : right.reverse();
};
const PAIR_OPTIONS = [
  "Mean and standard deviation",
  "Median and interquartile range",
  "Mean and interquartile range",
  "Median and standard deviation",
];
const interval = (a: number, b: number) => `${a} to less than ${b}`;
/** The symmetric shape comes in each second question, so the two pairs of measures are equally frequent. */
const kindOf = (i: number) => [0, 2, 0, 1][i % 4];

const shapeMeasures = rotate(
  (i) => {
    const [name, unit] = at(CONTEXTS, i);
    const kind = kindOf(i);
    const s = source(35300 + i);
    const f = bars(s, kind);
    const width = at([5, 10, 4, 20], i);
    const start = width * s.int(1, 3);
    return q(
      `A histogram of the ${name} (${unit}) has five intervals of equal width. The first interval is ${interval(start, start + width)}. From low to high, the frequencies are ${list(f)}. Describe the shape. Then choose the measures of center and spread that fit this shape.`,
      [
        ["Number of values in the two lowest intervals", f[0] + f[1]],
        ["Number of values in the two highest intervals", f[3] + f[4]],
        pick("Shape", SHAPES, SHAPES[kind]),
        pick("Best measures of center and spread", PAIR_OPTIONS, PAIR_OPTIONS[kind ? 1 : 0]),
      ],
      "Compare the two sides of the histogram. Ask if a long tail pulls some measures away from most of the data.",
      {
        kind: "histogram",
        points: f.map((n, j) => [j + 1, n]),
        description: `A histogram with bars 1 to 5. The heights of the bars, from left to right, are ${list(f)}.`,
      },
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 4);
    const kind = kindOf(i + 1);
    const { f, start, data } = until(
      35340 + i,
      (s) => {
        const heights = bars(s, kind);
        const low = 10 * s.int(1, 3);
        return {
          f: heights,
          start: low,
          data: heights.flatMap((n, j) =>
            Array.from({ length: n }, () => low + 10 * j + s.int(0, 9)),
          ),
        };
      },
      (v) => {
        const gap = mean(v.data) - median(v.data);
        const m = mean(v.data);
        return (
          clear(m / 10) &&
          clear(rawSd(v.data) / 10) &&
          Math.abs(rawSd(v.data) - iqr(v.data)) > 1 &&
          (kind === 0
            ? Math.abs(gap) > 0.2 && Math.abs(gap) < 1.2
            : kind === 2
              ? gap > 1.5
              : gap < -1.5)
        );
      },
    );
    const [q1, q3] = quartiles(data);
    const [m, spread] = [round(mean(data), 1), round(rawSd(data), 1)];
    return q(
      `A histogram of the ${name} (${unit}) has five intervals of width 10. The first interval is ${interval(start, start + 10)}. From low to high, the frequencies are ${list(f)}. A calculator gives these statistics: mean ${show(m)}, standard deviation ${show(spread)}, first quartile ${show(q1)}, median ${show(median(data))}, third quartile ${show(q3)}. Describe the center and the spread with the measures that fit the shape.`,
      [
        pick("Shape", SHAPES, SHAPES[kind]),
        [`Value of the best measure of center (${unit})`, kind ? median(data) : m],
        [`Value of the best measure of spread (${unit})`, kind ? iqr(data) : spread],
      ],
      "Find the shape first. Then ask which measures a long tail can move. You must calculate one of the measures of spread from the quartiles.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 8);
    const kind = kindOf(i + 2);
    const data = until(
      35380 + i,
      (s) => {
        const base = s.int(20, 60);
        if (kind === 0) {
          const g = [s.int(1, 2), s.int(2, 4), s.int(4, 7), s.int(8, 12)];
          return sorted([base, base, ...g.flatMap((d) => [base - d, base + d])]);
        }
        const steps = [0, 1, 1, 2, 3, s.int(4, 5), s.int(6, 8), s.int(10, 14), s.int(18, 26)];
        const extra = i % 3 === 0 ? [s.int(1, 3)] : [];
        return sorted([...steps, ...extra].map((d) => (kind === 2 ? base + d : base + 30 - d)));
      },
      (xs) => safeSd(xs) && iqr(xs) > 0,
    );
    return q(
      `The ${name} (${unit}) in order are ${list(data)}. Draw a histogram or a dot plot on paper. Describe the shape. Then calculate the measure of center and the measure of spread that fit this shape. ${HALVES} If you need a standard deviation, divide by the number of values.`,
      [
        pick("Shape", SHAPES, SHAPES[kind]),
        [`Value of the best measure of center (${unit})`, kind ? median(data) : mean(data)],
        [
          `Value of the best measure of spread (${unit}). If necessary, round to the nearest hundredth`,
          kind ? iqr(data) : sd(data),
        ],
      ],
      "Is there a long tail on one side of the main group? If yes, use measures that the tail does not pull.",
    );
  },
);

const EXAMPLES: string[][] = [
  [
    "Heights of the women in a large city. Most are near the average, and very tall and very short women are equally rare",
    "Masses of cereal boxes from one machine. Most are near the label mass, and errors above and below it are equally common",
    "Sums of two number cubes in 500 rolls. The sum 7 is the most common, and 2 and 12 are equally rare",
    "Lengths of bolts from one factory. Small errors are common, and long and short bolts are equally rare",
    "Numbers of heads in 20 tosses of a fair coin, for many trials. The number 10 is the most common",
    "Arrival times of a bus. Most are near the plan, and early and late arrivals are equally common",
    "Body temperatures of healthy adults. Most are near the average, with equal numbers above and below it",
  ],
  [
    "Scores on an easy test. Most students score above 90 points, and a few score below 50 points",
    "Ages at retirement. Most people stop work at 60 to 67 years, and a few stop at 35 years",
    "Tickets sold for a popular show. Most evenings are almost full, and a few evenings have many empty seats",
    "Battery charge of phones in the morning. Most are almost full, and a few are almost empty",
    "Days that students attend in a school year. Most attend almost all days, and a few miss 60 days",
    "Ratings of a good product from 1 to 5 stars. Most people give 5 stars, and a few give 1 star",
    "Ages of the people in a home for older persons. Most are above 80 years, and a few are 50 years",
    "Parts of the homework that students complete. Most complete almost all of it, and a few complete little",
  ],
  [
    "Prices of the homes in a city. Most cost a similar amount, and a few cost ten times as much",
    "Waiting times at a clinic. Most people wait 5 to 10 minutes, and a few wait for hours",
    "Numbers of plays of songs. Most songs have few plays, and a few songs have millions",
    "Yearly incomes. Most people earn a similar amount, and a few people earn much more",
    "Lengths of phone calls. Most calls are short, and a few calls last for hours",
    "Numbers of people in towns. Most towns are small, and a few are very large",
    "Repair costs for bicycles. Most repairs are cheap, and a few are very expensive",
    "Goals of each player in a season. Most players have 0 to 3 goals, and a few have more than 25",
    "Numbers of books that people read in a year. Most read 1 to 5 books, and a few read more than 80",
  ],
];
const DESCRIPTIONS = [
  "Most values are near the center. Low and high values are equally rare",
  "Most values are high. A few values are much lower",
  "Most values are low. A few values are much higher",
];
const SYMMETRIC_CONTEXTS = [
  "heights of the plants (centimeters)",
  "masses of the cereal boxes (grams)",
  "lengths of the bolts (millimeters)",
  "arrival times of the bus (minutes after 8:00)",
  "numbers of heads in 100 tosses of a coin (heads)",
];

const createExample = rotate(
  (i) => {
    // Four examples: one shape comes two times. The order changes with i.
    const kinds = [0, 1, 2].map((k) => [((i % 2 ? 2 - k : k) + i) % 3, 0]);
    kinds.splice(i % 4, 0, [Math.floor(i / 3) % 3, 3]);
    const texts = kinds.map(([kind, next]) =>
      at(EXAMPLES[kind], i * (kind + 1) + kind + Math.floor(i / 7) + next),
    );
    return q(
      `You need real-world examples for three distribution shapes. ${texts.map((x, k) => `Example ${k + 1}: ${x}.`).join(" ")} Select the shape that each example has. One shape comes two times.`,
      kinds.map(([kind], k) => pick(`Shape of example ${k + 1}`, SHAPES, SHAPES[kind])),
      "Imagine a histogram of each example. Where are most of the values? On which side are the rare values?",
    );
  },
  (i) => {
    const s = source(35420 + i);
    const n = 5 + (i % 3);
    const half = [s.int(1, 4)];
    while (half.length < Math.ceil(n / 2)) half.push(half[half.length - 1] + s.int(2, 7));
    const f = [...half, ...[...half].reverse().slice(n % 2)];
    const known = half.length - 1;
    const missing = f.map((x, k) => ({ x, k })).slice(known);
    return q(
      `You make an example of symmetric real-world data: ${at(SYMMETRIC_CONTEXTS, i)}. The histogram has ${n} intervals of equal width. You want ${total(f)} values in total. The first ${known === 1 ? "frequency is" : `${known} frequencies are`} ${list(f.slice(0, known))}, from low to high. Find the other frequencies so that the histogram is exactly symmetric.`,
      missing.map(({ x, k }): Field => [`Frequency of interval ${k + 1}`, x]),
      "A symmetric histogram has equal bars at equal distances from the center. Use the total to find the bar or bars at the center.",
    );
  },
  (i) => {
    const { m, d } = until(
      35440 + i,
      (s) => ({
        m: (i + 2) % 5 === 4 ? 50 : s.int(40, 80),
        d: s.mix([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]).slice(0, 3),
      }),
      (v) => Math.max(...v.d) > 7,
    );
    const g = sorted(d);
    const middle = i % 2 === 0;
    const fromEnds = i % 3 === 0;
    const known = fromEnds
      ? [m - g[2], m - g[1], m - g[0], m + g[2]]
      : [m - g[2], m - g[1], m - g[0]];
    return q(
      `You make an example of symmetric data: ${at(SYMMETRIC_CONTEXTS, i + 2)}. The set has ${middle ? 7 : 6} different values. ${fromEnds ? `Four of the values are ${list(known)}. The least value is ${known[0]} and the greatest value is ${known[3]}.` : `The three least values are ${list(known)}. The center of symmetry is ${m}.`}${middle ? " One value is exactly at the center." : ""} Find ${fromEnds ? "the center and " : ""}the missing values that make the set exactly symmetric.`,
      [
        ...(fromEnds
          ? [["Center of symmetry", m] as Field]
          : [["Greatest value", m + g[2]] as Field]),
        ["Value that matches " + (m - g[1]), m + g[1]],
        ["Value that matches " + (m - g[0]), m + g[0]],
      ],
      "Each value below the center has a partner at the same distance above the center.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 3);
    const kind = (i * 2 + 1) % 3;
    const s = source(35460 + i);
    const options = [0, 1, 2, 3].map((k) => list(bars(s, k)));
    const high = 20 + s.int(1, 30);
    return q(
      `You must make a data example with this shape: ${SHAPES[kind].toLowerCase()}. You use the ${name} (${unit}) of a group. Your histogram has five intervals of equal width, from ${high} to ${high + 50}. Select the frequencies, from low to high, that give this shape. Then select the description that fits your example.`,
      [
        pick("Frequencies from low to high", options, options[kind]),
        pick("Description of the example", DESCRIPTIONS, DESCRIPTIONS[kind]),
      ],
      "Sketch the bars for each list. The name of a skew tells the side of the long tail.",
    );
  },
);

// ---------- 363 and 368: bimodal distributions ----------

/** Positions of the peaks. Equal bars next to each other are one peak. */
const peaks = (f: readonly number[]) => {
  const flat = f.map((n, j) => ({ n, j })).filter(({ n, j }) => j === 0 || n !== f[j - 1]);
  return flat
    .filter(({ n }, k) => (flat[k - 1]?.n ?? -1) < n && (flat[k + 1]?.n ?? -1) < n)
    .map(({ j }) => j);
};
const clearPeaks = (f: readonly number[], count: number) => {
  const p = peaks(f);
  return (
    p.length === count &&
    f.every((n, j) => j === 0 || n !== f[j - 1]) &&
    p.every(
      (a, k) => k === 0 || Math.min(...f.slice(p[k - 1], a + 1)) <= Math.min(f[a], f[p[k - 1]]) - 4,
    )
  );
};
const heights = (
  key: number,
  length: number,
  count: number,
  extra: (f: number[]) => boolean = () => true,
) =>
  until(
    key,
    (s) => Array.from({ length }, () => s.int(1, 14)),
    (f) => clearPeaks(f, count) && f[0] <= 6 && f[length - 1] <= 6 && extra(f),
  );
const TYPES = ["One peak (unimodal)", "Two peaks (bimodal)", "Three peaks (multimodal)"];
const RIGHT_DEFINITIONS = [
  "A distribution with two clear peaks",
  "A distribution with two groups of frequent values and fewer values between the groups",
  "A distribution with a histogram that has two high parts and a low part between them",
  "A distribution with frequencies that go up, down, up again and down again",
];
const WRONG_DEFINITIONS = [
  "A distribution with only two different values",
  "A distribution with a mean and a median that are not equal",
  "A distribution with one long tail",
  "A distribution with two outliers",
  "A distribution with the same shape on the two sides of its center",
  "A distribution with two empty intervals",
  "A distribution with one peak that is two times as high as the other bars",
  "A distribution that shows two variables",
  "A distribution with equal frequencies in all intervals",
];

const bimodal = rotate(
  (i) => {
    const [name, unit] = at(CONTEXTS, i);
    const count = [2, 1, 2, 3][i % 4];
    const f = heights(
      35500 + i,
      7,
      count,
      (x) => count !== 2 || i % 8 > 3 || x[peaks(x)[0]] !== x[peaks(x)[1]],
    );
    const s = source(35520 + i);
    const width = at([5, 10, 2, 4], i);
    const start = width * s.int(1, 6);
    const p = peaks(f);
    return q(
      `A histogram of the ${name} (${unit}) has seven intervals of width ${width}. The first interval is ${interval(start, start + width)}. From low to high, the frequencies are ${list(f)}. A peak is a bar that is higher than each bar next to it. Use the peaks to decide if the distribution is bimodal.`,
      [
        ["Number of peaks", count],
        [
          `Lower end of the interval with the first peak from the left (${unit})`,
          start + p[0] * width,
        ],
        [
          `Lower end of the interval with the last peak from the left (${unit}). If there is one peak, enter the same number`,
          start + p[p.length - 1] * width,
        ],
        pick("Type of the distribution", TYPES, TYPES[count - 1]),
      ],
      "Go from left to right. Mark each bar where the frequencies stop going up and start going down. The peaks can have different heights.",
      {
        kind: "histogram",
        points: f.map((n, j) => [j + 1, n]),
        description: `A histogram with bars 1 to 7. The heights of the bars, from left to right, are ${list(f)}.`,
      },
    );
  },
  (i) => {
    const s = source(35540 + i);
    const right = at(RIGHT_DEFINITIONS, i);
    const wrong = s.mix(WRONG_DEFINITIONS).slice(0, 3);
    const two = heights(35560 + i, 6, 2);
    const place = (i * 2 + 1) % 3;
    const others = [heights(35580 + i, 6, 1), bars(s, 1 + (i % 2))];
    others[1] =
      sorted(others[1]).join() === others[1].join() ? [1, ...others[1]] : [...others[1], 1];
    const sets = [0, 1, 2].map((k) => (k === place ? two : others[k > place ? k - 1 : k]));
    const names = ["Data set A", "Data set B", "Data set C"];
    const [first, last] = peaks(two);
    return q(
      `You find four definitions of a bimodal distribution on websites. Only one is correct. You also have the frequencies of three histograms, from low to high. ${sets.map((f, k) => `${names[k]}: ${list(f)}.`).join(" ")} Select the correct definition. Then use it to find the bimodal data set.`,
      [
        pick("Correct definition of a bimodal distribution", [right, ...wrong], right),
        pick("Bimodal data set", names, names[place]),
        [
          "Lowest frequency between the two peaks of the bimodal data set",
          Math.min(...two.slice(first, last + 1)),
        ],
      ],
      "The first part of the word means two. The second part comes from mode, the most frequent value or part. Sketch the bars of each data set.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 6);
    const kind = i % 4;
    const s = source(35600 + i);
    const start = s.int(4, 40);
    const modes = (x: readonly number[]) => x.filter((n) => n === Math.max(...x)).length;
    // 0: two peaks with different heights, 1: two equal bars together, 2: two equal peaks, 3: one mode, one peak.
    const f =
      kind === 1
        ? until(
            35620 + i,
            (r) => {
              const top = r.int(8, 13);
              const a = r.int(4, top - 2);
              const b = r.int(3, top - 2);
              return [r.int(1, a - 1), a, top, top, b, r.int(1, b - 1), 0].slice(0, 6 + (i % 2));
            },
            (x) => peaks(x).length === 1 && x[x.length - 1] < x[x.length - 2],
          )
        : heights(35640 + i, 7, kind === 3 ? 1 : 2, (x) => modes(x) === (kind === 2 ? 2 : 1));
    const shown = f.map((n) => n || 1);
    const answer = ["Only source 2", "Only source 1", "The two sources", "Neither source"];
    return q(
      `You read two definitions. Source 1: "Data are bimodal if exactly two values have the greatest frequency." Source 2: "A distribution is bimodal if its graph has two separate peaks. The peaks can have different heights." The ${name} (${unit}) have these frequencies: ${shown.map((n, j) => `${start + j} (${n} ${n === 1 ? "time" : "times"})`).join(", ")}. Two equal high bars that are next to each other make one peak. Compare the definitions for these data.`,
      [
        ["Number of values with the greatest frequency", modes(shown)],
        ["Number of separate peaks in the graph", peaks(shown).length],
        pick("Source that calls these data bimodal", answer, answer[kind]),
      ],
      "For source 1, find the greatest frequency and count the values that have it. For source 2, sketch the bars and look at the shape.",
    );
  },
);

const GROUPS: [string, string, string, string][] = [
  ["finishing times of the runners and the walkers", "minutes", "runners", "walkers"],
  ["masses of the small dogs and the large dogs", "kilograms", "small dogs", "large dogs"],
  [
    "prices of the student tickets and the full tickets",
    "dollars",
    "student tickets",
    "full tickets",
  ],
  ["speeds of the bicycles and the cars", "miles per hour", "bicycles", "cars"],
  ["temperatures in the cold room and in the greenhouse", "°F", "cold room", "greenhouse"],
  ["lengths of the short films and the long films", "minutes", "short films", "long films"],
  ["heights of the flowers and the bushes", "centimeters", "flowers", "bushes"],
];
const DESCRIBE = [
  "One center and one spread for all the values",
  "A center and a spread for each of the two groups",
  "A center and a spread for each of the three groups",
  "The mean of all the values and no measure of spread",
];
const POSITIONS = [
  "Inside the interval of the low group",
  "Inside the interval of the high group",
  "Between the two groups, where there are no values",
];

const bimodalMeasures = rotate(
  (i) => {
    const [name, unit, low, high] = at(GROUPS, i);
    const [n1, n2] = at(
      [
        [4, 4],
        [5, 3],
        [4, 6],
        [3, 5],
        [5, 5],
      ],
      i,
    );
    const { a, b, all } = until(
      35700 + i,
      (s) => {
        const start = s.int(8, 20);
        const x = Array.from({ length: n1 }, () => start + s.int(0, 9));
        const y = Array.from({ length: n2 }, () => start + s.int(38, 52));
        return { a: x, b: y, all: s.mix([...x, ...y]) };
      },
      (v) =>
        [v.a, v.b, v.all].every(shortMean) &&
        range(v.a) > 2 &&
        range(v.b) > 2 &&
        range(v.a) !== range(v.b),
    );
    return q(
      `These are the ${name} (${unit}): ${list(all)}. The data have two separate groups, so the distribution is bimodal. Low group: ${low}. High group: ${high}. Describe each group with its mean and its range. Also find the mean of all the values.`,
      [
        [`Mean of the low group (${unit})`, mean(a)],
        [`Range of the low group (${unit})`, range(a)],
        [`Mean of the high group (${unit})`, mean(b)],
        [`Range of the high group (${unit})`, range(b)],
        [`Mean of all the values (${unit})`, mean(all)],
      ],
      "Put the values in order. Find the large space between the two groups. Then work with each group alone.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 2);
    const count = 1 + ((i * 2 + 1) % 3);
    const s = source(35730 + i);
    // Each group has three or two intervals. An empty interval separates two groups.
    const groups = Array.from({ length: count }, (_, k) => {
      const top = s.int(7, 14);
      const [left, right] = [s.int(1, top - 3), s.int(1, top - 3)];
      return count === 3 && k % 2
        ? [left, top]
        : count === 1
          ? [left, top, right, 1]
          : [left, top, right];
    });
    if (count === 1) groups[0][2] = Math.max(groups[0][2], 2);
    const f = groups.flatMap((x, k) => (k ? [0, ...x] : x));
    return q(
      `A histogram of the ${name} (${unit}) has intervals of equal width. From low to high, the frequencies are ${list(f)}. If there is an empty interval, it separates two groups. Decide how to describe the center and the spread.`,
      [
        ["Number of separate groups", count],
        [
          "Number of values in the group with the greatest values. If there is one group, count all values",
          total(groups[count - 1]),
        ],
        pick("Best description of center and spread", DESCRIBE, DESCRIBE[count - 1]),
      ],
      "Sketch the bars. A measure of center must be near many values. Think about where the mean of all the values is when there is more than one group.",
    );
  },
  (i) => {
    const [name, unit, low, high] = at(GROUPS, i + 3);
    const kind = i % 3;
    const v = until(
      35760 + i,
      (s) => {
        const [n1, n2] =
          kind === 0
            ? [s.int(30, 48), s.int(2, 6)]
            : kind === 1
              ? [s.int(2, 6), s.int(30, 48)]
              : [s.int(10, 30), s.int(10, 30)];
        const [m1, m2] = [s.int(14, 24), s.int(56, 75)];
        const [r1, r2] = [s.int(5, 9), s.int(6, 12)];
        return { n1, n2, m1, m2, r1, r2, m: (n1 * m1 + n2 * m2) / (n1 + n2) };
      },
      (x) =>
        Math.abs(x.m * 10 - Math.round(x.m * 10)) < 1e-9 &&
        (kind === 0
          ? x.m < x.m1 + x.r1 - 1
          : kind === 1
            ? x.m > x.m2 - x.r2 + 1
            : x.m > x.m1 + x.r1 + 4 && x.m < x.m2 - x.r2 - 4),
    );
    return q(
      `A bimodal data set shows the ${name} (${unit}). The low group (${low}) has ${v.n1} values from ${v.m1 - v.r1} to ${v.m1 + v.r1} with a mean of ${v.m1}. The high group (${high}) has ${v.n2} values from ${v.m2 - v.r2} to ${v.m2 + v.r2} with a mean of ${v.m2}. Find the mean of all the values. Then decide if it describes one of the groups.`,
      [
        [`Mean of all the values (${unit})`, round(v.m, 1)],
        [`Range of all the values (${unit})`, v.m2 + v.r2 - v.m1 + v.r1],
        pick("Position of the mean of all the values", POSITIONS, POSITIONS[kind]),
        [`Distance between the centers (means) of the two groups (${unit})`, v.m2 - v.m1],
      ],
      "To find the sum of a group, multiply its mean by its number of values. Add the two sums. Then divide by the total number of values.",
    );
  },
);

// ---------- 364 and 372: extreme values ----------

/** [measure, things, unit] */
const EVENTS: [string, string, string][] = [
  ["lengths", "online streams", "days"],
  ["lengths", "phone calls", "minutes"],
  ["durations", "bus trips", "minutes"],
  ["lengths", "fish", "centimeters"],
  ["masses", "dogs", "kilograms"],
  ["prices", "jackets", "dollars"],
  ["heights", "plants", "centimeters"],
  ["durations", "movies", "minutes"],
  ["weights", "boxes", "pounds"],
  ["heights", "towers", "feet"],
];
const SIDES = ["On the left", "On the right", "In the center"];
type Part = { low: number; high: number; ends: number[]; n: number };
/** kind 0: extreme values on the two sides, 1: low extreme values, 2: high extreme values. */
const partial = (key: number, kind: number): Part => {
  const s = source(key);
  const low = s.int(48, 62);
  const high = low + s.int(4, 12);
  const gap = s.int(26, 40);
  const k = s.int(2, 3);
  const ends =
    kind === 0
      ? [low - gap, high + gap]
      : Array<number>(k).fill(kind === 1 ? low - gap : high + gap);
  return { low, high, ends, n: s.int(14, 40) };
};
const COUNT = ["zero", "one", "two", "three"];
const partText = (p: Part, i: number, kind: number, halves = true) => {
  const [measure, things, unit] = at(EVENTS, i);
  const k = p.ends.length;
  return `You know only a part of the information about the ${measure} of ${p.n} ${things}, in ${unit}. Most of the values are from ${p.low} to ${p.high}${halves ? ", with equal numbers in the low half and the high half of this interval" : ""}. Only ${COUNT[k]} values are not in this interval. ${kind ? `Each of them is ${p.ends[0]}.` : `One is ${p.ends[0]} and one is ${p.ends[1]}.`}`;
};

const partialInformation = rotate(
  (i) => {
    const kind = (i + 2) % 3;
    const p = partial(35800 + i, kind);
    return q(
      `${partText(p, i, kind)} Describe the distribution.`,
      [
        ["Number of values in the main group", p.n - p.ends.length],
        [
          "Width of the empty space between the main group and the nearest extreme value",
          kind === 1 ? p.low - p.ends[0] : p.ends[p.ends.length - 1] - p.high,
        ],
        pick("Position of the main group in the graph", SIDES, SIDES[[2, 1, 0][kind]]),
        pick("Shape", SHAPES, SHAPES[kind]),
      ],
      "Draw a number line. Mark the interval of the main group and then the extreme values. Look for the side with the long tail.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 3);
    const kind = i % 3;
    const s = source(35830 + i);
    const [a, b] = [s.int(3, 6), s.int(9, 16)];
    const rest = s.int(2, 4);
    const w = at([10, 5, 4], i);
    const start = w * s.int(8, 11);
    const ranges = [0, 1, 2].map((k) => interval(start + k * w, start + (k + 1) * w));
    const f = kind === 0 ? [a, b, a] : kind === 1 ? [a, b - 1, b] : [b, b - 1, a];
    const n = total(f) + (kind === 0 ? 2 * rest : rest);
    const lowEnd = start - w * s.int(3, 6);
    const highEnd = 2 * start + 3 * w - lowEnd;
    const where =
      kind === 0
        ? `Half of the other values are exactly ${lowEnd}. The other half are exactly ${highEnd}.`
        : `All the other values are exactly ${kind === 1 ? lowEnd : highEnd}.`;
    return q(
      `A part of a frequency table shows ${name} (${unit}). ${ranges.map((r, k) => `${r}: ${f[k]} values`).join("; ")}. There are ${n} values in total. ${where} Describe the complete distribution.`,
      [
        ["Number of values that are not in the three intervals", n - total(f)],
        [
          `${kind === 2 ? "Greatest" : "Least"} value in the data (${unit})`,
          kind === 2 ? highEnd : lowEnd,
        ],
        pick("Position of the three intervals in the graph", SIDES, SIDES[[2, 1, 0][kind]]),
        pick("Shape", SHAPES, SHAPES[kind]),
      ],
      "Add the known frequencies and compare the sum with the total. Then draw the bars and the other values on one number line.",
    );
  },
  (i) => {
    const kind = (i * 2 + 1) % 3;
    const p = partial(35860 + i, kind);
    const [large, small] =
      kind === 0
        ? [p.ends[1] - p.ends[0], p.ends[1] - p.ends[0]]
        : kind === 1
          ? [p.high - p.ends[0], p.low - p.ends[0]]
          : [p.ends[0] - p.low, p.ends[0] - p.high];
    return q(
      `${partText(p, i + 5, kind, kind === 0)} The separate values in the main group are not known. Find what you can say about the range and the shape. If only one range is possible, enter the same number two times.`,
      [
        ["Greatest possible range of all the values", large],
        ["Least possible range of all the values", small],
        ["Greatest possible range of the main group alone", p.high - p.low],
        pick("Shape", SHAPES, SHAPES[kind]),
      ],
      "The range is the greatest value minus the least value. The values of the main group can be at any place in their interval. Try the two ends.",
    );
  },
);

const DIRECTIONS = ["It increases", "It decreases", "It stays about the same"];
const removeExtremes = rotate(
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 1);
    const high = i % 2 === 0;
    const k = 1 + (i % 2) + (i % 3 === 0 ? 1 : 0);
    const { data, core, ends } = until(
      35900 + i,
      (s) => {
        const xs = usual(s, 5 + (i % 4));
        const e = Array.from({ length: Math.min(k, 2) }, () => far(s, high));
        return { data: s.mix([...xs, ...e]), core: xs, ends: e };
      },
      (v) =>
        fits(v.core) &&
        shortMean(v.core) &&
        shortMean(v.data) &&
        new Set(v.ends).size === v.ends.length,
    );
    return q(
      `The ${name} (${unit}) are ${list(data)}. ${ends.length === 1 ? `The extreme value ${ends[0]} is` : `The extreme values ${list(sorted(ends)).replace(", ", " and ")} are`} removed. Find how the center and the spread of the distribution change.`,
      [
        [`Mean before the change (${unit})`, mean(data)],
        [`Mean after the change (${unit})`, mean(core)],
        [`Median before the change (${unit})`, median(data)],
        [`Median after the change (${unit})`, median(core)],
        [`Range after the change (${unit})`, range(core)],
      ],
      "Make a new ordered list without the extreme values. Then calculate each statistic again.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 5);
    const high = Math.floor(i / 2) % 2 === 0;
    const after = i % 2 ? (high ? 2 : 1) : 0;
    const s = source(35930 + i);
    const main = bars(s, after);
    const empty = Array<number>(s.int(3, 5)).fill(0);
    const lost = s.int(1, 2);
    const f = high ? [...main, ...empty, lost] : [lost, ...empty, ...main];
    const w = at([5, 10, 2], i);
    const start = w * s.int(1, 4);
    return q(
      `A histogram of the ${name} (${unit}) has ${f.length} intervals of width ${w}. The first interval is ${interval(start, start + w)}. From low to high, the frequencies are ${list(f)}. The ${high ? "greatest" : "least"} values, in the ${high ? "last" : "first"} interval, are then removed. Describe the distribution before and after this change.`,
      [
        ["Number of values after the change", total(main)],
        [
          `Width of the part of the axis with values, after the change (${unit}). Use the ends of the intervals`,
          5 * w,
        ],
        pick("Shape before the change", SHAPES, SHAPES[high ? 2 : 1]),
        pick("Shape after the change", SHAPES, SHAPES[after]),
      ],
      "Sketch the bars with the extreme values. Then cover these values and look at the shape again.",
    );
  },
  (i) => {
    const kind = i % 3;
    const p = partial(35960 + i, kind);
    const [, things] = at(EVENTS, i + 2);
    const all = [...p.ends, p.low, p.high];
    return q(
      `${partText(p, i + 2, kind)} Then the ${COUNT[p.ends.length]} ${things} with extreme values are removed. Describe how the distribution changes.`,
      [
        ["Number of values after the change", p.n - p.ends.length],
        ["Greatest possible range before the change", range(all)],
        ["Greatest possible range after the change", p.high - p.low],
        pick("Effect on the mean", DIRECTIONS, DIRECTIONS[[2, 0, 1][kind]]),
      ],
      "Think about the direction in which the extreme values pull the mean. When they are gone, the mean moves in the other direction.",
    );
  },
);

// ---------- 365 and 366: effect of an outlier on center and spread ----------

const CENTER_EFFECTS = [
  "Only the mean changes",
  "Only the median changes",
  "The mean and the median change",
  "The mean and the median stay the same",
];
const outlierCenter = rotate(
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 4);
    const { data, end } = withOutlier(
      36000 + i,
      6 + (i % 4),
      i % 2 === 0,
      (xs, x) =>
        shortMean(xs) &&
        shortMean(remove(xs, x)) &&
        (i % 4 < 2 || median(xs) !== median(remove(xs, x))),
    );
    const without = remove(data, end);
    return q(
      `The ${name} (${unit}) are ${list(data)}. The value ${end} is an outlier. Find the mean and the median with the outlier and without the outlier. Compare the effect.`,
      [
        [`Mean with the outlier (${unit})`, mean(data)],
        [`Mean without the outlier (${unit})`, mean(without)],
        [`Median with the outlier (${unit})`, median(data)],
        [`Median without the outlier (${unit})`, median(without)],
      ],
      "Put the values in order for the median. Without the outlier, there is one value less. Use the new number of values.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 8);
    const { n, m, x, rest } = until(
      36030 + i,
      (s) => {
        const count = s.int(5, 12);
        const average = s.int(300, 700) / 10;
        const end = i % 2 ? s.int(5, 15) : s.int(105, 130);
        return { n: count, m: average, x: end, rest: (count * average - end) / (count - 1) };
      },
      (v) =>
        Math.abs(v.rest * 10 - Math.round(v.rest * 10)) < 1e-9 &&
        Number.isInteger(round(v.n * v.m, 6)) &&
        Math.abs(v.x - v.rest) > 30,
    );
    return q(
      `The mean of ${n} ${name} is ${show(m)} ${unit}. One of the ${n} values is an outlier: ${x} ${unit}. The other separate values are not known. Describe the effect of the outlier on the mean.`,
      [
        [`Sum of all ${n} values (${unit})`, round(n * m, 1)],
        [`Mean without the outlier (${unit})`, round(rest, 1)],
        [
          `How much does the outlier change the mean (${unit})? Subtract: mean with the outlier minus mean without the outlier`,
          round(m - rest, 1),
        ],
      ],
      "Multiply the mean by the number of values to get the sum. Then subtract the outlier and divide by the new number of values.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 12);
    const both = i % 2 === 1;
    const high = Math.floor(i / 2) % 2 === 0;
    const { data, from, to } = until(
      36060 + i,
      (s) => {
        const xs = usual(s, at([5, 8, 10, 6], i));
        const order = sorted(xs);
        // A change on the same side keeps the middle. A change to the other side moves it.
        const old = high === both ? order[0] : order[order.length - 1];
        return { data: xs, from: old, to: far(s, high) };
      },
      (v) => {
        const after = [...remove(v.data, v.from), v.to];
        return (
          near(v.data) &&
          new Set(v.data).size > 4 &&
          v.data.filter((x) => x === v.from).length === 1 &&
          shortMean(v.data) &&
          shortMean(after) &&
          (median(after) !== median(v.data)) === both
        );
      },
    );
    const after = [...remove(data, from), to];
    const change = (f: (xs: number[]) => number) => round(f(after) - f(data), 2);
    return q(
      `The ${name} (${unit}) are ${list(data)}. The value ${from} changes to ${to}, which is an outlier. Find the effect on the mean and on the median. ${CHANGE_NOTE}.`,
      [
        [`Change in the mean (${unit})`, change(mean)],
        [`Change in the median (${unit})`, change(median)],
        pick(
          "Effect of the outlier on the center",
          CENTER_EFFECTS,
          CENTER_EFFECTS[change(median) === 0 ? 0 : 2],
        ),
      ],
      "The number of values stays the same. For the mean, look at the change in the sum. For the median, make the new ordered list.",
    );
  },
);

const SPREAD_EFFECTS = [
  "Only the standard deviation",
  "The range and the standard deviation",
  "The interquartile range and the standard deviation",
  "The range, the interquartile range and the standard deviation",
];
const outlierSpread = rotate(
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 7);
    const { data, end } = withOutlier(
      36100 + i,
      7 + (i % 4),
      i % 2 === 0,
      (xs, x) => iqr(xs) !== iqr(remove(xs, x)),
    );
    const without = remove(data, end);
    return q(
      `The ${name} (${unit}) are ${list(data)}. The value ${end} is an outlier. Find its effect on the range and on the interquartile range. ${HALVES}`,
      [
        [`Range with the outlier (${unit})`, range(data)],
        [`Range without the outlier (${unit})`, range(without)],
        [`Interquartile range with the outlier (${unit})`, iqr(data)],
        [`Interquartile range without the outlier (${unit})`, iqr(without)],
      ],
      "Make two ordered lists, one with the outlier and one without it. Find the quartiles of each list.",
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 11);
    const { data, end } = withOutlier(
      36130 + i,
      5 + (i % 4),
      i % 2 === 1,
      (xs, x) => safeSd(xs) && safeSd(remove(xs, x)) && shortMean(xs) && shortMean(remove(xs, x)),
    );
    const without = remove(data, end);
    return q(
      `The ${name} (${unit}) are ${list(data)}. The value ${end} is an outlier. Find its effect on the standard deviation and on the range. In each step, the values are the entire population. Divide by the number of values.`,
      [
        [`Standard deviation with the outlier, ${HUNDREDTH}`, sd(data)],
        [`Standard deviation without the outlier, ${HUNDREDTH}`, sd(without)],
        [`Range with the outlier (${unit})`, range(data)],
        [`Range without the outlier (${unit})`, range(without)],
      ],
      `${SD_HINT} Calculate a new mean when the outlier is gone.`,
    );
  },
  (i) => {
    const [name, unit] = at(CONTEXTS, i + 2);
    // 0: a value near the middle moves, 1: an end becomes an outlier,
    // 2: a value from the other side becomes an outlier, 3: the value next to an end moves.
    const kind = [1, 2, 3, 1, 2, 0][i % 6];
    const high = Math.floor(i / 2) % 2 === 0;
    const { data, from, to } = until(
      36160 + i,
      (s) => {
        const xs = Array.from({ length: 8 }, () => s.int(30, 60));
        const line = high ? sorted(xs) : sorted(xs).reverse();
        const old = line[[4, 7, 1, 6][kind]];
        return { data: xs, from: old, to: kind === 1 || kind === 2 ? far(s, high) : s.int(30, 60) };
      },
      (v) => {
        if (new Set([...v.data, v.to]).size < 9) return false;
        const after = [...remove(v.data, v.from), v.to];
        return (
          safeSd(v.data) &&
          safeSd(after) &&
          Math.abs(sd(v.data) - sd(after)) > 0.3 &&
          (range(v.data) === range(after)) === (kind === 0 || kind === 3) &&
          (iqr(v.data) === iqr(after)) === kind < 2
        );
      },
    );
    const after = [...remove(data, from), to];
    return q(
      `The ${name} (${unit}) are ${list(data)}. The value ${from} changes to ${to}. Find the measures of spread after the change and compare them with the measures before the change. ${HALVES} ${POPULATION}`,
      [
        [`Range after the change (${unit})`, range(after)],
        [`Interquartile range after the change (${unit})`, iqr(after)],
        [`Standard deviation before the change, ${HUNDREDTH}`, sd(data)],
        [`Standard deviation after the change, ${HUNDREDTH}`, sd(after)],
        pick("Measures of spread that change", SPREAD_EFFECTS, SPREAD_EFFECTS[[0, 1, 3, 2][kind]]),
      ],
      "Make the new ordered list. The range uses only the two ends. The interquartile range uses only the quartiles. The standard deviation uses each value.",
    );
  },
);

const id = (name: string) => `math.us-hs.skill.${name}`;
export const b35: SkillQuestions[] = [
  { id: id("identify-who-benefits-from-survey-bias"), make: whoBenefits },
  { id: id("predict-how-an-outlier-affects-measure-selection"), make: outlierAndMeasure },
  { id: id("predict-the-mean-after-adding-a-constant-to-all-values"), make: shiftMean },
  { id: id("predict-the-median-after-adding-a-constant-to-all-values"), make: shiftMedian },
  {
    id: id("recognize-biased-survey-questions-and-identify-whose-interes"),
    make: biasAndInterests,
  },
  { id: id("select-a-measure-of-center-and-justify-the-selection"), make: selectCenter },
  { id: id("calculate-the-range-interquartile-range-and-standard-deviati"), make: allSpread },
  { id: id("evaluate-adding-mean-values-as-a-way-to-decrease-standard-deviation"), make: addMeans },
  {
    id: id("evaluate-outlier-removal-as-a-way-to-decrease-standard-deviation"),
    make: removeOutlier,
  },
  { id: id("evaluate-variability-of-statistics-across-random-samples"), make: sampleVariation },
  { id: id("choose-appropriate-measures-of-center-and-spread-based-on-wh"), make: shapeMeasures },
  {
    id: id("create-a-real-world-data-example-with-a-stated-distribution-shape"),
    make: createExample,
  },
  { id: id("define-a-bimodal-distribution-using-researched-sources"), make: bimodal },
  {
    id: id("describe-a-distribution-from-partial-frequency-and-extreme-value-information"),
    make: partialInformation,
  },
  { id: id("describe-an-outliers-effect-on-a-named-center-statistic"), make: outlierCenter },
  { id: id("describe-an-outliers-effect-on-a-named-spread-statistic"), make: outlierSpread },
  { id: id("describe-center-and-spread-for-a-bimodal-distribution"), make: bimodalMeasures },
  {
    id: id("describe-the-effect-of-removing-extreme-values-on-a-distribution"),
    make: removeExtremes,
  },
];
