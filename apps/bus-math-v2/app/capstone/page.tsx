import Link from "next/link";
import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";
import { getConvexUrl } from "@math-platform/core-convex";
import { CapstoneWeekList } from "@/components/capstone/CapstoneWorkbookDownloads";

export const dynamic = "force-dynamic";

interface CapstoneUnit {
  unitNumber: number;
  title: string;
  drivingQuestion: string | null;
  scenario: string | null;
  deliverable: string | null;
  accountingFocus: string | null;
  excelFocus: string | null;
  audience: string | null;
}

interface CapstonePageData {
  instructionalUnits: CapstoneUnit[];
  publishedWeeks: string[];
  capstone: CapstoneUnit | null;
}

export default async function CapstonePage() {
  let data: CapstonePageData = { instructionalUnits: [], capstone: null, publishedWeeks: [] };
  try {
    const convex = new ConvexHttpClient(getConvexUrl());
    data = await convex.query(api.public.getCapstonePageData);
  } catch (err) {
    console.error("[capstone] Failed to load capstone page data from Convex", err);
  }
  return (
    <main className="flex-1 bg-background">
      <header className="hero-gradient relative overflow-hidden border-b border-white/[0.08]">
        <div
          className="absolute inset-0 accounting-grid-dark pointer-events-none"
          aria-hidden="true"
        />
        <div className="relative container mx-auto max-w-6xl px-4 py-14 text-center space-y-4">
          <span className="section-label section-label-light">Capstone Overview</span>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-white mt-4">
            {data.capstone?.title ?? "Investor-Ready Capstone Project"}
          </h1>
          <p className="text-lg md:text-xl text-white/75 font-body max-w-4xl mx-auto">
            Use your Semester 1 projects to build a business plan. Check the numbers in the app.
            Defend your funding request on Demo Day.
          </p>
          <nav aria-label="Capstone resources" className="flex flex-wrap justify-center gap-4 pt-2">
            <Link
              href="/capstone/guidelines"
              className="rounded-lg bg-primary text-primary-foreground px-4 py-2 font-medium hover:underline"
            >
              Capstone Guidelines
            </Link>
            <Link
              href="/capstone/rubrics"
              className="rounded-lg bg-secondary text-secondary-foreground px-4 py-2 font-medium hover:underline"
            >
              Capstone Rubrics
            </Link>
          </nav>
        </div>
      </header>

      <section className="container mx-auto max-w-5xl px-4 py-10 font-body">
        <span className="section-label">Semester 2</span>
        <h2 className="mt-2 font-display text-2xl font-semibold">13-week capstone</h2>
        {data.capstone && data.publishedWeeks?.length ? (
          <>
            <p className="mt-2 mb-4 text-muted-foreground">
              Open each week to see the task and complete your workbook. Use the feedback to revise
              your plan.
            </p>
            <CapstoneWeekList publishedWeeks={data.publishedWeeks} />
          </>
        ) : (
          <p className="mt-3 text-muted-foreground">
            Curriculum data isn&apos;t available yet. Check with your teacher for the weekly
            lessons.
          </p>
        )}
      </section>

      {data.instructionalUnits.length > 0 && (
        <section className="py-10 bg-muted/20 ledger-bg">
          <div className="container mx-auto max-w-5xl px-4 font-body">
            <span className="section-label">Semester 1</span>
            <h2 className="mt-2 font-display text-2xl font-semibold">
              Choose models from earlier units
            </h2>
            <p className="mt-2 mb-6 text-muted-foreground">
              Use at least three unit models. Identify the cells you reused. Explain each change.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              {data.instructionalUnits.map((unit) => (
                <article key={unit.unitNumber} className="card-workbook p-5 space-y-2">
                  <p className="section-label">
                    Unit {unit.unitNumber}
                    {unit.deliverable && ` · ${unit.title}`}
                  </p>
                  <h3 className="font-display text-lg font-semibold">
                    {unit.deliverable ?? unit.title}
                  </h3>
                  {unit.scenario && (
                    <p className="text-sm text-muted-foreground">{unit.scenario}</p>
                  )}
                  {unit.drivingQuestion && <p>{unit.drivingQuestion}</p>}
                  {unit.accountingFocus && (
                    <p className="text-sm text-muted-foreground">
                      <strong>Accounting</strong> · {unit.accountingFocus}
                    </p>
                  )}
                  {unit.excelFocus && (
                    <p className="text-sm text-muted-foreground">
                      <strong>Workbook</strong> · {unit.excelFocus}
                    </p>
                  )}
                  {unit.audience && (
                    <p className="text-sm text-muted-foreground">
                      <strong>Audience</strong> · {unit.audience}
                    </p>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}

export const metadata = { title: "Capstone" };
