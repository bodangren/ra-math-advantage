import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import {
  firstStepAdvice,
  recoveryChecks,
  stepInputs,
} from "@/lib/precalc/practice/transfer-recovery";
import { transferTask } from "@/convex/precalc/transferPractice";
import { tangentTransfer } from "@/lib/precalc/practice/tangent-transfer";
import change from "@/curriculum/precalc/skill-checks/change.json";
import rates from "@/curriculum/precalc/skill-checks/rates.json";
import polynomials from "@/curriculum/precalc/skill-checks/polynomials.json";
import tangent from "@/curriculum/precalc/skill-checks/tangent.json";
import rational from "@/curriculum/precalc/skill-checks/rational.json";
import transformations from "@/curriculum/precalc/skill-checks/transformations.json";
import selection from "@/curriculum/precalc/skill-checks/selection.json";
import modeling from "@/curriculum/precalc/skill-checks/modeling.json";
import graphs from "@/curriculum/precalc/skill-checks/graphs.json";
import zeros from "@/curriculum/precalc/skill-checks/zeros.json";
import tails from "@/curriculum/precalc/skill-checks/tails.json";
import sequences from "@/curriculum/precalc/skill-checks/sequences.json";
import exponents from "@/curriculum/precalc/skill-checks/exponents.json";
import fit from "@/curriculum/precalc/skill-checks/fit.json";
import composition from "@/curriculum/precalc/skill-checks/composition.json";
import logarithms from "@/curriculum/precalc/skill-checks/logarithms.json";
import logsolve from "@/curriculum/precalc/skill-checks/logsolve.json";
import semilog from "@/curriculum/precalc/skill-checks/semilog.json";
import periodic from "@/curriculum/precalc/skill-checks/periodic.json";
import circle from "@/curriculum/precalc/skill-checks/circle.json";
import waves from "@/curriculum/precalc/skill-checks/waves.json";
import inverse from "@/curriculum/precalc/skill-checks/inverse.json";
import identities from "@/curriculum/precalc/skill-checks/identities.json";
import polar from "@/curriculum/precalc/skill-checks/polar.json";
import motion from "@/curriculum/precalc/skill-checks/motion.json";
import conics from "@/curriculum/precalc/skill-checks/conics.json";
import vectors from "@/curriculum/precalc/skill-checks/vectors.json";
import matrices from "@/curriculum/precalc/skill-checks/matrices.json";
it("refers both binomial product checks to IM2 Lesson 11.3", () => {
  const checks = recoveryChecks(883, ["linear", "constant"]);
  expect(checks).toHaveLength(2);
  for (const check of checks) expect(check.earlierLesson).toBe("Integrated Math 2, Lesson 11.3");
});

it("routes all scored parts to a specific earlier step, retry and return with one copy per operation", () => {
  let count = 0;
  const returns = new Set<string>();
  for (const { row } of Object.values({
    ...change,
    ...rates,
    ...polynomials,
    ...tangent,
    ...rational,
    ...transformations,
    ...selection,
    ...modeling,
    ...graphs,
    ...zeros,
    ...tails,
    ...sequences,
    ...exponents,
    ...fit,
    ...composition,
    ...logarithms,
    ...logsolve,
    ...semilog,
    ...periodic,
    ...circle,
    ...waves,
    ...inverse,
    ...identities,
    ...polar,
    ...motion,
    ...conics,
    ...vectors,
    ...matrices,
  })) {
    for (let seed = 0; seed < (row === 776 ? 24 : 12); seed++) {
      const q = transferTask(row, seed + 1);
      const ids = q.parts.map((p) => p.id);
      const individual = ids.map((id) => {
        const checks = recoveryChecks(row, [id], seed + 1);
        expect(checks, row + " " + id).toHaveLength(1);
        const check = checks[0];
        expect(check).not.toHaveProperty("entry");
        expect(check.earlierLesson).toMatch(
          /^(Integrated Math [123], Lesson|AP Precalculus, Topic) \d+\.\d+/,
        );
        const tasks = [check.step, check.retry, check.returnTask];
        expect(new Set(tasks.map((t) => t.prompt)).size).toBe(3);
        for (const t of tasks) {
          expect(t.choices).toContain(t.answer);
          expect(t.explanation.trim().length).toBeGreaterThan(10);
          expect(t.prompt).not.toBe(q.prompt);
        }
        const task = check.returnTask;
        returns.add(task.prompt);
        for (const [choice, extra] of Object.entries(task.choicePractice ?? {})) {
          expect(task.choices).toContain(choice);
          expect(choice).not.toBe(task.answer);
          const full = [...tasks, extra.step, extra.retry];
          expect(new Set(full.map((t) => t.prompt)).size).toBe(5);
          for (const item of full) {
            expect(item.prompt.length).toBeLessThanOrEqual(512);
            expect(item.choices).toContain(item.answer);
            expect(item.choices.every((value) => value.length <= 128)).toBe(true);
          }
        }
        const prompts = task.choiceChecks ?? {};
        const wrong = task.choices.filter((option) => option !== task.answer);
        expect(Object.keys(prompts).sort(), check.title).toEqual([...wrong].sort());
        expect(new Set(Object.values(prompts)).size, check.title).toBe(wrong.length);
        for (const option of wrong) {
          const prompt = prompts[option];
          expect(prompt, check.title).toMatch(/\?$/);
          expect(prompt, check.title).not.toMatch(
            /[:;]|you (forgot|mistook|confused)|the answer is/i,
          );
          expect(prompt, check.title).not.toBe(task.explanation);
          if (task.answer.length > 5) expect(prompt, check.title).not.toContain(task.answer);
        }
        count++;
        return check;
      });
      const checks = recoveryChecks(row, ids, seed + 1);
      expect(checks.length).toBe(new Set(individual.map((c) => c.title)).size);
      for (const check of individual) expect(checks).toContainEqual(check);
      expect(recoveryChecks(row, [])).toEqual([]);
      expect(recoveryChecks(row, ["unrelated"])).toEqual([]);
    }
  }
  expect(count).toBe(6624);
  // Tangent graphs, inverse compositions and polynomial products reuse checks with new returns.
  expect(returns.size).toBe(360);
});
it("checks interval assembly separately from boundary decisions in Topic 1.8", () => {
  const [boundaries, signs, solution] = recoveryChecks(880, [
    "first",
    "middle",
    "last",
    "signs",
    "solution",
  ]);
  expect(boundaries.earlierLesson).toBe("Integrated Math 3, Lesson 7.4");
  expect(signs.earlierLesson).toBe("AP Precalculus, Topic 1.5");
  expect(solution.earlierLesson).toBe("Integrated Math 3, Lesson 7.6");
  expect(solution.step.answer).toBe("(−2, ∞)");
  expect(solution.retry.answer).toBe("{−5} ∪ (2, ∞)");
  expect(solution.returnTask.answer).toBe("(−∞, −6) ∪ (−6, 1) ∪ {4}");
  expect(recoveryChecks(880, ["solution"])).toEqual([solution]);
  expect(stepInputs(880, "solution", 1)).toEqual(["first", "middle", "last", "signs"]);
});
it("checks the direction of each inverse before returning to a shifted logarithm", () => {
  const [power] = recoveryChecks(904, ["inverseF"]);
  const [log] = recoveryChecks(904, ["inverseG"]);
  expect(recoveryChecks(904, ["inverseF", "inverseG"])).toEqual([power, log]);
  expect(power.step.answer).toBe("log₃(y)");
  expect(log.earlierLesson).toBe("Integrated Math 3, Lesson 6.1");
  expect(log.step.prompt).toContain("log₃(u − 4) = v");
  expect(log.step.answer).toBe("4 + 3^v");
  expect(log.retry.answer).toBe("2 + 5^w");
  expect(log.returnTask.prompt).toContain("3·log₃(t − 5) + 4");
  expect(log.returnTask.answer).toBe("5 + 3^((x − 4)/3)");
  for (let attempt = 1; attempt <= 12; attempt++) {
    const part = transferTask(904, attempt).parts.find((p) => p.id === "inverseG")!;
    expect(part.choices).not.toContain(log.returnTask.answer);
  }
});

it("uses separate checks for a missed conjugate, a product, and the total degree", () => {
  expect(recoveryChecks(870, ["imaginary", "constant", "degree"])).toHaveLength(3);
  expect(recoveryChecks(866, ["velocity1", "velocity3", "sign", "trend", "speed"])).toHaveLength(4);
  expect(recoveryChecks(640, ["absolute-minimum", "local-minimum"])).toHaveLength(2);
  expect(recoveryChecks(760, ["lower", "upper", "signs", "solution"])).toHaveLength(3);
  expect(recoveryChecks(999, ["degree"])).toEqual([]);
});

it("checks signed consecutive changes before returning to a common difference across several steps", () => {
  const [check] = recoveryChecks(891, ["difference"]);
  expect(check.earlierLesson).toBe("Integrated Math 1, Lesson 4.5");
  expect(check.step).toMatchObject({
    prompt: expect.stringContaining("9, 4 and −1"),
    answer: "−5",
  });
  expect(check.retry.answer).toBe("7");
  expect(check.returnTask).toMatchObject({
    prompt: expect.stringContaining("B(4) = −11 and B(7) = 1"),
    answer: "4",
  });
  expect(recoveryChecks(909, ["slope"])[0].title).toBe("Find a unit rate from two table entries");
});

it("reflects a line across y = x before finding the inverse exponential graph's asymptote", () => {
  const [check] = recoveryChecks(902, ["asymptote"]);
  expect(check.earlierLesson).toBe("Integrated Math 1, Lesson 5.6");
  expect(check.step.answer).toBe("(6, −1), x = 4");
  expect(check.retry.answer).toBe("(−3, 0), x = −5");
  expect(check.returnTask.answer).toBe("(1, 0) and (10, 1), x = 0, x > 0");
  expect(recoveryChecks(895, ["right"])[0].title).toBe(
    "Identify the end that approaches the horizontal asymptote",
  );
});

it("separates the sign of the missing sine from its magnitude on the return", () => {
  const [check] = recoveryChecks(923, ["missing"]);
  expect(check.step.answer).toBe("16/25");
  expect(check.retry.answer).toBe("−7/25");
  expect(check.returnTask.answer).toBe("5/13");
  const followUp = check.returnTask.choicePractice;
  expect(followUp?.["−5/13"]).toMatchObject({
    step: { prompt: expect.stringContaining("quadrant IV"), answer: "Negative" },
    retry: { prompt: expect.stringContaining("sign of r sin α"), answer: "Positive" },
  });
  expect(followUp?.["25/169"]).toMatchObject({
    step: { prompt: expect.stringContaining("sin² θ = 64/289"), answer: "8/17" },
    retry: { prompt: expect.stringContaining("(r sin α)² = 36"), answer: "6" },
  });
  expect(followUp?.["5/13"]).toBeUndefined();
  expect(recoveryChecks(923, ["square"])[0].returnTask.choicePractice).toBeUndefined();
});

it("uses total distance only for a separate speed miss on the cart question", () => {
  const advice = firstStepAdvice(860, ["velocity", "displacement"]);
  expect(advice).toContain("ending time");
  expect(advice).not.toMatch(/speed|distance/);
  expect(firstStepAdvice(860, ["displacement", "velocity", "speed"])).toMatch(
    /signed displacement first.*average velocity.*average speed.*total distance/i,
  );
  expect(firstStepAdvice(860, ["speed", "velocity"])).toBe("");
  expect(firstStepAdvice(860, ["displacement", "speed"])).toBe("");
  expect(stepInputs(860, "velocity", 1)).toEqual(["displacement"]);
  expect(stepInputs(860, "speed", 1)).toEqual([]);
});

it("points to the missed input before a rate conclusion only when the input is needed", () => {
  for (const [row, input, result, advice] of [
    [854, "first", "trend", /signed changes/],
    [854, "second", "trend", /signed changes/],
    [857, "lowerRate", "joinTime", /lower section/],
    [857, "joinTime", "fillTime", /times for both sections/],
    [857, "upperRate", "fillTime", /times for both sections/],
    [857, "fillTime", "graph", /graph/],
    [858, "rate2", "fastest", /interval width/],
    [859, "rate3", "order", /signed slopes/],
    [860, "displacement", "velocity", /signed displacement first.*elapsed time.*average velocity/i],
    [861, "right", "rate", /decreasing interval/],
    [862, "rate4", "least", /signed slopes/],
    [864, "rate1", "prediction", /first three rates/],
    [864, "rate4", "model", /all four rates/],
    [865, "rate3", "concavity", /all four rates/],
    [866, "velocity1", "trend", /signed velocities/],
    [866, "velocity2", "speed", /absolute values/],
  ] as const) {
    expect(firstStepAdvice(row, [input, result])).toMatch(advice);
    expect(firstStepAdvice(row, [result])).toBe("");
    expect(firstStepAdvice(row, [input])).toBe("");
  }
  for (let attempt = 1; attempt <= 12; attempt++) {
    const task = transferTask(861, attempt);
    const axis = task.parts.find((p) => p.id === "axis")!.answer;
    for (const part of task.parts.filter((p) => p.id === "left" || p.id === "right")) {
      const advice = firstStepAdvice(861, ["axis", part.id], attempt);
      if (part.answer === axis) expect(advice).toMatch(/vertex first/);
      else expect(advice).toBe("");
    }
  }
  expect(firstStepAdvice(854, ["first", "curve"])).toBe("");
  expect(firstStepAdvice(857, ["upperRate", "joinTime"])).toBe("");
  expect(firstStepAdvice(858, ["rate1", "largest"])).toBe("");
  expect(firstStepAdvice(864, ["rate4", "prediction"])).toBe("");
  expect(firstStepAdvice(866, ["velocity3", "sign"])).toBe("");
});

it("matches the teacher report to every scored part and its actual earlier question", () => {
  const html = readFileSync("../../outputs/hs-curriculum-review.html", "utf8");
  const required = JSON.parse(
    html.split("const apInputs = ")[1].split(";")[0].replace(/,\s*}/, "}"),
  ) as Record<string, string[]>;
  const report = JSON.parse(
    html.split('<script id="data" type="application/json">')[1].split("</script>")[0],
  ) as {
    apPractice: Record<
      string,
      {
        title: string;
        parts: Record<string, string>;
        listParts?: Record<string, string>;
        vertexHeight?: string;
        positiveRay?: string;
        equalLeg?: string;
        longLeg?: string;
      }
    >;
    apOperations: Record<string, { earlierLesson: string; step: unknown; skill: number }>;
    skills: { "Skill ID": string; "All lessons and evidence status": string }[];
  };
  expect(Object.keys(report.apPractice)).toHaveLength(112);
  for (const [id, item] of Object.entries({
    ...periodic,
    ...circle,
    ...waves,
    ...inverse,
    ...identities,
    ...polar,
    ...motion,
    ...conics,
    ...vectors,
    ...matrices,
  })) {
    const skill = report.skills[item.row - 1];
    expect(skill["Skill ID"]).toBe(id);
    const lessons = skill["All lessons and evidence status"].split(" | ");
    expect(lessons.some((l) => l.startsWith(item.lesson.replace("Topic ", "APPC.") + " "))).toBe(
      true,
    );
  }
  // This step supplies the rate. It only checks its interpretation in context.
  for (const [row, part, skill] of [
    [860, "velocity", 745],
    [870, "constant", 751],
    [872, "lowerCount", 777],
    [872, "upperCount", 777],
    [872, "crossings", 778],
    [760, "lower", 753],
    [760, "upper", 753],
    [856, "increasing", 39],
    [856, "decreasing", 39],
    [856, "constant", 39],
    [857, "lowerRate", 25],
    [857, "graph", 48],
    [863, "quantity", 48],
    [863, "intercept", 57],
    [863, "stop", 38],
    [866, "speed", 10],
    [760, "signs", 760],
    [760, "solution", 760],
    [858, "fastest", 735],
    [867, "left", 867],
    [867, "right", 867],
    [874, "coefficient", 769],
    [870, "linear", 751],
    [640, "local-maximum", 640],
    [640, "absolute-maximum", 640],
    [861, "axis", 699],
    [868, "degree", 686],
    [868, "coefficient", 690],
    [872, "lower", 696],
    [864, "prediction", 864],
    [866, "trend", 865],
    [878, "a", 868],
    [879, "lower", 992],
    [879, "zero", 879],
    [880, "signs", 760],
    [880, "first", 879],
    [880, "solution", 880],
    [881, "count", 810],
    [882, "left", 814],
    [818, "hole", 992],
    [883, "linear", 690],
    [767, "subtraction", 688],
    [884, "pascal", 769],
    [885, "remainder", 767],
    [886, "b", 646],
    [886, "c", 647],
    [886, "a", 644],
    [886, "x", 17],
    [886, "y", 32],
    [887, "domain", 201],
    [887, "range", 636],
    [887, "excluded", 992],
    [888, "prediction", 130],
    [888, "location", 888],
    [888, "validity", 145],
    [889, "rate", 50],
    [889, "spacing", 864],
    [889, "family", 864],
    [889, "residual", 141],
    [821, "constant", 972],
    [821, "inverse", 972],
    [821, "rule", 996],
    [821, "combined", 996],
    [890, "slope", 149],
    [890, "intercept", 149],
    [890, "prediction", 130],
    [890, "residual", 141],
    [890, "reliability", 888],
    [962, "formula", 101],
    [962, "capacity", 638],
    [962, "value", 822],
    [962, "allowed", 638],
    [42, "turn", 48],
    [42, "zero", 38],
    [42, "end", 48],
    [42, "symmetry", 39],
    [853, "first", 49],
    [853, "second", 49],
    [853, "third", 49],
    [853, "fourth", 49],
    [854, "first", 49],
    [854, "second", 49],
    [854, "trend", 49],
    [854, "curve", 854],
    [855, "lower", 37],
    [855, "upper", 37],
    [855, "positive", 37],
    [855, "negative", 37],
    [753, "first", 17],
    [753, "second", 17],
    [753, "quadratic", 706],
    [753, "total", 753],
    [776, "real", 776],
    [776, "imaginary", 776],
    [776, "multiplicity", 776],
    [776, "guaranteed", 776],
    [869, "leading", 31],
    [869, "lower", 31],
    [869, "parity", 953],
    [869, "symmetry", 953],
    [871, "left", 753],
    [871, "right", 753],
    [871, "leftCount", 777],
    [871, "rightCount", 777],
    [871, "leftBehavior", 778],
    [871, "rightBehavior", 778],
    [873, "left", 40],
    [873, "right", 40],
    [873, "intercept", 37],
    [875, "near", 32],
    [875, "far", 32],
    [875, "left", 40],
    [875, "right", 40],
    [876, "degree", 867],
    [876, "sign", 867],
    [876, "contact", 778],
    [876, "intercept", 32],
    [877, "degree", 686],
    [877, "coefficient", 868],
    [877, "left", 867],
    [877, "right", 867],
    [877, "notation", 877],
    [891, "difference", 70],
    [891, "initialA", 74],
    [891, "ratio", 891],
    [891, "initialG", 296],
    [891, "domain", 34],
    [892, "firstDiff", 67],
    [892, "firstRatio", 297],
    [892, "sameDiff", 67],
    [892, "sameRatio", 297],
    [892, "kind", 892],
    [893, "linear", 53],
    [893, "change", 53],
    [893, "factor", 273],
    [893, "unitRate", 50],
    [893, "unitFactor", 290],
    [894, "slope", 50],
    [894, "intercept", 74],
    [894, "base", 297],
    [894, "multiplier", 300],
    [894, "linearHalf", 32],
    [894, "expHalf", 783],
    [895, "initial", 268],
    [895, "magnitude", 266],
    [895, "direction", 277],
    [895, "curve", 854],
    [895, "range", 269],
    [895, "left", 673],
    [895, "right", 270],
    [896, "coefficient", 282],
    [896, "base", 682],
    [896, "half", 675],
    [896, "double", 294],
    [271, "amount", 32],
    [271, "meaning", 33],
    [271, "seconds", 294],
    [897, "offset", 897],
    [897, "factor", 290],
    [897, "initial", 290],
    [897, "output", 32],
    [897, "time", 685],
    [898, "linear", 141],
    [898, "exponential", 141],
    [898, "pattern", 140],
    [898, "fit", 898],
    [898, "limit", 145],
    [963, "slope", 50],
    [963, "square", 720],
    [963, "first", 720],
    [963, "base", 290],
    [963, "middle", 32],
    [899, "forward", 780],
    [899, "reverse", 780],
    [899, "middle", 692],
    [899, "constant", 31],
    [899, "domain", 722],
    [900, "shift", 955],
    [900, "scale", 692],
    [900, "outside", 31],
    [900, "excluded", 992],
    [900, "check", 780],
    [901, "branch", 706],
    [901, "domain", 160],
    [901, "vertex", 157],
    [901, "value", 706],
    [901, "verify", 782],
    [805, "power", 800],
    [805, "log", 800],
    [805, "reciprocal", 673],
    [805, "root", 675],
    [805, "calculator", 805],
    [902, "reflection", 157],
    [902, "point", 157],
    [902, "anchor", 157],
    [902, "asymptote", 157],
    [902, "domain", 160],
    [903, "output", 155],
    [903, "input", 155],
    [903, "rule", 800],
    [903, "check", 805],
    [801, "boundary", 801],
    [801, "range", 160],
    [801, "direction", 801],
    [801, "curve", 854],
    [801, "near", 801],
    [801, "far", 801],
    [803, "power", 670],
    [803, "denominator", 803],
    [803, "product", 803],
    [803, "domain", 803],
    [803, "base", 805],
    [904, "inverseF", 800],
    [904, "domain", 160],
    [904, "inverseG", 800],
    [904, "range", 160],
    [905, "power", 684],
    [905, "exact", 807],
    [905, "boundary", 801],
    [905, "product", 803],
    [905, "solution", 802],
    [906, "threshold", 684],
    [906, "exponential", 795],
    [906, "boundary", 801],
    [906, "endpoint", 805],
    [906, "logarithmic", 906],
    [907, "rate", 803],
    [907, "initial", 106],
    [907, "output", 805],
    [907, "input", 802],
    [907, "fitA", 149],
    [907, "fitB", 149],
    [908, "tick", 908],
    [908, "middle", 908],
    [908, "shape", 121],
    [908, "fit", 895],
    [909, "first", 805],
    [909, "slope", 50],
    [909, "intercept", 106],
    [909, "initial", 805],
    [909, "base", 805],
    [843, "period", 1006],
    [843, "equivalent", 843],
    [843, "value", 843],
    [843, "sign", 37],
    [843, "trend", 49],
    [843, "rate", 854],
    [850, "basis", 914],
    [850, "a", 844],
    [850, "b", 915],
    [850, "h", 848],
    [850, "d", 844],
    [910, "turn", 48],
    [910, "pause", 42],
    [910, "slope", 52],
    [910, "period", 843],
    [910, "repeat", 843],
    [911, "radius", 436],
    [911, "sine", 839],
    [911, "cosine", 839],
    [911, "tangent", 942],
    [911, "axis", 942],
    [911, "radians", 589],
    [912, "x", 911],
    [912, "y", 911],
    [912, "radius", 436],
    [912, "direction", 837],
    [913, "reference", 1005],
    [913, "leg", 575],
    [913, "sine", 840],
    [913, "cosine", 840],
    [913, "tangent", 942],
    [914, "coordinate", 911],
    [914, "first", 841],
    [914, "second", 841],
    [914, "third", 841],
    [914, "peak", 914],
    [914, "symmetry", 914],
    [915, "amplitude", 844],
    [915, "midline", 844],
    [915, "period", 843],
    [915, "frequency", 915],
    [915, "direction", 49],
    [915, "bend", 854],
    [916, "amplitude", 644],
    [916, "midline", 849],
    [916, "period", 646],
    [916, "shift", 647],
    [916, "start", 914],
    [916, "next", 914],
    [917, "a", 845],
    [917, "d", 844],
    [917, "period", 843],
    [917, "b", 915],
    [917, "predict", 842],
    [917, "residual", 141],
    [942, "slope", 52],
    [942, "reflection", 490],
    [942, "axes", 942],
    [942, "point", 942],
    [852, "isolate", 732],
    [852, "principal", 851],
    [852, "first", 976],
    [852, "last", 976],
    [852, "region", 760],
    [852, "boundary", 760],
    [918, "shift", 647],
    [918, "period", 846],
    [918, "left", 911],
    [918, "right", 911],
    [918, "direction", 644],
    [918, "bend", 854],
    [918, "height", 849],
    [920, "interval", 851],
    [920, "principal", 851],
    [920, "leg", 571],
    [920, "composite", 780],
    [920, "valid", 160],
    [921, "branch", 901],
    [921, "rule", 15],
    [921, "domain", 160],
    [921, "range", 851],
    [921, "point", 157],
    [921, "boundary", 918],
    [922, "sec", 725],
    [922, "csc", 725],
    [922, "cot", 725],
    [922, "pole", 847],
    [922, "zero", 847],
    [922, "range", 847],
    [923, "missing", 728],
    [923, "square", 727],
    [923, "double", 730],
    [923, "sum", 729],
    [923, "difference", 729],
    [923, "domain", 810],
    [924, "rewrite", 730],
    [924, "factor", 771],
    [924, "extreme", 976],
    [924, "allowed", 810],
    [924, "count", 852],
    [925, "family", 925],
    [925, "radius", 914],
    [925, "r1", 914],
    [925, "r2", 914],
    [925, "r3", 914],
    [925, "ray", 912],
    [925, "pole", 925],
    [925, "quadrant", 912],
    [925, "passes", 925],
    [926, "trend", 10],
    [926, "rate", 860],
    [926, "distance", 10],
    [926, "estimate", 97],
    [926, "farthest", 926],
    [927, "x", 32],
    [927, "y", 32],
    [927, "direction", 927],
    [927, "domain", 195],
    [927, "rule", 25],
    [928, "axis", 37],
    [928, "time", 17],
    [928, "height", 927],
    [928, "landing", 872],
    [928, "position", 927],
    [928, "peak", 744],
    [928, "collision", 927],
    [929, "horizontal", 860],
    [929, "vertical", 860],
    [929, "slope", 52],
    [929, "upright", 52],
    [929, "first", 927],
    [929, "second", 927],
    [930, "vx", 929],
    [930, "vy", 929],
    [930, "radius", 597],
    [930, "start", 911],
    [930, "omega", 860],
    [930, "end", 927],
    [931, "point", 32],
    [931, "upper", 706],
    [931, "lower", 706],
    [931, "function", 29],
    [931, "maximum", 1011],
    [931, "trend", 39],
    [931, "slope", 52],
    [932, "family", 932],
    [932, "h", 711],
    [932, "k", 711],
    [932, "constant", 692],
    [932, "zero", 931],
    [933, "horizontal", 932],
    [933, "vertical", 932],
    [933, "identity", 727],
    [933, "interval", 930],
    [933, "other", 933],
    [933, "inverse", 781],
    [934, "opposite", 583],
    [934, "squared", 436],
    [934, "cosine", 583],
    [934, "angle", 920],
    [935, "components", 492],
    [935, "magnitude", 436],
    [935, "direction", 851],
    [935, "sum", 935],
    [935, "scale", 935],
    [935, "dot", 935],
    [936, "start", 927],
    [936, "end", 927],
    [936, "change", 492],
    [936, "velocity", 929],
    [936, "distance", 436],
    [937, "shape", 937],
    [937, "reverse", 937],
    [937, "aa", 937],
    [937, "ab", 937],
    [937, "ba", 2],
    [937, "bb", 2],
    [938, "det", 938],
    [938, "area", 10],
    [938, "upperLeft", 938],
    [938, "second", 938],
    [938, "third", 938],
    [938, "last", 938],
    [938, "singular", 938],
    [939, "firstX", 939],
    [939, "firstY", 939],
    [939, "secondX", 939],
    [939, "secondY", 939],
    [939, "x", 937],
    [939, "y", 937],
    [939, "origin", 935],
    [939, "linear", 939],
    [940, "column", 939],
    [940, "order", 939],
    [940, "image", 937],
    [940, "reversed", 937],
    [940, "area", 938],
    [940, "undo", 938],
    [941, "stay", 11],
    [941, "enter", 941],
    [941, "leave", 941],
    [941, "remain", 11],
    [941, "steady", 937],
    [964, "square", 964],
    [964, "offset", 32],
    [964, "distance", 32],
    [964, "factor", 15],
    [964, "check", 32],
    [965, "length", 436],
    [965, "x", 935],
    [965, "y", 935],
    [965, "unit", 935],
    [965, "zero", 935],
    [966, "dot", 935],
    [966, "angle", 920],
    [966, "x", 935],
    [966, "y", 935],
    [966, "length", 436],
    [967, "initial", 101],
    [967, "horizontal", 47],
    [967, "vertical", 47],
    [967, "end", 927],
    [967, "speed", 436],
    [967, "final", 936],
    [967, "travel", 936],
    [968, "first", 937],
    [968, "next", 937],
    [968, "past", 938],
    [968, "total", 941],
    [968, "possible", 968],
    [968, "unique", 938],
    [857, "joinTime", 15],
    [857, "fillTime", 16],
    [858, "largest", 1],
    [860, "displacement", 1],
    [860, "speed", 9],
    [861, "left", 853],
    [861, "right", 853],
    [866, "velocity1", 860],
    [866, "velocity2", 860],
    [866, "velocity3", 860],
    [867, "coefficient", 31],
  ] as const) {
    expect.soft(report.apOperations[report.apPractice[row].parts[part]].skill, part).toBe(skill);
  }
  expect(recoveryChecks(870, ["linear"])[0].earlierLesson).toBe("Integrated Math 3, Lesson 1.3");
  expect(recoveryChecks(863, ["intercept"])[0].step.prompt).toMatch(/balance/i);
  const identity = recoveryChecks(884, ["identity"])[0].step;
  expect(identity.prompt).toMatch(/identity/i);
  expect(identity.explanation).toMatch(/coefficient/i);
  const titles = new Set<string>();
  for (const { row, title } of Object.values({
    ...change,
    ...rates,
    ...polynomials,
    ...tangent,
    ...rational,
    ...transformations,
    ...selection,
    ...modeling,
    ...graphs,
    ...zeros,
    ...tails,
    ...sequences,
    ...exponents,
    ...fit,
    ...composition,
    ...logarithms,
    ...logsolve,
    ...semilog,
    ...periodic,
    ...circle,
    ...waves,
    ...inverse,
    ...identities,
    ...polar,
    ...motion,
    ...conics,
    ...vectors,
    ...matrices,
  })) {
    const task = report.apPractice[row];
    expect(task.title).toBe(title);
    for (let seed = 0; seed < (row === 776 ? 24 : 12); seed++) {
      const question = transferTask(row, seed + 1);
      const parts =
        row === 913 && question.parts[0].answer !== "π/6"
          ? {
              ...task.parts,
              leg: question.parts[0].answer === "π/4" ? task.equalLeg! : task.longLeg!,
            }
          : row === 932 && question.parts[0].answer === "Parabola"
            ? { ...task.parts, k: task.vertexHeight! }
            : row === 925 && Number(question.parts[1].answer) > 0
              ? { ...task.parts, ray: task.positiveRay! }
              : row === 868 && seed % 3 === 1
                ? { ...task.parts, coefficient: report.apPractice[883].parts.constant }
                : question.parts[0].id === "unmatched"
                  ? task.listParts!
                  : task.parts;
      expect(Object.keys(parts)).toEqual(question.parts.map(({ id }) => id));
      for (const { id } of question.parts) {
        const [check] = recoveryChecks(row, [id], seed + 1);
        expect(parts[id]).toBe(check.title);
        const key = row + "." + id;
        let inputs = required[key] ?? [];
        if (row === 861 && id === (seed % 2 === 0 ? "right" : "left")) inputs = ["axis"];
        if (key === "879.zero") inputs = [seed % 2 === 0 ? "lower" : "upper"];
        if (key === "890.residual" && seed % 6 === 2) inputs = ["intercept"];
        if (key === "931.slope") inputs = [seed % 3 === 2 ? "lower" : "upper"];
        if (key === "932.k" && seed % 4 === 2) inputs = ["constant"];
        expect(stepInputs(row, id, seed + 1), key).toEqual(inputs);
        for (const input of inputs) expect(parts, key).toHaveProperty(input);
        titles.add(check.title);
        const op = report.apOperations[check.title];
        if (row === 776) expect(op.skill).toBe(776);
        if (key === "925.ray") expect(op.skill).toBe(912);
        expect(op.earlierLesson).toBe(check.earlierLesson);
        expect(op.step).toEqual(check.step);
        expect(Number.isSafeInteger(op.skill), check.title).toBe(true);
        const lesson = op.earlierLesson
          .replace(/^Integrated Math (\d), Lesson /, "IM$1.")
          .replace(/^AP Precalculus, Topic /, "APPC.");
        const placements =
          report.skills[op.skill - 1]["All lessons and evidence status"].split(" | ");
        expect(
          placements.some((text) => text.startsWith(lesson + " ")),
          check.title,
        ).toBe(true);
      }
    }
  }
  expect(titles.size).toBe(356);
  expect(Object.keys(report.apOperations).sort()).toEqual([...titles].sort());
});

it("checks the unmatched zero before finding either part of its conjugate", () => {
  for (const part of ["partnerReal", "partnerImaginary"]) {
    expect(stepInputs(776, part, 2)).toEqual(["unmatched"]);
    expect(firstStepAdvice(776, ["unmatched", part], 2)).toMatch(/zero without a partner first/i);
    expect(firstStepAdvice(776, [part], 2)).toBe("");
  }
  expect(firstStepAdvice(776, ["unmatched"], 2)).toBe("");
  for (const part of ["real", "imaginary"]) expect(stepInputs(776, part, 2)).toEqual([]);
});

it("checks the leading sign at both ends and degree parity only on the left", () => {
  for (const row of [867, 874, 877]) {
    for (const end of ["left", "right"]) {
      expect(firstStepAdvice(row, ["coefficient", end])).toMatch(
        /sign of the leading coefficient/i,
      );
      expect(firstStepAdvice(row, [end])).toBe("");
    }
  }
  for (const row of [874, 877]) {
    expect(firstStepAdvice(row, ["degree", "left"])).toMatch(/even or odd/i);
    expect(firstStepAdvice(row, ["degree", "right"])).toBe("");
  }
  expect(firstStepAdvice(877, ["degree", "coefficient", "notation"])).toBe("");
});

it("checks the multiplicities needed for least degree and crossings in Topic 1.5", () => {
  for (let n = 1; n <= 12; n++) {
    expect(stepInputs(870, "degree", n)).toEqual(["multiplicity"]);
    expect(stepInputs(872, "lowerCount", n)).toEqual(["lower"]);
    expect(stepInputs(872, "upperCount", n)).toEqual(["upper"]);
    expect(stepInputs(872, "crossings", n)).toEqual(["lowerCount", "upperCount"]);
  }
  expect(firstStepAdvice(870, ["multiplicity", "degree"])).toMatch(/conjugate.*degree/i);
  expect(firstStepAdvice(870, ["imaginary", "degree"])).toBe("");
  for (const zero of ["lower", "upper"]) {
    const count = zero + "Count";
    expect(firstStepAdvice(872, [zero, count, "crossings"])).toMatch(/zero.*odd/i);
    expect(firstStepAdvice(872, [count, "crossings"])).toMatch(/multiplicities.*odd/i);
    expect(firstStepAdvice(872, [zero, "crossings"])).toBe("");
  }
});

it("checks the signed sine before the three angle identities in Topic 3.12", () => {
  for (const part of ["double", "sum", "difference"]) {
    for (let n = 1; n <= 12; n++) expect(stepInputs(923, part, n)).toEqual(["missing"]);
    expect(firstStepAdvice(923, ["missing", part])).toMatch(/signed sine first/i);
  }
  expect(firstStepAdvice(923, ["missing", "square", "domain"])).toBe("");
});

it("separates the numerator, original divisor and angle count in Topic 3.12", () => {
  for (let n = 1; n <= 12; n++) {
    expect(stepInputs(924, "factor", n)).toEqual(["rewrite"]);
    expect(stepInputs(924, "extreme", n)).toEqual(["rewrite"]);
    expect(stepInputs(924, "allowed", n)).toEqual([]);
    expect(stepInputs(924, "count", n)).toEqual(["rewrite", "factor", "allowed"]);
  }
  for (const part of ["factor", "extreme", "count"])
    expect(firstStepAdvice(924, ["rewrite", part])).toMatch(/double.angle identity first/i);
  expect(firstStepAdvice(924, ["factor", "count"])).toMatch(/interior root/i);
  expect(firstStepAdvice(924, ["allowed", "count"])).toMatch(/original denominator/i);
  expect(firstStepAdvice(924, ["extreme", "count"])).toBe("");
});

it("checks the hole input and Pascal entry before their dependent answers", () => {
  for (let attempt = 1; attempt <= 12; attempt++) {
    expect(stepInputs(818, "height", attempt)).toEqual(["hole"]);
    expect(stepInputs(884, "coefficient", attempt)).toEqual(["pascal"]);
    expect(stepInputs(884, "identity", attempt)).toEqual([]);
    // Divide the original polynomials without finding either root.
    expect(stepInputs(885, "remainder", attempt)).toEqual([]);
  }
  expect(firstStepAdvice(818, ["hole", "height"])).toMatch(/hole first.*reduced rule/i);
  expect(firstStepAdvice(818, ["pole", "height"])).toBe("");
  expect(firstStepAdvice(884, ["coefficient", "pascal"])).toMatch(/Pascal entry first.*powers/i);
  expect(firstStepAdvice(884, ["pascal", "identity"])).toBe("");
  expect(firstStepAdvice(885, ["zero", "remainder"])).toMatch(/subtract.*denominator.*numerator/i);
  expect(firstStepAdvice(885, ["pole", "remainder"])).toMatch(/subtract.*denominator.*numerator/i);
  expect(firstStepAdvice(885, ["hole", "remainder"])).toBe("");
});

it("requires the principal interval only for the first inverse expression in Topic 3.9", () => {
  for (let attempt = 1; attempt <= 12; attempt++) {
    expect(stepInputs(920, "principal", attempt)).toEqual(["interval"]);
    expect(stepInputs(920, "composite", attempt)).toEqual(["leg"]);
  }
  expect(firstStepAdvice(920, ["principal", "interval"])).toMatch(
    /principal interval first.*angle/i,
  );
  expect(firstStepAdvice(920, ["principal"])).toBe("");
  expect(firstStepAdvice(920, ["interval"])).toBe("");
  expect(firstStepAdvice(920, ["interval", "composite"])).toBe("");
});

it("checks the restricted input interval before the inverse range or reflected angle", () => {
  for (let n = 1; n <= 12; n++) {
    expect(stepInputs(921, "range", n)).toEqual(["branch"]);
    expect(stepInputs(921, "point", n)).toEqual(["branch"]);
    for (const key of ["branch", "domain", "rule", "boundary"])
      expect(stepInputs(921, key, n)).toEqual([]);
  }
  const range = firstStepAdvice(921, ["branch", "range"]);
  expect(range).toMatch(/principal interval.*shift.*inverse range/i);
  expect(range).not.toMatch(/\bpoint\b/i);
  const point = firstStepAdvice(921, ["branch", "point"]);
  expect(point).toMatch(/principal interval.*point.*original function/i);
  expect(firstStepAdvice(921, ["branch", "point", "range"])).toMatch(/inverse range.*point/i);
  expect(firstStepAdvice(921, ["domain", "range", "point"])).toBe("");
  expect(firstStepAdvice(921, ["branch", "boundary"])).toBe("");
});

it("keeps the composition check and returns to a signed outer ratio in Topic 3.9", () => {
  const [order] = recoveryChecks(899, ["forward"]);
  const [composite] = recoveryChecks(920, ["composite"]);
  expect(composite).toEqual({ ...order, returnTask: expect.any(Object) });
  expect(order.returnTask.prompt).toContain("(g ∘ f)(2)");
  expect(order.returnTask.answer).toBe("5");
  const task = composite.returnTask;
  expect(task.prompt).toMatch(/arccos\(−12\/13\).*tan θ/);
  expect(task.answer).toBe("−5/12");
  expect(Math.tan(Math.acos(-12 / 13))).toBeCloseTo(-5 / 12);
  expect(task.choiceChecks?.["5/12"]).toMatch(/sign/i);
  expect(task.choiceChecks?.["−12/5"]).toMatch(/numerator/i);
  expect(task.explanation).toMatch(/quadrant II.*−12\/13.*5\/13/i);
  for (let attempt = 1; attempt <= 12; attempt++) {
    const part = transferTask(920, attempt).parts.find((p) => p.id === "composite")!;
    expect(part.answer).not.toBe(task.answer);
  }
});

it("keeps the earlier checks but returns to a scaled tangent branch in Topic 3.8", () => {
  const [boundary] = recoveryChecks(919, ["left"]);
  const [reflection] = recoveryChecks(916, ["amplitude"]);
  const [poles, direction] = recoveryChecks(918, ["left", "right", "direction"]);
  expect(recoveryChecks(918, ["right", "left"])).toEqual([poles]);
  expect(poles).toEqual({ ...boundary, returnTask: expect.any(Object) });
  expect(direction).toEqual({ ...reflection, returnTask: expect.any(Object) });
  expect(boundary.returnTask.answer).toBe("15π/2 and 17π/2");
  expect(reflection.returnTask.answer).toBe("−4");
  expect(poles.returnTask.prompt).toMatch(/−π\/2.*π\/3/);
  expect(poles.returnTask.answer).toBe("−2π/3 and −π/3");
  expect(poles.returnTask.explanation).toContain("π/6");
  expect(direction.returnTask.prompt).toContain("−5 tan(−3θ) + 2");
  expect(direction.returnTask.answer).toBe("The argument decreases and y increases");
  expect(direction.returnTask.explanation).toMatch(/−3.*−5/);
});

it("checks only the relevant inputs before tangent asymptotes and concavity", () => {
  expect(firstStepAdvice(918, ["shift", "left"])).toMatch(/center angle first.*half a period/i);
  expect(firstStepAdvice(918, ["period", "right"])).toMatch(/period first.*half a period/i);
  expect(firstStepAdvice(918, ["left", "right"])).toMatch(/^Move half a period/);
  expect(firstStepAdvice(918, ["shift", "period", "left", "direction", "bend"])).toMatch(
    /center angle and period first.*asymptotes.*signs of both multipliers.*direction.*concavity/i,
  );
  expect(firstStepAdvice(918, ["direction"])).toMatch(/signs of both multipliers/);
  expect(firstStepAdvice(918, ["direction"])).not.toMatch(/concavity/);
  expect(firstStepAdvice(918, ["bend", "height"])).toBe("");
  expect(firstStepAdvice(919, ["left", "right"])).toBe("");
});

it("distinguishes a wrong unit-circle ratio, vertical ray, boundary, limit and repeat", () => {
  expect(recoveryChecks(919, ["x", "y"])).toEqual(recoveryChecks(913, ["cosine", "sine"]));
  const checks = recoveryChecks(919, ["slope", "axes", "left", "right", "limit", "adjacent"]);
  expect(checks).toHaveLength(5);
  expect(checks[0].earlierLesson).toBe("Integrated Math 3, Lesson 9.2");
  for (const row of [911, 913]) {
    expect(recoveryChecks(row, ["tangent"])[0]).toEqual(checks[0]);
  }
  const ratio = transferTask(913, 1).parts.find(({ id }) => id === "tangent");
  expect(ratio?.feedback).toMatch(/Lesson 9\.3, Example 2.*special angles/i);
  expect(checks[1].earlierLesson).toBe("AP Precalculus, Topic 3.2");
  expect(checks[0].step.answer).toBe("−7/4");
  expect(checks[1].step.answer).toBe("Undefined");
  expect(checks[2].step.answer).toBe("π/2");
  expect(checks[3].step.answer).toBe("−∞");
  expect(checks[4].step.answer).toBe("π");
  expect(recoveryChecks(919, ["axes"])).toEqual([checks[1]]);
  expect(recoveryChecks(919, ["unrelated"])).toEqual([]);
});

it("reserves the labeled angles on the teacher sheets for independent work", () => {
  const sheet = Object.values(tangent)[0];
  const report = readFileSync("../../outputs/hs-curriculum-review.html", "utf8");
  const prompts = [
    sheet.entry.prompt,
    sheet.return.prompt,
    sheet.confirmation.prompt,
    ...Array.from(report.matchAll(/919: \[\s*"([^"]*unit circle[^"]*)"/g), (m) => m[1]),
  ];
  expect(prompts).toHaveLength(6);
  const labels = prompts.flatMap((p) => p.match(/−?\d+π\/\d+/g) ?? []);
  for (let seed = 0; seed < 12; seed++) {
    const angle = tangentTransfer(919, seed)!.prompt.match(/α = (−?\d+π\/\d+)/)![1];
    expect(labels).not.toContain(angle);
  }
  expect(tangentTransfer(918, 0)).toBeUndefined();
});

it("asks a different mathematical question for each incorrect recovery choice", () => {
  const choices = (row: number, part: string) =>
    recoveryChecks(row, [part])[0].returnTask.choiceChecks!;

  const graph = choices(857, "graph");
  expect(graph["(2, 6), (5, 9)"]).toMatch(/initial|starting|start/i);
  expect(graph["(2, 9), (3, 12)"]).toMatch(/second stage|seconds|elapsed/i);

  const rate = choices(859, "rate1");
  expect(rate["3"]).toMatch(/segment/i);
  expect(rate["−8"]).toMatch(/width|horizontal|input/i);

  const signs = choices(760, "solution");
  expect(signs["[3, ∞)"]).toContain("−5");
  expect(signs["[−5, 3]"]).toMatch(/between|interior|x = 0/i);

  const slope = choices(919, "slope");
  expect(slope["−12/5"]).toMatch(/sign|negative/i);
  expect(slope["5/12"]).toMatch(/divide|numerator|denominator/i);
});

it("does not reuse any scored unit-circle point or its revealed slope for the return problem", () => {
  const task = recoveryChecks(919, ["slope"])[0].returnTask;
  for (let seed = 0; seed < 12; seed++) {
    const q = tangentTransfer(919, seed)!;
    const point = `(${q.parts[0].answer}, ${q.parts[1].answer})`;
    expect(task.prompt).not.toContain(point);
    expect(task.answer).not.toBe(q.parts.find((p) => p.id === "slope")!.answer);
  }
  expect(task.prompt).toContain("(−5/13, −12/13)");
  expect(task.answer).toBe("12/5");
});

it("checks the operation behind a missed part before asking for the whole method", () => {
  const first = (row: number, part: string) => recoveryChecks(row, [part])[0].step;
  expect(first(857, "joinTime").prompt).toMatch(/=/);
  expect(first(857, "fillTime").answer).toMatch(/=/);
  expect(first(858, "largest").answer).toMatch(/−/);
  expect(first(860, "displacement").answer).toMatch(/−/);
  expect(first(860, "speed").answer).toMatch(/\|.*\|.*\+.*\|.*\|/);
  expect(first(861, "right").prompt).toMatch(/negative.*rate|rate.*negative/i);
  expect(first(866, "velocity2").answer).toMatch(/^−.*m\/s/);
  expect(first(867, "coefficient").prompt).toContain("(−x)");
});

it("uses the signed radius on each of the twelve polar questions and their repeats", () => {
  for (let n = 1; n <= 24; n++) {
    const signed = transferTask(925, n).parts.find((p) => p.id === "radius")!.answer;
    const [check] = recoveryChecks(925, ["ray"], n);
    expect(check.title).toBe(
      Number(signed) > 0
        ? "Keep a positive radius on the input ray"
        : "Locate a negative radius on the opposite ray",
    );
    expect(check.earlierLesson).toBe("AP Precalculus, Topic 3.13");
    expect(stepInputs(925, "ray", n)).toEqual(["radius"]);
    expect(stepInputs(925, "quadrant", n)).toEqual(["radius", "ray"]);
    for (const part of ["family", "pole", "passes"]) expect(stepInputs(925, part, n)).toEqual([]);
  }
  expect(firstStepAdvice(925, ["radius", "ray", "quadrant"])).toMatch(
    /signed radius first.*ray.*quadrant/i,
  );
  expect(firstStepAdvice(925, ["radius", "quadrant"])).toMatch(/signed radius first/i);
  expect(firstStepAdvice(925, ["ray", "quadrant"])).toMatch(/plotted ray first/i);
  expect(firstStepAdvice(925, ["ray"])).toBe("");
});

it("allows direct point mapping while checking the signed scale before the constant", () => {
  for (let n = 1; n <= 12; n++) {
    expect(stepInputs(886, "c", n)).toEqual(["b"]);
    for (const key of ["b", "a", "x", "y"]) expect(stepInputs(886, key, n)).toEqual([]);
    for (const key of ["domain", "range", "excluded"]) expect(stepInputs(887, key, n)).toEqual([]);
  }
  const horizontal = firstStepAdvice(886, ["b", "x"]);
  expect(horizontal).toMatch(/x-coordinate.*horizontal scale.*shift/i);
  expect(horizontal).not.toMatch(/y-coordinate/i);
  const vertical = firstStepAdvice(886, ["a", "y"]);
  expect(vertical).toMatch(/y-coordinate.*vertical scale.*shift/i);
  expect(vertical).not.toMatch(/x-coordinate/i);
  expect(firstStepAdvice(886, ["a", "x"])).toBe("");
  expect(firstStepAdvice(886, ["c", "y"])).toBe("");
  expect(firstStepAdvice(886, ["b", "c", "a", "x", "y"])).toContain(horizontal);
  expect(firstStepAdvice(886, ["b", "c", "a", "x", "y"])).toContain(vertical);
});

it("checks only the inner value for each missed composition order", () => {
  for (let n = 1; n <= 12; n++) {
    expect(stepInputs(899, "forward", n)).toEqual([]);
    expect(stepInputs(899, "reverse", n)).toEqual([]);
    const forward = firstStepAdvice(899, ["forward"], n);
    const reverse = firstStepAdvice(899, ["reverse"], n);
    expect(forward).toContain("g(x) first");
    expect(forward).not.toContain("f(x) first");
    expect(reverse).toContain("f(x) first");
    expect(reverse).not.toContain("g(x) first");
    expect(firstStepAdvice(899, ["forward", "reverse"], n)).toBe(forward + " " + reverse);
    expect(firstStepAdvice(899, ["middle", "domain"], n)).toBe("");
    expect(firstStepAdvice(900, ["check", "excluded"], n)).toBe("");
    expect(firstStepAdvice(901, ["branch", "verify"], n)).toBe("");
  }
});

it("checks the outside constant for k only when y is linear", () => {
  const [center] = recoveryChecks(932, ["h"], 3);
  for (let n = 1; n <= 24; n++) {
    const [height] = recoveryChecks(932, ["k"], n);
    const parabola = transferTask(932, n).parts[0].answer === "Parabola";
    if (parabola) {
      expect(height.title).toMatch(/vertex/i);
      expect([height.step.answer, height.retry.answer, height.returnTask.answer]).toEqual([
        "5",
        "−3",
        "4",
      ]);
      expect(recoveryChecks(932, ["h", "k"], n)).toEqual([center, height]);
      expect(recoveryChecks(932, ["k", "constant"], n).map((c) => c.title)).toEqual([
        recoveryChecks(932, ["constant"], n)[0].title,
        height.title,
      ]);
    } else expect(height).toEqual(center);
  }
});

it("separates counting distinct real zeros from solving the linear factors of an inequality", () => {
  const [count] = recoveryChecks(753, ["total"]);
  const [roots] = recoveryChecks(760, ["lower", "upper"]);
  expect(count.title).not.toBe(roots.title);
  expect(count.earlierLesson).toBe("AP Precalculus, Topic 1.5");
  expect(count.step).toMatchObject({
    answer: "2",
    prompt: expect.stringContaining("distinct real zeros"),
  });
  expect(count.retry.answer).toBe("1");
  expect(count.returnTask.answer).toBe("3");
  expect(firstStepAdvice(753, ["quadratic", "total"])).toMatch(/quadratic factor first/);
  for (const part of ["first", "second"]) {
    expect(firstStepAdvice(753, [part, "total"])).toMatch(/linear factor first/);
    expect(firstStepAdvice(753, [part, "quadratic", "total"])).toMatch(
      /linear and quadratic factors first/,
    );
  }
  expect(firstStepAdvice(753, ["total"])).toMatch(/count each real zero once/i);
  expect(firstStepAdvice(760, ["upper", "signs", "solution"])).toMatch(
    /roots first.*sign.*solution/i,
  );
  expect(firstStepAdvice(760, ["signs", "solution"])).toMatch(/sign.*first/i);
  expect(firstStepAdvice(760, ["solution"])).toBe("");
});

it.each([
  [852, "first", "isolate", /sine value first/i],
  [855, "negative", "upper", /zeros first/i],
  [869, "symmetry", "lower", /both coefficients/i],
  [871, "rightCount", "right", /zero first/i],
  [871, "leftBehavior", "leftCount", /multiplicity first/i],
  [880, "solution", "first", /boundaries first.*holes.*zero/i],
  [880, "solution", "middle", /boundaries first.*holes.*zero/i],
  [880, "solution", "last", /boundaries first.*holes.*zero/i],
  [880, "solution", "signs", /signs first/i],
  [886, "c", "b", /B first.*signed.*C/i],
  [896, "double", "base", /unit factor first/i],
  [900, "check", "shift", /p in G/],
  [900, "check", "scale", /q in F/],
  [900, "check", "outside", /d in F/],
  [901, "value", "branch", /restriction.*sign/i],
  [903, "check", "rule", /base.*first.*exponent/i],
  [909, "initial", "intercept", /intercept c.*starting value a/i],
  [909, "base", "slope", /slope m.*factor b/i],
  [905, "solution", "boundary", /domain.*product/i],
  [915, "frequency", "period", /period first.*divide 1/i],
  [892, "kind", "sameDiff", /differences.*type/i],
  [892, "kind", "sameRatio", /ratios.*type/i],
  [894, "intercept", "slope", /slope m.*intercept c/i],
  [894, "multiplier", "base", /base b.*coefficient k/i],
  [917, "b", "period", /period first.*divide 2/i],
  [928, "height", "time", /crossing time.*height/i],
  [928, "position", "landing", /landing time.*horizontal/i],
  [928, "collision", "time", /crossing time.*height/i],
  [928, "collision", "height", /height.*same time/i],
  [934, "cosine", "squared", /opposite side/i],
  [934, "angle", "cosine", /cosine first/i],
  [935, "magnitude", "components", /components of u first/i],
  [935, "direction", "components", /components of u first/i],
  [935, "sum", "components", /components of u first/i],
  [935, "scale", "components", /components of u first/i],
  [935, "dot", "components", /components of u first/i],
  [938, "area", "det", /determinant first.*absolute value/i],
  [938, "upperLeft", "det", /determinant first.*signed determinant/i],
  [938, "second", "det", /determinant first.*signed determinant/i],
  [938, "third", "det", /determinant first.*signed determinant/i],
  [938, "last", "det", /determinant first.*signed determinant/i],
  [939, "linear", "origin", /image of zero first.*shift.*linear/i],
  [941, "steady", "enter", /transfer percentages first.*steady state/i],
  [941, "steady", "leave", /transfer percentages first.*steady state/i],
  [965, "y", "length", /length first/i],
  [966, "angle", "dot", /dot product first/i],
  [968, "next", "first", /first minute.*second minute/i],
] as const)("checks the input for row %i before %s", (row, part, input, advice) => {
  expect(stepInputs(row, part, 1)).toContain(input);
  expect(firstStepAdvice(row, [part, input])).toMatch(advice);
  expect(firstStepAdvice(row, [part])).toBe("");
});

it("keeps the two sequence rules separate and accepts independent midpoint methods", () => {
  for (let n = 1; n <= 12; n++) {
    expect(stepInputs(892, "kind", n)).toEqual(["sameDiff", "sameRatio"]);
    expect(stepInputs(894, "intercept", n)).toEqual(["slope"]);
    expect(stepInputs(894, "multiplier", n)).toEqual(["base"]);
    expect(stepInputs(894, "linearHalf", n)).toEqual([]);
    expect(stepInputs(894, "expHalf", n)).toEqual([]);
  }
  expect(firstStepAdvice(892, ["kind", "firstDiff", "firstRatio"])).toBe("");
  expect(firstStepAdvice(894, ["slope", "multiplier", "linearHalf"])).toBe("");
  expect(firstStepAdvice(894, ["base", "intercept", "expHalf"])).toBe("");
  const both = firstStepAdvice(894, ["slope", "base", "intercept", "multiplier"]);
  expect(both).toMatch(/slope m.*intercept c.*base b.*coefficient k/i);
});

it("uses the chosen logarithm base and pairs each transformed coefficient with its own output", () => {
  for (let n = 1; n <= 12; n++) {
    expect(stepInputs(903, "check", n)).toEqual(["rule"]);
    expect(stepInputs(909, "initial", n)).toEqual(["intercept"]);
    expect(stepInputs(909, "base", n)).toEqual(["slope"]);
  }
  expect(firstStepAdvice(903, ["check", "input", "output"])).toBe("");
  expect(firstStepAdvice(909, ["base", "intercept"])).toBe("");
  expect(firstStepAdvice(909, ["initial", "slope"])).toBe("");
  const advice = firstStepAdvice(909, ["slope", "base", "intercept", "initial"]);
  expect(advice).toMatch(/slope m.*factor b/i);
  expect(advice).toMatch(/intercept c.*starting value a/i);
});

it("asks for the signed components once and only when a later operation also failed", () => {
  const downstream = ["magnitude", "direction", "sum", "scale", "dot"];
  expect(firstStepAdvice(935, ["components"])).toBe("");
  expect(firstStepAdvice(935, downstream)).toBe("");
  const advice = firstStepAdvice(935, [...downstream, "components"]);
  expect(advice).toMatch(/subtract.*tail.*head/i);
  expect(advice.match(/components of u first/gi)).toHaveLength(1);
});

it("keeps the zero inverse entry and the replacement matrix separate from the original determinant", () => {
  for (const part of ["first", "singular"]) {
    expect(stepInputs(938, part, 1)).toEqual([]);
    expect(firstStepAdvice(938, ["det", part])).toBe("");
  }
  expect(firstStepAdvice(938, ["det", "area", "last"])).toMatch(
    /absolute value.*signed determinant/i,
  );
});

it("rechecks the same reference angle on each special triangle leg and return", () => {
  const cases = {
    "π/6": ["30°", "3", "8", "11"],
    "π/4": ["45°", "2√2", "3√2", "5√2"],
    "π/3": ["60°", "4√3", "6√3", "5√3"],
  };
  for (let attempt = 1; attempt <= 24; attempt++) {
    const angle = transferTask(913, attempt).parts[0].answer as keyof typeof cases;
    const [degrees, step, retry, target] = cases[angle];
    const [check] = recoveryChecks(913, ["leg"], attempt);
    expect(check.title).toBe("Find the leg opposite " + degrees);
    expect(check.earlierLesson).toBe("Integrated Math 2, Lesson 4.4");
    for (const [q, expected] of [
      [check.step, step],
      [check.retry, retry],
      [check.returnTask, target],
    ] as const) {
      expect(q.prompt).toContain(degrees);
      expect(q.answer).toBe(expected);
    }
  }
});

it("separates the surviving denominator from the height of a hole", () => {
  const [check] = recoveryChecks(883, ["denominator"]);
  expect(check.earlierLesson).toBe("Integrated Math 3, Lesson 7.4");
  expect(check.step.prompt).toMatch(/vertical asymptote.*x − 6/);
  expect(check.step.answer).toBe("x = 6");
  expect(check.retry.answer).toBe("x = −5");
  expect(check.returnTask.prompt).toMatch(/x . e.*vertical asymptote.*−8/);
  expect(check.returnTask.answer).toBe("8");
  expect(check.returnTask.explanation).toContain("−8 + 8 = 0");
  expect(recoveryChecks(883, ["numerator"])[0].title).not.toBe(check.title);
});

it("checks coincident and horizontal endpoints after a vertical secant miss", () => {
  const [check] = recoveryChecks(929, ["upright"]);
  expect(check.returnTask.prompt).toMatch(/\(3, 1\).*\(3, 1\).*\(−2, 4\).*\(5, 4\)/);
  expect(check.returnTask.answer).toBe("No unique secant, then horizontal");
  expect(check.returnTask.explanation).toMatch(/same point.*zero slope/i);
});
