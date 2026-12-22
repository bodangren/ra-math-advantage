import type { TransferQuestion } from "./transfer-question";

export function periodicTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 843) {
    const radius = seed + 2;
    const quarter = 1 + (seed % 6);
    const period = 4 * quarter;
    const top = seed < 6;
    const start = top ? radius : -radius;
    const index = seed % 4;
    const phase = [0, 2, 1, 3][index];
    const equivalent = phase * quarter;
    const turns = 2 + (seed % 3);
    const input = equivalent - turns * period;
    const value = [start, 0, -start, 0][phase];
    const above = top === (index === 0 || index === 3);
    const rising = top ? index >= 2 : index < 2;
    const slopeChange = above
      ? rising
        ? "positive to zero"
        : "zero to negative"
      : rising
        ? "zero to positive"
        : "negative to zero";
    const interval = "(" + index * quarter + ", " + (index + 1) * quarter + ")";
    const argument = String(input).replace("-", "−");
    return {
      prompt: `A dot on the rim of a vertical wheel of radius ${radius} cm moves at constant speed. At t = 0 it is at the ${top ? "top" : "bottom"}. It first reaches the opposite point after ${2 * quarter} seconds. The wheel also turned at this speed before the clock started. Let h(t) be the signed height in cm relative to the center. Up is positive. Sketch a full cycle on paper. Explain why a shorter cycle fails.`,
      parts: [
        {
          id: "period",
          label: "Least positive period of h in seconds",
          answer: period,
          feedback: `The opposite point is halfway around. The first return to the starting extreme takes twice ${2 * quarter} seconds.`,
        },
        {
          id: "equivalent",
          label: `Time in the first cycle equivalent to t = ${argument} s. Include the start and exclude the end.`,
          answer: equivalent,
          feedback: `Add ${turns} full periods of ${period} seconds to ${argument}. This gives ${equivalent} seconds.`,
        },
        {
          id: "value",
          label: `h(${argument}) in cm`,
          answer: value,
          feedback: `The equivalent position is ${["at the starting extreme", "level with the center", "at the opposite extreme", "level with the center"][phase]}. Measure from the center to obtain ${value} cm.`,
        },
        {
          id: "sign",
          label: `Sign of h on ${interval}`,
          choices: ["Positive", "Negative"],
          answer: above ? "Positive" : "Negative",
          feedback: `The dot stays ${above ? "above" : "below"} the center throughout this open interval. Compare its height with zero.`,
        },
        {
          id: "trend",
          label: `How does h change on ${interval}?`,
          choices: ["Increasing", "Decreasing"],
          answer: rising ? "Increasing" : "Decreasing",
          feedback: `The dot moves ${rising ? "up toward the top" : "down toward the bottom"}. Follow the height from left to right.`,
        },
        {
          id: "rate",
          label: `How does the signed slope of the height graph change on ${interval}?`,
          choices: ["Increasing", "Decreasing"],
          answer: above ? "Decreasing" : "Increasing",
          feedback: `The vertical speed is greatest at the center height and zero at an extreme. In this quarter the signed slope goes from ${slopeChange}.`,
        },
      ],
    };
  }
  if (row === 910) {
    const first = seed + 2;
    const last = 2 + (seed % 3);
    const rest = 1 + Math.floor(seed / 3);
    const speed = last * ((seed % 2) + 1);
    const rises = seed % 4 < 2;
    const start = 110 + seed;
    const end = start + (rises ? 1 : -1) * speed * first;
    const pause = first + rest;
    const cycle = pause + last;
    return {
      prompt: `A platform starts ${start} cm above the floor. It ${rises ? "rises" : "descends"} at ${speed} cm per second for ${first} seconds. It stops for ${rest} ${rest === 1 ? "second" : "seconds"}. It returns to the starting height at constant speed in ${last} seconds. It repeats this motion immediately. Sketch two complete cycles on paper. Label the axes and all corners. Use seconds horizontally and cm vertically.`,
      parts: [
        {
          id: "turn",
          label: "Height in cm at the first stop",
          answer: end,
          feedback: `The first motion covers ${speed} × ${first} cm. ${rises ? "Add this distance to" : "Subtract this distance from"} the starting height of ${start} cm.`,
        },
        {
          id: "pause",
          label: "Time in seconds when the first pause ends",
          answer: pause,
          feedback: `Draw the horizontal segment from t = ${first} to t = ${first} + ${rest}. The clock continues during a stop.`,
        },
        {
          id: "slope",
          label: "Signed slope during the first return in cm per second",
          answer: (start - end) / last,
          feedback: `The return segment goes from ${end} cm to ${start} cm in ${last} seconds. Divide the signed change by ${last}.`,
        },
        {
          id: "period",
          label: "Least positive period in seconds",
          answer: cycle,
          feedback: `Add the three durations. The initial height first recurs at t = ${first} + ${rest} + ${last}.`,
        },
        {
          id: "repeat",
          label: "Time in seconds when the pause starts in the second cycle",
          answer: cycle + first,
          feedback: `The first pause starts at ${first} seconds. Shift this corner right by ${cycle} seconds. Keep its height.`,
        },
      ],
    };
  }
}
