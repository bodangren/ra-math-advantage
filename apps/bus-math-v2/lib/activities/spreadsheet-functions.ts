import FormulaParser from "fast-formula-parser";

/** Functions taught in this course that the installed parser does not implement. */
type Argument = { value: unknown; omitted?: boolean; isCellRef?: boolean };
const error = FormulaParser.FormulaError;
function number(arg?: Argument, fallback?: number): number {
  if (!arg || arg.omitted) {
    if (fallback !== undefined) return fallback;
    throw error.VALUE;
  }
  if (arg.value instanceof Error) throw arg.value;
  const value = Number(arg.value);
  if (!Number.isFinite(value)) throw error.VALUE;
  return value;
}
function annuity(rate: number, periods: number, type: number) {
  if (rate <= -1 || periods <= 0 || ![0, 1].includes(type)) throw error.NUM;
  const growth = (1 + rate) ** periods;
  return {
    growth,
    factor:
      rate === 0 ? periods : ((1 + rate * type) * Math.expm1(periods * Math.log1p(rate))) / rate,
  };
}
function payment(rate: number, periods: number, present: number, future: number, type: number) {
  const { growth, factor } = annuity(rate, periods, type);
  return -(present * growth + future) / factor;
}
function interest(args: Argument[]) {
  const [rate, period, periods, present, future, type] = [
    number(args[0]),
    number(args[1]),
    number(args[2]),
    number(args[3]),
    number(args[4], 0),
    number(args[5], 0),
  ];
  if (!Number.isInteger(period) || period < 1 || period > periods) throw error.NUM;
  const pmt = payment(rate, periods, present, future, type);
  const growth = (1 + rate) ** (period - 1);
  const balance =
    present * growth +
    (rate === 0 ? pmt * (period - 1) : (pmt * (1 + rate * type) * (growth - 1)) / rate);
  return { pmt, interest: type === 1 && period === 1 ? 0 : (-balance * rate) / (1 + rate * type) };
}
function vector(arg?: Argument): unknown[] {
  if (!arg) throw error.VALUE;
  return Array.isArray(arg.value) ? arg.value.flat() : [arg.value];
}

function extreme(args: Argument[], combine: (left: number, right: number) => number): number {
  if (!args.length) throw error.VALUE;
  let result: number | undefined;
  for (const arg of args) {
    const isReference = arg.isCellRef || Array.isArray(arg.value);
    for (const value of vector(arg)) {
      if (value instanceof Error) throw value;
      if (arg.omitted || (isReference && typeof value !== "number")) continue;
      const numeric = number({ value });
      result = result === undefined ? numeric : combine(result, numeric);
    }
  }
  return result ?? 0;
}

function matchesWildcard(text: string, pattern: string[]): boolean {
  let index = 0;
  let token = 0;
  let star = -1;
  let restart = 0;
  while (index < text.length) {
    const current = pattern[token];
    if (current === "*") {
      star = token++;
      restart = index;
    } else if (current === "?" || current?.replace(/^~(?=.)/, "") === text[index]) {
      index++;
      token++;
    } else if (star !== -1) {
      token = star + 1;
      index = ++restart;
    } else {
      return false;
    }
  }
  return pattern.slice(token).every((current) => current === "*");
}

function criterion(arg: Argument): (value: unknown) => boolean {
  if (arg.value instanceof Error) throw arg.value;
  const text = typeof arg.value === "string" ? arg.value.toLowerCase() : undefined;
  const [, operator, operand] = text?.match(/^(<>|>=|<=|>|<|=)?([\s\S]*)$/) ?? [];
  let expected = text === undefined ? arg.value : operand;
  if (operand?.trim() && Number.isFinite(Number(operand))) expected = Number(operand);
  if (operand === "true" || operand === "false") expected = operand === "true";

  const pattern =
    typeof expected === "string" ? (expected.match(/~[~*?]|[\s\S]/g) ?? []) : undefined;
  return (value) => {
    if (value instanceof Error) throw value;
    const actual = typeof value === "string" ? value.toLowerCase() : value;
    if (!operator || operator === "=" || operator === "<>") {
      const match =
        pattern && typeof actual === "string"
          ? matchesWildcard(actual, pattern)
          : actual === expected;
      return operator === "<>" ? !match : match;
    }
    if (typeof actual !== "number" || typeof expected !== "number") return false;
    switch (operator) {
      case ">":
        return actual > expected;
      case ">=":
        return actual >= expected;
      case "<":
        return actual < expected;
      case "<=":
        return actual <= expected;
      default:
        return false;
    }
  };
}

function matrix(arg: Argument): unknown[][] {
  if (arg.omitted) throw error.VALUE;
  return Array.isArray(arg.value) ? arg.value : [[arg.value]];
}

function conditionalTotal(criteria: Argument[], sum?: Argument): number {
  if (!criteria.length || criteria.length % 2 !== 0) throw error.VALUE;
  const values = matrix(sum ?? criteria[0]);
  const filters = [];
  for (let index = 0; index < criteria.length; index += 2) {
    const range = matrix(criteria[index]);
    if (
      range.length !== values.length ||
      range.some((row, index) => row.length !== values[index].length)
    ) {
      throw error.VALUE;
    }
    filters.push({ range, matches: criterion(criteria[index + 1]) });
  }
  let total = 0;
  for (let row = 0; row < values.length; row++) {
    for (let col = 0; col < values[row].length; col++) {
      if (!filters.every(({ range, matches }) => matches(range[row][col]))) continue;
      const value = sum ? values[row][col] : 1;
      if (value instanceof Error) throw value;
      if (typeof value === "number") total += value;
    }
  }
  return total;
}

function shiftDecimal(value: number, places: number): number {
  const [coefficient, exponent = "0"] = value.toString().split("e");
  return Number(coefficient + "e" + (Number(exponent) + places));
}

function cashFlows(values: unknown[]): number[] {
  return values.filter((value): value is number => {
    if (value instanceof Error) throw value;
    return typeof value === "number";
  });
}

export const COURSE_FORMULA_FUNCTIONS = {
  MIN: (...args: Argument[]) => extreme(args, Math.min),
  MAX: (...args: Argument[]) => extreme(args, Math.max),
  SUMIFS: (sum: Argument, ...criteria: Argument[]) => conditionalTotal(criteria, sum),
  COUNTIFS: (...criteria: Argument[]) => conditionalTotal(criteria),
  ROUNDUP: (input: Argument, digits: Argument) => {
    const value = number(input);
    const places = Math.trunc(number(digits));
    if (value === 0 || places > 323) return value;
    if (places < -308) throw error.NUM;
    const shifted = shiftDecimal(Math.abs(value), places);
    if (!Number.isFinite(shifted)) return value;
    const rounded = Math.max(1, Math.ceil(shifted));
    return Math.sign(value) * shiftDecimal(rounded, -places);
  },
  SLN: (...args: Argument[]) => {
    const [cost, salvage, life] = args.map((arg) => number(arg));
    if (!life) throw error.DIV0;
    return (cost - salvage) / life;
  },
  DDB: (...args: Argument[]) => {
    const [cost, salvage, life, period, factor] = [
      number(args[0]),
      number(args[1]),
      number(args[2]),
      number(args[3]),
      number(args[4], 2),
    ];
    if (cost < 0 || salvage < 0 || life <= 0 || period <= 0 || period > life || factor <= 0)
      throw error.NUM;
    const rate = Math.min(factor / life, 1);
    const before = cost * (1 - rate) ** (period - 1);
    return Math.max(0, Math.min(before - salvage, before * rate));
  },
  PMT: (...args: Argument[]) =>
    payment(
      number(args[0]),
      number(args[1]),
      number(args[2]),
      number(args[3], 0),
      number(args[4], 0),
    ),
  PV: (...args: Argument[]) => {
    const { growth, factor } = annuity(number(args[0]), number(args[1]), number(args[4], 0));
    return -(number(args[2], 0) * factor + number(args[3], 0)) / growth;
  },
  FV: (...args: Argument[]) => {
    const { growth, factor } = annuity(number(args[0]), number(args[1]), number(args[4], 0));
    return -(number(args[3], 0) * growth + number(args[2], 0) * factor);
  },
  IPMT: (...args: Argument[]) => interest(args).interest,
  PPMT: (...args: Argument[]) => {
    const result = interest(args);
    return result.pmt - result.interest;
  },
  NPV: (...args: Argument[]) => {
    const rate = number(args[0]);
    if (rate === -1) throw error.DIV0;
    const flows = cashFlows(args.slice(1).flatMap((arg) => vector(arg)));
    return flows.reduce((sum, value, index) => sum + value / (1 + rate) ** (index + 1), 0);
  },
  IRR: (...args: Argument[]) => {
    const flows = cashFlows(vector(args[0]));
    if (!flows.some((value) => value < 0) || !flows.some((value) => value > 0)) throw error.NUM;
    let rate = number(args[1], 0.1);
    // Bound the search. A non-convergent cash flow must not stall a request.
    for (let step = 0; step < 100; step++) {
      if (rate <= -1 || !Number.isFinite(rate)) throw error.NUM;
      const value = flows.reduce((sum, flow, index) => sum + flow / (1 + rate) ** index, 0);
      if (Math.abs(value) < 1e-9) return rate;
      const derivative = flows.reduce(
        (sum, flow, index) => sum - (index * flow) / (1 + rate) ** (index + 1),
        0,
      );
      rate -= value / derivative;
    }
    throw error.NUM;
  },
  SWITCH: (...args: Argument[]) => {
    const value = args[0]?.value;
    for (let index = 1; index + 1 < args.length; index += 2) {
      if (value === args[index].value) return args[index + 1].value;
    }
    if (args.length % 2 === 0) return args.at(-1)!.value;
    throw error.NA;
  },
  XLOOKUP: (...args: Argument[]) => {
    const lookup = args[0]?.value;
    const keys = vector(args[1]);
    const values = vector(args[2]);
    const match = number(args[4], 0);
    const search = number(args[5], 1);
    if (
      keys.length !== values.length ||
      ![0, -1, 1, 2].includes(match) ||
      ![1, -1, 2, -2].includes(search)
    )
      throw error.VALUE;
    const indices = keys.map((_, index) => index);
    if (search < 0) indices.reverse();
    const comparable = (value: unknown) =>
      typeof value === "string" ? value.toLowerCase() : value;
    let candidate = -1;
    for (const index of indices) {
      const key = comparable(keys[index]);
      const target = comparable(lookup);
      let exact = key === target;
      if (match === 2 && typeof target === "string" && typeof key === "string") {
        const pattern =
          target
            .match(/~.|./g)
            ?.map((char) =>
              char === "*"
                ? ".*"
                : char === "?"
                  ? "."
                  : char.replace(/^~/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
            )
            .join("") ?? "";
        exact = new RegExp(`^${pattern}$`, "i").test(key);
      }
      if (exact) return values[index];
      if (
        typeof key === "number" &&
        typeof target === "number" &&
        ((match === -1 && key < target) || (match === 1 && key > target))
      ) {
        if (
          candidate < 0 ||
          (match === -1 ? key > Number(keys[candidate]) : key < Number(keys[candidate]))
        )
          candidate = index;
      }
    }
    if (candidate >= 0) return values[candidate];
    if (args[3] && !args[3].omitted) return args[3].value;
    throw error.NA;
  },
};
