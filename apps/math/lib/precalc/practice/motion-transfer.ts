import type { TransferQuestion } from "./transfer-question";

export function motionTransfer(row: number, seed: number): TransferQuestion | undefined {
  const positive = seed % 2 === 0,
    upper = seed % 4 < 2;
  if (row === 927) {
    const h = seed + 2,
      k = 2 + (seed % 3),
      closed = seed % 3 === 0;
    const first = h + (positive ? -4 : 4),
      last = h + (positive ? 6 : -6);
    const left = Math.min(first, last),
      right = Math.max(first, last);
    const range = left + ", " + right;
    const both = "[" + range + "]",
      neither = "(" + range + ")",
      rightOpen = "[" + range + ")",
      leftOpen = "(" + range + "]";
    const inverse = "(x − " + h + ") / ",
      wrong = "(x + " + h + ") / ";
    return {
      prompt: `For x = ${h} ${positive ? "+" : "−"} 2t, y = ${k} ${upper ? "+" : "−"} t², use −2 ${closed ? "≤" : "<"} t ${closed ? "<" : "≤"} 3. Tabulate the positions at the allowed integer inputs. Sketch the full arc. Mark the endpoints and direction. Eliminate t on paper.`,
      parts: [
        {
          id: "x",
          label: "Horizontal coordinate at t = −1",
          answer: h + (positive ? -2 : 2),
          feedback: `Multiply −1 by ${positive ? "2" : "−2"} before adding ${h}.`,
        },
        {
          id: "y",
          label: "Vertical coordinate at t = −1",
          answer: k + (upper ? 1 : -1),
          feedback: `Square the same input −1. ${upper ? "Add the result to" : "Subtract the result from"} ${k}.`,
        },
        {
          id: "direction",
          label: "Horizontal direction as t increases",
          answer: positive ? "Right" : "Left",
          choices: ["Left", "Right"],
          feedback: `A one-unit increase in t changes x by ${positive ? "2" : "−2"}. Follow the points in time order.`,
        },
        {
          id: "domain",
          label: "Domain in x",
          answer: positive === closed ? rightOpen : leftOpen,
          choices: [both, leftOpen, rightOpen, neither],
          feedback: `At the parameter boundaries, x goes from ${first} to ${last}. Exclude x = ${closed ? last : first}. Write the smaller bound first.`,
        },
        {
          id: "rule",
          label: "Expression to substitute for t in the vertical rule",
          answer: inverse + (positive ? "2" : "(−2)"),
          choices: [inverse + "2", wrong + "2", inverse + "(−2)", wrong + "(−2)"],
          feedback: `Subtract ${h} from x and divide by the signed coefficient of t. Square that entire expression in the vertical rule.`,
        },
      ],
    };
  }
  if (row === 928) {
    const v = seed + 3,
      n = 4 + (seed % 3),
      t = positive ? 1 : 2;
    const height = 16 * t * (n - t),
      target = height + (upper ? 0 : 4);
    return {
      prompt: `A ball follows x = ${v}t − ${v * t}, y = 16t(${n} − t) in feet. Time t starts at launch in seconds. Stop when the ball returns to the ground. A second point stays at (0, ${target}). Treat both objects as points. Give the flight interval and both coordinate ranges on paper. Justify any contact.`,
      parts: [
        {
          id: "axis",
          label: "Coordinate that must equal zero on the y-axis",
          answer: "x",
          choices: ["x", "y", "Both"],
          feedback: "The y-axis contains all points with zero horizontal coordinate.",
        },
        {
          id: "time",
          label: "Time when the ball crosses the y-axis in seconds",
          answer: t,
          feedback: `Solve ${v}t = ${v * t}. Check that the time is inside the flight interval.`,
        },
        {
          id: "height",
          label: "Height at the y-axis in feet",
          answer: height,
          feedback: `Use the time from x = 0 in the rule for y. Multiply 16 by that time and the remaining flight time.`,
        },
        {
          id: "landing",
          label: "Time of landing in seconds",
          answer: n,
          feedback:
            "The first factor of y is zero at launch. Use the positive root of the second factor.",
        },
        {
          id: "position",
          label: "Horizontal coordinate at landing in feet",
          answer: v * (n - t),
          feedback:
            "Use the positive time when y = 0 in the horizontal rule. Include the initial horizontal offset.",
        },
        {
          id: "peak",
          label: "Maximum height in feet",
          answer: 4 * n * n,
          feedback: `The height graph opens downward. Evaluate it halfway between the roots 0 and ${n}.`,
        },
        {
          id: "collision",
          label: "Does the ball touch the second point?",
          answer: upper ? "Yes" : "No",
          choices: ["Yes", "No"],
          feedback: `Only t = ${t} gives x = 0. Compare the height ${height} at this time with ${target}.`,
        },
      ],
    };
  }
  if (row === 929) {
    const a = positive ? 1 : -1,
      b = (upper ? 1 : -1) * (seed + 2);
    const choices = ["Left and up", "Left and down", "Right and up", "Right and down"];
    const visit = (first: boolean) => ({
      id: first ? "first" : "second",
      label: `Direction just after t = ${first ? "−2" : "2"}`,
      choices,
      answer: choices[(positive === first ? 0 : 2) + (upper ? 0 : 1)],
      feedback: `Compare the position at ${first ? "−2" : "2"} with the position at ${first ? "−1.9" : "2.1"}. The square of the input ${first ? "decreases" : "increases"}. The expression t³ − 4t becomes positive. Apply each signed multiplier.`,
    });
    return {
      prompt: `For x = ${positive ? "" : "−"}t², y = ${String(b).replace("-", "−")}(t³ − 4t), use −3 ≤ t ≤ 3. Coordinates are in meters. Time is in seconds. Find average rates and the secant slope on [1, 3]. Classify the secant on [−1, 1]. Show that the same point occurs at −2 and 2. Use nearby positions to compare the directions.`,
      parts: [
        {
          id: "horizontal",
          label: "Average horizontal rate on [1, 3] in meters per second",
          answer: 4 * a,
          feedback: `The horizontal coordinate goes from ${a} to ${9 * a}. Divide the signed change by 2 seconds.`,
        },
        {
          id: "vertical",
          label: "Average vertical rate on [1, 3] in meters per second",
          answer: 9 * b,
          feedback: `The vertical coordinate goes from ${-3 * b} to ${15 * b}. Divide the signed change by 2 seconds.`,
        },
        {
          id: "slope",
          label: "Secant slope on [1, 3]",
          answer: (9 * b) / (4 * a),
          feedback:
            "Divide the vertical rate by the horizontal rate on the same interval. The time factors cancel.",
        },
        {
          id: "upright",
          label: "Secant on [−1, 1]",
          answer: "Vertical",
          choices: ["Horizontal", "Vertical", "Oblique", "No unique secant"],
          feedback:
            "The two points have the same x and different y values. The horizontal change is zero.",
        },
        visit(true),
        visit(false),
      ],
    };
  }
  if (row === 930) {
    const h = seed + 1,
      k = (seed % 3) + 2,
      vx = (positive ? 1 : -1) * (seed + 2),
      vy = (upper ? -1 : 1) * ((seed % 5) + 1),
      r = seed + 3;
    const duration = seed % 3 === 2 ? 4 : 2;
    const long = seed % 3 === 1;
    const omega = ((upper ? 1 : -1) * (long ? 1.5 : 0.5)) / duration;
    const north = (positive === upper) !== long;
    const top = `(${h}, ${k + r})`,
      bottom = `(${h}, ${k - r})`;
    return {
      prompt: `Write two pairs of position equations with t in seconds from 0. Move at constant speed in each case. First, travel along a segment from (${h}, ${k}) to (${h + duration * vx}, ${k + duration * vy}) in ${duration} seconds. Next, for a separate trip on (x − ${h})² + (y − ${k})² = ${r * r}, start at the ${positive ? "rightmost" : "leftmost"} point. Travel ${long ? "three quarter turns" : "one quarter turn"} ${upper ? "counterclockwise" : "clockwise"} in ${duration} seconds. Use x = h + r cos θ and y = k + r sin θ for center (h, k) and positive radius r. State both time intervals and verify the endpoints.`,
      parts: [
        {
          id: "vx",
          label: "Segment coefficient of t in x",
          answer: vx,
          feedback: `Subtract the starting x from the final x. Divide by ${duration} seconds.`,
        },
        {
          id: "vy",
          label: "Segment coefficient of t in y",
          answer: vy,
          feedback: `Use the change in y in travel order. Divide by ${duration} seconds.`,
        },
        {
          id: "radius",
          label: "Circle radius",
          answer: r,
          feedback: `Take the positive square root of ${r * r}.`,
        },
        {
          id: "start",
          label: "Initial θ in [0, 2π)",
          answer: positive ? "0" : "π",
          choices: ["0", "π/2", "π", "3π/2"],
          feedback: `The sine must be zero and the cosine must equal ${positive ? 1 : -1}.`,
        },
        {
          id: "omega",
          label: "Signed angular rate in radians per second. Enter only the coefficient of π.",
          answer: omega,
          feedback: `Use a signed turn of ${upper ? "" : "−"}${long ? "3" : ""}π/2. Divide by ${duration} seconds.`,
        },
        {
          id: "end",
          label: "Final point on the arc",
          answer: north ? top : bottom,
          choices: [top, `(${h - r}, ${k})`, bottom, `(${h + r}, ${k})`],
          feedback:
            "Add the signed turn to the starting angle. Use this same final angle for both coordinates.",
        },
      ],
    };
  }
  return undefined;
}
