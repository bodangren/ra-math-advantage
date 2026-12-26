import { fetchInternalQuery, internal } from "@/lib/convex/server";
import type { Id } from "@/convex/_generated/dataModel";
import { practiceItems } from "./items";
import type { PracticeTestUnitConfig } from "./types";

interface PublishedUnit {
  unitNumber: number;
  unitTitle: string;
  lessons: { slug: string; title: string; totalPhases: number }[];
}

/** Use the same published versions and lesson routes as the student dashboard. */
export function getPracticeUnits(units: PublishedUnit[]): PracticeTestUnitConfig[] {
  return units.flatMap(({ unitNumber, unitTitle, lessons }) => {
    const available = lessons.filter(
      ({ slug, totalPhases }) =>
        totalPhases > 0 &&
        slug.startsWith(`unit-${unitNumber}-lesson-`) &&
        practiceItems[slug]?.length,
    );
    if (!available.length) return [];
    return [
      {
        unitNumber,
        unitTitle,
        lessons: available.map(({ slug, title }) => ({ id: slug, title })),
        questions: available.flatMap(({ slug }) =>
          practiceItems[slug].map((item, index) => ({
            ...item,
            lessonId: slug,
            id: `${slug}-practice-${index + 1}`,
          })),
        ),
      },
    ];
  });
}

export async function loadPracticeUnits(studentId: string) {
  if (process.env.BM2_PRACTICE_TESTS !== "enabled") return [];
  const units = await fetchInternalQuery(internal.student.getDashboardData, {
    userId: studentId as Id<"profiles">,
  });
  return getPracticeUnits(units);
}
