import { polarSamples, type TransferQuestion } from "./transfer-question";

const minus = (n: number) => String(n).replace("-", "−");

export function polarTransfer(
  row: number,
  seed: number,
  original = false,
): TransferQuestion | undefined {
  if (row === 925) {
    const group = Math.floor(seed / 4);
    const kind = seed % 4;
    const { turns: k, angles, order } = polarSamples(seed);
    const b = (group === 1 ? 1 : -1) * (2 * seed + 4);
    const a = kind === 1 ? Math.abs(b) / 2 : 0;
    const start = angles[order[0]];
    const radius = a + (group === 0 ? b : -b);
    const ray = group === 0 ? "π" : group === 1 ? ["0", "0", "3π/2", "4π/3"][kind] : start;
    const quadrant =
      group === 0
        ? "III"
        : group === 1
          ? ["I", "I", "IV", "III"][kind]
          : ["III", "III", "II", "I"][kind];
    const pole = [
      ["π/2", "π/3", "π/4", "π/6"],
      ["3π/2", "4π/3", "3π/4", "π/2"],
      ["3π/2", "5π/3", "3π/4", "π/2"],
    ][group][kind];
    const families = ["Circle", "Inner-loop limaçon", "Four-petal rose", "Three-petal rose"];
    const twice = kind === 0 || kind === 3;
    const prompt = `Sketch r = ${a ? a + (b < 0 ? " − " : " + ") + Math.abs(b) : minus(b)} cos(${k === 1 ? "" : k}θ) for 0 ≤ θ ≤ 2π. Mark the point at θ = ${start} radians.`;
    const samples = original
      ? []
      : order.slice(1).map((h, i) => {
          const cosine = [1, 0, -1, 0][h];
          return {
            id: `r${i + 1}`,
            label: `Signed radius at θ = ${angles[h]}`,
            answer: a + b * cosine,
            feedback: `At θ = ${angles[h]}, the cosine is ${minus(cosine)}. Multiply by ${minus(b)} and add ${a}.`,
          };
        });
    return {
      prompt: original
        ? prompt +
          " Draw arrows from that point to the first later visit to the pole. Use a table to show which parts of the curve repeat."
        : prompt +
          " Enter four signed radii to draw the graph. Trace the curve from the marked point to the next visit to the pole. Check which parts repeat.",
      parts: [
        {
          id: "family",
          label: "Shape of the full graph",
          choices: families,
          answer: families[kind],
          feedback: [
            "With a single cosine and no offset, multiply by r to get a circle through the pole.",
            "The nonzero offset is smaller than the amplitude. The radius changes sign and the curve has an inner loop.",
            "The even angular coefficient 2 gives twice as many petals.",
            "The odd angular coefficient 3 gives three petals. The negative radii trace the same petals as positive radii.",
          ][kind],
        },
        {
          id: "radius",
          label: "Signed radius at the marked angle",
          answer: radius,
          feedback: `The cosine argument is ${group === 0 ? "0" : "π"}. Its cosine is ${group === 0 ? "1" : "−1"}. Multiply by ${minus(b)} and add ${a}.`,
        },
        ...samples,
        {
          id: "ray",
          label: "Angle of the plotted point with positive radius in [0, 2π)",
          choices: ["0", "π/3", "π/2", "π", "4π/3", "3π/2"],
          answer: ray,
          feedback:
            radius < 0
              ? "Add π to the marked angle. Subtract 2π if necessary."
              : "A positive radius keeps the point on its input ray.",
        },
        {
          id: "pole",
          label: "First input angle after the marked angle for which the point reaches the pole",
          choices: ["π/6", "π/4", "π/3", "π/2", "3π/4", "4π/3", "3π/2", "5π/3"],
          answer: pole,
          feedback: a
            ? `Set the radius to zero. Look for the first cosine equal to ${b < 0 ? "1/2" : "−1/2"} after ${start}.`
            : `The next zero of cosine occurs at argument ${group === 0 ? "π/2" : "3π/2"}. Divide that angle by ${k}.`,
        },
        {
          id: "quadrant",
          label: "Quadrant immediately after the marked angle as θ increases",
          choices: ["I", "II", "III", "IV"],
          answer: quadrant,
          feedback: `Start on the plotted ray at ${ray}. Move a small angle counterclockwise. The radius has not changed sign yet.`,
        },
        {
          id: "passes",
          label: "Number of complete traces of the entire curve on [0, 2π]",
          answer: twice ? 2 : 1,
          feedback: twice
            ? "Adding π reverses the ray and the sign of r together. The second half repeats the first."
            : a
              ? "The offset prevents a sign reversal of the entire expression after π. Each loop is drawn once."
              : "Adding π preserves r and reverses the ray. The second half draws the opposite petals.",
        },
      ],
    };
  }
  if (row === 926) {
    const start = seed + 1;
    const width = seed % 3 === 1 ? 2 : 1;
    const mid = start + width,
      end = mid + width;
    const sign = seed % 4 < 2 ? -1 : 1;
    const a = sign * (seed + 4);
    const b = a + sign * (seed % 2 === 0 ? 3 : -3);
    const c = (seed % 3 === 2 ? 1 : -1) * (a + sign * [6, -2, 1][seed % 3]);
    const t = start + width * (seed % 2 === 0 ? 0.25 : 0.75);
    const da = Math.abs(a),
      db = Math.abs(b),
      dc = Math.abs(c);
    return {
      prompt: `For a continuous polar curve, the pairs (θ, r) in radians and meters are (${start}, ${minus(a)}), (${mid}, ${minus(b)}) and (${end}, ${minus(c)}). The radius changes strictly monotonically between consecutive readings. For θ = ${t}, use linear interpolation between the adjacent readings. On paper, sketch r and |r| against θ. Explain the difference between the two rates.`,
      parts: [
        {
          id: "trend",
          label: `How does distance from the pole change from θ = ${start} to θ = ${mid}?`,
          choices: ["Increasing", "Decreasing"],
          answer: db > da ? "Increasing" : "Decreasing",
          feedback: `The radius does not cross zero on this interval. Compare the distances ${da} and ${db}.`,
        },
        {
          id: "rate",
          label: `Average rate of change of signed radius on [${start}, ${end}] in meters per radian`,
          answer: (c - a) / (end - start),
          feedback: `Use the two signed endpoints. Divide ${minus(c)} − ${a < 0 ? `(${minus(a)})` : a} by ${end - start}.`,
        },
        {
          id: "distance",
          label: `Average rate of change of distance from the pole on [${start}, ${end}] in meters per radian`,
          answer: (dc - da) / (end - start),
          feedback: `Take the absolute value of each endpoint before subtracting. Divide ${dc} − ${da} by ${end - start}.`,
        },
        {
          id: "estimate",
          label: `Estimated signed radius at θ = ${t} in meters`,
          answer: a + ((t - start) * (b - a)) / width,
          feedback: `Use only the first two readings. Add the product of ${minus((b - a) / width)} meters per radian and ${t - start} radians to ${minus(a)} meters.`,
        },
        {
          id: "farthest",
          label: `Angle in radians where distance is greatest on [${start}, ${end}]`,
          answer: da > db && da > dc ? start : db > dc ? mid : end,
          feedback: `Compare ${da}, ${db} and ${dc}. A monotone radius stays between consecutive readings. Any crossing of zero gives a minimum distance.`,
        },
      ],
    };
  }
  return undefined;
}
