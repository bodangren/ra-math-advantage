import type { TransferResult } from "./transfer-question";
import type { LessonCheck } from "@math-platform/lesson-renderer/components";
import { changeRecovery } from "./change-recovery";
import { ratesRecovery } from "./rates-recovery";
import { tangentRecovery } from "./tangent-recovery";
import { rationalRecovery } from "./rational-recovery";
import { transformationsRecovery } from "./transformations-recovery";
import { selectionRecovery } from "./selection-recovery";
import { modelingRecovery } from "./modeling-recovery";
import { graphsRecovery } from "./graphs-recovery";
import { zerosRecovery } from "./zeros-recovery";
import { tailsRecovery } from "./tails-recovery";
import { sequencesRecovery } from "./sequences-recovery";
import { exponentsRecovery } from "./exponents-recovery";
import { fitRecovery } from "./fit-recovery";
import { compositionRecovery } from "./composition-recovery";
import { logarithmsRecovery } from "./logarithms-recovery";
import { logsolveRecovery } from "./logsolve-recovery";
import { semilogRecovery } from "./semilog-recovery";
import { periodicRecovery } from "./periodic-recovery";
import { circleRecovery } from "./circle-recovery";
import { wavesRecovery } from "./waves-recovery";
import { inverseRecovery } from "./inverse-recovery";
import { identitiesRecovery } from "./identities-recovery";
import { polarRecovery } from "./polar-recovery";
import { motionRecovery } from "./motion-recovery";
import { conicsRecovery, vertexHeight } from "./conics-recovery";
import { vectorsRecovery } from "./vectors-recovery";
import { matricesRecovery } from "./matrices-recovery";
import { representationsRecovery } from "./representations-recovery";
import { polynomialsRecovery } from "./polynomials-recovery";

// The offline teacher report checks these same answers before comparing missed steps.
const requiredInputs: Record<string, string[]> = {
  "753.total": ["first", "second", "quadratic"],
  "760.signs": ["lower", "upper"],
  "760.solution": ["lower", "upper", "signs"],
  "776.partnerReal": ["unmatched"],
  "776.partnerImaginary": ["unmatched"],
  "42.symmetry": ["turn", "end"],
  "801.near": ["direction"],
  "801.far": ["direction"],
  "852.principal": ["isolate"],
  "852.first": ["isolate"],
  "852.last": ["isolate"],
  "854.trend": ["first", "second"],
  "855.positive": ["lower", "upper"],
  "855.negative": ["lower", "upper"],
  "857.joinTime": ["lowerRate"],
  "857.fillTime": ["joinTime", "upperRate"],
  "857.graph": ["joinTime", "fillTime"],
  "858.fastest": ["rate1", "rate2", "rate3"],
  "859.order": ["rate1", "rate2", "rate3"],
  "860.velocity": ["displacement"],
  "861.rate": ["left", "right"],
  "862.least": ["rate1", "rate2", "rate3", "rate4"],
  "867.left": ["coefficient"],
  "867.right": ["coefficient"],
  "868.coefficient": ["degree"],
  "869.parity": ["leading", "lower"],
  "869.symmetry": ["leading", "lower"],
  "870.degree": ["multiplicity"],
  "871.leftCount": ["left"],
  "871.rightCount": ["right"],
  "871.leftBehavior": ["leftCount"],
  "871.rightBehavior": ["rightCount"],
  "872.lowerCount": ["lower"],
  "872.upperCount": ["upper"],
  // The crossing choice uses the two multiplicities in order, without the zero values.
  "872.crossings": ["lowerCount", "upperCount"],
  // Only the left limit uses the parity of the degree.
  "874.left": ["degree", "coefficient"],
  "874.right": ["coefficient"],
  "877.left": ["degree", "coefficient"],
  "877.right": ["coefficient"],
  "767.subtraction": ["first"],
  "767.constant": ["first", "subtraction"],
  "767.remainder": ["first", "subtraction", "constant"],
  "818.height": ["hole"],
  "880.solution": ["first", "middle", "last", "signs"],
  "884.coefficient": ["pascal"],
  "863.intercept": ["quantity"],
  "863.slope": ["quantity"],
  "863.stop": ["quantity", "intercept", "slope"],
  // The prediction uses the first four samples. The model must fit all five.
  "864.prediction": ["rate1", "rate2", "rate3"],
  "864.model": ["rate1", "rate2", "rate3", "rate4"],
  "865.concavity": ["rate1", "rate2", "rate3", "rate4"],
  "866.trend": ["velocity1", "velocity2", "velocity3"],
  "866.speed": ["velocity1", "velocity2", "velocity3"],
  // The point can be mapped from the given scales and shifts without writing the rule.
  "886.c": ["b"],
  "890.prediction": ["slope", "intercept"],
  "890.residual": ["slope", "intercept"],
  "890.reliability": ["prediction"],
  "891.initialA": ["difference"],
  "891.initialG": ["ratio"],
  "892.kind": ["sameDiff", "sameRatio"],
  "893.factor": ["linear"],
  "893.unitRate": ["linear", "change"],
  "893.unitFactor": ["linear", "factor"],
  "894.intercept": ["slope"],
  "894.multiplier": ["base"],
  "896.half": ["base"],
  "896.double": ["base"],
  // The ratio of consecutive changes gives b squared without the offset.
  "897.initial": ["offset", "factor"],
  "897.output": ["offset", "factor", "initial"],
  "897.time": ["offset", "factor", "initial"],
  "898.pattern": ["linear"],
  "898.fit": ["linear", "exponential"],
  // Direct evaluation of H can earn the point without establishing F(G(x)).
  "900.check": ["shift", "scale", "outside"],
  "901.value": ["branch"],
  "903.check": ["rule"],
  "905.solution": ["boundary", "product"],
  "907.initial": ["rate"],
  "907.output": ["rate", "initial"],
  "907.input": ["rate", "initial"],
  "909.initial": ["intercept"],
  "909.base": ["slope"],
  "909.intercept": ["first", "slope"],
  "909.slope": ["first"],
  "910.slope": ["turn"],
  "911.sine": ["radius"],
  "911.cosine": ["radius"],
  "911.tangent": ["sine", "cosine"],
  "913.leg": ["reference"],
  "913.sine": ["reference", "leg"],
  "913.cosine": ["reference"],
  "913.tangent": ["reference", "sine", "cosine"],
  "915.frequency": ["period"],
  "917.b": ["period"],
  "917.residual": ["predict"],
  "918.left": ["shift", "period"],
  "918.right": ["shift", "period"],
  "918.bend": ["direction"],
  "919.slope": ["x", "y"],
  "920.principal": ["interval"],
  "920.composite": ["leg"],
  "921.range": ["branch"],
  "921.point": ["branch"],
  "923.double": ["missing"],
  "923.sum": ["missing"],
  "923.difference": ["missing"],
  "924.factor": ["rewrite"],
  "924.extreme": ["rewrite"],
  // Both sine extremes give the same denominator check, regardless of the angle.
  "924.count": ["rewrite", "factor", "allowed"],
  "925.ray": ["radius"],
  "925.quadrant": ["radius", "ray"],
  "928.time": ["axis"],
  "928.height": ["time"],
  "928.position": ["landing"],
  "928.collision": ["time", "height"],
  "929.slope": ["horizontal", "vertical"],
  "934.cosine": ["opposite", "squared"],
  "934.angle": ["cosine"],
  "935.magnitude": ["components"],
  "935.direction": ["components"],
  "935.sum": ["components"],
  "935.scale": ["components"],
  "935.dot": ["components"],
  "936.change": ["start", "end"],
  "936.velocity": ["change"],
  "936.distance": ["start"],
  "938.area": ["det"],
  "938.upperLeft": ["det"],
  "938.second": ["det"],
  "938.third": ["det"],
  "938.last": ["det"],
  "939.linear": ["origin"],
  "941.steady": ["enter", "leave"],
  "963.first": ["square"],
  "963.middle": ["base"],
  "964.factor": ["square", "offset", "distance"],
  "965.x": ["length"],
  "965.y": ["length"],
  "966.angle": ["dot"],
  "966.length": ["x", "y"],
  "967.initial": ["horizontal", "vertical"],
  "967.end": ["initial", "horizontal", "vertical"],
  "967.speed": ["horizontal", "vertical"],
  "967.final": ["end"],
  "967.travel": ["speed"],
  "968.next": ["first"],
};

export function stepInputs(row: number, part: string, attempt: number): readonly string[] {
  const key = row + "." + part;
  // The decreasing interval ends at the vertex on upward forms and starts there on downward forms.
  if (row === 861 && part === (attempt % 2 === 1 ? "right" : "left")) return ["axis"];
  if (key === "879.zero") return [attempt % 2 === 1 ? "lower" : "upper"];
  // At week zero only the intercept affects the residual.
  if (key === "890.residual" && attempt % 6 === 3) return ["intercept"];
  if (key === "931.slope") return [attempt % 3 === 0 ? "lower" : "upper"];
  if (key === "932.k" && attempt % 4 === 3) return ["constant"];
  return requiredInputs[key] ?? [];
}

export function needsEarlierPractice(row: number, result: TransferResult | null, parts: string[]) {
  if (!result) return false;
  // A wrong input can explain a later error. Check the input first.
  const relevant = (part: string) =>
    parts.includes(part) &&
    !stepInputs(row, part, result.attempt).some((id) => result.missed.includes(id));
  return (
    (result.score < result.maxScore && result.missed.some(relevant)) ||
    result.stepProgress?.some(
      (step) => step.missedAt < result.attempt && step.correct < 3 && relevant(step.partId),
    )
  );
}

export function firstStepAdvice(row: number, missed: string[], attempt = 1): string {
  const has = (part: string) => missed.includes(part);
  if (row === 753 && has("total")) {
    const linear = has("first") || has("second");
    const count = "Count each real zero once. A repeated factor does not add another zero.";
    if (linear && has("quadratic")) return "Check the linear and quadratic factors first. " + count;
    if (linear) return "Check each missed linear factor first. " + count;
    if (has("quadratic")) return "Check the quadratic factor first. " + count;
    return count;
  }
  if (row === 776 && has("unmatched") && (has("partnerReal") || has("partnerImaginary")))
    return "Find the zero without a partner first. For its conjugate, keep the real part and reverse the sign of the imaginary part.";
  if (row === 760) {
    if ((has("lower") || has("upper")) && (has("signs") || has("solution")))
      return "Check the roots first. Test the sign on each interval before choosing the solution.";
    if (has("signs") && has("solution"))
      return "Check the signs first. Then choose the intervals that satisfy the inequality.";
  }
  if (row === 801 && has("direction") && (has("near") || has("far"))) {
    return "Check the direction first. Use the base and the sign of the multiplier. Then check the limits at both ends of the graph.";
  }
  if (row === 818 && has("hole") && has("height"))
    return "Find the input at the hole first. Substitute it into the reduced rule to find the missing height.";
  if (row === 852 && has("isolate") && (has("principal") || has("first") || has("last")))
    return "Check the sine value first. Divide both sides by 2. Find both angles in the given interval.";
  if (row === 854 && has("trend") && (has("first") || has("second")))
    return "Check both signed changes first. Subtract the starting output from the ending output on each interval. Compare the changes from left to right.";
  if (row === 855 && (has("lower") || has("upper")) && (has("positive") || has("negative")))
    return "Find both zeros first. Use them to separate the positive and negative intervals.";
  if (row >= 857 && row <= 866 && missed.some((part) => stepInputs(row, part, attempt).some(has))) {
    if (row === 857) {
      if (has("lowerRate") && has("joinTime"))
        return "Check the height rate in the lower section first. Divide the rise by that rate to find the time to the joint.";
      if (has("fillTime") && (has("joinTime") || has("upperRate")))
        return "Check the times for both sections first. Add them to find the total time.";
      return "Check the time at the joint and the total time first. Use them for the bend and endpoint on the graph.";
    }
    if (row === 858)
      return "Divide each change in output by its interval width. Compare the rates, including their signs.";
    if (row === 859 || row === 862)
      return "Check the signed slopes first. Divide the rise by the run on each segment. Compare the slopes from least to greatest.";
    if (row === 860) {
      const advice =
        "Check the signed displacement first. Subtract the starting position from the ending position. To find elapsed time, subtract the starting time from the ending time. Divide the displacement by the elapsed time to find average velocity.";
      return has("speed")
        ? advice +
            " For average speed, divide the total distance, including the return trip, by the elapsed time."
        : advice;
    }
    if (row === 861 && has("axis") && has(attempt % 2 === 1 ? "right" : "left"))
      return "Find the input at the vertex first. Average the two zeros. Check which side of the vertex falls as the input increases.";
    if (row === 861)
      return "Find both endpoints of the decreasing interval first. Divide the change in output by the interval width.";
    if (row === 864 && has("prediction") && stepInputs(row, "prediction", attempt).some(has))
      return "Check the first three rates. Use their pattern to work backward one interval. Check the last rate separately for the model.";
    if (row === 864 || row === 865)
      return "Check all four rates first. Compare the changes between consecutive rates before you decide whether a quadratic fits.";
    if (row === 866)
      return "Check the signed velocities first. Compare the signed values for velocity and the absolute values for speed.";
  }
  if (row === 867 || row === 874 || row === 877) {
    if (has("left") && (has("coefficient") || has("degree")))
      return "Check the sign of the leading coefficient. Check whether the degree is even or odd. On the left, an odd power reverses the sign.";
    if (has("right") && has("coefficient"))
      return "Check the sign of the leading coefficient. On the right, the leading term has that sign.";
  }
  if (row === 869 && (has("leading") || has("lower")) && (has("parity") || has("symmetry")))
    return "Check both coefficients in f(−x). Compare each term with f(x) and −f(x) before you decide the symmetry.";
  if (row === 871) {
    if ((has("left") && has("leftCount")) || (has("right") && has("rightCount")))
      return "Find the zero first. Count every factor that vanishes there. Then check the graph on both sides.";
    if ((has("leftCount") && has("leftBehavior")) || (has("rightCount") && has("rightBehavior")))
      return "Check the multiplicity first. An odd multiplicity gives a crossing. Use the sign on the right to find the direction.";
  }
  if (row === 880 && has("solution") && (has("first") || has("middle") || has("last")))
    return "Check the boundaries first. Exclude holes and vertical asymptotes. Include each zero for ≥ 0. Check the signs before you combine intervals.";
  if (row === 880 && has("signs") && has("solution"))
    return "Check the signs first. Test one input in each interval. Check the zero and the excluded inputs separately.";
  if (row === 886) {
    const advice = [];
    if (has("b") && has("c"))
      advice.push(
        "Check B first. Take the reciprocal of the signed horizontal scale. Expand B(x − h) to find C.",
      );
    if ((has("b") || has("c")) && has("x"))
      advice.push(
        "Multiply the original x-coordinate by the given horizontal scale. Then apply the horizontal shift.",
      );
    if (has("a") && has("y"))
      advice.push(
        "Multiply the original y-coordinate by the given vertical scale. Then apply the vertical shift.",
      );
    return advice.join(" ");
  }
  if (row === 896 && has("base") && (has("half") || has("double")))
    return "Check the unit factor first. Take its positive square root for a half step. Square it for two steps.";
  if (row === 899) {
    const advice = [];
    if (has("forward"))
      advice.push("For f(g(x)), find g(x) first. Use that result as the input to f.");
    if (has("reverse"))
      advice.push("For g(f(x)), find f(x) first. Use that result as the input to g.");
    return advice.join(" ");
  }
  if (row === 900 && has("check")) {
    const advice = [];
    if (has("shift")) advice.push("Check p in G. Factor the entire linear expression.");
    if (has("scale")) advice.push("Check q in F. Square the factor in the denominator.");
    if (has("outside")) advice.push("Check d in F. Add it after division.");
    if (advice.length) advice.push("Find G(x). Use that result as the input to F.");
    return advice.join(" ");
  }
  if (row === 901 && has("branch") && has("value"))
    return "Use the restriction on the original input to choose the sign of the square root. Then check the inverse value.";
  if (row === 903 && has("rule") && has("check"))
    return "Check the logarithm base first. Find the exponent that gives the new argument.";
  if (row === 905 && has("solution") && (has("boundary") || has("product")))
    return "Check the domain of both logarithms. Use the product of their arguments. Reject solutions outside the original domain.";
  if (row === 934) {
    if (has("cosine") && (has("opposite") || has("squared")))
      return "Identify the opposite side first. Check its squared length before you find the cosine and the angle.";
    if (has("cosine") && has("angle"))
      return "Check the cosine first. Use the inverse cosine to find the angle between the vectors.";
  }
  if (
    row === 935 &&
    has("components") &&
    missed.some((part) => stepInputs(row, part, attempt).includes("components"))
  )
    return "Check the signed components of u first. Subtract each tail coordinate from the matching head coordinate.";
  if (row === 965 && has("length") && (has("x") || has("y")))
    return "Find the length first. Divide each component by that positive length.";
  if (row === 966 && has("dot") && has("angle"))
    return "Check the dot product first. Divide it by the product of the two lengths to find the cosine.";
  if (row === 870 && has("multiplicity") && has("degree"))
    return "Check the multiplicity of the conjugate first. Add the multiplicities of both conjugates and the real zero to find the least degree.";
  if (row === 872) {
    const advice = [];
    if ((has("lower") && has("lowerCount")) || (has("upper") && has("upperCount")))
      advice.push("Find each real zero first. Add the exponents of the factors that vanish there.");
    if ((has("lowerCount") || has("upperCount")) && has("crossings"))
      advice.push(
        "Check both multiplicities. The graph crosses the x-axis at each zero with odd multiplicity.",
      );
    return advice.join(" ");
  }
  if (row === 879 && has("zero")) {
    // The canceled root is closer to zero than the other exclusion.
    const positive = attempt % 2 === 1;
    if (has(positive ? "lower" : "upper")) {
      return `Check the ${positive ? "smaller" : "larger"} excluded input first. Test each numerator root in the original denominator. Reject any root that makes the denominator zero.`;
    }
  }
  if (row === 884 && has("pascal") && has("coefficient"))
    return "Check the Pascal entry first. Multiply it by the powers of 2 and the signed constant.";
  if (row === 885 && has("remainder") && (has("pole") || has("zero")))
    return "Check the signs in the two remaining factors. Subtract the reduced denominator from the reduced numerator to find r.";
  if (row === 890) {
    const advice = [];
    // The residual uses week zero on questions 3 and 9 of each set of 12.
    const zero = attempt % 6 === 3;
    if (has("slope") || has("intercept")) {
      if (has("prediction") || (has("residual") && !zero))
        advice.push("Check the fitted line first.");
      if (has("prediction")) advice.push("Use the prediction week to calculate the percentage.");
      if (has("residual"))
        advice.push(
          zero
            ? "At week zero, subtract the intercept from the observation."
            : "For the residual, subtract the fitted value for the observation week from the observation.",
        );
    }
    if (has("prediction") && has("reliability"))
      advice.push(
        "Check the prediction before you assess it. The percentage of students who cycle to school must be between 0% and 100%, inclusive.",
      );
    return advice.join(" ");
  }
  if (row === 891) {
    const advice = [];
    if (has("difference") && has("initialA"))
      advice.push(
        "Check the common difference before finding the arithmetic starting value. Subtract the total change since day zero.",
      );
    if (has("ratio") && has("initialG"))
      advice.push(
        "Check the common ratio before finding the geometric starting value. Divide by the growth factor since day zero.",
      );
    return advice.join(" ");
  }
  if (row === 892 && has("kind") && (has("sameDiff") || has("sameRatio")))
    return "Compare all consecutive differences and ratios before you choose the sequence type.";
  if (row === 894) {
    const advice = [];
    if (has("slope") && has("intercept"))
      advice.push("Check the slope m first. Subtract mx from L(x) to find the intercept c.");
    if (has("base") && has("multiplier"))
      advice.push("Check the base b first. Divide E(x) by b^x to find the coefficient k.");
    return advice.join(" ");
  }
  if (row === 897) {
    const advice = [];
    if (has("initial") && (has("offset") || has("factor"))) {
      advice.push(
        "Subtract the offset c from the reading at hour 1. Divide by the hourly factor b to check the initial amount a.",
      );
    } else if (has("output") || has("time")) {
      if (has("offset")) advice.push("Check the offset c.");
      if (has("factor")) advice.push("Check the hourly factor b.");
      if (has("initial")) advice.push("Check the initial amount a.");
    }
    if (advice.length && has("output")) advice.push("Use c + a·b^t to find the reading.");
    if (advice.length && has("time"))
      advice.push("Subtract c from the reading. Divide by a. Solve for the time t.");
    return advice.join(" ");
  }
  if (row === 898) {
    const advice = [];
    if (has("linear") && (has("pattern") || has("fit")))
      advice.push("At week 3, subtract the linear prediction from the measurement.");
    if (has("exponential") && has("fit"))
      advice.push("At week 3, subtract the exponential prediction from the measurement.");
    if (has("linear") && has("pattern"))
      advice.push("Check the signs of all four linear residuals.");
    if (advice.length && has("fit"))
      advice.push("Compare the largest absolute error for each model.");
    return advice.join(" ");
  }
  if (row === 963) {
    const advice = [];
    if (has("square") && has("first"))
      advice.push("Check the quadratic coefficient q first. Subtract c and q from Q(1) to find r.");
    if (has("base") && has("middle"))
      advice.push("Check the weekly factor b first. Multiply c by b to find E(1).");
    return advice.join(" ");
  }
  if (row === 907) {
    const advice = [];
    if (has("rate") && (has("initial") || has("output") || has("input")))
      advice.push("Check the coefficient b of F first.");
    if (has("initial") && (has("rate") || has("output") || has("input")))
      advice.push("Use the point at 2 meters to check the constant a of F.");
    if (advice.length && has("output")) advice.push("Use F(4) to find the score.");
    if (advice.length && has("input")) advice.push("Solve F(x) for the distance x.");
    return advice.join(" ");
  }
  if (row === 909) {
    const advice = [];
    if (has("slope") && has("base"))
      advice.push("Check the slope m. Raise the logarithm base to m to find the unit factor b.");
    if (has("intercept") && has("initial"))
      advice.push(
        "Check the intercept c. Raise the logarithm base to c to find the starting value a.",
      );
    return advice.join(" ");
  }
  if (row === 893 && has("unitRate")) {
    if (has("change")) {
      const start = has("linear")
        ? "Check which function is linear first. Then check the signed change per table step."
        : "Check the signed change per table step first.";
      return start + " An incorrect change can explain the rate error.";
    }
    if (has("linear"))
      return "Check which function is linear first. Using the other table can change the rate.";
  }
  if (row === 911 && (has("sine") || has("cosine"))) {
    const advice = [];
    if (has("radius"))
      advice.push(
        "Check the radius r of the circle through A first. Use y/r for sine and x/r for cosine.",
      );
    if (has("tangent"))
      advice.push(
        "Check the signed coordinates on the unit circle. Verify tangent with y/x directly from A.",
      );
    return advice.join(" ");
  }
  if (row === 913 && has("tangent") && (has("reference") || has("sine") || has("cosine"))) {
    const start = has("reference") ? "Check the reference angle first. " : "";
    return (
      start + "Check the signed values of sine and cosine. Divide sine by cosine to find tangent."
    );
  }
  if (row === 915 && has("period") && has("frequency"))
    return "Check the period first. Measure the width of one complete cycle. Divide 1 by the period to find the frequency.";
  if (row === 917 && has("period") && has("b"))
    return "Check the period first. Subtract the first crossing time from the next crossing time in the same direction. Divide 2 by the period to find b.";
  if (row === 918) {
    const advice = [];
    if (has("left") || has("right")) {
      const inputs = [has("shift") && "center angle", has("period") && "period"].filter(Boolean);
      if (inputs.length) advice.push(`Check the ${inputs.join(" and ")} first.`);
      advice.push("Move half a period in each direction to locate the asymptotes.");
    }
    if (has("direction")) {
      advice.push("Check the signs of both multipliers.");
      if (has("bend")) advice.push("Find the direction before you check concavity.");
    }
    return advice.join(" ");
  }
  if (row === 920 && has("interval") && has("principal"))
    return "Check the principal interval first. Choose the angle in that interval with the same trigonometric value.";
  if (row === 921 && has("branch") && (has("range") || has("point"))) {
    const advice = ["Check the principal interval for the argument first."];
    if (has("range"))
      advice.push("Shift both endpoints by the same angle to find the inverse range.");
    if (has("point"))
      advice.push(
        "For the reflected point, check the angle in the original function. Its argument must lie in the principal interval.",
      );
    return advice.join(" ");
  }
  if (row === 923 && has("missing") && (has("double") || has("sum") || has("difference")))
    return "Check the signed sine first. Use the position of the terminal ray to choose the sign. Then use that value in the angle identity.";
  if (row === 924) {
    const advice = [];
    if (has("rewrite") && (has("factor") || has("extreme") || has("count")))
      advice.push(
        "Check the double-angle identity first. Keep the sign when you rewrite the numerator.",
      );
    if (has("factor") && has("count"))
      advice.push("Check the interior root. Find both angles for that sine value.");
    if (has("allowed") && has("count"))
      advice.push("Check the original denominator before counting the angle at the extreme.");
    return advice.join(" ");
  }
  if (row === 925) {
    if (has("radius") && (has("ray") || has("quadrant")))
      return (
        "Check the signed radius first. Use its sign to locate the plotted ray." +
        (has("quadrant")
          ? " Then move a small angle counterclockwise to identify the quadrant."
          : "")
      );
    if (has("ray") && has("quadrant"))
      return "Check the plotted ray first. Move a small angle counterclockwise to identify the quadrant.";
  }
  if (row === 928) {
    const advice = [];
    if (has("time") && (has("height") || has("collision")))
      advice.push("Check the crossing time first. Solve x = 0. Use that time to find the height.");
    if (has("height") && has("collision"))
      advice.push(
        "Compare the height of the ball with the height of the other point at the same time.",
      );
    if (has("landing") && has("position"))
      advice.push(
        "Check the landing time first. Use the positive solution of y = 0 to find the horizontal position.",
      );
    return advice.join(" ");
  }
  const rates = has("horizontal") || has("vertical");
  if (row === 929 && rates && has("slope")) {
    return "Check the signed rates first. Divide the vertical rate by the horizontal rate to find the secant slope.";
  }
  if (row === 938 && has("det")) {
    const advice = [];
    if (has("area")) advice.push("Use its absolute value for the area.");
    if (has("upperLeft") || has("second") || has("third") || has("last"))
      advice.push(
        "Exchange the diagonal entries. Negate the other two entries. Divide each entry by the signed determinant.",
      );
    if (advice.length) return "Check the original determinant first. " + advice.join(" ");
  }
  if (row === 939 && has("origin") && has("linear"))
    return "Check the image of zero first. Does the rule add a fixed shift or the input vector? A linear map must send zero to zero.";
  if (row === 941 && has("steady") && (has("enter") || has("leave")))
    return "Check both transfer percentages first. Use the starting tank for each column. At steady state, the same volume moves in each direction.";
  if (row === 967) {
    let advice = "";
    if (rates && (has("initial") || has("speed"))) {
      advice = "Check the velocity components first.";
      if (has("initial"))
        advice += " Move back 2 seconds from the first observation to find the initial position.";
      if (has("speed"))
        advice +=
          " Use both components to find speed. A change in sign alone does not change speed.";
    }
    if (has("speed") && has("travel")) {
      if (!advice) advice = "Check the speed first.";
      advice += " Multiply the speed by 7 seconds to find the distance traveled.";
    }
    return advice;
  }
  if (row === 968 && has("first") && has("next"))
    return "Check both tank volumes after the first minute. Use them as the starting volumes for the second minute.";
  return "";
}

// Preserve shared exercises and saved grades. Only compare matching operations.
// Only the matching ray counts toward a missed
// step in Topic 3.2. Topic 3.8 asks about both rays together.
export function progressCheck(row: number, check: Omit<LessonCheck, "entry">, attempt: number) {
  if (row === 884) {
    const term = attempt % 2 === 1 ? 4 : 2;
    if (check.title === representationsRecovery(row, "pascal")?.title)
      return { ...check, title: "Find the Pascal entry for term " + term };
    if (check.title === representationsRecovery(row, "coefficient")?.title)
      return { ...check, title: "Find the signed coefficient of term " + term };
    if (check.title === representationsRecovery(row, "identity")?.title)
      return {
        ...check,
        title:
          (attempt - 1) % 4 < 2
            ? "Check the alternating sum of the coefficients"
            : "Check the sum of all coefficients",
      };
  }
  if ((row !== 911 && row !== 942) || check.title !== tangentRecovery(919, "axes")?.title)
    return check;
  return attempt % 2 === 1
    ? { ...check, title: "Find the slope of a vertical ray" }
    : {
        ...check,
        title: "Find the slope of a horizontal ray",
        step: check.retry,
        retry: check.step,
      };
}

// Several incorrect parts can point to the same operation.
export function recoveryChecks(row: number, missed: string[], attempt = 1) {
  const checks: Omit<LessonCheck, "entry">[] = [];
  // On parabola questions only x is squared. Check the added constant before k.
  const parabola = row === 932 && attempt % 4 === 3;
  for (const part of missed) {
    if (parabola && part === "k") continue;
    const check =
      changeRecovery(row, part) ??
      ratesRecovery(row, part) ??
      polynomialsRecovery(row, part, attempt) ??
      rationalRecovery(row, part) ??
      representationsRecovery(row, part) ??
      transformationsRecovery(row, part) ??
      selectionRecovery(row, part) ??
      modelingRecovery(row, part) ??
      graphsRecovery(row, part) ??
      zerosRecovery(row, part) ??
      tailsRecovery(row, part) ??
      sequencesRecovery(row, part) ??
      exponentsRecovery(row, part) ??
      fitRecovery(row, part) ??
      compositionRecovery(row, part) ??
      logarithmsRecovery(row, part) ??
      logsolveRecovery(row, part) ??
      semilogRecovery(row, part) ??
      periodicRecovery(row, part) ??
      circleRecovery(row, part, attempt) ??
      wavesRecovery(row, part) ??
      inverseRecovery(row, part) ??
      identitiesRecovery(row, part) ??
      polarRecovery(row, part, attempt) ??
      motionRecovery(row, part) ??
      conicsRecovery(row, part) ??
      vectorsRecovery(row, part) ??
      matricesRecovery(row, part) ??
      tangentRecovery(row, part);
    if (check && !checks.some((c) => c.title === check.title)) {
      const { title, earlierLesson, step, retry, returnTask } = check;
      checks.push({ title, earlierLesson, step, retry, returnTask });
    }
  }
  if (parabola && missed.includes("k")) checks.push(vertexHeight);
  return checks;
}
