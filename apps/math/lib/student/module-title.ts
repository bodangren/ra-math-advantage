import im1 from "@/curriculum/im1/units.json";
import im2 from "@/curriculum/im2/units.json";
import { getModuleConfig } from "@/lib/practice-tests/modules";

const titles: Record<string, (number: number) => string | undefined> = {
  im1: (number) => im1.find((unit) => unit.number === number)?.title,
  im2: (number) => im2.find((unit) => unit.number === number)?.title,
  im3: (number) => getModuleConfig(number)?.title,
  precalc: (number) =>
    [
      "Polynomial and Rational Functions",
      "Exponential and Logarithmic Functions",
      "Trigonometric and Polar Functions",
      "Functions with Parameters, Vectors, and Matrices",
    ][number - 1],
};

/** Returns the topic name of a module. The stored fallback "Unit 1" is not a name. */
export function moduleTitle(courseKey: string, number: number, stored?: string) {
  return titles[courseKey]?.(number) ?? (/^Unit \d+$/.test(stored ?? "") ? undefined : stored);
}
