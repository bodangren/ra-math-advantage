import { addedTerm, leadingTerm, type TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");
const piMultiple = (n: number) => (n === 0 ? "0" : leadingTerm(n, "π"));

export function wavesTransfer(row: number, seed: number): TransferQuestion | undefined {
  const group = Math.floor(seed / 4);
  const cycle = seed % 4;
  const direction = seed % 2 === 0 ? 1 : -1;
  const size = 2 + (seed % 5);
  const center = seed - 5;
  const gap = 2 ** group;
  if (row === 914) {
    const start = seed / 2 - 3;
    const sin = seed % 3 !== 1;
    const coordinate = sin ? "Vertical" : "Horizontal";
    const heights = [0, 1, 0, -1];
    const k = (seed + 2 + (sin ? 0 : 1)) % 4;
    const peak = start + ((5 - k) % 4) / 2;
    return {
      prompt: `Sketch y = ${sin ? "sin" : "cos"} θ from θ = ${piMultiple(start)} through θ = ${piMultiple(start + 2)}. Plot the output after each quarter turn, including both ends. Draw the matching unit circle points. Use radians.`,
      parts: [
        {
          id: "coordinate",
          label: "Which unit circle coordinate gives the output?",
          choices: ["Horizontal", "Vertical"],
          answer: coordinate,
          feedback: `Use the ${coordinate.toLowerCase()} coordinate of the point on the circle.`,
        },
        ...["first", "second", "third"].map((id, i) => ({
          id,
          label: `Output at θ = ${piMultiple(start + i / 2)}`,
          answer: heights[(k + i) % 4],
          feedback: `Start on the positive horizontal axis. Count ${Math.abs(2 * start + i)} quarter turns ${2 * start + i < 0 ? "clockwise" : "counterclockwise"}. Read the ${coordinate.toLowerCase()} coordinate.`,
        })),
        {
          id: "peak",
          label: "First angle of maximum height in this interval (coefficient of π)",
          answer: peak,
          feedback: `Find the first point where the chosen coordinate is 1. The angle is ${piMultiple(peak)}.`,
        },
        {
          id: "symmetry",
          label: "Symmetry of this function on the full real line",
          choices: ["Odd", "Even", "Neither"],
          answer: sin ? "Odd" : "Even",
          feedback: sin
            ? "Negating the angle reverses the vertical coordinate."
            : "Negating the angle preserves the horizontal coordinate.",
        },
      ],
    };
  }
  if (row === 915 || row === 850) {
    const pi = row === 850;
    const step = pi ? gap / 2 : gap;
    const h = seed - 6;
    const sine = cycle < 2;
    const a = size * direction;
    const offsets = sine ? [0, a, 0, -a, 0] : [a, 0, -a, 0, a];
    const wave = { pi, points: offsets.map((v, i) => [h + i * step, center + v]) };
    const period = step * 4;
    if (row === 915) {
      return {
        prompt: `Read the sinusoid on the interval from x = ${show(h)} to x = ${show(h + period)}. Use the open interval between the first two marked points for the last two questions. Explain both answers with rates of change.`,
        wave,
        parts: [
          {
            id: "amplitude",
            label: "Amplitude",
            answer: size,
            feedback: `Halve the vertical distance from ${show(center - size)} to ${show(center + size)}.`,
          },
          {
            id: "midline",
            label: "Height of the midline",
            answer: center,
            feedback: `Average the two extreme heights. Their sum is ${show(2 * center)}.`,
          },
          {
            id: "period",
            label: "Least positive period",
            answer: period,
            feedback:
              "Find the horizontal separation of matching heights with the same motion. The span covers four quarter cycles.",
          },
          {
            id: "frequency",
            label: "Frequency in cycles per unit of x. Give an exact fraction or decimal.",
            answer: 1 / period,
            feedback: `Divide one cycle by its length of ${period} units.`,
          },
          {
            id: "direction",
            label: "Behavior on the indicated interval",
            answer: offsets[1] > offsets[0] ? "Increasing" : "Decreasing",
            choices: ["Increasing", "Decreasing"],
            feedback: "Compare the second marked height with the first as x increases.",
          },
          {
            id: "bend",
            label: "Concavity on that interval",
            answer: a > 0 ? "Down" : "Up",
            choices: ["Up", "Down"],
            feedback:
              a > 0
                ? "Above the midline the slopes decrease."
                : "Below the midline the slopes increase.",
          },
        ],
      };
    }
    return {
      prompt: `Write a rule for the plotted sinusoid from x = ${piMultiple(h)} to x = ${piMultiple(h + period)}. Use a sin(b(x − hπ)) + d or a cos(b(x − hπ)) + d. Take hπ at the first marked point. Use b positive and the least period. Verify your rule at each point on paper.`,
      wave,
      parts: [
        {
          id: "basis",
          label: "Parent function with this choice of origin",
          answer: sine ? "Sine" : "Cosine",
          choices: ["Sine", "Cosine"],
          feedback: sine
            ? "The first point lies on the midline. Sine starts at zero."
            : "The first point is an extreme. Cosine starts at one.",
        },
        {
          id: "a",
          label: "Signed coefficient a",
          answer: a,
          feedback: `Halve the vertical span of ${2 * size}. Use a negative sign for a start at the minimum or a falling midline crossing.`,
        },
        {
          id: "b",
          label: "Angular coefficient b",
          answer: 2 / period,
          feedback: `Divide 2π by the cycle length of ${period}π.`,
        },
        {
          id: "h",
          label: "Horizontal shift h (coefficient of π)",
          answer: h,
          feedback: "Read the horizontal coordinate of the first marked point as a multiple of π.",
        },
        {
          id: "d",
          label: "Vertical shift d",
          answer: center,
          feedback: "Average the greatest and least outputs.",
        },
      ],
    };
  }
  if (row === 916) {
    const sin = seed % 3 !== 0;
    const a = direction * size;
    const b = cycle < 2 ? gap : -gap;
    const c = seed % 2 === 0 ? seed + 1 : -seed;
    const d = seed - 7;
    return {
      prompt: `Graph y = ${leadingTerm(a, sin ? " sin" : " cos")}(${leadingTerm(b, "x")}${addedTerm(c, "π")})${addedTerm(d)}. Mark five quarter-cycle points. Start where the argument is zero. Move right. Use radians.`,
      parts: [
        {
          id: "amplitude",
          label: "Amplitude",
          answer: size,
          feedback: "Take the magnitude of the outside multiplier.",
        },
        {
          id: "midline",
          label: "Midline height",
          answer: d,
          feedback: "The constant outside the function translates its midline.",
        },
        {
          id: "period",
          label: "Period (coefficient of π)",
          answer: 2 / gap,
          feedback: `Divide 2π by the magnitude of ${show(b)}.`,
        },
        {
          id: "shift",
          label: "Signed horizontal shift from factoring the argument (coefficient of π)",
          answer: -c / b,
          feedback: `Set the entire argument to zero. Divide ${leadingTerm(-c, "π")} by ${show(b)}.`,
        },
        {
          id: "start",
          label: "Height at the starting point",
          answer: d + (sin ? 0 : a),
          feedback: sin
            ? "At argument zero, sine vanishes. Add the vertical shift."
            : "At argument zero, cosine is 1. Multiply by the signed scale and add the shift.",
        },
        {
          id: "next",
          label: "Height one quarter cycle to the right",
          answer: d + (sin ? a * Math.sign(b) : 0),
          feedback: `The argument is now ${b < 0 ? "−" : ""}π/2. Evaluate the parent, apply the signed factor, then add the shift.`,
        },
      ],
    };
  }
  if (row === 917) {
    const d = seed + 14;
    const t = gap * 4;
    const start = seed + 1;
    const target = start + gap * (cycle < 2 ? 5 : 7);
    const a = direction * size;
    const predicted = d + (cycle < 2 ? a : -a);
    const error = [-1, 0, 1][seed % 3];
    return {
      prompt: `A float moves sinusoidally between ${d - size} and ${d + size} cm above the base. At t = ${start} ${start === 1 ? "second" : "seconds"} it crosses the center ${a > 0 ? "rising" : "falling"}. The next crossing in the same direction occurs at t = ${start + t} seconds. At t = ${target} seconds a sensor reads ${predicted + error} cm. Let s be the first stated crossing time. Write H(t) = a sin(bπ(t − s)) + d with b positive. Check the sensor reading and state an assumption for continued use.`,
      parts: [
        {
          id: "a",
          label: "Signed scale a in cm",
          answer: a,
          feedback:
            "Halve the height range. Choose positive for an upward crossing and negative for a downward crossing.",
        },
        {
          id: "d",
          label: "Center height d in cm",
          answer: d,
          feedback: "Find the mean of the lowest and highest readings.",
        },
        {
          id: "period",
          label: "Period in seconds",
          answer: t,
          feedback: "Subtract the crossing times. The two directions agree.",
        },
        {
          id: "b",
          label: "Value of b in the stated model",
          answer: 2 / t,
          feedback: `One cycle changes the argument by 2π. Solve bπ × ${t} = 2π.`,
        },
        {
          id: "predict",
          label: "Predicted height at the sensor time in cm",
          answer: predicted,
          feedback: `Remove one full cycle. Move ${cycle < 2 ? "one quarter" : "three quarters"} of a cycle from the original crossing in the direction of time.`,
        },
        {
          id: "residual",
          label: "Residual in cm",
          answer: error,
          feedback: "Subtract the predicted height from the measured height.",
        },
      ],
    };
  }
  return undefined;
}
