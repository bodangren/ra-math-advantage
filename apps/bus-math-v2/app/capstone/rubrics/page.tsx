import Link from "next/link";
import { finalPlanEvidence } from "@/lib/curriculum/capstone-calendar";

/**
 * Page wrapper for the capstone rubrics page.
 */
export default function CapstoneRubricsPage() {
  return (
    <main className="flex-1 bg-background">
      <div className="container mx-auto max-w-4xl px-4 py-12">
        <Link
          href="/capstone"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8"
        >
          &larr; Back to Capstone Overview
        </Link>
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-6">
          Capstone Rubrics
        </h1>
        <div className="space-y-8 font-body text-muted-foreground">
          <p>
            Artificial intelligence (AI) can suggest a preliminary grade for your workbook. Your
            teacher reviews the evidence and approves or changes the grade. Your teacher scores the
            live defense.
          </p>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-2">
              Formative work · 60%
            </h2>
            <p>
              Divide your earned points by 142 points. Multiply the result by 60 to get the
              formative contribution to your capstone score.
            </p>
            <ul className="mt-3 list-disc pl-5 space-y-2">
              <li>
                Weeks 1–11 include 11 benchmarks worth 10 points each. Submit complete work on time.
                Show formulas that respond to changes. Explain your decisions.
              </li>
              <li>
                Weeks 2, 4, 6 and 10 include four peer checklists worth 5 points each. Check a
                source and a calculation. Explain a correction and its effect.
              </li>
              <li>
                Each 150-word journal in Weeks 1–12 earns 0, 0.5 or 1 point. Give a challenge, an
                action, a result and a next step for full credit. Partial evidence earns half a
                point. A missing entry earns zero.
              </li>
            </ul>
            <p className="mt-3">
              The 10-point Week 12 draft score gives feedback only. The Week 12 journal still
              counts.
            </p>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-2">
              Final assessment · 40%
            </h2>
            <p>
              Add up to 40 points to your formative score. Your business plan and model contribute
              up to 25. Your presentation record covers the remaining 15. Include the 500-word final
              reflection in the record.
            </p>
            <h3 className="mt-4 font-semibold text-foreground">Business plan and linked model</h3>
            <p>
              The workbook rubric totals 24 points. Multiply the approved score by 25 and divide by
              24 to convert it to a score out of 25 points.
            </p>
            <ul className="mt-3 list-disc pl-5 space-y-2">
              <li>
                Earnings, cash flow, balance sheet and dashboard earn up to 3 points each. Link the
                statements. Verify both balances, margins and downside cash.
              </li>
              <li>
                The sales target earns up to 2 points. Defend the target with the cash and risk
                checks.
              </li>
              <li>
                The funding comparison earns up to 3 points. Explain how the loan and investor
                affect income and ownership.
              </li>
              <li>Evidence earns up to 2 points. {finalPlanEvidence}</li>
              <li>
                The plan earns up to 4 points. Give an investment thesis, executive summary and
                operating plan. Use the figures to justify a choice. Identify a risk.
              </li>
              <li>
                Tour preparation earns up to 1 point. Plan the change and the timing. Anticipate a
                question and write an answer.
              </li>
            </ul>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-2">
              Pitch Rubric · 10 points
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                Story (4 points) · Connect the customer need, solution and market to a funding
                request.
              </li>
              <li>Visuals (3 points) · Use clear labels. Trace each financial claim to a cell.</li>
              <li>
                Delivery (3 points) · Present in 9 to 11 minutes. Explain your role. Allow time for
                questions after the pitch.
              </li>
            </ul>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-2">
              Model Tour Checklist · 3 points
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                Walk-through (2 points) · In 3 minutes or less, predict a result. Change one input
                live. Trace the change through the three statements.
              </li>
              <li>
                Technical accuracy (1 point) · Verify the result and the balance checks. Restore the
                original values.
              </li>
            </ul>
          </section>
          <section>
            <h2 className="font-display text-xl font-semibold text-foreground mb-2">
              Peer critique · 2 points
            </h2>
            <p>
              Identify an error in a peer’s work. Explain the cause. Give a correction that the peer
              can test.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}

export const metadata = { title: "Capstone rubrics" };
