import fields from "../../curriculum/prerequisite-fields.json";
import lessons from "../../curriculum/prerequisite-lessons.json";
import { links } from "../../curriculum/prerequisite-practice.json";
import type { Field } from "./im3-questions";

export const recentPrerequisiteLimit = 24;
export const stages = ["check", "practice", "retry"] as const;
export type Stage = (typeof stages)[number];
export function pairFor(courseKey: string, pair: string) {
  const row = links.find((link) => link.from + ">" + link.to === pair);
  return row && lessons.some((l) => l.course === courseKey && l.target && l.code === row.target)
    ? row
    : undefined;
}
export function stageFields(pair: string, stage: Stage): Field[] {
  if (!Object.hasOwn(fields, pair) || !stages.includes(stage)) return [];
  return fields[pair as keyof typeof fields][stage] as Field[];
}

// Different checks can lead to the same return problem. Match its scored part,
// not the link the student used to open it. A number is an earlier skill row.
function retryStep(from: number, to: number, part: number) {
  switch (to) {
    case 17:
      return from === 4 && part === 1 ? 4 : 15;
    case 117:
      return part === 0 ? 52 : 116;
    case 225:
      if (part === 2) return 221;
      return from === 221 && part === 0 ? "Set y to zero to find the x-intercept." : 180;
    case 256:
      return part < 2 ? 255 : 249;
    case 407:
      return part < 2 ? 414 : 415;
    case 408:
      return from === 416 ? [416, 416, 417][part] : [417, 417, 416][part];
    case 511:
      return [
        "Match the vertices of △RVS and △TVU in order. Which side joins the two matching endpoints?",
        512,
        "Identify the opposite angles at the intersection. What makes them equal?",
      ][part];
    case 515:
      return "Find the two angle vertices. Which segment joins them?";
    case 655:
      if (from === 246 && part === 0) return 246;
      return "Substitute your ordered pair into both equations. Which equation does it fail?";
    case 677:
      return [678, 680, 680, "Divide the radicands before you simplify."][part];
    case 710:
      return part < 2 ? 708 : 706;
    case 755:
      return [708, 708, "Undo the shift inside the square to find the real part.", 750][part];
    case 783:
      if (from === 676 && part === 0) return "Find a perfect fourth power that divides 162.";
      if (from === 675 && part === 3)
        return "A negative exponent gives a reciprocal. Use the denominator as the root index.";
      return from;
    case 786:
      return part === 2
        ? "Multiply the radicands. Then take out each square factor."
        : part < 2
          ? 681
          : 680;
    case 825:
      if (from === 347 && part === 0)
        return "Does the library select members at random within each age group?";
      if (from === 347 && part === 1) return "Who decides whether to join the online poll?";
      return from;
    case 831:
      if (from === 311 && part === 2)
        return "Subtract the mean from the first time. Keep the sign.";
      return from === 311 && part < 2 ? 311 : 356;
    case 929:
      if (from === 52 && part === 0)
        return "Subtract the starting x-coordinate from the ending x-coordinate.";
      return from;
    case 840:
      if (from === 1005)
        return [
          "Add one full turn to the negative angle. Locate the terminal ray.",
          1005,
          "Use the reference triangle. Divide the opposite leg by the adjacent leg.",
          "Compare the signs of the sine and cosine. What sign does their quotient have?",
        ][part];
  }
}

export function publicFields(pair: string, stage: Stage) {
  const [from, to] = pair.split(">").map(Number);
  return stageFields(pair, stage).map(([label, , options], part) => {
    const step = stage === "retry" ? retryStep(from, to, part) : undefined;
    const other =
      typeof step === "number" && step !== from
        ? links.find((row) => row.from === step && row.to === to)
        : undefined;
    return {
      label,
      options: options?.slice().sort(),
      help: other
        ? { id: other.from + "-" + other.to, title: other.title }
        : typeof step === "string"
          ? step
          : undefined,
    };
  });
}
