import type { TransferQuestion } from "./transfer-question";

const show = (n: number) => String(n).replace("-", "−");

export function modelingTransfer(row: number, seed: number): TransferQuestion | undefined {
  if (row === 821) {
    const a = seed % 3 === 1 || seed % 4 === 0 ? 2 : 1;
    const d = [4, 6, 8, 4, 8, 6, 8, 6, 4, 8, 4, 6][seed];
    const y = (seed + 2) * 4;
    const next = seed % 3 === 0 ? 2 * d : d / 2;
    const k = y * d ** a;
    const b = seed % 4 < 2 ? 1 : 2;
    const c = [2, 1, 1, 2, 1, 2, 2, 1, 2, 1, 2, 1][seed];
    const p = (seed % 3) + 2;
    const r = (seed % 5) + 1;
    const u = 2 * p;
    const v = seed % 3 === 2 ? r : 2 * r;
    const z = (15 - seed) * 4;
    const rule = "kp" + (b === 2 ? "²" : "") + "/r" + (c === 2 ? "²" : "");
    const output = z * (u / p) ** b * (r / v) ** c;
    return {
      prompt: `First, y varies inversely with d${a === 2 ? "²" : ""}. At d = ${d}, y = ${y}. Find the constant and y at d = ${next}. Next, z varies directly with p${b === 2 ? "²" : ""} and inversely with r${c === 2 ? "²" : ""}. At p = ${p} and r = ${r}, z = ${z}. Choose the rule with its own constant k. Find z at p = ${u} and r = ${v}.`,
      parts: [
        {
          id: "constant",
          label: "Constant for y",
          answer: k,
          feedback: `Multiply y by the original denominator. The product is ${y} × ${d ** a} = ${k}.`,
        },
        {
          id: "inverse",
          label: "New y",
          answer: k / next ** a,
          feedback: `Keep the product constant. Divide ${k} by ${next ** a} to get ${k / next ** a}.`,
        },
        {
          id: "rule",
          label: "Rule for z",
          answer: rule,
          choices: ["kp/r", "kp²/r", "kr/p", "kp/r²", "kp²/r²"],
          feedback: `Put the direct factor on top and the inverse factor below it. Keep the given powers to get ${rule}.`,
        },
        {
          id: "combined",
          label: "New z",
          answer: output,
          feedback: `The direct factor changes by a factor of ${(u / p) ** b}. The denominator changes by a factor of ${(v / r) ** c}. Calculate ${z} × ${(u / p) ** b} ÷ ${(v / r) ** c} = ${output}.`,
        },
      ],
    };
  }
  if (row === 890) {
    const sign = seed % 2 ? 1 : -1;
    const m = sign * (3 + (seed % 3));
    const b = sign > 0 ? 24 + seed : 76 - seed;
    const t = [0, 2, 4, 6, 8, 10];
    // The errors have zero sum and zero dot product with time. Least squares recovers m and b.
    const errors = [1, -2, 1, -1, 2, -1].map((e) => (seed % 4 < 2 ? e : -e));
    const rates = t.map((x, j) => b + m * x + errors[j]);
    const target = [3, 12, 40, 7, 40, 13, 14, 40, 5, 40, 9, 11][seed];
    const index = (seed * 5 + 2) % 6;
    const prediction = m * target + b;
    const fit = [
      "Prediction within the data interval",
      "Possible percentage outside the data interval",
      "Impossible percentage",
    ];
    const impossible = prediction < 0 || prediction > 100;
    return {
      prompt: `A survey records the percentage of students who cycle to school. At weeks t = ${t.join(", ")}, the percentages are y = ${rates.join(", ")}. Use a calculator to fit the least squares line y = mt + b. Predict the percentage at t = ${target}. Find the signed residual at t = ${t[index]}. Assess the prediction.`,
      parts: [
        {
          id: "slope",
          label: "Slope in percentage points per week",
          answer: m,
          feedback: `Regress percentage on time. The sum of products of deviations is ${show(m * 70)}. Divide by 70, the sum of squared time deviations, to get ${show(m)}.`,
        },
        {
          id: "intercept",
          label: "Intercept in percent",
          answer: b,
          feedback: `The line passes through (5, ${b + 5 * m}). Subtract the slope times 5 from ${b + 5 * m} to get ${b}.`,
        },
        {
          id: "prediction",
          label: "Predicted percentage",
          answer: prediction,
          feedback: `At week ${target}, the line gives ${b} + (${show(m)}) × ${target} = ${show(prediction)}.`,
        },
        {
          id: "residual",
          label: "Signed residual in percentage points",
          answer: errors[index],
          feedback: `Subtract the prediction from the observation. At week ${t[index]}, the residual is ${rates[index]} − ${b + m * t[index]} = ${show(errors[index])}.`,
        },
        {
          id: "reliability",
          label: "Assessment of the prediction",
          choices: fit,
          answer: fit[impossible ? 2 : target > 10 ? 1 : 0],
          feedback: impossible
            ? `The prediction of ${show(prediction)}% falls outside 0% to 100%. The line cannot describe the trend that far.`
            : target > 10
              ? `Week ${target} is beyond week 10. The percentage is possible. The data do not confirm that the trend continues.`
              : `Week ${target} is between weeks 0 and 10. This is interpolation. The result is an estimate.`,
        },
      ],
    };
  }
  if (row === 962) {
    const volume = 10 + seed;
    const space = 7 + ((seed * 3) % 8);
    const rate = 2 + ((seed * 5) % 7);
    const goal = rate + (seed % 2 === 0 ? 2 : -1);
    const x = [0, -3, space + 1, space, 4, space + 2, -2, 3, space, space + 3, 5, -1][seed];
    const mass = goal * volume + (goal - rate) * x;
    const numerator = `(${mass} + ${rate}x)`;
    const denominator = `(${volume} + x)`;
    const rule = numerator + "/" + denominator;
    const options = [
      rule,
      denominator + "/" + numerator,
      numerator + "/" + volume,
      `(${mass} + x)/(${volume} + ${rate}x)`,
    ];
    const bounds = ["Exceeds the tank capacity", "Feasible", "Requires a negative addition"];
    return {
      prompt: `A tank holds at most ${space + volume} L. It contains ${volume} L of solution with ${mass} g of salt. You can add x liters of solution with ${rate} g of salt per liter. No liquid leaves. Mix thoroughly. Model the concentration in grams per liter. Solve for a concentration of ${goal} g per liter before applying the tank limits. Can you reach that concentration?`,
      parts: [
        {
          id: "formula",
          label: "Concentration in grams per liter",
          choices: options.map((_, i) => options[(i + seed) % 4]),
          answer: rule,
          feedback: `The salt mass in grams is ${numerator}. Divide by the total volume in liters, ${denominator}.`,
        },
        {
          id: "capacity",
          label: "Maximum addition in liters",
          answer: space,
          feedback: `Subtract the initial volume from the capacity. The tank can take ${space + volume} − ${volume} = ${space} more liters.`,
        },
        {
          id: "value",
          label: "Algebraic solution for x in liters",
          answer: x,
          feedback: `Set ${numerator} = ${goal}${denominator}. This gives ${show(rate - goal)}x = ${show(goal * volume - mass)}, so x = ${show(x)}. The volume is ${volume + x} L, which is nonzero.`,
        },
        {
          id: "allowed",
          label: "Decision for this tank",
          answer: bounds[x > space ? 0 : x < 0 ? 2 : 1],
          choices: bounds,
          feedback: `The addition must satisfy 0 ≤ x ≤ ${space}. ${x < 0 ? "You cannot remove solution." : x > space ? "The extra solution would overflow the tank." : "The amount meets both limits."}`,
        },
      ],
    };
  }
  return undefined;
}
