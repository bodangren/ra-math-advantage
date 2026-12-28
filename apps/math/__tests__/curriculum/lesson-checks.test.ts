import { describe, expect, it } from "vitest";
import { lessonChecks } from "../../lib/lesson-checks";

const stages = ["entry", "step", "retry", "returnTask"] as const;

describe("Integrated Math 3 optional lesson checks", () => {
  it("covers the 35 earlier steps at their first lesson", () => {
    const placements = Object.entries(lessonChecks).map(([lesson, checks]) => [
      lesson,
      checks.map((check) => check.earlierLesson),
    ]);
    expect(Object.fromEntries(placements)).toEqual({
      "1.1": [
        "Integrated Math 2, Lesson 8.1",
        "Integrated Math 1, Lesson 4.2",
        "Integrated Math 3, Lesson 1.1",
      ],
      "2.4": ["Integrated Math 2, Lesson 10.2", "Integrated Math 2, Lesson 11.2"],
      "3.2": ["Integrated Math 3, Lesson 1.4", "Integrated Math 2, Lesson 10.1"],
      "3.5": ["Integrated Math 3, Lesson 3.5"],
      "5.3": ["Integrated Math 1, Lesson 3.2"],
      "5.4": ["Integrated Math 1, Lesson 8.5", "Integrated Math 1, Lesson 8.5"],
      "6.1": ["Integrated Math 3, Lesson 6.1"],
      "1.3": ["Integrated Math 3, Lesson 1.3"],
      "1.4": ["Integrated Math 3, Lesson 1.3"],
      "1.5": ["Integrated Math 2, Lesson 12.5", "Integrated Math 3, Lesson 1.3"],
      "1.6": ["Integrated Math 2, Lesson 12.6", "Integrated Math 3, Lesson 1.3"],
      "1.7": ["Integrated Math 3, Lesson 1.4"],
      "2.1": ["Integrated Math 3, Lesson 2.1"],
      "7.4": ["Integrated Math 3, Lesson 2.4"],
      "3.4": ["Integrated Math 1, Lesson 3.2"],
      "4.1": ["Integrated Math 2, Lesson 12.9"],
      "4.2": ["Integrated Math 2, Lesson 12.9"],
      "4.3": ["Integrated Math 2, Lesson 10.4", "Integrated Math 2, Lesson 10.5"],
      "4.5": ["Integrated Math 2, Lesson 10.6", "Integrated Math 2, Lesson 10.6"],
      "7.3": ["Integrated Math 1, Lesson 3.2"],
      "8.1": ["Integrated Math 1, Lesson 9.3", "Integrated Math 1, Lesson 9.3"],
      "8.3": ["Integrated Math 1, Lesson 9.1", "Integrated Math 1, Lesson 9.4"],
      "9.2": ["Integrated Math 2, Lesson 4.5", "Integrated Math 3, Lesson 9.2"],
    });
  });

  it("offers five distinct problems per check with one selectable answer and worked feedback", () => {
    const checks = Object.values(lessonChecks).flat();
    expect(new Set(checks.map((check) => check.title.trim())).size).toBe(35);
    const questions = checks.flatMap((check) => {
        if (!check.confirmation) throw Error("Missing final question for " + check.title);
        return [...stages.map((stage) => check[stage]),check.confirmation];
    });
    expect(new Set(questions.map(({ prompt }) => prompt.trim())).size).toBe(175);
    for (const { prompt, choices, answer, explanation } of questions) {
      expect(prompt).not.toMatch(/hint|integrated math|worksheet|see above/i);
      expect([3, 4]).toContain(choices.length);
      expect(new Set(choices.map((choice) => choice.trim())).size).toBe(choices.length);
      expect(choices).toContain(answer);
      expect(explanation.trim().length).toBeGreaterThan(20);
      expect(explanation).not.toBe(answer);
    }
  });

  it("uses only feasible times and preserves the order of each signed rate", () => {
    const [flight, rate] = lessonChecks["1.1"];
    expect(flight.entry.answer).toBe("[0, 3] and [0, 20]");
    expect(flight.returnTask.answer).toBe("[0, 7] and [0, 80]");
    expect(rate.entry.answer).toBe("−4 and −3.9");
    expect(rate.returnTask.answer).toBe("5 and 5.2");
  });

  it("keeps nonreal roots distinct from irrational real roots", () => {
    const [square] = lessonChecks["1.5"];
    const [classify] = lessonChecks["1.6"];
    expect(square.entry.answer).toContain("4 ± 3i");
    expect(square.returnTask.answer).toContain("−5 ± 2i");
    expect(square.step.answer).toBe(String((14 / 2) ** 2));
    expect(square.retry.answer).toBe(String((-18 / 2) ** 2));
    expect(classify.entry.answer).toContain("40, two irrational real roots");
    expect(classify.returnTask.answer).toContain("−15, two nonreal roots");
  });

  it("retains zero coefficients, quotient exclusions and undefined table entries", () => {
    const [synthetic] = lessonChecks["3.4"];
    const [functions] = lessonChecks["4.1"];
    const [branches] = lessonChecks["7.3"];
    expect(synthetic.entry.answer).toBe("2, −4, 5, −6");
    expect(synthetic.returnTask.answer).toBe("−1, −1, −3, −18");
    expect(functions.entry.answer).toContain("x ≠ 3");
    expect(functions.returnTask.answer).toContain("x ≠ −4");
    expect(branches.entry.answer).toContain("−3, −7, undefined, 5, 1");
    expect(branches.returnTask.answer).toContain("4, 10, undefined, −6, 0");
  });

  it("checks both orders and restricts the square before the inverse return", () => {
    const [inverse] = lessonChecks["4.2"];
    expect(inverse.entry.answer).toBe("x for x ≥ 0, |x| for all real x. No.");
    expect(inverse.step.answer).toBe("24 and 6");
    expect(inverse.retry.answer).toBe("7 and 9");
    expect(inverse.returnTask.prompt).toContain("t ≥ 0");
    expect(inverse.returnTask.answer).toBe("s for s ≥ 1, t for t ≥ 0. Yes.");
  });

  it("separates root index, principal sign, distribution and like radicals", () => {
    const [power, principal] = lessonChecks["4.3"];
    const [distribute, combine] = lessonChecks["4.5"];
    for (const task of [
      distribute.entry,
      distribute.step,
      distribute.retry,
      distribute.returnTask,
    ]) {
      expect(task.prompt).toContain(" × (");
    }
    expect(power.entry.answer).toContain("1/25");
    expect(power.returnTask.answer).toContain("1/8");
    expect(principal.entry.answer).toContain("7|x|√2");
    expect(principal.returnTask.answer).toContain("5|t|√3");
    expect(distribute.entry.answer).toBe("10 + 2√3");
    expect(distribute.returnTask.answer).toBe("8 + √5");
    expect(combine.entry.answer).toBe("3√7");
    expect(combine.returnTask.answer).toBe("4√5");
  });

  it("checks wording separately from the sample and distinguishes reciprocal ratios", () => {
    const [wording, selection] = lessonChecks["8.1"];
    expect(wording.step.answer).toMatch(/excellent/);
    expect(wording.retry.answer).toMatch(/waste/);
    expect(selection.entry.answer).toMatch(/convenience/i);
    expect(selection.returnTask.answer).toMatch(/voluntary/i);
    const [triangle] = lessonChecks["9.2"];
    expect(triangle.entry.answer).toBe("21/29, 20/29, 21/20, 29/21, 29/20, 20/21");
    expect(triangle.returnTask.answer).toBe("45/53, 28/53, 45/28, 53/45, 53/28, 28/45");
  });
});

it("separates a change from a rate, preserves zero and checks inverse domains", () => {
  const rates = lessonChecks["1.1"][2];
  expect(rates.entry.answer).toBe("Falls by 6 cm per hour on average");
  expect(rates.returnTask.answer).toBe("Gains 7 L per minute on average");
  const roots = lessonChecks["3.2"][0];
  expect(stages.map((k) => roots[k].answer)).toEqual([
    "0 and 5",
    "−4 and 2",
    "0 and −7",
    "−3 and 4",
  ]);
  const inverse = lessonChecks["6.1"][0];
  expect(inverse.entry.answer).toBe("log₂(x − 5), x > 5");
  expect(inverse.returnTask.answer).toBe("3^x + 4, all real x");
});

function workedAnswers(lesson: string, index = 0) {
  const check = lessonChecks[lesson][index];
  return stages.map((stage) => check[stage].answer);
}

it("uses i squared in a product and conjugate quotient and keeps both imaginary factors", () => {
  expect(workedAnswers("1.3")).toEqual(["22 + 7i", "−1", "−28", "5 − i"]);
  expect(workedAnswers("1.4")).toEqual([
    "(x − 11i)(x + 11i) = 0, x = ±11i",
    "−64",
    "−169",
    "(2x − 5i)(2x + 5i) = 0, x = ±5i/2",
  ]);
});

it("distinguishes a principal root from both solutions after completing the square or applying the formula", () => {
  expect(workedAnswers("1.5", 1)).toEqual([
    "(x + 3)² = −36, x = −3 ± 6i",
    "9i",
    "±7i",
    "(x − 7)² = −25, x = 7 ± 5i",
  ]);
  expect(workedAnswers("1.6", 1)).toEqual([
    "−68, (3 ± i√17)/2",
    "4i√3",
    "6i√2",
    "−60, (−6 ± i√15)/3",
  ]);
});

it("uses all real zeros and distinguishes excluded and included endpoints on sign charts", () => {
  expect(workedAnswers("1.7")).toEqual([
    "+, −, + and −6 < x < 3",
    "−8 and 4",
    "−5 and 0",
    "−, +, − and x ≤ −2 or x ≥ 7",
  ]);
});

it("checks the leading term after cancellation before predicting both tails", () => {
  expect(workedAnswers("2.1")).toEqual([
    "−3x⁴, down and down",
    "3 and −7",
    "6 and 4",
    "2x⁵, down and up",
  ]);
});

it("checks the first subtraction, the quotient and the remainder limit for each slant asymptote", () => {
  expect(workedAnswers("7.4")).toEqual([
    "y = 2x + 6, 19/(x − 3) tends to 0",
    "4x, −12x + 9",
    "3x, 6x − 5",
    "y = 3x − 7, 22/(x + 2) tends to 0",
  ]);
});

it("offers a distinct check for every incorrect entry and return choice only", () => {
  const checks = Object.values(lessonChecks).flat();
  for (const [stage, count] of [
    ["entry", 77],
    ["returnTask", 78],
  ] as const) {
    const prompts = new Set<string>();
    for (const check of checks) {
      const { choices, answer, choiceChecks } = check[stage];
      const wrong = choices.filter((choice) => choice !== answer);
      expect(Object.keys(choiceChecks ?? {}).sort()).toEqual(wrong.sort());
      for (const choice of wrong) {
        const prompt = choiceChecks?.[choice]?.trim() ?? "";
        expect(prompt.length).toBeGreaterThan(15);
        expect(prompt).not.toContain(answer);
        expect(prompt).not.toMatch(/[:;]|you (?:forgot|missed|must have|confused)/i);
        prompts.add(prompt);
      }
    }
    expect(prompts.size).toBe(count);
  }
});

it("checks the sign, elapsed time and evidence for a constant rate separately", () => {
  const [, rate, change] = lessonChecks["1.1"];
  expect(rate.entry.choiceChecks?.["4 and 3.9"]).toMatch(/sign/i);
  expect(rate.entry.choiceChecks?.["−23 and −23.4"]).toMatch(/minutes/i);
  expect(change.entry.choiceChecks?.["Falls by exactly 6 cm in every hour"]).toMatch(/between/i);
  expect(change.returnTask.choiceChecks?.["Gains 6.4 L per minute on average"]).toMatch(/minute 4/i);
});

it("separates radical index and sign, endpoint inclusion and remainder size", () => {
  const power = lessonChecks["4.3"][0];
  expect(power.entry.choiceChecks?.["−(∛125)² = −25"]).toMatch(/reciprocal/i);
  expect(power.entry.choiceChecks?.["1/(√125)³ = 1/(625√5)"]).toMatch(/index/i);
  const sign = lessonChecks["1.7"][0].returnTask.choiceChecks;
  expect(sign?.["−, +, − and x < −2 or x > 7"]).toMatch(/equality|equal to zero/i);
  expect(sign?.["+, −, + and −2 ≤ x ≤ 7"]).toMatch(/minus/i);
  const line = lessonChecks["7.4"][0].returnTask.choiceChecks;
  expect(line?.["y = 3x + 7, 22/(x + 2) tends to 0"]).toMatch(/subtract/i);
  expect(line?.["y = 3x − 7, 22/(x + 2) tends to 22"]).toMatch(/denominator/i);
});

it("matches the missed operation without repeating correct work in a multi-part answer", () => {
  const pair = (lesson:string, index:number, stage:"entry"|"returnTask", choice:string) => {
    const task = lessonChecks[lesson][index][stage];
    expect(task.choices).toContain(choice);
    expect(choice).not.toBe(task.answer);
    const branch = task.choicePractice?.[choice];
    expect(branch, choice).toBeDefined();
    return [branch!.step.answer,branch!.retry.answer];
  };
  expect(pair("1.1",0,"entry","[0, 3] and [0, 15]")).toEqual(["28 m","45 m"]);
  expect(pair("1.5",0,"entry","(x + 4)² = −9 and x = −4 ± 3i")).toEqual(["−12x","18x"]);
  expect(pair("1.5",0,"returnTask","(x + 5)² = −4 and x = −5 ± 4i")).toEqual(["±8i","±11i"]);
  expect(pair("1.5",1,"entry","(x + 3)² = −36, x = −3 + 6i only")).toEqual(["±8i","±11i"]);
  expect(pair("1.6",0,"entry","40, two rational real roots")).toEqual(["Irrational","Rational"]);
  expect(pair("1.6",1,"entry","−68, 3 ± i√17")).toEqual(["8","6"]);
  expect(pair("1.7",0,"entry","+, −, + and −6 ≤ x ≤ 3")).toEqual(["No","Yes"]);
  expect(pair("1.7",0,"returnTask","−, +, − and x < −2 or x > 7")).toEqual(["No","Yes"]);
  expect(pair("1.7",0,"entry","−, +, − and x < −6 or x > 3")).toEqual(["Negative","Positive"]);
  expect(pair("1.7",0,"returnTask","+, −, + and −2 ≤ x ≤ 7")).toEqual(["Negative","Positive"]);
  expect(pair("2.1",0,"entry","−3x⁴, up and down")).toEqual(["Negative, negative","Negative, positive"]);
  expect(pair("2.1",0,"returnTask","2x⁵, up and down")).toEqual(["Negative, negative","Negative, positive"]);
  for (const [stage,choice] of [
    ["entry","+, −, + and −3 < x < 6"],
    ["returnTask","−, +, − and x ≤ −7 or x ≥ 2"],
  ] as const) {
    const task = lessonChecks["1.7"][0][stage];
    expect(task.choices).toContain(choice);
    expect(task.choicePractice?.[choice]).toBeUndefined();
    expect(task.choiceChecks?.[choice]).toMatch(/zero/);
  }
  const operations = lessonChecks["4.1"][0];
  expect(pair("4.1",0,"entry",operations.entry.choices[0])).toEqual(["−7x","11x"]);
  expect(pair("4.1",0,"returnTask",operations.returnTask.choices[1])).toEqual(["−6","9"]);
  expect(operations.entry.choicePractice?.[operations.entry.choices[1]]).toBeUndefined();
  expect(pair("4.3",0,"entry","−(∛125)² = −25")).toEqual(["1/36","1/125"]);
  expect(pair("7.3",0,"entry",lessonChecks["7.3"][0].entry.choices[0])).toEqual(["y = 6","y = −4"]);
  expect(pair("8.1",0,"entry","Convenience sampling. The wording favors keeping the program.")).toEqual(["Simple random","Stratified"]);
  expect(pair("8.1",1,"entry","Convenience sampling. The question leads riders to support a new route.")).toEqual(["Neutral","Leading"]);
  expect(pair("9.2",0,"returnTask","45/53, 28/53, 45/28, 53/28, 53/45, 28/45")).toEqual(["17/8","13/12"]);
});

it("reserves every alternate step for a real wrong choice and uses fresh questions", () => {
  const checks = Object.values(lessonChecks).flat();
  const prompts = new Set(checks.flatMap(c => stages.map(s=>c[s].prompt)));
  const branches = new Set<NonNullable<typeof checks[number]["entry"]["choicePractice"]>[string]>();
  for (const c of checks) for (const task of [c.entry,c.returnTask]) {
    for (const [choice,branch] of Object.entries(task.choicePractice ?? {})) {
      expect(task.choiceChecks?.[choice]).toBeTruthy();
      if (branches.has(branch)) continue;
      branches.add(branch);
      expect(branch.earlierLesson.trim()).toBeTruthy();
      for (const q of [branch.step,branch.retry]) {
        expect(prompts.has(q.prompt),q.prompt).toBe(false);
        prompts.add(q.prompt);
        expect(q.choices).toContain(q.answer);
        expect(new Set(q.choices).size).toBe(3);
        expect(q.explanation.length).toBeGreaterThan(20);
      }
    }
  }
  expect(branches.size).toBe(24);
});

it("distinguishes the mean from the median on the book count retry and confirmation", () => {
  const [books] = lessonChecks["8.3"];
  expect(books.retry.prompt).toContain("3, 7, 7 and 15");
  expect(books.retry.choices).toContain("7");
  expect(books.retry.answer).toBe(String((3 + 7 + 7 + 15) / 4));
  expect(books.confirmation?.prompt).toContain("2, 4, 4, 8 and 12");
  expect(books.confirmation?.choices).toContain("4.00 and 3.58");
  expect(books.confirmation?.answer).toBe("6.00 and " + Math.sqrt(64 / 5).toFixed(2));
});

it("uses a fresh population to distinguish the calculator outputs for spread", () => {
  const [, groups] = lessonChecks["8.3"];
  // The Module 8 practice test uses 3, 3, 9, 9 in m8-l3-q3-v2.
  expect(groups.step.prompt).not.toMatch(/3, 3, 9(?:,| and) 9/);
  expect(groups.step.prompt).toContain("4, 4, 14 and 14");
  expect(groups.step.choices).toContain("Sx = " + Math.sqrt(100 / 3).toFixed(2));
  expect(groups.step.answer).toBe("σx = " + Math.sqrt(100 / 4).toFixed(2));
  expect(groups.retry.choices).toContain(Math.sqrt(32 / 3).toFixed(2));
  expect(groups.retry.answer).toBe(Math.sqrt(32 / 4).toFixed(2));
});

it("checks comparison alone when both means and both standard deviations are correct", () => {
  const [, groups] = lessonChecks["8.3"];
  for (const [task, values, less, more] of [
    [groups.entry, "Means 14, 12. Spreads 5.20, 3.00.", "B", "A"],
    [groups.returnTask, "Means 16, 12. Spreads 2.00, 3.46.", "A", "B"],
  ] as const) {
    expect(task.answer).toBe(values + " " + less + " varies less.");
    const wrong = values + " " + more + " varies less.";
    expect(task.choices).toContain(wrong);
    expect(task.choiceChecks?.[wrong]).toMatch(/standard deviation/);
    const compare = task.choicePractice?.[wrong];
    expect(compare?.earlierLesson).toBe("Integrated Math 1, Lesson 9.6");
    expect(compare?.step.answer).toBe(more);
    expect(compare?.retry.answer).toBe(less);
    for (const choice of task.choices) {
      if (choice === task.answer || choice === wrong) continue;
      const practice = task.choicePractice?.[choice] ?? groups;
      const sameMeans = choice.split(".")[0] === values.split(".")[0];
      expect(practice.earlierLesson).toBe("Integrated Math 1, Lesson " + (sameMeans ? "9.4" : "9.1"));
    }
  }
});

function confirmation(id: string,index = 0) {
  const check = lessonChecks[id][index];
  if (!check.confirmation) throw Error("Missing final question for " + check.title);
  return check.confirmation.answer;
}

it("confirms flight limits, signed average rates and both survey decisions", () => {
  expect(confirmation("1.1")).toBe("[0, 6] and [0, 64]");
  expect(confirmation("1.1",1)).toBe("−6 and −6.56");
  expect(lessonChecks["1.1"][1].confirmation?.choices).toContain("−7 and −6.56");
  expect(confirmation("1.1",2)).toBe("Loses 8 L per minute on average");
  expect(lessonChecks["8.1"][0].confirmation?.prompt).toContain("sampling method");
  expect(confirmation("8.1")).toBe("Simple random sample. Should the school start earlier, later or at the same time?");
  expect(confirmation("8.1",1)).toBe("Convenience sample. People who do not use the park are missing.");
});

it("confirms complex division, nonreal pairs, real discriminants and the sign chart", () => {
  expect(confirmation("1.3")).toBe("2 + 3i");
  expect(confirmation("1.4")).toBe("(3x − 4i)(3x + 4i) = 0, x = ±4i/3");
  expect(confirmation("1.5")).toBe("(x − 3)² = −16, x = 3 ± 4i");
  expect(confirmation("1.5",1)).toBe("(x + 8)² = −9, x = −8 ± 3i");
  expect(confirmation("1.6")).toBe(((-2)**2 - 4*5*(-3)) + ", two rational real roots");
  expect(confirmation("1.6",1)).toBe("−56, x = 2 ± i√14/2");
  expect(confirmation("1.7")).toBe("+, −, + and −5 ≤ x ≤ 9");
});

it("confirms polynomial cancellations, zeros, synthetic substitution, domains and inverse rules", () => {
  expect(confirmation("2.1")).toBe("−5x³, up and down");
  expect(confirmation("3.2")).toBe("−6, 0 and 2");
  const row = confirmation("3.4").replaceAll("−","-").split(", ").map(Number);
  expect(row).toEqual([3,-9,22,3*(-3)**3-5*(-3)+8]);
  expect(confirmation("4.1")).toBe("3x − 11, x + 1, 2x² − 17x + 30, (2x − 5)/(x − 6) with x ≠ 6");
  expect(confirmation("4.2")).toBe("s for s ≥ 4, t for t ≤ 0. Yes.");
  expect(confirmation("6.1")).toBe("log₅(x + 7), x > −7");
});

it("checks real roots, asymptotes and all reciprocal ratios with fresh values", () => {
  expect(confirmation("4.3")).toBe("1/(∛216)² = 1/36");
  expect(confirmation("4.3",1)).toBe("6|v|√5 and 30√5");
  expect(confirmation("4.5")).toBe("12 − √2");
  expect(confirmation("4.5",1)).toBe("6√3");
  expect(confirmation("7.3")).toBe("1, −8, undefined, 16, 7 with x = 5 and y = 4");
  expect(confirmation("7.4")).toBe("y = 4x + 5, 17/(x − 2) tends to 0");
  const h = Math.hypot(12,35);
  expect(confirmation("9.2")).toBe(`12/${h}, 35/${h}, 12/35, ${h}/12, ${h}/35, 35/12`);
});

it("divides each term by the monomial and keeps the original denominator exclusions", () => {
  expect(workedAnswers("2.4")).toEqual([
    "4x³ − 3x² + 2, x ≠ 0",
    "a⁴, a ≠ 0",
    "1, b ≠ 0",
    "3m² − 2n + 5, m ≠ 0 and n ≠ 0",
  ]);
  expect(confirmation("2.4")).toBe("2t⁴ + 3t − 7, t ≠ 0");
});

it("tests both powers before accepting a quadratic substitution", () => {
  expect(workedAnswers("3.2", 1)).toEqual([
    "u = x³, 4u² − 7u + 2",
    "y¹⁰",
    "z¹²",
    "No. Twice 3 is 6, not 8.",
  ]);
  expect(confirmation("3.2", 1)).toBe("u = t⁵, 2u² + 9u − 4");
});

it("uses multiplicity and every even reduction in the two sign counts", () => {
  const check = lessonChecks["3.5"][0];
  expect(check.step.answer).toBe(String(3 + 2 + 1));
  expect(check.retry.answer).toBe(String(7 - 2 - 3));
  for (const [task, coefficients] of [
    [check.entry, [1, -2, -5, 4]],
    [check.returnTask, [1, 1, -1, 1, 3]],
    [check.confirmation!, [1, 2, 0, 0, -1, -7]],
  ] as const) {
    const degree = coefficients.length - 1;
    function changes(sign: number) {
      const values = coefficients.map((a, i) => a * sign ** (degree - i)).filter(Boolean);
      return values.filter((a, i) => i > 0 && a * values[i - 1] < 0).length;
    }
    const triples = [];
    for (let p = changes(1); p >= 0; p -= 2) {
      for (let n = changes(-1); n >= 0; n -= 2) {
        triples.push(`(${p}, ${n}, ${degree - p - n})`);
      }
    }
    expect(task.answer).toBe(triples.join(" or "));
  }
});

it("evaluates three continuous models and rounds only the balance to cents", () => {
  const [balance] = lessonChecks["5.3"];
  expect(balance.title).toBe("Calculate a continuously compounded balance");
  expect(balance.step.answer).toBe(String(5 * 2 ** (3 * 2)));
  expect(balance.retry.answer).toBe(String(3 * 4 ** (2 * 2)));
  for (const [task, principal, rate, years] of [
    [balance.entry, 730, 0.045, 4],
    [balance.returnTask, 1240, 0.035, 6],
    [balance.confirmation!, 850, 0.025, 3],
  ] as const) {
    const cents = (principal * Math.exp(rate * years)).toFixed(2);
    expect(task.answer).toBe("A(t) = " + principal + "e^(" + rate + "t), " + cents + " dollars");
  }
});

it("requires a paper plot and pairs each new term with its one-based index", () => {
  const [plot] = lessonChecks["5.4"];
  expect(plot.title).toBe("Extend and graph a geometric sequence");
  expect(plot.entry.prompt).toContain("5, −10, 20");
  expect(plot.step.answer).toBe("−14, 28");
  expect(plot.retry.answer).toBe("18, 6");
  for (const [task, first, ratio] of [
    [plot.entry, 5, -2],
    [plot.returnTask, 160, 0.5],
    [plot.confirmation!, -2, -3],
  ] as const) {
    const points = [4, 5, 6].map((n) => "(" + n + ", " + first * ratio ** (n - 1) + ")");
    expect(task.prompt).toMatch(/on paper/i);
    const alternatives = task.choices.filter((choice) => choice !== task.answer);
    expect(alternatives.some((choice) => choice.startsWith("(4, ") && choice.endsWith("Separate points."))).toBe(true);
    expect(alternatives.some((choice) => choice.endsWith("Connected points."))).toBe(true);
    expect(task.answer).toBe(points.join(", ").replaceAll("-", "−") + ". Separate points.");
  }
});

it("checks the term count only when the first included term is correct", () => {
  const [, series] = lessonChecks["5.4"];
  const count = series.entry.choicePractice?.["12, 3, 84"];
  expect(count?.earlierLesson).toBe("This lesson, counting terms in a series");
  expect(series.returnTask.choicePractice?.["−18, 4, 90"]).toEqual(count);
  expect(series.entry.choicePractice?.["6, 4, 90"]).toBeUndefined();
  expect(series.returnTask.choicePractice?.["18, 5, 198"]).toBeUndefined();
  for (const [step, start, end] of [[count!.step, 5, 10], [count!.retry, 7, 15]] as const) {
    expect(step.prompt).toContain(start + " through " + end);
    expect(step.answer).toBe(String(end - start + 1));
    expect(step.choices).toContain(String(end - start));
  }
});

it("counts both endpoints and sums only the terms at the requested indices", () => {
  const [, series] = lessonChecks["5.4"];
  expect(series.title).toBe("Sum a geometric series from a later index");
  expect(series.step.answer).toBe("−56");
  expect(series.retry.answer).toBe("324");
  for (const [task, coefficient, ratio, start, end] of [
    [series.entry, 3, 2, 3, 6],
    [series.returnTask, 9, -2, 2, 6],
    [series.confirmation!, 2, 3, 4, 6],
  ] as const) {
    const terms = [];
    for (let k = start; k <= end; k++) terms.push(coefficient * ratio ** (k - 1));
    const sum = terms.reduce((a, b) => a + b, 0);
    expect(task.answer).toBe([terms[0], terms.length, sum].join(", ").replaceAll("-", "−"));
  }
});

it("matches each independent operation to only one optional question in the same lesson", () => {
  const links = Object.entries(lessonChecks).flatMap(([lesson, checks]) =>
    checks.flatMap((check, index) =>
      (check.examples ?? []).map((n) => [lesson + "-" + n, index + 1]),
    ),
  );
  expect(links).toHaveLength(40);
  expect(Object.fromEntries(links)).toEqual({"1.1-6":2,"1.3-6":1,"1.4-7":1,"1.5-8":1,"1.6-3":2,"1.6-4":1,"2.1-1":1,"2.4-1":1,"2.4-2":2,"2.4-3":2,"3.2-4":1,"3.2-6":2,"3.2-7":2,"3.4-2":1,"3.5-2":1,"4.1-1":1,"4.1-2":1,"4.2-5":1,"4.2-6":1,"4.3-2":2,"4.3-5":1,"4.5-3":2,"4.5-5":1,"5.3-3":1,"5.4-2":1,"5.4-9":2,"6.1-4":1,"7.3-2":1,"7.3-4":1,"7.4-4":1,"8.1-2":2,"8.1-3":1,"8.3-1":1,"8.3-2":2,"8.3-3":2,"9.2-1":1,"9.2-2":1,"9.2-6":2,"9.2-10":2,"9.2-11":2});
});

it("separates the reference angle from the cosine sign and magnitude in IM3 Lesson 9.2", () => {
  const check = lessonChecks["9.2"][1];
  expect(check.entry.answer).toBe("π/6 and −√3/2");
  expect([check.step.answer, check.retry.answer]).toEqual(["41°", "π/5"]);
  expect(check.returnTask.answer).toBe("π/3 and −1/2");
  expect(check.confirmation?.answer).toBe("π/3 and 1/2");
  for (const [task, angle, sign, magnitude] of [
    [check.entry, "π/3 and −√3/2", "π/6 and √3/2", "π/6 and −1/2"],
    [check.returnTask, "π/6 and −1/2", "π/3 and 1/2", "π/3 and −√3/2"],
  ] as const) {
    expect(task.choices).toContain(angle);
    expect(task.choicePractice?.[angle]).toBeUndefined();
    const signCheck = task.choicePractice?.[sign];
    const sizeCheck = task.choicePractice?.[magnitude];
    expect([signCheck?.step.answer, signCheck?.retry.answer]).toEqual(["Negative", "Positive"]);
    expect([sizeCheck?.step.answer, sizeCheck?.retry.answer]).toEqual(["√2/2", "√3/2"]);
  }
});
