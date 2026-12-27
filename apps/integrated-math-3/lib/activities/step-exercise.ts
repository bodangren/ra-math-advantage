import { normalizeMathInput } from "@math-platform/practice-core";
import { matchesExpandedPolynomial } from "./expanded-polynomial-answer";

type StepExercise = {
  prompt: string;
  explain: string;
  feedback?: (answer: string) => string;
  accepts: (answer: string) => boolean;
};

function readPair(answer: string) {
  return normalizeMathInput(answer)
    .trim()
    .toLowerCase()
    .replace(/^\((.*)\)$/, "$1")
    .split(",")
    .map((part) => {
      const value = part.trim();
      return /^[+-]?\d+(?:\.0+)?$/.test(value) ? String(Number(value)) : value;
    });
}

function signed(n: number) {
  return n < 0 ? "− " + -n : "+ " + n;
}

function stepIndex(number: number) {
  return ((number - 1) * 7) % 24;
}

function divisorMagnitude(lesson: string, index: number) {
  return index + (lesson === "7.4" ? 9 : 15);
}

// Filter new questions only. Keep the original prompts and keys for saved work.
export function nextStepNumber(lesson: string, from: number) {
  // The IM2 N-CN.C.7 guided example gives both forms of this quadratic.
  if (lesson === "1.4" && from === 8) return 9;
  let number = from;
  if (lesson === "1.5") {
    // IM2 12.5 and IM3 1.5 give these terms. Changing the sign of b leaves (b/2)² unchanged.
    while ([1, 2, 4, 6, 12, 14].includes(number)) number++;
  }
  if (lesson === "2.4" || lesson === "7.4") {
    // Split the zeros of 2x + b between the lessons. Earlier checks give
    // the zeros of 2x + 9, 2x − 10 and x − 8 (equivalent to 2x − 16).
    while (number >= 1 && number <= 24) {
      const magnitude = divisorMagnitude(lesson, stepIndex(number));
      if (lesson === "2.4" ? magnitude > 24 : magnitude > 10 && magnitude <= 24 && magnitude !== 16)
        break;
      number++;
    }
  }
  return number;
}

export function stepExercise(lesson: string, number: number): StepExercise | undefined {
  if (!Number.isInteger(number) || number < 1 || number > 24) return;
  const sign = number % 2 ? 1 : -1;
  const index = stepIndex(number);
  let prompt: string, explain: string, key: number;
  switch (lesson) {
    case "1.4": {
      const left = `x² ${signed(sign * (index + 5))}x`;
      const right = (number % 4 < 2 ? -1 : 1) * (number + 8);
      const result = `${left} ${signed(-right)} = 0`;
      return {
        prompt: `Write ${left} = ${right} in zero form. Keep the coefficient of x² equal to 1. Enter the expanded equation with zero on the right.`,
        explain: `${right < 0 ? "Add" : "Subtract"} ${Math.abs(right)} ${right < 0 ? "to" : "from"} both sides. The equation is ${result}.`,
        accepts: (answer) =>
          answer.length <= 240 &&
          !/[^x²\d\s^+−–*/.=·×⋅-]/.test(answer) &&
          matchesExpandedPolynomial(answer, result),
      };
    }
    case "1.5": {
      const b = sign * (number + 12);
      key = (b / 2) ** 2;
      prompt = `Complete the square for x² ${signed(b)}x. Enter the constant to add as a number or a fraction.`;
      explain = `Divide ${b} by 2. Square the result. (${b / 2})² = ${key}.`;
      break;
    }
    case "1.6": {
      const a = (number % 4 < 2 ? 1 : -1) * (2 + (index % 3));
      const repeated = number % 12 === 6;
      const shift = number === 6 ? 3 : 5;
      const b = repeated ? 2 * a * shift : sign * (4 + Math.floor(index / 2));
      const c = repeated
        ? a * shift ** 2
        : (Math.floor(number / 3) % 2 ? 1 : -1) * (4 + (number % 5));
      key = b ** 2 - 4 * a * c;
      prompt = `Find the discriminant of ${a}x² ${signed(b)}x ${signed(c)} = 0. Enter a number.`;
      explain = `Use b² − 4ac. (${b})² − 4(${a})(${c}) = ${b ** 2} − (${4 * a * c}) = ${key}.`;
      break;
    }
    case "2.4":
    case "7.4": {
      const vertical = lesson === "7.4";
      const b = sign * divisorMagnitude(lesson, index);
      const denominator = `2x ${signed(b)}`;
      const numerator = vertical ? "x² + 5" : "x² + 7";
      const fraction = `(${numerator})/(${denominator})`;
      key = -b / 2;
      prompt = vertical
        ? `Find the vertical asymptote of f(x) = ${fraction}. Enter an equation in the form x = number.`
        : `Which value of x does the divisor in ${fraction} exclude? Enter a number or a fraction.`;
      explain =
        `Solve ${denominator} = 0. This gives x = ${key}. ` +
        (vertical
          ? `${numerator} is positive for every real x. No factor cancels. The vertical asymptote is x = ${key}.`
          : "Division by zero is undefined. Exclude this value.");
      break;
    }
    case "4.1": {
      const [inner, outer] = number % 2 ? ["g", "f"] : ["f", "g"];
      const x = number - 13;
      const first = (index % 5 < 2 ? 1 : -1) * (index + 14);
      const defined = number % 3 !== 0;
      const output = (number % 4 < 2 ? 1 : -1) * (index + 27);
      const second = defined ? String(output) : "undefined";
      const a = `(${x}, ${first})`,
        b = `(${x + 2}, ${-first})`;
      const c = `(${defined ? first : -first}, ${output})`,
        d = `(${x}, ${x + 2})`;
      const innerRule = `${inner} = {${number % 4 < 2 ? a + ", " + b : b + ", " + a}}`;
      const outerRule = `${outer} = {${index % 5 < 3 ? c + ", " + d : d + ", " + c}}`;
      prompt = `${inner === "f" ? innerRule : outerRule}. ${inner === "g" ? innerRule : outerRule}. Find (${outer}∘${inner})(${x}). Enter both outputs in order. Separate them with a comma. If a lookup has no output, enter undefined for that output.`;
      explain =
        `${inner}(${x}) = ${first}. ` +
        (defined
          ? `Use ${first} as the input for ${outer}. ${outer}(${first}) = ${output}.`
          : `The domain of ${outer} does not include ${first}. The composition is undefined.`);
      return {
        prompt,
        explain,
        accepts(answer) {
          if (answer.length > 100) return false;
          const values = readPair(answer);
          return values.length === 2 && values[0] === String(first) && values[1] === second;
        },
        feedback(answer) {
          const values = readPair(answer);
          if (values.length !== 2 || !values[0] || !values[1])
            return "Enter both outputs. " + explain;
          return (
            (values[0] === String(first)
              ? "Check the second lookup. "
              : "Check the first lookup. ") + explain
          );
        },
      };
    }
    case "4.4":
    case "7.3": {
      const root = lesson === "4.4";
      const h = sign * (index + 6);
      const k = (number % 4 < 2 ? 1 : -1) * (6 + ((index * 5 + (root ? 7 : 9)) % 24));
      const a = (number % 3 ? -1 : 1) * (2 + (index % 5));
      const input = `(x ${signed(-h)})`;
      const rule = `${a}${root ? "∛" : "/"}${input} ${signed(k)}`;
      const form = root ? "a∛(x − h) + k" : "a/(x − h) + k";
      prompt = `Write y = ${rule} in the form y = ${form}. Enter h, k in order. Use positive numbers for right or up. Use negative numbers for left or down.`;
      explain = `The expression ${input} is zero at x = ${h}. The graph moves ${Math.abs(h)} units ${h < 0 ? "left" : "right"}. The outside term moves it ${Math.abs(k)} units ${k < 0 ? "down" : "up"}. Thus h = ${h} and k = ${k}.`;
      return {
        prompt,
        explain,
        accepts(answer) {
          if (answer.length > 100) return false;
          const values = readPair(answer);
          return values.length === 2 && values[0] === String(h) && values[1] === String(k);
        },
        feedback(answer) {
          const values = readPair(answer);
          if (values.length !== 2 || !values[0] || !values[1])
            return "Enter both shifts. " + explain;
          if (values[0] === String(h)) return "Check the vertical shift. " + explain;
          if (values[1] === String(k)) return "Check the horizontal shift. " + explain;
          return "Check both shifts. " + explain;
        },
      };
    }
    case "5.1": {
      key = sign * (index + 1);
      const growing = number % 4 < 2;
      const term = `${number % 3 ? "3" : "−2"} · ${growing ? "2" : "(1/3)"}^x`;
      prompt = `Find the horizontal asymptote of f(x) = ${term} ${signed(key)}. Enter an equation in the form y = number.`;
      explain = `As x approaches ${growing ? "−∞" : "+∞"}, ${term} approaches zero. The horizontal asymptote is y = ${key}.`;
      break;
    }
    case "8.3": {
      const values = [index + 7, 11 + (number % 6), 4 + (index % 5), 9 + (number % 7)];
      if (number % 3 === 0) values.push(index + 3);
      const sum = values.reduce((a, b) => a + b);
      key = sum / values.length;
      prompt = `Find the arithmetic mean of these values. ${values.join(", ")}. Enter a number or a fraction.`;
      explain = `Add all ${values.length} values. ${values.join(" + ")} = ${sum}. Divide by ${values.length}. The mean is ${key}.`;
      break;
    }
    case "9.2": {
      const legs = [
        [3, 4],
        [5, 12],
        [8, 15],
        [7, 24],
        [20, 21],
        [12, 35],
      ];
      const [u, v] = legs[index % legs.length];
      // Keep the 3, 4, 5 family distinct from IM2 Lesson 4.2.
      const scale = (u === 3 ? 6 : 2) + Math.floor(index / legs.length);
      const x = sign * scale * (number % 3 ? u : v);
      const y = (number % 4 < 2 ? 1 : -1) * scale * (number % 3 ? v : u);
      key = Math.sqrt(x * x + y * y);
      prompt = `Find the distance from the origin to (${x}, ${y}). Enter a number.`;
      explain = `Square both coordinates. Add the squares. (${x})² + (${y})² = ${x * x + y * y}. Take the positive square root. The distance is ${key}.`;
      break;
    }
    case "9.6": {
      key = index + 3;
      const a = sign * key;
      prompt = `Find the amplitude of y = ${a} ${number % 3 ? "sin" : "cos"}(2x) ${signed(number + 3)}. Enter a number.`;
      explain = `Take the absolute value of the coefficient. The amplitude is |${a}| = ${key}.`;
      break;
    }
    default:
      return;
  }
  return {
    prompt,
    explain,
    accepts(answer) {
      if (answer.length > 240) return false;
      let value = answer.trim();
      if (lesson === "2.4") value = value.replace(/^x\s*(?:!=|≠|=)\s*/i, "");
      if (lesson === "7.4" || lesson === "5.1") {
        const axis = lesson === "7.4" ? /^x\s*=/i : /^y\s*=/i;
        if (!axis.test(value)) return false;
        value = value.replace(axis, "");
      }
      return /^[\d+−–./\s-]+$/.test(value) && matchesExpandedPolynomial(value, String(key));
    },
  };
}
