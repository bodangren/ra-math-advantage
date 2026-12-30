import Link from "next/link";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { getConvexUrl } from "@math-platform/core-convex";
import { formatCurriculumSegmentLabel } from "@/lib/curriculum/segment-labels";
import { CurriculumUnitCard } from "./CurriculumUnitCard";
import type { UnitCurriculum } from "./types";

export const dynamic = "force-dynamic";

export default async function CurriculumPage() {
  let units: UnitCurriculum[] | null = null;
  try {
    const convex = new ConvexHttpClient(getConvexUrl());
    units = await convex.query(api.public.getCurriculum);
  } catch {
    // Keep the public page usable while the lesson list is unavailable.
  }

  return (
    <div className="container mx-auto max-w-5xl space-y-6 px-4 py-8">
      <h1 className="font-display text-3xl font-bold">Business Math curriculum</h1>
      <p>Each class lasts 40–45 minutes. In Semester 1, each of the eight units has seven instruction days, three project days and one test day. In Semester 2, the capstone takes 13 weeks.</p>
      {units === null ? (
        <form action="/curriculum" method="get">
          <p role="alert">Could not load the lessons.</p>
          <button type="submit" className="min-h-11 underline">
            Try again
          </button>
        </form>
      ) : units.length === 0 ? (
        <p>No lessons are available yet.</p>
      ) : (
        <>
          <nav aria-label="Units" className="flex flex-wrap gap-2">
            {units.map(({ unitNumber }) => (
              <a
                key={unitNumber}
                href={`#unit-${unitNumber}`}
                className="inline-flex min-h-11 items-center rounded-md border bg-card px-3 font-medium hover:bg-muted focus-visible:outline-2"
              >
                {formatCurriculumSegmentLabel(unitNumber)}
              </a>
            ))}
          </nav>
          <div className="grid items-start gap-5 md:grid-cols-2">
            {units.map((unit) => (
              <CurriculumUnitCard key={unit.unitNumber} unit={unit} />
            ))}
          </div>
        </>
      )}
      <div className="flex flex-wrap gap-6">
        <Link href="/auth/login" className="inline-flex min-h-11 items-center underline">
          Sign in
        </Link>
        <Link href="/" className="inline-flex min-h-11 items-center underline">
          Back to home
        </Link>
      </div>
    </div>
  );
}

export const metadata = {title:"Curriculum"};
