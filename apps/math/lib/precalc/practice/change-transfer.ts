import type { TransferQuestion } from "./transfer-question";

export function changeTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 856) {
    const start = seed - 8;
    const changes = [
      [4, 2, 0, -5],
      [-3, 0, 2, 5],
      [0, -5, -2, 4],
      [3, -2, -6, 0],
      [-6, -2, 3, 0],
      [0, 3, 4, -5],
    ][seed % 6];
    const points: [number, number][] = [[start, seed - 5]];
    changes.forEach((change, i) => points.push([start + 2 * i + 2, points[i][1] + change]));
    const interval = (i: number, j: number) => `[${points[i][0]}, ${points[j][0]}]`;
    const choices = changes.flatMap((_, i) =>
      i < 3 ? [interval(i, i + 1), interval(i, i + 2)] : [interval(i, i + 1)],
    );
    const signs = changes.map(Math.sign);
    return {
      prompt:
        "Read the graph from left to right. Select the longest closed interval for each behavior.",
      points,
      parts: ["Increasing", "Decreasing", "Constant"].map((label, i) => {
        const sign = [1, -1, 0][i];
        return {
          id: label.toLowerCase(),
          label,
          choices,
          answer: interval(signs.indexOf(sign), signs.lastIndexOf(sign) + 1),
          feedback: [
            "Use the input values at the start and end of the rise. Join consecutive rising segments.",
            "Trace the entire fall. A change of steepness alone does not end it.",
            "Look for equal output values on a horizontal segment. Use the two input values.",
          ][i],
        };
      }),
    };
  }

  if (row === 857) {
    const flow = 120;
    const lower = [2, 3, 4, 5][seed % 4];
    const upper = [5, 4, 3, 2][seed % 4];
    const initial = seed + 1;
    const time = 2 + (seed % 3);
    const duration = 3 + Math.floor(seed / 3);
    const join = initial + time * lower;
    const full = join + duration * upper;
    const path = (t: number, finish: number) =>
      `(0, ${initial}), (${t}, ${join}), (${finish}, ${full})`;
    const finish = time + duration;
    const answer = path(time, finish);
    const wrongTime = time + (seed % 2 ? -1 : 1);
    const wrongFinish = finish + (seed % 4 < 2 ? 1 : -1);
    const paths = [time, wrongTime]
      .sort((a, b) => a - b)
      .flatMap((t) => [finish, wrongFinish].sort((a, b) => a - b).map((end) => path(t, end)));
    return {
      prompt: `Water enters a tank at ${flow} cm³/s. The water starts at a height of ${initial} cm. The horizontal area is ${flow / lower} cm² up to a height of ${join} cm. It is ${flow / upper} cm² above that height. The tank is full at a height of ${full} cm.`,
      parts: [
        {
          id: "lowerRate",
          label: "Initial height rate in cm/s",
          answer: lower,
          feedback:
            "Divide the flow by the lower area. The starting height does not affect this rate.",
        },
        {
          id: "upperRate",
          label: "Final height rate in cm/s",
          answer: upper,
          feedback:
            "Use the upper area. A wider tank requires more water for each centimeter of rise.",
        },
        {
          id: "joinTime",
          label: "Time in seconds until the rate changes",
          answer: time,
          feedback:
            "Subtract the starting height from the height of the joint. Divide by the first height rate.",
        },
        {
          id: "fillTime",
          label: "Total time in seconds until the tank is full",
          answer: time + duration,
          feedback:
            "Divide the height of the upper section by its rate. Add the time for the lower section.",
        },
        {
          id: "graph",
          label:
            "Which graph connects the correct points (seconds, height in cm) with straight segments?",
          choices: paths,
          answer,
          feedback:
            "Check the height and time at the bend. Both slopes must agree with the two height rates.",
        },
      ],
    };
  }

  if (row === 858) {
    const sections = [
      [2 + (seed % 2), 6 + (seed % 3)],
      [7 + (seed % 3), 4 + (seed % 2)],
      [seed % 4 < 2 ? 1 : 5, -2 - Math.floor(seed / 3)],
    ];
    if (seed % 2) sections.reverse();
    const ordered = [...sections.slice(seed % 3), ...sections.slice(0, seed % 3)];
    let time = seed,
      level = 30 + seed;
    const readings = [`(${time}, ${level})`];
    for (const [width, rate] of ordered) {
      time += width;
      level += width * rate;
      readings.push(`(${time}, ${level})`);
    }
    return {
      prompt: `A gauge records (time in minutes, water level in cm). Its readings are ${readings.join(", ")}. Count the intervals in time order, starting with one.`,
      parts: [
        ...ordered.map(([, rate], i) => ({
          id: `rate${i + 1}`,
          label: `Signed average rate in cm/min on interval ${i + 1}`,
          answer: rate,
          feedback: `Use readings ${i + 1} and ${i + 2}. Divide the change in level by the elapsed time. Keep the sign.`,
        })),
        {
          id: "fastest",
          label: "Interval number with the greatest average rate",
          answer: ordered.findIndex(([, rate]) => rate > 5) + 1,
          feedback: "Compare the three signed rates in centimeters per minute.",
        },
        {
          id: "largest",
          label: "Interval number with the largest rise in water level",
          answer: ordered.findIndex(([, rate]) => rate === 4 || rate === 5) + 1,
          feedback: "Compare the changes in level without dividing by time.",
        },
      ],
    };
  }

  if (row === 860) {
    const start = seed + 1;
    const y = 12 + seed;
    const rate = (seed % 2 ? -1 : 1) * (1 + Math.floor(seed / 2));
    const reversal = 2 + (seed % 3);
    const first = rate > 0 ? -reversal : reversal;
    return {
      prompt: `The graph shows time in seconds and the position of a cart in meters. The cart moves on a straight track. Use only the interval from ${start} to ${start + 4} seconds. Take east as positive.`,
      points: [
        [start - 1, y - 3],
        [start, y],
        [start + 2, y + first],
        [start + 4, y + 4 * rate],
        [start + 5, y + 2 * rate],
      ],
      parts: [
        {
          id: "displacement",
          label: "Signed change in position in meters",
          answer: 4 * rate,
          feedback:
            "Use the positions at the two specified times. Subtract the earlier position from the later one.",
        },
        {
          id: "velocity",
          label: "Average velocity in m/s",
          answer: rate,
          feedback:
            "Divide the signed change in position by the elapsed time. A negative result means a net movement west.",
        },
        {
          id: "speed",
          label: "Average speed in m/s",
          answer: Math.abs(rate) + reversal / 2,
          feedback:
            "The cart reverses direction. Add the lengths of both movements before dividing by time.",
        },
      ],
    };
  }

  if (row === 861) {
    const vertex = seed - 6;
    const up = seed % 2 === 0;
    const lo = vertex - 4 - (seed % 3),
      hi = vertex + 5 + (seed % 4);
    const left = up ? lo : vertex,
      right = up ? vertex : hi;
    return {
      prompt: `A quadratic function has zeros at ${vertex - 3} and ${vertex + 3}. Its graph opens ${up ? "up" : "down"}. Its leading coefficient has magnitude one. Restrict the domain to [${lo}, ${hi}]. Find the longest closed interval on which every pair of distinct inputs gives a negative average rate.`,
      parts: [
        {
          id: "axis",
          label: "Input at the vertex",
          answer: vertex,
          feedback:
            "The two zeros have equal output. The axis of symmetry passes halfway between them.",
        },
        {
          id: "left",
          label: "Left endpoint of the interval",
          answer: left,
          feedback:
            "For an upward opening, the graph falls from the left domain boundary. For a downward opening, the fall starts at the vertex.",
        },
        {
          id: "right",
          label: "Right endpoint of the interval",
          answer: right,
          feedback:
            "For an upward opening, stop at the vertex. For a downward opening, continue to the right domain boundary.",
        },
        {
          id: "rate",
          label: "Average rate over the full decreasing interval",
          answer: left - right,
          feedback:
            "Use the two zeros and the signed leading coefficient to build the factored quadratic. Divide the endpoint output change by the interval width.",
        },
      ],
    };
  }

  if (row === 863) {
    const price = 2 + (seed % 4);
    const minutes = 12 + seed;
    const fee = 3 + (seed % 5);
    const debt = seed % 2 === 1;
    const outputs = debt
      ? ["Credits still owed", "Total paid", "Minutes worked"]
      : ["Credits left", "Total spent", "Minutes used"];
    return {
      prompt: debt
        ? `A player owes ${minutes * price + fee} credits. The player pays ${fee} credits immediately. The player works to pay off the rest at ${price} credits per minute. The debt falls continuously until it reaches zero. Let t be minutes worked. Model a decreasing quantity as y = b + mt.`
        : `A rider starts with ${minutes * price + fee} credits. A bicycle rental costs ${fee} credits to start and ${price} credits per minute. The charge increases continuously with time. The ride ends when the credit runs out. Let t be minutes since the start fee was paid. Model a decreasing quantity as y = b + mt.`,
      parts: [
        {
          id: "quantity",
          label: "Which output decreases with t?",
          choices: [...outputs.slice(seed % 3), ...outputs.slice(0, seed % 3)],
          answer: outputs[0],
          feedback: debt
            ? "The amount paid increases. The amount still owed falls."
            : "The cost grows as time passes. Look for the amount that the rider can still spend.",
        },
        {
          id: "intercept",
          label: "Initial value b in credits",
          answer: minutes * price,
          feedback: "Subtract the initial payment before you start counting minutes.",
        },
        {
          id: "slope",
          label: "Signed rate m in credits per minute",
          answer: -price,
          feedback:
            "Use the change during one minute. The decreasing quantity has a negative slope.",
        },
        {
          id: "stop",
          label: "Maximum value of t in minutes",
          answer: minutes,
          feedback: "Set the decreasing amount equal to zero. Solve the linear equation for time.",
        },
      ],
    };
  }
}
