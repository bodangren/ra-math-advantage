import type { Lesson11Practice } from "../../lib/activities/lesson-1-1-practice";
import { lesson46Examples } from "./lesson-4-6-revised";

type Answer = Lesson11Practice["fields"][number]["answer"];

function fields(after: number, answers: Record<string, Answer>) {
  return lesson46Examples[after - 1].independent.fields.map(({ id, label }) => ({
    id,
    label,
    answer: answers[id],
  }));
}

function bothOrders(left: string, ...right: string[]) {
  return right.flatMap((side) => [left + "=" + side, side + "=" + left]);
}

function roots(radicand: string) {
  return [`sqrt(${radicand})`, `√(${radicand})`, `root(2,${radicand})`];
}

function isolate(shift: number, amount: number, right: number) {
  const value = right + amount;
  const candidate = value ** 2 + shift;
  const radicand = "k-" + shift;
  return {
    after: 1,
    practice: {
      prompt: String.raw`Solve $\sqrt{k-${shift}}-${amount}=${right}$. Isolate the square root. Write the equation after squaring both sides. Find the candidate and evaluate both sides of the original equation. Give the checked solution set. Type sqrt(...) for a square root.`,
      fields: fields(1, {
        "independent-isolated": bothOrders(String(value), ...roots(radicand)),
        "independent-squared": bothOrders(radicand, String(value ** 2), value + "^2"),
        "independent-candidate": candidate,
        "independent-check-left": right,
        "independent-check-right": right,
        "independent-set": ["{" + candidate + "}", String(candidate)],
      }),
    },
  };
}

function system(
  first: string,
  second: string,
  exact: string,
  heights: string[],
  x: number,
  y: number,
) {
  const source = lesson46Examples[5].independent;
  return {
    after: 6,
    practice: {
      prompt: String.raw`Solve $\sqrt{${first}}=\sqrt{${second}}$ by graphing a system. Use n as the variable. Type each rule with sqrt(...). Select bounds around the crossing where both functions are defined. Mark the crossing. Square both sides to find the exact solution. Give both coordinates exactly and to the nearest hundredth.`,
      fields: fields(6, {
        "first-function": "sqrt(" + first + ")",
        "second-function": "sqrt(" + second + ")",
        "squared-equation": bothOrders(first, second, second.replace("n", "*n")),
        "exact-intersection-x": exact,
        "exact-intersection-y": heights,
        "approximate-intersection-x": x,
        "approximate-intersection-y": y,
      }).map((field) =>
        field.id === "exact-intersection-x"
          ? { ...field, answerFormat: "exactValue" as const }
          : field,
      ),
      graph: { ...source.graph!, expectedPoints: [{ x, y }] },
    },
  };
}

function sphere(object: string, volume: number) {
  const source = lesson46Examples[6].independent;
  const numerator = (volume * 3) / 4;
  const level = Number((numerator / Math.PI).toFixed(2));
  const radius = Math.cbrt(numerator / Math.PI).toFixed(1);
  const reason = "Multiplication by 4π/3 reverses the division.";
  const options = [
    "Division leaves the value of each side unchanged.",
    "Division makes both sides linear in the radius.",
  ];
  options.splice(volume === 148 ? 1 : 2, 0, reason);
  const forms = ["pi", "π"].flatMap((pi) => [
    numerator + "/" + pi,
    volume + "*3/(4*" + pi + ")",
    "3*" + volume + "/(4*" + pi + ")",
    volume + "*3/(4" + pi + ")",
    volume * 3 + "/(4" + pi + ")",
    volume * 3 + "/(4*" + pi + ")",
  ]);
  return {
    after: 7,
    practice: {
      prompt: String.raw`${object} has volume $${volume}\text{ ft}^3$. Use $V=\frac43\pi r^3$. Divide both sides by $4\pi/3$ and select the reason this keeps the same radius. Enter the normalized curve and the horizontal level rounded to the nearest hundredth. Mark their crossing. Give the exact radius and round it to the nearest tenth of a foot. Type pi for π and root(3,...) for a cube root.`,
      fields: fields(7, {
        "radius-cube": { polynomial: "r^3" },
        "normalized-equation": [...bothOrders("r^3", ...forms), ...bothOrders("r³", ...forms)],
        "normalized-explanation": [reason],
        "radius-exact": forms.flatMap((value) => [
          "root(3," + value + ")",
          "cbrt(" + value + ")",
          "∛(" + value + ")",
        ]),
        "normalized-level": level,
        "radius-rounded": [radius, radius + " ft", radius + " feet"],
      }).map((field) => (field.id === "normalized-explanation" ? { ...field, options } : field)),
      graph: {
        ...source.graph!,
        expectedPoints: [{ x: Number(Math.cbrt(level).toFixed(2)), y: level }],
      },
    },
  };
}

export const radicalEquationExtensions: Readonly<
  Record<string, { after: number; practice: Lesson11Practice }>
> = {
  "4.6-8": isolate(7, 2, 6),
  "4.6-9": isolate(13, 3, 4),
  "4.6-10": {
    after: 3,
    practice: {
      prompt: String.raw`Solve $\sqrt{x-26}=2-\sqrt{x}$. Write the equation after squaring both sides. Isolate the remaining root. Square again to find the candidate. Check both original sides at that value. Identify any extraneous candidate and give the solution set. Use sqrt(...) for square roots. Enter an empty set as {}.`,
      fields: fields(3, {
        "independent-after-first-square": roots("x").flatMap((root) =>
          bothOrders(
            "x-26",
            "(2-" + root + ")^2",
            "4-4" + root + "+x",
            "4-4*" + root + "+x",
            "x-4" + root + "+4",
            "4+x-4" + root,
            "x+4-4" + root,
          ),
        ),
        "independent-isolated": roots("x").flatMap((root) => [
          ...bothOrders(root, "15/2", "7.5", "30/4"),
          ...bothOrders("4" + root, "30"),
          ...bothOrders("2" + root, "15"),
          ...bothOrders("-4" + root, "-30"),
        ]),
        "independent-candidate": 225 / 4,
        "independent-original-left": 11 / 2,
        "independent-original-right": -11 / 2,
        "independent-extraneous": 225 / 4,
        "independent-set": ["{}", "∅", "empty set", "no solution", "no solutions"],
      }),
    },
  },
  "4.6-11": system(
    "n+6",
    "4n-5",
    "11/3",
    [...roots("29/3"), ...roots("87").map((value) => value + "/3"), "√87/3"],
    3.67,
    3.11,
  ),
  "4.6-12": system(
    "n+12",
    "6n-11",
    "23/5",
    [...roots("83/5"), ...roots("16.6"), ...roots("415").map((value) => value + "/5"), "√415/5"],
    4.6,
    4.07,
  ),
  "4.6-13": sphere("A spherical balloon", 148),
  "4.6-14": sphere("A spherical water tank", 624),
};
